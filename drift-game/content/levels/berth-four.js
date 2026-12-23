// ===== Level: berth four, the hall where Runner Seven sits, seen on foot =====
// Through the docks' hatch onto a balcony high at the hall's stern end: she lies below you in the dark, her nose to the great door.
// The lamps wake rib after rib down the hall. A stair goes down to a platform and a gangway, out between her port engine pod and her
// hull to the yellow side hatch; a catwalk runs along the north wall to the keeper's cabin by the door. The pit below is a drop (`nowalk`).
// The hall itself (walls, ribs, beams, tubes, the great door) is the same one you fly her out of: yard kit "berth" (js/17q-berth.js),
// built by the measures here (`hall`). Rails, fittings and the waking are in js/04l-berthfour.js; she herself is
// content/ships/runner-near.js.
//
// Plan (north up, 92 x 33): B the balcony (8.1 over the pit) and the catwalk, \ the stair, = the platform and the gangway (3.6),
// H the lock's little room inside her, s where she sits, C the keeper's cabin on the wall, G the great door
//
//   BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCCCC......G      y 2..3
//   BBBB..............................................................................G
//   BBBB..................ssssssssss..................................................G
//   BBBB\\\\\\\\\\\\===========ssssssssssssssssssss...................................G      y 13: the stair, the gangway
//   BBBB\\\\\\\\\\\\===    ssssHsssssssssssssssss...................................G      y 14..16: the lock at x 30
//   BBBB..................ssssssssss..................................................G
(() => {
  const AMBER = [255, 172, 100],
    TEAL = [110, 215, 225],
    COLD = [185, 208, 245],
    RED = [255, 70, 60],
    SHE = [36.7, 16.5, 4.7], // her middle, over the pit's floor
    // the hall's measures, in cells from her middle: its ends along her, half its width, its floor and its roof, the balcony and the
    // catwalk, the gangway (a cell of the stair between them goes 0.375 down), from one rib of the walls to the next
    HALL = { back: -33.7, door: 52, half: 15, lo: -4.7, hi: 8.3, deck: 3.4, way: -1.1, rib: 7.4 },
    { back, door, half, lo, hi, deck, way, rib } = HALL,
    W = 92,
    H = 33,
    UP = deck - lo, // the balcony and the catwalk
    LOW = way - lo, // the platform and the gangway
    DROP = 0.375, // what one cell of the stair goes down
    STAIR = Math.round((UP - LOW) / DROP),
    HEAD = 7, // where the stair starts
    FOOT = HEAD + STAIR, // and ends
    E = 0,
    S = Math.PI / 2,
    Wd = Math.PI,
    N = -Math.PI / 2;
  const LOCK = [30, 14, 30, 16], // the hatch at (30, 14) and the dark little room behind it
    WALKS = [
      [2, 1, HEAD - 1, 19, UP], // the balcony
      [HEAD, 1, SHE[0] + 38 - 1, 3, UP], // the catwalk, to the keeper's cabin
      ...Array.from({ length: STAIR }, (_, i) => [HEAD + i, 13, HEAD + i, 14, UP - DROP * (i + 1)]),
      [FOOT, 12, FOOT + 2, 15, LOW], // the platform
      [FOOT + 3, 13, 32, 13, LOW], // the gangway
      [...LOCK, LOW],
    ];
  const FH = Array.from({ length: H }, () => Array(W).fill(0)),
    foot = {}; // the cells you can stand on
  for (const [x0, y0, x1, y1, z] of WALKS)
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        FH[y][x] = z;
        if (x > 2 && y > 1) foot[y * W + x] = true; // (the hall's wall stands in the row at the edge)
      }
  const open = (x, y) => x >= 2 && x <= 89 && y >= 1 && y <= 31,
    deckAt = (x, y) => !!foot[y * W + x],
    inLock = (x, y) => x === LOCK[0] && y >= LOCK[1] && y <= LOCK[3];
  const nowalk = [],
    props = [],
    lamps = [],
    fx = [],
    tiles = {},
    faces = { j: [], y: [], b4k: [] };
  const put = (m, x, y, fa = 0, z = 0) => props.push([m, x, y, fa, z]);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (open(x, y) && !deckAt(x, y)) nowalk.push([x, y]);
      if (FH[y][x]) (inLock(x, y) ? faces.b4k : x < HEAD ? faces.y : faces.j).push([x, y]); // the sides of all you walk on, down into the pit
    }
  // ---- the hand chains: along every edge over a drop (not where she is; the stair goes on from its head and its foot) ----
  const T = 1 / 32,
    falls = (x, y, dx, dy) => deckAt(x, y) && !inLock(x, y) && open(x + dx, y + dy) && FH[y][x] - FH[y + dy][x + dx] > 0.45 && !inLock(x + dx, y + dy); // prettier-ignore
  for (const [dx, dy, fa] of [
    [1, 0, E],
    [-1, 0, Wd],
    [0, 1, S],
    [0, -1, N],
  ]) {
    const at = (l, i) => (dx ? [l, i] : [i, l]);
    // line by line, in pieces of up to 4 cells on one height
    for (let l = 0; l < (dx ? W : H); l++)
      for (let i = 0, n; i < (dx ? H : W); i += n || 1) {
        const z0 = i < (dx ? H : W) ? FH[at(l, i)[1]][at(l, i)[0]] : 0;
        for (n = 0; n < 4 && i + n < (dx ? H : W); n++) {
          const [x, y] = at(l, i + n);
          if (!falls(x, y, dx, dy) || FH[y][x] !== z0) break;
        }
        if (n) put("b4Chain" + n, dx ? l + 0.5 + dx * (0.5 - T) : i + n / 2, dx ? i + n / 2 : l + 0.5 + dy * (0.5 - T), fa);
      }
  }
  // ---- the light ----
  const lamp = (x, y, z, c, i, r, more) => lamps.push({ x, y, z, r, i, c, hang: true, cone: false, ...more });
  // always on: the lamp over the docks' hatch, the cold marker lights along the track, the small red ones low on the ribs
  put("hoodLamp", 3.06, 14, E, 1.12);
  lamp(3.9, 14, 1.15, AMBER, 1.5, 3.8);
  for (let x = SHE[0] + back + 17; x < SHE[0] + door - 2; x += rib)
    for (const s of [-1, 1]) lamp(x, SHE[1] + s * 4.7, 0.35, TEAL, 0.8, 4.4);
  for (let x = SHE[0] + back + 3; x < SHE[0] + door - 3; x += rib * 2) for (const y of [4.3, SHE[1] + half - 1.4]) lamp(x, y, 2.9, RED, 0.5, 3.4); // prettier-ignore
  // the ones that wake, rib after rib: the tubes under the beam, a flood high on both walls at every other one
  const over = (x, y, z) => z - FH[y | 0][x | 0]; // a lamp hangs so high over the floor under it
  for (let x = SHE[0] + back + 3, i = 0; x < SHE[0] + door - 3; x += rib, i++)
    for (const s of [-1, 1]) {
      const wake = (y, z, k, r, more) => lamp(x, SHE[1] + s * y, over(x, SHE[1] + s * y, z - lo), COLD, k, r, { fl: "b4wake", seed: i + 1, ...more }); // prettier-ignore
      if (i % 5 !== 3) wake(4.4, hi - 2.2, i ? 1.5 : 0.7, 11); // (the first hang low over the balcony)
      if (i % 2) wake(half - 2, 4.9, 2.3, 11);
    }
  // by her hatch and low under her belly: warm, awake with the ribs they stand between
  lamp(29.6, 13.5, 1.1, AMBER, 2.2, 5, { fl: "b4wake", seed: 4 });
  lamp(36.5, 20, 0.5, AMBER, 2.2, 6.5, { fl: "b4wake", seed: 5 });
  put("b4Floodlamp", 36.5, 20.3, 0);
  // ---- she rests: two cradle arms under her belly, a clamp either side of her tail ----
  for (const x of [29, 42.5]) (put("b4Cradle", x, 15.6, 0), put("b4Cradle", x, 17.4, Wd));
  put("b4Clamp", 26.2, 14.36, 0);
  put("b4Clamp", 26.2, 18.64, Wd);
  // ---- what stands about in the pit ----
  for (const [m, x, y, a] of [
    ["b4Hose", 33.5, 20.8, 0.4],
    ["b4Hose", 28.4, 11.2, 2.2],
    ["trolley", 39, 21.5, 0.3],
    ["dockDrum", 41, 21.3, 1.1],
    ["dockDrum", 41.6, 22.1, 0.2],
    ["dockDrum", 25, 22.6, 0],
    ["cargoBox", 46.5, 22.5, 0],
    ["cargoBox", 47.2, 22.6, 0.2],
    ["crateStack", 24.3, 9, 0.2],
    ["scrapHeap", 51, 25, 0.5],
    ["tarp", 20, 24, 0.3],
    ["crateDump", 45, 7.5, 0],
    ["cargoBox", 64, 24.5, 0.1],
    ["cargoBox", 64.8, 24.4, 0.3],
    ["crateStack", 72, 7.6, 0.4],
    ["trolley", 76, 23.4, 1.2],
    ["dockPool", 37.5, 22, 0.2],
    ["dockPool", 31.5, 10.5, -0.4],
  ])
    put(m, x, y, a);
  fx.push(
    { k: "drip", x: 37.5, y: 22, z: 3, every: [2, 4] },
    { k: "steam", x: 49, y: 20, z: 0.1, dir: [-0.3, -0.1, 0.1], rate: 2, speed: 0.25, haze: 0.7 },
  );
  put("b4Hoist", 26.5, 17.5, 0, 7.4); // a chain hoist over her tail, one over her wing
  put("b4Hoist", 46.5, 9.5, 0, 7.4);
  const size = [80, 28];
  addLevel({
    id: "berth-four",
    name: "Berth four",
    w: W,
    h: H,
    rects: [[2, 1, 89, 31]],
    doors: [[30, 14]],
    bareDoors: [[30, 14]], // her side hatch: the ship draws it, the engine only holds you out
    doorStyle: "frame",
    holds: [[30, 14, 0]],
    tiles,
    faces,
    nowalk,
    props,
    lamps,
    floorh: FH,
    step: "S",
    setups: [{ name: "Berth four", foes: [] }],
    spawn: [3.8, 14, 0],
    arrive: [3.8, 14, 0],
    exits: [{ x: 3, y: 14, to: "docks", n: "The docks", verb: "go back up", leaf: "b4West" }],
    reads: [
      { x: 74.4, y: 2.9, ask: "Read the plate", note: "Berth four. Door opens from the ship. One ship, one door, no waiting." },
    ],
    // the hall, and she stands in it, nose east; the lamps that wake light both as they come (13v `live`). Her hatch's leaf pulls in
    // and slides aft inside her skin (YARD.pose.hatch)
    yard: {
      models: [
        { kit: "berth", at: SHE, room: true, live: true, gain: 1.5 },
        { near: "runner", less: "hatch", at: SHE, room: true, live: true, gain: 2.8 },
        { near: "runner", only: "hatch", at: SHE, room: true, live: true, gain: 2.8, move: { key: "hatch", by: [0, 0.2, 0], then: [-1.04, 0, 0] } }, // prettier-ignore
        // the two leaves of the way back to the docks (js/18xb-doorways.js)
        ...[-1, 1].map(side => ({ kit: "b4Leaf", a: { side }, at: [SHE[0] + back, 14, UP], room: true, live: true, gain: 1.5, move: { key: "b4West", by: [0, side * 0.25, 0], then: [0, side * 0.59, 0] } })), // prettier-ignore
      ],
    },
    hall: HALL,
    life: "berth-four",
    shell: true, // the hall's walls, pit floor and roof are the yard's
    noVault: true,
    walls: "well",
    ceil: hi - lo,
    air: { fog: 0, dens: 0.07, fc: [18, 24, 40], hi: 0.3, hr: 0.45, lc: COLD },
    amb: 2.0,
    gain: 3,
    litz: 9,
    fog: 0.02,
    warm: 0.45,
    warmHue: [1.42, 0.9, 0.5],
    seed: 4404,
    dress: 0,
    dust: 120,
    fx,
    acoustics: {
      room: "concrete",
      floor: "dockM",
      size,
      height: 1,
      zones: [{ r: [2, 1, HEAD - 1, 19], room: "concrete", floor: "dockG", size, height: 1 }],
    },
  });
})();

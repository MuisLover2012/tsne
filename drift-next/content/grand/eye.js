// ===== the Long Look: a lookout ship from when the fleet was young. Her lamp still turns. Metres; the plan (north is -z): =====
//   lock    x -3..0: the tug's lock (tailLock); throat x 0.5..11.5, z -3..3: a torn plate lets a blade of the beam in; camp x 1..11, z 3.5..12: the strippers
//   hall    x 12..53, z -7..7, 9.5 high: her long hall; the beam comes in high up through the port at x 53 and turns through it. store x 20..26.5, z 7.5..13: polish and silver
//   cold    x 27..35, z -26..-7, 7 high: the frozen hall, always dark, until the big mirror in the long hall sends the light down it. Its end door hangs on two bolts of soft metal
//   turn    x 27..35, z -32..-26.4; walk x 35.5..78.5, z -32..-26: a gallery along the shaft (well, z -25.6..-12.6); heat doors that open only while the light is on them
//   gears   x 79..88, z -32..-14.4; den x 79..88, z -14..-1: where the keeper keeps what it mends
//   lamp    x 54..78, z -12..12, 13 high: the lamp itself, its middle EYEC; a platform at 3.0 under it, a stair on the south side
//   far     x 300: a window of the living fleet, as you see it through the lens
// What happens there, and the beam: js/82-eye.js
const EYEC = [66, 8, 0]; // the middle of the lamp
const EYEDYE = { rust: [0.42, 0.24, 0.15], bone: [0.49, 0.43, 0.35], pale: [0.52, 0.49, 0.43], ash: [0.33, 0.32, 0.34], steel: [0.31, 0.31, 0.36], blue: [0.24, 0.28, 0.35], ochre: [0.55, 0.38, 0.17], ink: [0.15, 0.16, 0.2], soot: [0.05, 0.045, 0.05], brass: [0.62, 0.45, 0.2], silver: [0.74, 0.76, 0.8], frost: [0.72, 0.8, 0.88], wine: [0.36, 0.15, 0.14], lead: [0.46, 0.47, 0.52] }; // prettier-ignore

// ---------- pieces ----------
// a heavy screen on small wheels: plates on a frame, the side to the lamp black with soot. Stands across the light (its face along z), w wide
function eyeScreen(name, r, movers, x, z, w = 2.4, h = 2.25) {
  const m = new Mover(name, r, [x, 0, z]), C = EYEDYE, o = { wear: 1 }, s = { wear: 1, solid: false }, a = w / 2; // prettier-ignore
  m.box(-0.05, 0.14, -a, 0.05, h, a, C.steel, o);
  for (let i = 0, n = Math.round(w / 0.8); i < n; i++) m.box(0.05, 0.2 + 0.03 * (i % 2), -a + 0.05 + (i * (w - 0.1)) / n, 0.075, h - 0.05, -a + 0.02 + ((i + 1) * (w - 0.1)) / n, i % 2 ? C.soot : [0.08, 0.07, 0.07], s); // prettier-ignore
  for (const q of [-a, a - 0.09]) (m.box(-0.09, 0.08, q, 0.09, h + 0.05, q + 0.09, 15, s), m.box(-0.62, 0.1, q, -0.05, 0.18, q + 0.09, 15, s), m.box(-0.6, 0.12, q + 0.02, -0.53, 1.15, q + 0.07, C.rust, { ...s, turn: [0, 0, -0.46], pivot: [-0.57, 0.12, q] })); // prettier-ignore
  for (const [u, q] of [[-0.55, -a + 0.045], [-0.55, a - 0.045], [0, -a + 0.045], [0, a - 0.045]]) for (const [p, k] of [[0.07, 0.045], [0.045, 0.07]]) m.box(u - p, 0.075 - k, q - 0.03, u + p, 0.075 + k, q + 0.03, BLACK, { ...s, kind: "rubber" }); // prettier-ignore
  m.box(-0.13, 1.02, -a + 0.3, -0.09, 1.06, a - 0.3, C.brass, s);
  for (const q of [-a + 0.34, a - 0.38]) m.box(-0.12, 1.0, q, -0.04, 1.08, q + 0.04, 15, s);
  eyeClothOn(m, w, h);
  movers.push(m);
  return Object.assign(m, { w, h, shade: [-0.05, 0, -a, 0.08, h, a] });
}
// a wet blanket thrown over the top, hanging on your side
function eyeClothOn(m, w, h) {
  for (let i = 0; i < 6; i++) { const q = -w * 0.32 + i * 0.16, l = 0.5 + 0.3 * hash(m.at[0] + i); m.box(-0.075 - 0.012 * (i % 2), h - l, q, -0.055, h + 0.07, q + 0.155, [0.3, 0.25, 0.2].map(v => v * (0.8 + 0.4 * hash(i + m.at[2]))), { kind: "cloth", solid: false }); } // prettier-ignore
  m.box(-0.09, h + 0.05, -w * 0.32, 0.1, h + 0.075, -w * 0.32 + 0.95, [0.28, 0.23, 0.19], { kind: "cloth", solid: false });
}
// a big mirror in a yoke on wheels. Built round its own middle, its face looking along +x; js/82 turns it
function eyeMirror(name, r, movers, at, w = 2.7, h = 2.7) {
  const C = EYEDYE, s = { wear: 1, solid: false }, a = w / 2, b = h / 2, glass = new Mover(name, r, at), foot = new Mover(name + "foot", r, [at[0], 0, at[2]]); // prettier-ignore
  const n = 5;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const y = -b + (h * i) / n, z = -a + (w * j) / n, k = hash(i * 5.1 + j * 2.3 + at[0]); glass.box(0, y + 0.012, z + 0.012, 0.03, y + h / n - 0.012, z + w / n - 0.012, C.silver.map(v => v * (0.72 + 0.3 * k)), { solid: false, wear: 0.15, rim: 0.2 }); } // prettier-ignore
  glass.box(-0.05, -b, -a, 0, b, a, C.ink, { wear: 0.6, solid: false });
  for (const [y0, z0, y1, z1] of [[-b - 0.08, -a - 0.08, -b + 0.02, a + 0.08], [b - 0.02, -a - 0.08, b + 0.08, a + 0.08], [-b, -a - 0.08, b, -a + 0.02], [-b, a - 0.02, b, a + 0.08]]) glass.box(-0.08, y0, z0, 0.06, y1, z1, C.brass, s); // prettier-ignore
  for (const u of [-0.5, 0.5]) glass.box(-0.12, -b, u - 0.04, -0.05, b, u + 0.04, C.rust, s);
  for (const q of [-1, 1]) glass.box(-0.05, -0.09, q * (a + 0.08), 0.07, 0.09, q * (a + 0.24), 15, s);
  // the foot: a turntable, two arms, a wheel to turn it by
  foot.box(-0.75, 0.12, -0.75, 0.75, 0.26, 0.75, C.steel, { wear: 1 }), foot.box(-0.55, 0.26, -0.55, 0.55, 0.36, 0.55, 15, { wear: 1 });
  for (const [x, z] of [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]]) for (const [p, k] of [[0.13, 0.08], [0.08, 0.13]]) foot.box(x - p, 0.13 - k, z - 0.05, x + p, 0.13 + k, z + 0.05, BLACK, { ...s, kind: "rubber" }); // prettier-ignore
  foot.box(-0.09, 0.36, -0.09, 0.09, at[1] - b + 0.05, 0.09, C.rust, { wear: 1 });
  foot.box(-0.16, 0.36, -0.16, 0.16, 0.6, 0.16, 15, s);
  movers.push(foot, glass);
  return { name, glass, foot, at, w, h };
}
// the shape of somebody, left dark on a wall where the paint round them went pale
function eyeSoot(put, u, d, tall = 1.7, arm = 0) {
  const P = EYEDYE.pale, S = [0.12, 0.1, 0.1], s = { solid: false, rim: 0, wear: 1 }; // prettier-ignore
  put(u - 0.62, 0.17, d, u + 0.62, 2.12, d + 0.002, P, s);
  for (const [a, b, c, e, i] of [[-0.17, 0.17, -0.02, 0.86, 0], [0.02, 0.17, 0.17, 0.86, 1], [-0.21, 0.82, 0.2, 1.42, 2], [-0.1, 1.42, 0.09, 1.68, 3], [-0.29, 0.8, -0.2, 1.38, 4]]) put(u + a, b * (tall / 1.7), d + 0.002, u + c, e * (tall / 1.7), d + 0.0035 + i * 0.0004, S, s); // prettier-ignore
  arm ? put(u + 0.18, 1.22, d + 0.002, u + 0.6, 1.33, d + 0.006, S, { ...s, turn: spin(put, arm) }) : put(u + 0.2, 0.8, d + 0.002, u + 0.28, 1.38, d + 0.006, S, s);
}

// ---------- the place ----------
addPlaceSteps("eye", function* () {
  const C = EYEDYE, o = { wear: 1 }, soft = { wear: 1, solid: false }, movers = [], doors = {}, L = {}, [CX, CY] = EYEC, // prettier-ignore
    room = (n, b, a, more = {}) => Object.assign(new Room(n, b, a), more),
    amb = [0.075, 0.085, 0.125],
    light = room("light", [-900, -900, -899, -899], [0, 0, 0]), // (nobody is ever in it: the beam's own room, so it ends where its map ends)
    throat = room("throat", [0.25, -3.25, 11.75, 3.25, -1, 3.6], [0.105, 0.105, 0.145], { haze: 0.006 }),
    camp = room("camp", [0.75, 3.25, 11.75, 12.25, -1, 3.2], [0.11, 0.09, 0.095]),
    hall = room("hall", [11.75, -7.25, 53.5, 7.25, -1, 10], amb, { haze: 0.004, cell: 7, tall: 9 }),
    store = room("store", [19.75, 7.25, 26.75, 13.25, -1, 3.2], [0.08, 0.075, 0.09]),
    cold = room("cold", [26.75, -26.25, 35.25, -7.25, -1, 7.4], [0.085, 0.105, 0.15], { haze: 0.006, cell: 6 }),
    turn = room("turn", [26.75, -32.25, 35.25, -26.25, -1, 3.4], [0.08, 0.085, 0.11]),
    walk = room("walk", [35.25, -32.25, 78.75, -25.75, -1, 5.6], [0.075, 0.085, 0.13], { haze: 0.005, cell: 6 }),
    well = room("well", [43.5, -25.75, 78.75, -12.25, -16, 13.2], [0.05, 0.06, 0.1], { haze: 0.004, cell: 9 }),
    gears = room("gears", [78.75, -32.25, 88.25, -14.2, -1, 7], [0.1, 0.085, 0.085], { cell: 5 }),
    den = room("den", [78.75, -14.2, 88.25, -0.75, -1, 3.4], [0.17, 0.13, 0.115]),
    lamp = room("lamp", [53.5, -12.25, 78.75, 12.25, -1, 13.6], [0.14, 0.125, 0.145], { haze: 0.003, cell: 7, tall: 12 }),
    far = room("far", [290, -20, 330, 20, -20, 30], [0.03, 0.035, 0.05]);
  const lock = tailLock({ ship: null, tail: throat }, movers, doors), rooms = [hall, throat, lock, camp, store, cold, turn, walk, well, gears, den, lamp, far, light]; // prettier-ignore
  lock.haze = 0.002;
  const link = (a, b) => (a.sees.push(b), b.sees.push(a));
  link(lock, throat), link(throat, camp), link(throat, hall), link(camp, hall), link(hall, store), link(hall, cold), link(hall, lamp), link(cold, turn), link(turn, walk), link(walk, well), link(well, lamp), link(walk, gears), link(gears, den), link(den, lamp), link(walk, lamp);
  for (const r of [hall, throat, camp, store, cold, turn, walk, well, lamp]) r.sees.push(light); // (whose walls the beam can reach)
  yield;

  // ---- the throat: a short dark way; the plate at its end is torn, and once a turn a blade of light stands in it ----
  {
    const r = throat, h = 3.2, W = { c: C.blue, worn: 0.45, mix: 0.35 }; // prettier-ignore
    deckAndRoof(r, 0.5, -3, 11.5, 3, h, { plate: 1.3, worn: 1, c: [0.26, 0.26, 0.31], roof: [0.13, 0.13, 0.17], gone: [[4, -2]], hang: [[8, 1]] });
    const w = hullWall(r, "W", 0.5, -3, 3, h, [[-0.64, 0.64, 2.17]], { ...W, top: 2.21, plain: [[0.8, 3]] }), n = hullWall(r, "N", -3, 0.5, 11.5, h, [], W), s = hullWall(r, "S", 3, 0.5, 11.5, h, [[8.36, 9.64, 2.17]], { ...W, top: 2.21 }); // prettier-ignore
    // the wall to the long hall: thick, with one plate split from top to bottom
    const e = hullWall(r, "E", 11.5, -3, 3, h, [[0.98, 1.3, 2.9, 0.34]], { ...W, core: 0.24, plain: [[0, 2.4]] });
    for (const [z, k] of [[0.93, -0.05], [1.35, 0.06]]) r.box(11.38, 0.4, z - 0.05, 11.48, 2.86, z + 0.05, C.rust, { ...soft, turn: [k, 0.4 * Math.sign(k), 0] });
    // what the light has done here: everything on its line is pale or burnt; somebody once stood in it
    eyeSoot(w, 1.62, 0.046, 1.72, 0.5), w(0.8, 0.02, 0.04, 2.6, 0.17, 0.062, C.pale, soft);
    for (let i = 0; i < 12; i++) r.box(0.9 + i * 0.86, 0, 1.12 - 0.16 - 0.1 * hash(i), 1.66 + i * 0.86, 0.004 + 0.0004 * i, 1.12 + 0.18 + 0.12 * hash(i * 3), [0.09, 0.07, 0.065].map(v => v * (0.8 + 0.6 * hash(i * 7))), { solid: false, rim: 0, wear: 1 }); // prettier-ignore
    L.rag = new Mover("rag", r, [7.1, 2.5, 1.14]); // (a rag on a wire in the way of it: it smokes when the light comes)
    for (let i = 0; i < 5; i++) L.rag.box(-0.012 + 0.008 * (i % 2), -0.9 - 0.3 * hash(i), -0.34 + i * 0.13, 0.006 + 0.008 * (i % 2), 0, -0.215 + i * 0.13, [0.3, 0.22, 0.16].map(v => v * (0.6 + 0.6 * hash(i * 3))), { kind: "cloth", solid: false });
    movers.push(L.rag), cable(r, [7.1, 2.51, -2.95], [7.1, 2.51, 2.95], 0.04, BLACK, 0.008);
    pipeRun(r, [[0.5, 2.85, -2.7], [11.5, 2.85, -2.7]], 0.12, C.rust, { joints: 2.4 }), raidCrate(r, 1.1, -2.8, 1.2, 0.9, 0.8, C.ash), raidCrate(r, 9.6, -2.7, 1, 1, 1.05, C.rust), raidCrate(r, 4.6, 2.0, 0.9, 0.8, 0.7, C.blue);
    // strokes in the paint: whoever waited here counted
    for (let i = 0; i < 31; i++) n(3.1 + i * 0.09 + (i % 5 === 4 ? 0.02 : 0), 1.34 - (i % 5 === 4 ? 0.04 : 0), 0.046, 3.122 + i * 0.09, 1.62 + 0.04 * hash(i), 0.05, C.bone, SOFT);
    L.t1 = wallLamp(n, 8.9, 2.1, { size: 1.4, power: 14, reach: 8, c: [1, 0.48, 0.2], fail: "dip", failing: 0.4 });
    puddle(r, 5.6, -0.6, 1.3, 0.9), footDirt(r, 1.2, 0, 8.6, 1.9, 0, 8);
    doors.camp = slideDoor([r, camp], movers, 9, 3.25, { name: "camp", c: [0.5, 0.33, 0.2], bare: 17 });
  }
  yield;
  // ---- the strippers' camp: a stove, beds of packing felt, heaps of silvered glass, wet blankets over everything that faces east ----
  {
    const r = camp, h = 2.9, W = { c: [0.36, 0.3, 0.27], worn: 0.3, mix: 0.3 }; // prettier-ignore
    deckAndRoof(r, 1, 3.5, 11.5, 12, h, { plate: 1.3, worn: 1, c: [0.29, 0.26, 0.25], roof: [0.16, 0.14, 0.14] });
    const n = hullWall(r, "N", 3.5, 1, 11.5, h, [[8.36, 9.64, 2.17]], { ...W, top: 2.21 }), s = hullWall(r, "S", 12, 1, 11.5, h, [], W), w = hullWall(r, "W", 1, 3.5, 12, h, [], W), e = hullWall(r, "E", 11.5, 3.5, 12, h, [[4.86, 6.14, 2.17]], { ...W, top: 2.21 }); // prettier-ignore
    yield;
    // the stove, made of a buoy; a pot; a pipe to the roof
    for (const [a, b] of [[0.42, 0.2], [0.36, 0.33], [0.2, 0.42]]) r.box(5.6 - a, 0.14, 9.2 - b, 5.6 + a, 0.82, 9.2 + b, [0.2, 0.17, 0.17], { wear: 1, solid: a === 0.36 });
    for (const [x, z] of [[5.35, 8.95], [5.85, 8.95], [5.35, 9.45], [5.85, 9.45]]) r.box(x - 0.03, 0, z - 0.03, x + 0.03, 0.16, z + 0.03, 15, SOFT);
    r.box(5.42, 0.3, 8.76, 5.78, 0.5, 8.79, [1, 0.5, 0.16], { glow: 0.35, solid: false, lampless: true }), pipe(r, [5.6, 0.82, 9.42], [5.6, h, 9.42], 0.08, C.rust, { joints: 1 }), modelAt(r, "mug", 5.5, 0.82, 9.1, "N", { fixed: true, solid: false });
    L.stove = r.lamp(5.6, 0.55, 8.55, { power: 15, reach: 9, c: [1, 0.46, 0.16], cone: 179, dir: [0, 0.1, -1], bare: true, fail: "dip", failing: 0.3, fill: 0.5 });
    // Senn's corner: a felt screen, a bed, a cord along the wall for the hand
    for (const [x, c, q] of [[2.4, C.wine, 1], [3.5, C.ochre, 5]]) bigCloth(r, 0, x, 2.2, 7.2, 1.1, 2.0, c, q);
    r.box(1.8, 2.18, 7.17, 4.1, 2.24, 7.23, C.rust, soft), bigBunk(r, 1.15, 10.9, 0.4, CLOTHS.sand, 3), bigBunk(r, 1.15, 4.0, 0.4, CLOTHS.rust, 7), bigBunk(r, 1.15, 4.0, 1.4, CLOTHS.moss, 9);
    w(3.6, 1.05, 0.05, 11.9, 1.08, 0.08, C.bone, { kind: "cloth", solid: false });
    // what they are here for: silver scraped off the backs of mirrors, in tins; sheets of glass against the wall
    for (let i = 0; i < 7; i++) s(6.6 + i * 0.13, 0.16, 0.06 + i * 0.055, 8.4 + i * 0.13, 1.5 - 0.12 * hash(i), 0.085 + i * 0.055, C.silver.map(v => v * (0.55 + 0.3 * hash(i * 3))), { solid: i === 6, wear: 0.4 }); // prettier-ignore
    r.box(9.2, 0.7, 9.8, 11.2, 0.76, 10.7, [0.4, 0.29, 0.19], o); for (const [x, z] of [[9.3, 9.9], [11.02, 9.9], [9.3, 10.52], [11.02, 10.52]]) r.box(x, 0, z, x + 0.08, 0.7, z + 0.08, C.rust, o); // prettier-ignore
    for (let i = 0; i < 6; i++) r.box(9.4 + i * 0.28, 0.76, 10.1 + 0.2 * hash(i), 9.56 + i * 0.28, 0.9, 10.26 + 0.2 * hash(i), [C.lead, C.rust, C.silver][i % 3], soft);
    modelAt(r, "stool", 5.0, 0, 8.0, "S"), modelAt(r, "stool", 7.2, 0, 8.7, "W"), raidCrate(r, 9.6, 6.9, 1.2, 1.1, 0.9, C.ash), raidCrate(r, 1.3, 8.2, 0.9, 0.9, 0.5, C.rust);
    // goggles of smoked glass on nails: one pair is free
    for (let i = 0; i < 4; i++) { n(5.0 + i * 0.4, 1.7, 0.05, 5.02 + i * 0.4, 1.74, 0.13, RIM, SOFT); if (i < 3) for (const q of [-0.07, 0.05]) n(5.0 + i * 0.4 + q, 1.52, 0.06, 5.06 + i * 0.4 + q, 1.6, 0.11, [0.1, 0.12, 0.1], SOFT); } // prettier-ignore
    L.c1 = raidHang(r, 9.6, 8.3, 2.0, h, { power: 16, reach: 9, c: [1, 0.6, 0.3] });
    L.c2 = wallLamp(w, 6.2, 2.0, { size: 1.4, power: 11, reach: 7, c: [1, 0.5, 0.22] });
    doors.hall = slideDoorZ([r, hall], movers, 11.75, 5.5, { name: "hall", c: [0.4, 0.36, 0.33], bare: 20 });
  }
  yield;
  // ---- the long hall ----
  {
    const r = hall, h = 9.5, W = { c: [0.33, 0.32, 0.35], worn: 0.4, mix: 0.25, plate: 1.7 }; // prettier-ignore
    deckAndRoof(r, 12, -7, 53.2, 7, h, { plate: 1.75, worn: 1, c: [0.33, 0.31, 0.31], roof: [0.13, 0.13, 0.17], hang: [[25, 4], [44, -3]] });
    yield;
    const n = bigWall(r, "N", -7, 12, 53.2, h, [[27.5, 34.5, 2.75]], [[27.5, 34.5, 2.7, 6.2]], W, 11);
    yield;
    const s = bigWall(r, "S", 7, 12, 53.2, h, [[22.36, 23.64, 2.17]], [], { ...W, top: 2.21 }, 17);
    yield;
    const w = bigWall(r, "W", 12, -7, 7, h, [[4.86, 6.14, 2.17], [0.98, 1.3, 2.75, 0.34]], [], { ...W, top: 2.21 }, 23), e = bigWall(r, "E", 53.2, -7, 7, h, [[-6.9, -5.6, 2.17]], [[-5.5, 5.5, 2.76, 9.2]], { ...W, top: 2.21, plain: [[-7, 7]] }, 29); // prettier-ignore
    yield;
    // ribs like the inside of a chest; every second one carries a dead lookout's niche: a seat, a pipe to speak in, a slit that is plated over now
    for (let x = 15.6, i = 0; x < 52; x += 5.4, i++) (bigRib(r, 1, x, 7, -1, h, 5, C.bone, { thick: 0.5 }), (x > 26 && x < 36) || bigRib(r, 1, x, -7, 1, h, 5, C.bone, { thick: 0.5 }), r.box(x - 0.16, h - 0.4, -7, x + 0.16, h, 7, [0.2, 0.2, 0.25], soft)); // prettier-ignore
    yield;
    for (const [put, u] of [[n, 18.4], [n, 23.8], [n, 40], [n, 45.4], [s, 18.4], [s, 29.2], [s, 40], [s, 45.4]]) {
      put(u - 0.7, 0.16, 0.05, u + 0.7, 0.45, 0.62, C.rust, o), put(u - 0.7, 0.45, 0.05, u + 0.7, 0.52, 0.66, [0.32, 0.22, 0.17], { kind: "cloth" }), put(u - 0.7, 0.52, 0.05, u + 0.7, 1.3, 0.14, [0.3, 0.21, 0.17], { kind: "cloth", solid: false });
      put(u - 0.5, 1.52, 0.05, u + 0.5, 1.86, 0.12, C.ink, soft), put(u - 0.56, 1.46, 0.045, u + 0.56, 1.92, 0.09, C.brass, soft), put(u + 0.78, 0.9, 0.05, u + 0.86, 2.0, 0.13, C.brass, soft), put(u + 0.74, 1.3, 0.13, u + 0.9, 1.46, 0.26, C.brass, soft);
    }
    // sockets where mirrors stood, two rows down the hall: she threw her light everywhere once. Some still hold a few slivers
    for (let i = 0; i < 7; i++) for (const q of [-1, 1]) { const x = 16.5 + i * 5.4, z = q < 0 ? -6.3 : 5.9; if (x > 25 && x < 37 && q < 0) continue; if (i === 0 && q > 0) continue; if (Math.abs(x - 32.7) < 3 && q > 0) continue; r.box(x - 0.45, 0, z - 0.45, x + 0.45, 0.1, z + 0.45, 15, o), r.box(x - 0.08, 0.1, z - 0.08, x + 0.08, 1.2 + 0.6 * hash(i + q), z + 0.08, C.rust, o); for (let k = 0; k < 3; k++) hash(i * 3 + k + q) > 0.4 && r.box(x - 0.5 + k * 0.33, 1.2, z - 0.02, x - 0.24 + k * 0.33, 1.5 + 0.7 * hash(i + k * 5), z + 0.02, C.silver.map(v => v * 0.6), { ...soft, turn: [0, 0.3 * q, 0.1 * k] }); } // prettier-ignore
    yield;
    // the floor: two rails for the screens, burnt paint where the beam goes over, drums and boxes to be behind
    for (const z of [-4.9, -3.5]) r.box(13, 0, z, 47, 0.035, z + 0.1, [0.42, 0.35, 0.29], soft);
    for (let x = 13.4; x < 47; x += 1.35) r.box(x, 0, -5.05, x + 0.2, 0.022, -3.25, [0.2, 0.18, 0.18], soft);
    for (const [x, z, ww, d, hh, c, y] of [[15.4, 2.6, 1.3, 1.6, 1.15, C.ash], [18.8, -0.6, 1.2, 1.5, 1.1, C.rust], [22.6, 1.6, 1.7, 1.3, 1.15, C.blue], [22.7, 1.7, 1.1, 1.1, 0.8, C.ochre, 1.15], [26.4, 3.5, 1.2, 1.4, 1.1, C.ash], [26.2, -2.2, 1.2, 1.7, 1.15, C.rust], [34.6, -1.4, 1.4, 1.5, 1.2, C.blue], [37.6, 3.6, 1.7, 1.4, 1.15, C.ash], [40.8, -2, 1.2, 1.2, 1.9, C.rust], [43.4, 2.2, 1.5, 1.6, 1.1, C.ochre], [47.6, -1.8, 1.4, 1.4, 1.1, C.ash], [30.4, 0.8, 1.2, 1.2, 1.05, C.ochre]]) raidCrate(r, x, z, ww, d, hh, c, y); // prettier-ignore
    yield;
    // pipes under the roof, and what is left of a big sun-shade of slats that could once close the port
    for (const [z, y, rr, c] of [[-6.2, 7.6, 0.2, C.rust], [-5.7, 8.0, 0.11, STEEL], [6.2, 7.8, 0.17, C.blue]]) pipe(r, [12, y, z], [53.2, y, z], rr, c, { joints: 3 });
    for (let i = 0; i < 5; i++) r.box(52.9, 8.6 - i * 0.05, -5.5 + i * 0.1, 53.15, 8.75 - i * 0.05, 5.5, C.steel, soft); // (folded under the top edge)
    for (const z of [-5.6, 5.42]) r.box(52.85, 2.6, z, 53.25, 9.3, z + 0.18, C.brass, soft);
    r.box(52.8, 2.6, -5.6, 53.25, 2.78, 5.6, C.brass, o), r.box(52.85, 9.2, -5.6, 53.25, 9.36, 5.6, C.brass, soft);
    footDirt(r, 12.6, 5.5, 22, 4.6, 0, 9), puddle(r, 20.5, 4.4, 1.5, 1), puddle(r, 36, 0.6, 1.8, 1.2), puddle(r, 46, 4.8, 1.4, 1.2), tapedCable(r, 13, 6.2, 27, 6.2);
    eyeSoot(n, 21.1, 0.05, 1.66), eyeSoot(w, -1.4, 0.05, 1.7, -0.4), eyeSoot(w, -3.4, 0.05, 1.6, 0.6), eyeSoot(n, 38.3, 0.05, 1.75);
    // lamps the strippers hung: weak, amber, low, each behind something
    L.h1 = wallLamp(s, 13.4, 2.0, { size: 1.5, power: 7, reach: 7, c: [1, 0.48, 0.2] }), (L.h2 = wallLamp(n, 25.4, 2.0, { size: 1.5, power: 9, reach: 8, c: [1, 0.46, 0.18] })), (L.h3 = wallLamp(s, 36.6, 2.0, { size: 1.5, power: 9, reach: 8, c: [1, 0.46, 0.18] })), (L.h4 = wallLamp(n, 47.6, 2.0, { size: 1.5, power: 8, reach: 8, c: [1, 0.42, 0.16] }));
    L.h5 = wallLamp(w, 3.2, 3.6, { size: 1.8, power: 8, reach: 9, c: [0.55, 0.75, 1], fail: "start", failing: 0.4 });
    L.screens = [eyeScreen("screen0", r, movers, 14.6, -4.2, 2.6, 2.3), eyeScreen("screen1", r, movers, 24.4, 3.4, 2.4), eyeScreen("screen2", r, movers, 35.4, 2.0, 2.6), eyeScreen("screen3", r, movers, 42.2, -4.6, 2.4)];
    // the lamp Dagg sets down on the first box when hers has gone out
    L.lantern = new Mover("eyelantern", r, [16.3, 1.15, 3.8]), L.lantern.box(-0.09, 0, -0.09, 0.09, 0.05, 0.09, 15, soft), L.lantern.box(-0.07, 0.05, -0.07, 0.07, 0.24, 0.07, [1, 0.66, 0.32], { glow: 0.8, solid: false, lampless: true, noShadow: true }), L.lantern.box(-0.09, 0.24, -0.09, 0.09, 0.29, 0.09, C.rust, soft), L.lantern.box(-0.015, 0.29, -0.07, 0.015, 0.36, 0.07, 15, soft); // prettier-ignore
    L.lantern.hidden = true, movers.push(L.lantern), (L.lanternLamp = r.lamp(17.5, 2.5, 3.6, { power: 15, on: 0, reach: 8, cone: 179, c: [1, 0.62, 0.3], dir: [-0.7, -0.5, 0.6], bare: true, shadow: false, fill: 0.7 }));
    L.M1 = eyeMirror("mirror1", r, movers, [31, 2.25, 4.7]);
    doors.store = slideDoor([r, store], movers, 23, 7.25, { name: "store", c: [0.36, 0.38, 0.42], bare: 15 });
    doors.wicket = slideDoorZ([r, lamp], movers, 53.35, -6.25, { name: "wicket", c: [0.5, 0.24, 0.14], bare: 15 });
  }
  yield;
  // ---- the store: where her mirrors were silvered. So much metal that the ring hears nothing ----
  {
    const r = store, h = 2.8, W = { c: [0.34, 0.32, 0.32], worn: 0.2, mix: 0.3 }; // prettier-ignore
    deckAndRoof(r, 20, 7.5, 26.5, 13, h, { plate: 1.2, worn: 0.8, c: [0.28, 0.27, 0.29], roof: [0.16, 0.16, 0.19] });
    const n = hullWall(r, "N", 7.5, 20, 26.5, h, [[22.36, 23.64, 2.17]], { ...W, top: 2.21 }), s = hullWall(r, "S", 13, 20, 26.5, h, [], W), w = hullWall(r, "W", 20, 7.5, 13, h, [], W), e = hullWall(r, "E", 26.5, 7.5, 13, h, [], W); // prettier-ignore
    for (let i = 0; i < 12; i++) s(20.5 + i * 0.44, 0.17, 0.08 + 0.04 * (i % 3), 20.9 + i * 0.44, 1.2 + 0.9 * hash(i), 0.11 + 0.04 * (i % 3), C.silver.map(v => v * (0.6 + 0.35 * hash(i * 5))), { solid: false, wear: 0.3 });
    r.box(21.2, 0.8, 10.2, 25, 0.88, 11.1, [0.3, 0.26, 0.24], o); for (const x of [21.3, 24.8]) r.box(x, 0, 10.3, x + 0.12, 0.8, 11, C.rust, o); // prettier-ignore
    disc((...a) => r.box(...a), 22.4, 10.65, 0.38, 0.88, 0.93, C.silver, { wear: 0.2 }), modelAt(r, "bottle", 23.6, 0.88, 10.5, "N", { fixed: true, solid: false }), modelAt(r, "bottle", 23.8, 0.88, 10.8, "N", { fixed: true, solid: false });
    for (const y of [0.6, 1.2, 1.8]) w(8.2, y, 0.05, 12.6, y + 0.05, 0.42, C.rust, o);
    for (let i = 0; i < 14; i++) w(8.3 + (i % 5) * 0.8, 0.65 + 0.6 * Math.floor(i / 5), 0.1, 8.62 + (i % 5) * 0.8, 0.83 + 0.6 * Math.floor(i / 5) + 0.14 * hash(i), 0.36, [C.brass, C.lead, C.silver, C.rust][i % 4], soft);
    L.s1 = shopLamp(r, 23, 10.6, 1.8, h, { c: [1, 0.66, 0.34], power: 7, reach: 6 }), raidCrate(r, 25.2, 7.8, 1, 1.2, 0.9, C.ash);
    void [n, e];
  }
  yield;
  // ---- the frozen hall: nothing has shone here for a very long time ----
  {
    const r = cold, h = 7, W = { c: [0.33, 0.37, 0.42], worn: 0.3, mix: 0.2 }; // prettier-ignore
    deckAndRoof(r, 27, -26, 35, -7.2, h, { plate: 1.6, worn: 0.8, c: [0.3, 0.33, 0.38], roof: [0.15, 0.16, 0.21] });
    yield;
    const w = bigWall(r, "W", 27, -26, -7.2, h, [], [], W, 41), e = bigWall(r, "E", 35, -26, -7.2, h, [], [], W, 43), n = bigWall(r, "N", -26, 27, 35, h, [[30.36, 31.64, 2.17]], [], { ...W, top: 2.21, plain: [[28, 34]] }, 47), s = wallFace(r, "S", -7.2); // prettier-ignore
    s(27, 0, -0.1, 27.5, h, 0, DARK, o), s(34.5, 0, -0.1, 35, h, 0, DARK, o), s(27, 6.2, -0.1, 35, h, 0, DARK, o);
    for (const x of [27.5, 34.5]) r.box(x - 0.2, 0, -7.5, x + 0.2, 6.3, -6.9, C.bone, o);
    r.box(27.3, 6.1, -7.5, 34.7, 6.45, -6.9, C.bone, soft);
    yield;
    for (const z of [-10.6, -15, -19.4, -23.6]) (bigRib(r, 0, z, 27, 1, h, 3, C.frost.map(v => v * 0.62), { thick: 0.4 }), bigRib(r, 0, z, 35, -1, h, 3, C.frost.map(v => v * 0.62), { thick: 0.4 }));
    for (const [x, z, ww, d, hh, c] of [[28, -11.6, 1.3, 1.6, 1.15, C.lead], [32.8, -13.8, 1.4, 1.3, 1.9, C.blue], [28.4, -17.4, 1.5, 1.4, 1.2, C.blue], [32.4, -20.2, 1.4, 1.5, 1.15, C.lead], [28.2, -23.4, 1.2, 1.2, 1.1, C.ash]]) raidCrate(r, x, z, ww, d, hh, c); // prettier-ignore
    yield;
    // frost: sheets of it on the floor, up the walls, beards of ice from the beams. In four parts, so it can go
    L.frost = [0, 1, 2, 3].map(i => {
      const m = new Mover("frost" + i, r, [0, 0, 0]), z0 = -7.6 - i * 4.6, f = { solid: false, rim: 0, wear: 0.4 }; // prettier-ignore
      for (let k = 0; k < 34; k++) {
        const a = hash(i * 9.1 + k * 1.7), b = hash(i * 3.3 + k * 2.9), q = hash(k * 7.7 + i), z = z0 - b * 4.4, c = C.frost.map(v => v * (0.7 + 0.35 * q)); // prettier-ignore
        if (k < 16) for (let v = 0; v < 6; v++) { const u = hash(k * 5.1 + v * 1.9 + i), g = hash(k * 2.3 + v * 3.7), x = 27.3 + a * 6.4 + (u - 0.5) * 1.5, y = z + (g - 0.5) * 1.3, l = 0.1 + 0.42 * hash(v + k), d = 0.08 + 0.3 * hash(v * 3 + k); m.box(Math.max(27.02, x), 0.002, y, Math.min(34.98, x + l), 0.006 + 0.0011 * (k % 4) + v * 0.0017, y + d, C.frost.map(q => q * (0.36 + 0.3 * u)), f); }
        else if (k < 28) { const x = k % 2 ? 27.02 : 34.9, l = 0.5 + 1.6 * q; m.box(x, 0.1 + a * 0.5, z, x + 0.07 + k * 0.001, 0.4 + l, z + 0.3 + 0.7 * b, c, f); } // prettier-ignore
        else m.box(27.6 + a * 6.6, 6.2 - 0.9 * q, z, 27.66 + a * 6.6, 6.75, z + 0.06, c, f);
      }
      movers.push(m);
      return m;
    });
    // the end door: old, thick, and across it two bars of soft grey metal
    L.bolts = [0.86, 1.62].map((y, i) => { const m = new Mover("bolt" + i, r, [31, y, -25.9]); m.box(-0.95, -0.07, -0.03, 0.95, 0.07, 0.1, C.lead, { wear: 1, solid: false }); for (const x of [-0.8, 0.72]) m.box(x, -0.12, 0.0, x + 0.08, 0.12, 0.14, 15, soft); movers.push(m); return m; }); // prettier-ignore
    L.boltsHot = new Mover("boltsHot", r, [31, 0, -25.9]); for (const y of [0.86, 1.62]) L.boltsHot.box(-0.6, y - 0.08, -0.04, 0.6, y + 0.08, 0.11, [1, 0.36, 0.1], { glow: 0.3, solid: false, lampless: true }); L.boltsHot.hidden = true; movers.push(L.boltsHot); // prettier-ignore
    L.k1 = tubeLamp(w, -12.6, 2.6, 1.4, { power: 6, reach: 8, c: [0.55, 0.78, 1], fail: "stutter", failing: 0.4 }), (L.k2 = tubeLamp(e, -21.6, 2.6, 1.4, { power: 7, reach: 8, c: [0.55, 0.78, 1], fail: "start", failing: 0.5 })), (L.k3 = wallLamp(n, 33.4, 2.3, { size: 1.4, power: 5, reach: 6, c: [1, 0.44, 0.18] }));
    doors.bolts = slideDoor([turn, r], movers, 31, -26.25, { name: "bolts", c: [0.36, 0.4, 0.45], bare: 18, locked: true });
  }
  yield;
  // ---- the turn: a cloakroom. Lookouts left here for their watch and hung up their coats ----
  {
    const r = turn, h = 3, W = { c: [0.34, 0.33, 0.36], worn: 0.35, mix: 0.3 }; // prettier-ignore
    deckAndRoof(r, 27, -32, 35, -26.5, h, { plate: 1.3, worn: 1, c: [0.28, 0.27, 0.3], roof: [0.15, 0.15, 0.19] });
    const n = hullWall(r, "N", -32, 27, 35, h, [], W), s = hullWall(r, "S", -26.5, 27, 35, h, [[30.36, 31.64, 2.17]], { ...W, top: 2.21 }), w = hullWall(r, "W", 27, -32, -26.5, h, [], W), e = hullWall(r, "E", 35, -32, -26.5, h, [[-29.64, -28.36, 2.17]], { ...W, top: 2.21 }); // prettier-ignore
    n(27.6, 1.72, 0.05, 34.4, 1.8, 0.1, C.brass, soft);
    for (let i = 0; i < 11; i++) { const u = 27.9 + i * 0.6, c = [C.ink, C.ash, C.wine, [0.22, 0.27, 0.25]][i % 4], b = (a, y, d, x, v, q, col) => n(u + a, y, d, u + x, v, q, col, { kind: "cloth", solid: false }); if (i === 7) continue; b(-0.2, 0.5, 0.1, 0.2, 1.62, 0.2, c), b(-0.26, 0.85, 0.11, -0.15, 1.56, 0.23, c.map(v => v * 0.85)), b(0.15, 0.85, 0.11, 0.26, 1.56, 0.23, c.map(v => v * 0.85)), b(-0.1, 1.55, 0.1, 0.1, 1.72, 0.22, c.map(v => v * 0.8)), b(-0.03, 1.3, 0.2, 0.03, 1.36, 0.208, C.brass); } // (one hook is empty) // prettier-ignore
    r.box(28, 0.42, -28.1, 30, 0.48, -27.7, C.rust, o), r.box(28.1, 0, -28.05, 28.2, 0.42, -27.75, 15, o), r.box(29.8, 0, -28.05, 29.9, 0.42, -27.75, 15, o);
    L.u1 = ceilingLamp(r, 31, -29.6, h, { w: 0.9, d: 0.34, power: 24, reach: 9, c: [1, 0.56, 0.28], fail: "stutter", failing: 0.4 });
    void [s, w, e], footDirt(r, 31, -26.8, 34.6, -29, 0, 6);
    doors.walk = slideDoorZ([r, walk], movers, 35.25, -29, { name: "walk", c: [0.42, 0.36, 0.3], bare: 16 });
  }
  yield;
  // ---- the walk: a gallery open to the shaft; five doors of heat metal across it ----
  {
    const r = walk, h = 5.2, W = { c: [0.34, 0.33, 0.36], worn: 0.35, mix: 0.25, plate: 1.6 }; // prettier-ignore
    deckAndRoof(r, 35.5, -32, 78.5, -26, h, { plate: 1.5, worn: 1, c: [0.31, 0.29, 0.3], roof: [0.15, 0.15, 0.19], gone: [[41, -29]] });
    yield;
    const n = bigWall(r, "N", -32, 35.5, 78.5, h, [], [], W, 61), w = bigWall(r, "W", 35.5, -32, -26, h, [[-29.64, -28.36, 2.17]], [], { ...W, top: 2.21 }, 63), e = bigWall(r, "E", 78.5, -32, -26, h, [[-29.64, -28.36, 2.17]], [], { ...W, top: 2.21 }, 65); // prettier-ignore
    bigWall(r, "S", -26, 35.5, 44, h, [], [], W, 67);
    yield;
    // open to the shaft: a rail at the hip, pillars as thick as a man is wide, twice
    raidRail(r, 44, -26.06, 78.5, -26.06, 0), r.box(44, -0.5, -26.05, 78.5, 0, -25.75, C.steel, o), r.box(44, h - 0.5, -26.3, 78.5, h, -25.8, C.steel, o);
    L.pillars = [47, 53, 59, 65, 71, 76.6].map(x => { r.box(x - 0.6, 0, -26.75, x + 0.6, h, -25.8, C.bone, o), r.box(x - 0.72, 0, -26.85, x + 0.72, 0.3, -25.75, 15, o), r.box(x - 0.72, h - 0.55, -26.85, x + 0.72, h - 0.2, -25.75, C.rust, soft); return x; }); // prettier-ignore
    for (const x of L.pillars) for (let i = 0; i < 3; i++) r.box(x - 0.62, 1 + i * 1.1, -26.4 + 0.04 * i, x + 0.62, 1.12 + i * 1.1, -25.79, C.rust, soft);
    // the light has drawn the pillars on the back wall, in pale and dark, for ever
    for (const x of L.pillars) { const k = (x - CX) / 26.3, u = CX + k * 32; n(u - 0.72, 0.17, 0.05, u + 0.72, 4.9, 0.056, C.soot, { solid: false, rim: 0, wear: 1 }); } // prettier-ignore
    for (let i = 0; i < 40; i++) n(44.4 + i * 0.85, 0.2 + 0.1 * hash(i), 0.046, 45 + i * 0.85, 1.6 + 1.3 * hash(i * 3), 0.0475 + 0.0001 * i, C.pale.map(v => v * (0.7 + 0.3 * hash(i))), { solid: false, rim: 0, wear: 1 });
    yield;
    L.heat = [50, 56, 62, 68, 74].map((x, i) => {
      r.box(x - 0.2, 0, -32, x + 0.2, h, -31.5, 15, o), r.box(x - 0.2, 0, -26.5, x + 0.2, h, -26, 15, o), r.box(x - 0.2, 4.3, -31.5, x + 0.2, h, -26.5, C.brass, o), hazardStrip(r, x - 0.4, -31.5, x - 0.22, -26.5), hazardStrip(r, x + 0.22, -31.5, x + 0.4, -26.5);
      const m = new Mover("heat" + i, r, [x, 0, -29]);
      m.box(-0.06, 0.02, -2.48, 0.06, 2.4, 2.48, C.steel, o);
      for (let v = 0.16; v < 2.3; v += 0.27) m.box(-0.11, v, -2.45, 0.11, v + 0.15, 2.45, v % 0.54 < 0.27 ? C.brass : C.rust, soft); // (strips of two metals, one on the other)
      movers.push(m);
      return Object.assign(m, { x, k: 0, hot: 0, i, shade: [-0.1, 0, -2.5, 0.1, 2.4, 2.5] });
    });
    for (const x of [39.5, 42.6]) raidCrate(r, x, -31.7, 1.2, 1.1, 1, x > 40 ? C.ash : C.rust);
    L.g1 = wallLamp(w, -27.2, 2.4, { size: 1.5, power: 8, reach: 8, c: [1, 0.46, 0.18] }), (L.g2 = wallLamp(e, -27.2, 2.4, { size: 1.5, power: 8, reach: 8, c: [1, 0.46, 0.18] })), (L.g3 = wallLamp(n, 59, 2.5, { size: 1.2, power: 4, reach: 6, c: [1, 0.42, 0.16], fail: "dip" }));
    doors.gears = slideDoorZ([r, gears], movers, 78.75, -29, { name: "gears", c: [0.4, 0.36, 0.33], bare: 16 });
  }
  yield;
  // ---- the shaft the light falls through, from the lamp to the walk: no floor ----
  {
    const r = well, s = { wear: 1, solid: false }; // prettier-ignore
    r.box(43.5, -15.5, -26, 78.8, -15, -12, [0.05, 0.05, 0.07], { wear: 1 });
    for (const [x0, x1] of [[43.6, 44], [78.5, 78.9]]) r.box(x0, -15, -26, x1, 13, -12.2, [0.2, 0.2, 0.25], { wear: 1 });
    r.box(44, -15, -25.9, 78.5, -0.5, -25.6, [0.24, 0.23, 0.27], { wear: 1 }), r.box(44, 5.2, -26, 78.5, 13, -25.6, [0.24, 0.23, 0.27], { wear: 1 }), r.box(44, -15, -12.6, 78.5, -0.1, -12.3, [0.24, 0.23, 0.27], { wear: 1 });
    r.box(43.6, 12.8, -26, 78.8, 13.2, -12.2, [0.12, 0.12, 0.16], { wear: 1 });
    for (let i = 0; i < 6; i++) { const x = 46.5 + i * 5.8; r.box(x, -15, -25.6, x + 0.4, -0.5, -25.2, C.bone, s), r.box(x, 5.2, -25.6, x + 0.4, 12.8, -25.2, C.bone, s); for (const y of [-12, -8, -4]) i < 5 && r.box(x + 0.4, y, -25.5, x + 5.8, y + 0.2, -25.3, C.rust, s); } // prettier-ignore
    yield;
    for (const [x, z, k] of [[48, -20, 0.4], [73, -16, -0.3], [58, -23, 0.2]]) for (let i = 0; i < 3; i++) cable(r, [x + i * 0.3, 12.8, z], [x + i * 0.3 + k * 3, -15, z], 0, BLACK, 0.05);
    pipe(r, [44, 9, -24.8], [78.5, 9, -24.8], 0.4, C.rust, { joints: 3 }), pipe(r, [44, -3, -24.7], [78.5, -3, -24.7], 0.5, C.blue, { joints: 3 });
    for (let i = 0; i < 26; i++) r.box(45 + 33 * hash(i), -15, -25 + 12 * hash(i * 3), 46 + 33 * hash(i) + hash(i * 7), -14.6 + 0.8 * hash(i * 5), -24.4 + 12 * hash(i * 3), [C.rust, C.steel, C.ash][i % 3], s);
    r.lamp(61, -10, -19, { power: 16, reach: 14, c: [0.4, 0.55, 0.9], cone: 179, dir: [0, 1, 0], shadow: false, bare: true, fill: 0.4 });
  }
  yield;
  // ---- the gears: what turns her. Wheels higher than a man, with teeth, on a clock's time ----
  {
    const r = gears, h = 6.4, W = { c: [0.36, 0.3, 0.26], worn: 0.25, mix: 0.25 }; // prettier-ignore
    deckAndRoof(r, 79, -32, 88, -14.4, h, { plate: 1.4, worn: 1, c: [0.29, 0.26, 0.25], roof: [0.16, 0.14, 0.14] });
    yield;
    const n = bigWall(r, "N", -32, 79, 88, h, [], [], W, 71), e = bigWall(r, "E", 88, -32, -14.4, h, [], [], W, 73), w = bigWall(r, "W", 79, -32, -14.4, h, [[-29.64, -28.36, 2.17]], [], { ...W, top: 2.21 }, 75), s = bigWall(r, "S", -14.4, 79, 88, h, [[80.36, 81.64, 2.17]], [], { ...W, top: 2.21 }, 77); // prettier-ignore
    yield;
    L.wheels = [[86.6, 3.4, -20.5, 2.9, 26, 1], [86.75, 1.5, -25.2, 1.75, 16, -1.62], [86.6, 5.0, -16.4, 1.35, 12, -2.2]].map(([x, y, z, R, m, k], i) => {
      const g = new Mover("wheel" + i, r, [x, y, z]), c = [C.brass, C.steel, C.rust][i], q = { wear: 1, solid: false }; // prettier-ignore
      for (let j = 0; j < m; j++) { const a = (j / m) * 6.2832, l = ((R * Math.PI) / m) * 1.06; g.box(-0.16, R * 0.84 - 0.16, -l, 0.16, R * 0.84 + 0.14, l, c.map(v => v * (0.85 + 0.25 * hash(j))), { ...q, turn: [a, 0, 0], pivot: [0, 0, 0] }), g.box(-0.13, R * 0.84 + 0.1, -l * 0.45, 0.13, R, l * 0.45, c, { ...q, turn: [a, 0, 0], pivot: [0, 0, 0] }); } // prettier-ignore
      for (let j = 0; j < 6; j++) g.box(-0.07, 0, -0.11, 0.07, R * 0.8, 0.11, c.map(v => v * 0.8), { ...q, turn: [(j / 6) * 6.2832, 0, 0], pivot: [0, 0, 0] });
      for (const [a, b] of [[0.4, 0.2], [0.2, 0.4], [0.32, 0.32]]) g.box(-0.24, -a, -b, 0.24, a, b, 15, q);
      movers.push(g);
      r.box(x + 0.2, y - 0.16, z - 0.16, 88, y + 0.16, z + 0.16, 15, o);
      return Object.assign(g, { k });
    });
    // a rail so nobody loses a sleeve; the long shaft along the roof to the lamp; oil in a hundred little cups
    raidRail(r, 85.5, -31.6, 85.5, -14.8, 0), pipe(r, [79, 5.6, -16.4], [86.4, 5.6, -16.4], 0.18, WORN, { joints: 1.6 }), pipe(r, [81.2, 0, -16.2], [81.2, 5.6, -16.2], 0.12, WORN, { joints: 1.4 });
    n(79.6, 1.0, 0.05, 84.6, 1.06, 0.4, C.rust, o); for (let i = 0; i < 22; i++) n(79.7 + i * 0.22, 1.06, 0.12, 79.82 + i * 0.22, 1.16 + 0.06 * hash(i), 0.28, [C.brass, C.lead][i % 2], soft); // prettier-ignore
    // the drive: a lever, a wheel, a pin (what a hand can do to it)
    r.box(82.6, 0, -23.4, 83.9, 0.95, -22.4, C.steel, o), r.box(82.55, 0.95, -23.45, 83.95, 1.02, -22.35, 15, o);
    L.lever = new Mover("lever", r, [83.2, 1.0, -22.7]); L.lever.box(-0.03, 0, -0.03, 0.03, 0.62, 0.03, WORN, soft), L.lever.box(-0.05, 0.56, -0.05, 0.05, 0.7, 0.05, C.wine, soft), movers.push(L.lever);
    raidCrate(r, 80, -20.6, 1.3, 1.6, 1.1, C.ash), raidCrate(r, 79.4, -25.6, 1, 1.2, 1.0, C.rust), puddle(r, 83, -27, 1.4, 1), footDirt(r, 79.6, -29, 81, -15, 0, 9);
    L.w1 = raidHang(r, 82.2, -26.4, 2.9, h, { power: 18, reach: 10, c: [1, 0.56, 0.26] }), (L.w2 = raidHang(r, 82.4, -18.4, 2.9, h, { power: 18, reach: 10, c: [1, 0.56, 0.26], fail: "dip", failing: 0.3 })), (L.w3 = wallLamp(e, -24, 0.7, { size: 1.6, power: 9, reach: 7, c: [1, 0.36, 0.12], shadow: false }));
    void w, void s;
    doors.den = slideDoor([r, den], movers, 81, -14.3, { name: "den", c: [0.5, 0.33, 0.2], bare: 14, want: 0 });
  }
  yield;
  // ---- the den: it keeps house. Boots in pairs, gloves mended, eleven cups washed and set out; everything a hand's width from the next ----
  {
    const r = den, h = 3, W = { c: [0.4, 0.33, 0.28], worn: 0.1, mix: 0.2 }; // prettier-ignore
    deckAndRoof(r, 79, -14.2, 88, -1, h, { plate: 1.3, worn: 0.7, c: [0.31, 0.28, 0.26], roof: [0.19, 0.17, 0.16] });
    const n = hullWall(r, "N", -14.2, 79, 88, h, [[80.36, 81.64, 2.17]], { ...W, top: 2.21 }), s = hullWall(r, "S", -1, 79, 88, h, [], W), e = hullWall(r, "E", 88, -14.2, -1, h, [], W), w = hullWall(r, "W", 79, -14.2, -1, h, [[-5.64, -4.36, 2.17]], { ...W, top: 2.21 }); // prettier-ignore
    yield;
    r.box(83, 0.72, -9, 84.1, 0.78, -5, [0.42, 0.31, 0.21], o); for (const [x, z] of [[83.05, -8.9], [83.95, -8.9], [83.05, -5.2], [83.95, -5.2]]) r.box(x, 0, z, x + 0.1, 0.72, z + 0.1, C.rust, o); // prettier-ignore
    for (let i = 0; i < 11; i++) { const z = -8.7 + (i % 6) * 0.68 + (i > 5 ? 0.34 : 0), x = i > 5 ? 83.86 : 83.2; r.box(x - 0.06, 0.78, z - 0.06, x + 0.06, 0.88, z + 0.06, [0.5, 0.47, 0.42], soft), r.box(x - 0.045, 0.879, z - 0.045, x + 0.045, 0.8802, z + 0.045, BLACK, { solid: false, rim: 0 }); } // prettier-ignore
    for (const z of [-8.4, -7.2, -6, -5.2]) (modelAt(r, "stool", 82.6, 0, z, "E"), modelAt(r, "stool", 84.5, 0, z, "W"));
    for (let i = 0; i < 11; i++) for (const q of [0, 0.15]) e(-13.4 + i * 0.95 + q, 0.62, 0.1, -13.28 + i * 0.95 + q, 0.86, 0.38, [0.16, 0.13, 0.12], { kind: "rubber", solid: false });
    e(-13.6, 0.56, 0.05, -2.6, 0.62, 0.42, C.rust, o), e(-13.6, 1.4, 0.05, -2.6, 1.46, 0.34, C.rust, o);
    for (let i = 0; i < 11; i++) (e(-13.4 + i * 0.95, 1.46, 0.08, -13.16 + i * 0.95, 1.51, 0.3, [0.36, 0.27, 0.2], { kind: "cloth", solid: false }), e(-13.12 + i * 0.95, 1.46, 0.09, -12.9 + i * 0.95, 1.505, 0.3, [0.34, 0.26, 0.19], { kind: "cloth", solid: false }));
    // its own place: a bench with vices, its spare hands laid out by size, a moth of silver foil somebody made
    s(83.4, 0.8, 0.05, 87.6, 0.88, 0.75, [0.3, 0.27, 0.27], o), s(83.5, 0, 0.1, 83.65, 0.8, 0.7, 15, o), s(87.3, 0, 0.1, 87.45, 0.8, 0.7, 15, o);
    for (let i = 0; i < 6; i++) (s(83.8 + i * 0.5, 0.88, 0.25, 83.88 + i * 0.5, 0.92, 0.3 + 0.05 * i, C.brass, soft), [0, 1, 2].forEach(k => s(83.76 + i * 0.5 + k * 0.05, 0.88, 0.3 + 0.05 * i, 83.785 + i * 0.5 + k * 0.05, 0.91, 0.42 + 0.06 * i, WORN, soft)));
    L.d1 = shopLamp(r, 83.5, -7, 1.9, h, { c: [1, 0.68, 0.36], power: 26, reach: 10 }), (L.d2 = wallLamp(s, 85.4, 1.9, { size: 1.3, power: 18, reach: 8, c: [1, 0.5, 0.22] })), (L.d3 = wallLamp(w, -11.6, 2, { size: 1.2, power: 16, reach: 8, c: [1, 0.5, 0.22] })), (L.d4 = wallLamp(e, -8, 2.3, { size: 1.6, power: 20, reach: 9, c: [1, 0.6, 0.3], shadow: false }));
    void n;
    doors.lamp = slideDoorZ([lamp, r], movers, 78.75, -5, { name: "lamp", c: [0.62, 0.36, 0.17], bare: 12, main: 1 });
  }
  yield;
  // ---- the lamp ----
  {
    const r = lamp, h = 13, W = { c: [0.36, 0.33, 0.33], worn: 0.2, mix: 0.15, plate: 1.8 }; // prettier-ignore
    deckAndRoof(r, 54, -12, 78.5, 12, h, { plate: 1.8, worn: 1, c: [0.32, 0.29, 0.28], roof: [0.15, 0.14, 0.16] });
    yield;
    const w = bigWall(r, "W", 53.6, -12, 12, h, [[-6.9, -5.6, 2.17]], [[-5.5, 5.5, 2.76, 9.2]], { ...W, top: 2.21, plain: [[-8, 8]] }, 81);
    yield;
    const e = bigWall(r, "E", 78.5, -12, 12, h, [[-5.64, -4.36, 2.17]], [], { ...W, top: 2.21 }, 83);
    yield;
    const n = bigWall(r, "N", -12, 54, 78.5, h, [[56, 76, 2.75, 1.4]], [[56, 76, 2.7, 9.2]], W, 85), s = bigWall(r, "S", 12, 54, 78.5, h, [], [], W, 87); // prettier-ignore
    yield;
    for (const x of [59, 73]) bigRib(r, 1, x, 12, -1, h, 6, C.bone, { thick: 0.55 });
    for (const z of [-8.6, 8.6]) (bigRib(r, 0, z, 53.6, 1, h, 6, C.bone, { thick: 0.55 }), bigRib(r, 0, z, 78.5, -1, h, 6, C.bone, { thick: 0.55 }));
    for (const x of [55.9, 76]) r.box(x, 1.3, -12.3, x + 0.2, 9.3, -11.8, C.brass, soft);
    r.box(56, 1.3, -12.2, 76, 1.45, -11.7, C.brass, o), r.box(56, 9.2, -12.2, 76, 9.4, -11.8, C.brass, soft);
    yield;
    // the platform under her lamp, a stair up to it, the post she turns on
    r.box(62.5, 0, -3.5, 69.5, 2.8, 3.5, [0.22, 0.2, 0.21], o), r.box(62.3, 2.8, -3.7, 69.7, 3, 3.7, [0.33, 0.29, 0.27], { kind: "deck", wear: 1 });
    for (const [a, b, c, d] of [[62.35, 0, -3.65, 62.5], [69.5, 0, -3.65, 69.65]]) for (let i = 0; i < 5; i++) r.box(a, b + 0.2, c + 0.2 + i * 1.5, d, 2.6, c + 1.5 + i * 1.5, [C.rust, C.steel][i % 2], soft);
    for (let i = 0; i < 5; i++) r.box(62.7 + i * 1.4, 0.2, -3.65, 63.95 + i * 1.4, 2.6, -3.5, [C.steel, C.rust][i % 2], soft);
    bigStair(r, 64.7, 67.3, 7.18, -1, 3);
    for (const [a, b, c, d] of [[62.4, 3.6, 64.6, 3.6], [67.4, 3.6, 69.6, 3.6], [62.4, -3.6, 69.6, -3.6], [62.4, -3.6, 62.4, 3.6], [69.6, -3.6, 69.6, 3.6]]) raidRail(r, a, b, c, d, 3);
    for (const [R, y0, y1, m, c] of [[1.15, 3, 3.5, 16, C.steel], [0.8, 3.5, 4.9, 14, C.rust], [1.5, 4.7, 5.0, 20, C.brass]]) (bigRing(r, CX, y0, 0, R - 0.1, m, (6.5 * R) / m, y1 - y0, 0.24, i => c.map(v => v * (0.8 + 0.3 * hash(i + R))), { solid: false }), r.box(CX - R * 0.7, y0, -R * 0.7, CX + R * 0.7, y1 - 0.01, R * 0.7, C.ink, o));
    yield;
    // the rail in the roof that the keeper goes round on; stays; chains
    for (const [R, y, m, c] of [[5.5, 9.6, 40, C.rust], [5.5, 9.8, 40, 15]]) bigRing(r, CX, y, 0, R, m, (6.4 * R) / m, 0.18, y > 9.7 ? 0.5 : 0.22, c);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832 + 0.2; r.box(CX + Math.cos(a) * 5.5 - 0.06, 9.9, Math.sin(a) * 5.5 - 0.06, CX + Math.cos(a) * 5.5 + 0.06, h, Math.sin(a) * 5.5 + 0.06, 15, soft); } // prettier-ignore
    // the head: a drum with the great lens in its front. Its own zero is the middle of the lamp, the lens looks along +x
    const m = (L.head = new Mover("eyehead", r, EYEC)), q = { wear: 1, solid: false, noShadow: true };
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832; m.box(-1.9, 1.98, -0.42, 1.2, 2.2, 0.42, [0.24, 0.21, 0.21].map(v => v * (0.85 + 0.3 * hash(i))), { ...q, turn: [a, 0, 0], pivot: [0, 0, 0] }), m.box(1.1, 2.0, -0.52, 1.75, 2.62, 0.52, C.brass.map(v => v * (0.8 + 0.3 * hash(i * 3))), { ...q, turn: [a, 0, 0], pivot: [0, 0, 0] }), m.box(-2.1, 1.1, -0.36, -1.85, 2.02, 0.36, 15, { ...q, turn: [a, 0, 0], pivot: [0, 0, 0] }); } // prettier-ignore
    for (const a of [0.52, 1.57, 2.62, 3.66, 4.71, 5.76]) m.box(1.6, 0.2, -0.03, 2.02, 2.1, 0.03, C.ink, { ...q, turn: [a, 0, 0], pivot: [0, 0, 0] });
    for (const z of [-2.3, 2.3]) m.box(-0.4, -3.05, z - 0.14, 0.4, 0.4, z + 0.14, C.rust, q), m.box(-0.3, -3.1, Math.min(z, 0), 0.3, -2.85, Math.max(z, 0), C.rust, q); // prettier-ignore
    // the eyepiece: a brass pipe down from the back of it, to where a face can reach it
    m.box(-2.75, -0.18, -0.18, -2.0, 0.18, 0.18, C.brass, q), m.box(-2.85, -3.35, -0.13, -2.6, 0.18, 0.13, C.brass, q), m.box(-3.05, -3.5, -0.1, -2.62, -3.3, 0.1, C.brass, q), m.box(-3.1, -3.48, -0.07, -3.05, -3.32, 0.07, BLACK, q);
    for (const [k, on] of [["lens", 1], ["dead", 0]]) {
      const g = (L[k] = new Mover("eye" + k, r, EYEC));
      for (const [R, x, n2, gl, c] of [[0.42, 1.95, 8, 1, [1, 0.98, 0.92]], [0.95, 1.86, 14, 0.9, [1, 0.94, 0.82]], [1.45, 1.77, 20, 0.7, [1, 0.88, 0.7]], [1.9, 1.68, 26, 0.5, [1, 0.8, 0.56]]]) for (let i = 0; i < n2; i++) g.box(x - 0.1, R - 0.2, (-R * Math.PI) / n2, x, R + 0.18, (R * Math.PI) / n2, on ? c : [0.2, 0.24, 0.29].map(v => v * (0.8 + 0.4 * hash(i + R * 9))), { ...(on ? { glow: gl } : { wear: 0.2, rim: 0.25 }), solid: false, turn: [(i / n2) * 6.2832, 0, 0], pivot: [0, 0, 0], noShadow: true }); // prettier-ignore
      g.hidden = !on, movers.push(g);
    }
    movers.push(m);
    yield;
    // three screens and three small mirrors stand about; what is left of others lies along the walls
    L.guards = [eyeScreen("guard0", r, movers, 57.4, -6.4, 2.5), eyeScreen("guard1", r, movers, 74.2, 3.4, 2.5), eyeScreen("guard2", r, movers, 59.4, 9.6, 2.5)];
    L.boss = [[56.4, 1.55, 2.6], [70.8, 1.55, 9.6], [75.8, 1.55, -8.6]].map((at, i) => eyeMirror("small" + i, r, movers, at, 1.9, 2.1));
    for (const [x, z, ww, d, hh, c] of [[55, 10.2, 1.2, 1.1, 1, C.ash], [76.4, 9.6, 1.4, 1.5, 1.1, C.rust], [66, 10.4, 1.6, 1.1, 1, C.blue], [76.6, -1.6, 1.1, 1.4, 0.9, C.ash], [55, -10.6, 1.4, 1.1, 1.05, C.rust]]) raidCrate(r, x, z, ww, d, hh, c); // prettier-ignore
    for (let i = 0; i < 9; i++) s(55.6 + i * 2.4, 0.16, 0.1, 56.5 + i * 2.4, 0.9 + 0.8 * hash(i), 0.14, C.silver.map(v => v * (0.4 + 0.3 * hash(i))), { ...soft, turn: spin(s, 0.1 * (hash(i * 3) - 0.5)) });
    for (let i = 0; i < 9; i++) e(-11.4 + i * 0.1, 0.9 + 0.2 * (i % 2), 0.1, -11.35 + i * 0.1, 1.9, 0.13, C.rust, soft);
    footDirt(r, 78, -5, 70, -7, 0, 7), footDirt(r, 66, 8, 58, 8, 0, 7);
    L.l1 = wallLamp(w, -9.8, 2.2, { size: 1.6, power: 22, reach: 12, c: [1, 0.46, 0.18] }), (L.l2 = wallLamp(e, 6, 2.2, { size: 1.6, power: 22, reach: 12, c: [1, 0.46, 0.18] })), (L.l3 = wallLamp(s, 62, 2.2, { size: 1.6, power: 22, reach: 12, c: [1, 0.46, 0.18] }));
    L.keep = r.lamp(CX, 6, 0, { power: 14, reach: 8, cone: 179, c: [1, 0.5, 0.18], shadow: false, bare: true, dir: [0, -1, 0] }); // (the keeper's own small light)
  }
  yield;
  yield* eyeKeeperMesh(lamp, movers, L);
  yield* eyeFarRoom(far, movers, L);
  // ---- the beam, its brother off a mirror, and the light that comes back off what it hits ----
  const strong = { reach: 110, power: 5.2, c: [1, 0.74, 0.42], pure: true, cone: 1, fill: 0, shadow: true, dir: [1, 0, 0], on: 0, beam: b => eyeBall(L.beam, b) };
  L.beam = light.lamp(...EYEC, { ...strong, thick: 0.022 });
  L.back = light.lamp(31, 2, 4, { ...strong, power: 4.2, beam: b => eyeBall(L.back, b), thick: 0.034 });
  L.bounce = Object.fromEntries([throat, hall, cold, walk, well, lamp].map(r => { const b = r.bounds; return [r.name, r.lamp((b[0] + b[2]) / 2, 2, (b[1] + b[3]) / 2, { reach: 30, power: 60, c: [1, 0.78, 0.5], pure: true, cone: 179, bare: true, shadow: false, fill: 0.55, first: true, on: 0 })]; })); // prettier-ignore
  const sky = yield* eyeSkySteps();
  const P = {
    name: "The Long Look",
    rooms, movers, doors, L,
    beams: [L.beam, L.back],
    uses: [],
    spawn: [-1.5, 0, 0],
    spots: {},
    space: sky,
    nav: [0, -33, 89, 14],
    shout: 10,
    ground: () => 0,
    steams: [{ at: [31.2, 0.1, -28], r: 0.01 }],
    guns: ["tack"],
    foes: [],
    notice: (f, d) => eyeNotice(f, d),
    again: () => eyeAgain(),
    ready: () => eyeReady(),
    tick: dt => eyeTick(dt),
    eyeRoom: () => (EYEX.view ? far : null),
  }; // prettier-ignore
  fightReady(P);
  return P;
});

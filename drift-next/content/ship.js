// ===== your ship: an old courier, forty years of repairs. The helm in front, the hold where you live behind it. Bow to the east. Metres =====
//   x -6.2 .. -0.2  the hold (z -2.1..2.1, 2.4 high): bunk in the stern, stove and table to the south, the side hatch (z 2.2), a slot of window north
//   x 0 .. 2.9      the helm (z -1.6..1.6, 2.15 high): the seat at (1.02, 0), sticks at (1.8, 0.25) and (1.8, -0.25), one wide window all round
// Space stands behind the glass (js/30-space.js). The same ship is the place "ship" (you walk) and "flight" (you sit, and they come).
const HELM_EYE = [1.2, 1.31, 0], // the pilot's eyes
  HELM_STICK = [1.8, 0.75, 0.25],
  HELM_LEVER = [1.8, 0.75, -0.25],
  GLASS_LEAN = 0.503, // how far the front glass leans back (radians)
  GLASS_FOOT = [2.9, 0.79, 0], // the middle of its lower edge
  RADAR = { at: [2.3, 0.99, 0], r: 0.165, tilt: 0.3 }; // the picture that floats over the desk
// a small plant in a food tin, its foot at (x, y, z)
function shipPlant(r, x, y, z) {
  const o = { solid: false, noShadow: true };
  r.box(x - 0.045, y, z - 0.045, x + 0.045, y + 0.1, z + 0.045, [0.62, 0.36, 0.2], { ...o, wear: 1 });
  r.box(x - 0.038, y + 0.1, z - 0.038, x + 0.038, y + 0.104, z + 0.038, [0.16, 0.11, 0.08], o);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, l = 0.09 + 0.05 * hash(i + 3), c = [0.24 + 0.08 * hash(i), 0.5 + 0.1 * hash(i + 9), 0.22]; // prettier-ignore
    r.box(x - 0.004, y + 0.1, z - 0.004, x + 0.004, y + 0.1 + l, z + 0.004, c, { ...o, turn: [Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5], pivot: [x, y + 0.1, z] });
    r.box(x - 0.018, y + 0.09 + l, z - 0.018, x + 0.018, y + 0.1 + l, z + 0.018, c, { ...o, turn: [Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5], pivot: [x, y + 0.1, z] });
  }
}
// a crack in the front glass round (u right of the middle, v up along the glass from its foot), `size` long; hidden until she is hit
function glassCrack(room, u, v, size, seed) {
  const m = new Mover("crack", room, GLASS_FOOT),
    s = Math.sin(GLASS_LEAN), c = Math.cos(GLASS_LEAN), // prettier-ignore
    line = (x0, y0, x1, y1, w, b) => {
      const l = Math.hypot(x1 - x0, y1 - y0) / 2, x = (x0 + x1) / 2, y = (y0 + y1) / 2; // prettier-ignore
      m.box(x - l, y - w, 0.012, x + l, y + w, 0.0135, [0.62 * b, 0.7 * b, 0.78 * b], { glow: 0.03, lampless: true, solid: false, noShadow: true, turn: [0, 0, Math.atan2(y1 - y0, x1 - x0)] }); // prettier-ignore
    },
    rays = 9;
  for (let i = 0; i < rays; i++) {
    let a = ((i + hash(seed + i) * 0.7) / rays) * Math.PI * 2, x = u, y = v, r = size * (0.45 + 0.75 * hash(seed * 3 + i)); // prettier-ignore
    for (let k = 0; k < 4; k++) {
      const l = r * 0.3,
        X = x + Math.cos(a) * l,
        Y = y + Math.sin(a) * l;
      if (Math.abs(X) > 1.5 || Y < 0.02 || Y > 1.3) break;
      line(x, y, X, Y, 0.0015 - k * 0.0002, 0.75 - k * 0.15);
      if (k === 1 || (k === 2 && i % 2)) { const b = a + 1.5 + hash(i + k) * 0.5; line(X, Y, X + Math.cos(b) * l * 0.8, Y + Math.sin(b) * l * 0.8, 0.0008, 0.4); } // prettier-ignore
      x = X;
      y = Y;
      a += (hash(seed + i * 5 + k) - 0.5) * 0.7;
    }
  }
  m.mat = new Float32Array([0, 0, 1, 0, -s, c, 0, 0, -c, -s, 0, 0, ...GLASS_FOOT, 1]);
  Object.assign(m, { hidden: true, fx: true });
  return m;
}
// the whole ship as a place. o: what `flight` changes
const shipPlace = (o = {}) => runAll(shipSteps(o));
// the same, made a little at a time (17-world makes it while you walk toward her)
function* shipSteps(o = {}) {
  let lock, crawl;
  const movers = [],
    ticks = [],
    WARM = [1, 0.68, 0.38],
    helm = new Room("helm", [-0.1, -1.6, 2.9, 1.6], [0.034, 0.04, 0.075]),
    hold = new Room("hold", [-6.2, -2.2, -0.1, 2.2], [0.04, 0.045, 0.08]),
    W = [0.34, 0.33, 0.36],
    S = { solid: false };
  helm.sees.push(hold);
  hold.sees.push(helm);
  helm.haze = 0.001;
  // ---- the helm: one wide window from wall to wall on frames a finger thick; what holds her together below it is dark and worn ----
  {
    const r = helm,
      H = 2.15,
      th = GLASS_LEAN,
      INK = [0.15, 0.16, 0.22],
      SLATE = [0.24, 0.245, 0.31],
      BRASS = [0.62, 0.42, 0.2],
      line = (x0, y0, z0, x1, y1, z1, c, g = 0.05, q = {}) => r.box(x0, y0, z0, x1, y1, z1, c, { glow: g, solid: false, lampless: true, ...q });
    deckAndRoof(r, 0, -1.6, 2.3, 1.6, H, { plate: 1.1, worn: 0.6, c: [0.2, 0.2, 0.26] });
    r.box(2.3, -0.3, -1.7, 3.05, -0.01, 1.7, INK);
    for (const [side, z] of [["N", -1.6], ["S", 1.6]]) { // prettier-ignore
      const q = Math.sign(z);
      hullWall(r, side, z, 0, 0.46, H, [], { top: 1.93, core: 0.12, plate: 1, c: SLATE, mix: 0.2, worn: 0.3 });
      const flat = (x0, y0, x1, y1, d, c, o2 = {}) => r.box(x0, y0, q > 0 ? z - d : z - 0.14, x1, y1, q > 0 ? z + 0.14 : z + d, c, { wear: 0.6, ...o2 });
      for (const [a, b] of [[0.46, 1.26], [1.275, 2.1], [2.115, 2.96]]) flat(a, -0.1, b, 0.74, 0.01, SLATE); // prettier-ignore
      flat(0.46, 0.742, 2.98, GLASS_FOOT[1], 0.05, INK, { wear: 0.9 });
      flat(0.46, 1.98, 2.297, 2.17, 0.03, INK, { wear: 0.8 });
      flat(0.46, GLASS_FOOT[1], 0.5, 1.98, 0.035, INK, { wear: 0.9 });
      flat(1.575, GLASS_FOOT[1], 1.59, 1.98, 0.012, INK, { wear: 1, solid: false }); // (one thin rib)
      r.box(0.5, GLASS_FOOT[1], z + q * 0.05 - 0.004, 2.9, 1.98, z + q * 0.05 + 0.004, [0.3, 0.36, 0.42], { kind: "glass", wear: 0.4 });
      line(0.52, GLASS_FOOT[1] - 0.012, z - q * 0.0545 - 0.002, 2.8, GLASS_FOOT[1] - 0.006, z - q * 0.0545 + 0.002, [0.3, 0.75, 0.85], 0.03);
      // her cannons, out there
      r.box(2.6, 0.3, 1.62 * q - 0.1, 3.5, 0.54, 1.62 * q + 0.1, [0.3, 0.28, 0.3], { wear: 1 });
      r.box(3.05, 0.34, 1.1 * q, 3.3, 0.48, 1.6 * q, INK, { wear: 1 });
      r.box(3.5, 0.39, 1.62 * q - 0.04, 4.75, 0.47, 1.62 * q + 0.04, [0.2, 0.2, 0.25], { wear: 1 });
      r.box(4.62, 0.36, 1.62 * q - 0.065, 4.84, 0.5, 1.62 * q + 0.065, BRASS, { wear: 1 });
    }
    hullWall(r, "W", 0, -1.6, 1.6, H, [[-0.52, 0.52, 1.98]], { top: 1.93, core: 0.1, plate: 1, c: SLATE, mix: 0.2, worn: 0.35 });
    // the front: a low wall, a sill, two corner blades, a header
    r.box(2.86, -0.1, -1.6, 2.976, 0.76, 1.6, DARK);
    r.box(2.82, 0.745, -1.565, 2.97, GLASS_FOOT[1] - 0.002, 1.565, INK, { wear: 1 });
    r.box(2.16, 1.985, -1.565, 2.34, 2.165, 1.565, INK, { wear: 1 });
    line(2.157, 2.0, -1.5, 2.16, 2.006, 1.5, [1, 0.6, 0.25], 0.03);
    const lean = (z, w, d, c, o2 = {}) => r.box(2.57 - d, 1.4 - 0.69, z - w, 2.57 + d, 1.4 + 0.69, z + w, c, { solid: false, turn: [0, 0, th], ...o2 });
    for (const q of [-1, 1]) {
      lean(q * 1.6, 0.022, 0.036, INK, { wear: 1 });
      lean(q * 1.572, 0.003, 0.003, [0.35, 0.85, 0.95], { glow: 0.03, lampless: true });
    }
    // her prow, out there: a pale blade between two dark cheeks
    r.box(2.97, 0.3, -0.62, 4.5, 0.42, 0.62, INK, { wear: 1 });
    for (const q of [-1, 1]) r.box(3.0, 0.4, q * 0.46 - 0.26, 4.5, 0.56, q * 0.46 + 0.26, q > 0 ? [0.36, 0.34, 0.36] : [0.44, 0.25, 0.15], { wear: 1, turn: [q * 0.16, 0, -0.06] });
    r.box(3.0, 0.5, -0.1, 7.2, 0.62, 0.1, [0.6, 0.55, 0.46], { wear: 1, turn: [0, 0, -0.05], pivot: [3, 0.55, 0] });
    // ---- the desk: three leaves of black glass, lit from inside, on a dark plinth (the leaves themselves are movers, below) ----
    r.box(2.3, 0, -1.55, 2.86, 0.645, 1.55, INK, { wear: 0.5 });
    r.box(2.24, 0, -1.5, 2.3, 0.09, 1.5, BRASS, { wear: 1 });
    for (const z of [-1.12, -0.56, 0, 0.56, 1.12]) r.box(2.285, 0.12, z - 0.004, 2.302, 0.58, z + 0.004, BRASS, { wear: 1, solid: false });
    // your controls grow out of two thin arms; pedals; the seat
    for (const p of [HELM_STICK, HELM_LEVER]) {
      r.box(p[0] - 0.02, 0.665, p[2] - 0.02, 2.36, 0.69, p[2] + 0.02, INK, { wear: 1 });
      r.box(p[0] + 0.02, 0.6905, p[2] - 0.002, 2.24, 0.693, p[2] + 0.002, [0.35, 0.85, 0.95], { glow: 0.03, solid: false, lampless: true });
      r.box(p[0] - 0.034, 0.66, p[2] - 0.034, p[0] + 0.034, 0.7, p[2] + 0.034, BRASS, { wear: 1, solid: false });
      r.box(p[0] - 0.02, 0.7, p[2] - 0.02, p[0] + 0.02, 0.75, p[2] + 0.02, BLACK, { kind: "rubber", solid: false });
      r.box(1.9, 0.02, p[2] * 0.6 - 0.06, 1.93, 0.24, p[2] * 0.6 + 0.06, [0.4, 0.38, 0.38], { turn: [0, 0, -0.5], wear: 1, solid: false }); // prettier-ignore
      r.box(1.9, 0, p[2] * 0.6 - 0.015, 2.3, 0.05, p[2] * 0.6 + 0.015, 15, S);
    }
    r.box(0.86, 0, -0.1, 1.12, 0.34, 0.1, INK, { wear: 0.9 });
    r.box(0.62, 0.34, -0.245, 1.26, 0.4, 0.245, SLATE, { wear: 0.9 });
    r.box(0.78, 0.4, -0.235, 1.25, 0.475, 0.235, [0.3, 0.17, 0.12], { kind: "cloth" });
    r.box(0.64, 0.42, -0.2, 0.75, 1.3, 0.2, [0.28, 0.16, 0.12], { kind: "cloth", turn: [0, 0, 0.1] });
    r.box(0.59, 0.3, -0.21, 0.65, 1.36, 0.21, SLATE, { wear: 1, turn: [0, 0, 0.1] });
    for (const q of [-1, 1]) (r.box(0.62, 0.62, q * 0.225 - 0.022, 0.8, 1.3, q * 0.225 + 0.022, INK, { wear: 1, turn: [0, 0, 0.1] }), line(0.575, 0.6, q * 0.12 - 0.003, 0.586, 1.24, q * 0.12 + 0.003, [1, 0.6, 0.25], 0.035, { turn: [0, 0, 0.1], pivot: [0.62, 0.83, 0] })); // prettier-ignore
    // your old coat hangs over its back, a sleeve down on each side: the first thing you see of the helm from the hold
    const coat = { kind: "cloth", solid: false, turn: [0, 0, 0.1] }, wool = [0.2, 0.17, 0.19]; // prettier-ignore
    r.box(0.555, 0.78, -0.17, 0.586, 1.33, 0.17, wool, coat);
    r.box(0.56, 1.33, -0.15, 0.6, 1.372, 0.15, wool, coat); // (its collar, over the seat's edge)
    r.box(0.55, 0.8, -0.004, 0.556, 1.3, 0.004, [0.1, 0.09, 0.11], coat);
    r.box(0.548, 0.86, 0.05, 0.557, 0.96, 0.13, [0.42, 0.22, 0.12], coat);
    for (const q of [-1, 1]) r.box(0.55, 0.7, q * 0.2 - 0.035, 0.6, 1.3, q * 0.2 + 0.035, [0.17, 0.145, 0.165], coat);
    // a seat that folds out of the wall beside you, for who comes along
    r.box(1.2, 0.42, -1.44, 1.64, 0.47, -0.98, [0.3, 0.17, 0.12], { kind: "cloth", turn: [0, -0.75, 0], pivot: [1.42, 0.45, -1.2] });
    r.box(1.18, 0.37, -1.46, 1.66, 0.42, -0.96, INK, { wear: 1, turn: [0, -0.75, 0], pivot: [1.42, 0.45, -1.2] });
    r.box(1.36, 0.0, -1.5, 1.46, 0.38, -1.4, BRASS, { wear: 1 });
    // over your head: thin rays of brass that run from above the seat to the window, a small lamp at the foot of each
    for (let i = -4; i <= 4; i++) {
      r.box(0.95, 2.125, -0.006, 2.2, 2.148, 0.006, BRASS, { wear: 1, solid: false, turn: [0, -i * 0.155, 0], pivot: [0.6, 2.13, 0] });
      line(0.93, 2.119, -0.01, 0.95, 2.13, 0.01, i % 3 === 1 ? [0.12, 0.1, 0.1] : [1, 0.62, 0.28], i % 3 === 1 ? 0 : 0.09, { turn: [0, -i * 0.155, 0], pivot: [0.6, 2.13, 0] });
    }
    r.box(1.9, 2.0995, 0.8, 2.02, 2.15, 1.24, INK, { wear: 1, solid: false }); // (what a loose plate hangs from)
    pipe(r, [0, 2.06, -1.42], [2, 2.06, -1.42], 0.03, [0.42, 0.24, 0.16], { joints: 1.1 });
    pipe(r, [0, 2.07, 1.46], [2, 2.07, 1.46], 0.025, [0.2, 0.32, 0.35], { joints: 0.9 });
    tapedCable(r, 0.05, 0.75, 2.05, 0.9);
  }
  yield;
  // ---- the lights of the helm ----
  const cabin = ceilingLamp(helm, 0.42, 0, 2.15, { w: 0.3, d: 0.1, power: 1.2, reach: 3.6, c: WARM, fill: 0.2, fail: "dip", failing: 0.3 }),
    // the light she has in her berth, and only there (js/34-depart.js)
    berth = helm.lamp(0.75, 1.95, 0.1, { bare: true, shadow: false, on: 0, rank: 12, dir: [0.1, -1, 0], power: 4.5, reach: 4.4, cone: 160, c: [1, 0.72, 0.42], fill: 0.4 }),
    // a small warm lamp over the seat beside you
    side = helm.lamp(1.8, 1.9, -0.95, { bare: true, shadow: false, dir: [-0.35, -0.9, -0.25], power: 1.5, reach: 2.2, cone: 110, c: [1, 0.66, 0.36], fill: 0.25 }),
    // out of the desk: warm on your hands from the sides, cold from the bowl between them
    desk = helm.lamp(2.2, 0.98, 0, { bare: true, shadow: false, dir: [-0.75, -0.35, 0], power: 2.4, reach: 1.6, c: [1, 0.62, 0.3], fill: 0.6 }),
    bowl = helm.lamp(2.36, 0.8, 0, { bare: true, shadow: false, dir: [-0.6, 0.8, 0], power: 1.1, reach: 1.6, c: [0.3, 0.8, 1], fill: 0.6 }),
    // the light from outside: it swings round the ship as she turns (31-flight moves it)
    sun = helm.lamp(4.4, 2.2, -1.2, { bare: true, pure: true, shadow: true, dir: [-0.9, -0.3, 0.3], power: 60, reach: 9.5, cone: 70, c: [1, 0.7, 0.42], fill: 0.02 }), // prettier-ignore
    redBox = helm.box(1.52, 2.0, -0.82, 1.68, 2.1, -0.66, [1, 0.22, 0.1], { glow: 0.4, solid: false }),
    red = helm.lamp(1.6, 1.97, -0.74, { face: redBox, on: 0, shadow: false, pure: true, power: 2.6, reach: 4.2, c: [1, 0.13, 0.06], fill: 0.5 }), // prettier-ignore
    burst = helm.lamp(2.0, 1.1, -0.9, { bare: true, shadow: false, pure: true, on: 0, power: 3.4, reach: 3.6, c: [1, 0.6, 0.25], fill: 0.4 }); // sparks and hits
  helm.box(1.48, 2.09, -0.86, 1.72, 2.12, -0.62, 15, S);
  yield;
  // ---- the hold ----
  {
    const r = hold,
      H = 2.4;
    deckAndRoof(r, -6.2, -2.1, -0.2, 2.1, H, { plate: 1.05, worn: 0.8, gone: [[-4.6, 1.2]], hang: [[-1.4, -1.4]] });
    const wall = { top: 2.12, core: 0.1, plate: 1.15, mix: 0.3, worn: 0.4 },
      n = hullWall(r, "N", -2.1, -6.2, -0.2, H, [[-2.75, -1.95, 1.72, 1.24], [CRAWL.x0, CRAWL.x1, CRAWL.top]], { ...wall, c: [0.38, 0.33, 0.31], plain: [[-4.4, -2.9]] }),
      s = hullWall(r, "S", 2.1, -6.2, -0.2, H, [[-3.94, -2.66, 2.17]], { ...wall, c: W, plain: [[-2.4, -0.4], [-6, -4.6]] }), // prettier-ignore
      w = hullWall(r, "W", -6.2, -2.1, 2.1, H, [], { ...wall, c: [0.36, 0.33, 0.33], plain: [[-2.1, 2.1]] }),
      e = hullWall(r, "E", -0.2, -2.1, 2.1, H, [[-0.52, 0.52, 1.98]], { ...wall, c: W });
    windowSlot(n, -2.35, 1.24, 1.72, 0.8, true);
    n(-2.75, 1.24, -0.118, -1.95, 1.72, -0.108, [0.26, 0.32, 0.38], { kind: "glass", wear: 0.6 });
    // the frame of the way to the helm, a lamp's width thick
    for (const z of [-0.555, 0.511]) (r.box(-0.263, 0, z, 0.063, 1.99, z + 0.044, 15, { wear: 1 }), r.box(-0.27, 0.02, z - 0.02, -0.25, 2.013, z + 0.06, [0.6, 0.32, 0.16], { wear: 1, solid: false })); // prettier-ignore
    r.box(-0.26, 1.96, -0.56, 0.06, 2.02, 0.56, 15, { wear: 1, solid: false });
    r.box(-0.3, 0, -0.52, 0.1, 0.012, 0.52, [0.5, 0.36, 0.2], { kind: "hazard", solid: false });
    for (const x of [-1.9, -4.1]) (wallRib(n, x, H, { dark: true }), x < -4 && wallRib(s, x - 0.3, H, { dark: true }), roofBeam(r, x + 0.004, -2.0, 2.0, H));
    // the side hatch
    const hatch = slideDoor([hold], movers, -3.3, 2.303, { name: "hatch", main: true, locked: true, c: [0.72, 0.42, 0.14] });
    hatch.fixed = true;
    // (a real airlock round it, and a hole a runner needs: js/39b-fall.js)
    hatchDress(hatch, hold, movers);
    lock = lockRoom(hold, movers);
    lock.lamp.rank = 30; // (the ambush has flashes and torches all round it, out most of the time: without this her lock was black for good)
    ticks.push(lock.door.tick);
    crawl = crawlBuild(hold, movers);
    wallLamp(s, -2.38, 1.86, { c: [1, 0.35, 0.15], power: 0.8, reach: 2.6 });
    // the stern: the drive behind its bulkhead, warm through the bars; your bunk
    w(0.35, 0.185, 0, 1.75, 1.7, 0.07, [0.25, 0.24, 0.28], { wear: 1 });
    w(0.5, 0.42, 0.07, 1.6, 1.5, 0.075, BLACK, { solid: false, rim: 0 });
    for (let i = 0; i < 5; i++) w(0.54, 0.5 + i * 0.2, 0.075, 1.56, 0.54 + i * 0.2, 0.08, [1, 0.42, 0.14], { glow: 0.07, solid: false, lampless: true });
    for (let i = 0; i < 9; i++) w(0.53 + i * 0.125, 0.4, 0.08, 0.565 + i * 0.125, 1.52, 0.11, [0.3, 0.28, 0.3], { wear: 1, solid: false });
    const drive = r.lamp(-6.0, 1.0, 1.05, { bare: true, shadow: false, dir: [1, 0, 0], power: 1.3, reach: 3.6, c: [1, 0.45, 0.16], fill: 0.4 });
    let t = 0;
    ticks.push(dt => ((t += dt), (drive.on = 0.82 + 0.1 * Math.sin(t * 1.7) + 0.08 * Math.sin(t * 2.9))));
    modelAt(r, "bed", -6.15, 0, -1.56, "W", { cloth: "rust", thin: true, mended: true });
    modelAt(r, "shelf", -5.2, 1.42, -2.054, "N", { seed: 12 });
    modelAt(r, "boots", -4.62, 0, -1.95, "N");
    pipeRun(r, [[-6.14, 2.2, 1.95], [-0.24, 2.2, 1.95]], 0.05, [0.34, 0.33, 0.37], { joints: 1.6 }); // prettier-ignore
    pipeRun(r, [[-6.14, 2.31, -1.9], [-0.24, 2.31, -1.9]], 0.04, [0.42, 0.22, 0.14], { joints: 2.1 }); // prettier-ignore
    yield;
    // the galley side: bench, stove, jugs
    modelAt(r, "potStove", -5.7, 0, 2.05, "S");
    modelAt(r, "jugs", -4.8, 0, 2.03, "S");
    modelAt(r, "shelf", -5.35, 1.45, 2.054, "S", { things: "tins", seed: 7 });
    // the work side: a bench with tools and a lamp, parts for repairs
    modelAt(r, "bench", -1.35, 0, 2.05, "S", { w: 1.5 });
    modelAt(r, "tools", -1.55, 0.74, 1.8, "S");
    modelAt(r, "cellRow", -0.95, 0.74, 2.0, "S", { n: 5, lit: 2 });
    modelAt(r, "deskLamp", -1.95, 0.74, 1.95, "S");
    r.lamp(-1.95, 1.08, 1.75, { power: 1.7, reach: 2.8, cone: 130, c: [1, 0.72, 0.4], face: r.list[r.list.length - 1] });
    modelAt(r, "stool", -1.4, 0, 1.0, "S");
    // cargo, strapped down
    modelAt(r, "cargoBox", -3.55, 0, -2.05, "N", { scale: 0.62 });
    modelAt(r, "packCrate", -3.5, 0.9, -1.95, "N");
    modelAt(r, "packCrate", -2.75, 0, -1.95, "N");
    modelAt(r, "packCrate", -2.32, 0, -1.97, "N", { yaw: 0.08 });
    for (const z of [-1.66]) (r.box(-4.05, 0.42, z + 0.46, -3.02, 0.47, z + 0.475, [0.42, 0.36, 0.22], { kind: "cloth", solid: false })); // prettier-ignore
    modelAt(r, "hooks", -1.0, 1.72, -2.054, "N", { cloth: "moss" });
    modelAt(r, "bin", -0.55, 0, -1.8, "N");
    // what says whose she is: a mug by the tools, a green thing kept alive in a tin by the one window, a second mug on a hook by the way to the helm
    modelAt(r, "mug", -0.62, 0.74, 1.78, "S");
    shipPlant(r, -2.02, 1.235, -1.99);
    r.box(-0.32, 1.5, 0.78, -0.27, 1.515, 0.79, [0.62, 0.42, 0.2], { wear: 1, solid: false });
    modelAt(r, "mug", -0.325, 1.405, 0.785, "E");
    modelAt(r, "bucket", -4.55, 0, 1.15, "N", { c: [0.36, 0.33, 0.32] });
    ticks.push(drip([-4.55, 2.33, 1.2], 0.22, r, 4.2));
    floorGrate(r, -5.4, -0.35, -4.5, 0.35);
    tapedCable(r, -2.0, 0.62, -0.3, 0.7);
    ceilingLamp(r, -2.95, 0, H, { w: 0.6, d: 0.3, power: 3.6, reach: 6, fill: 0.24, c: WARM, fail: "stutter", failing: 0.25 });
    wallLamp(n, -5.95, 1.5, { power: 1.5, reach: 3, fill: 0.35 });
  }
  yield;
  // ---- the controls: a stick, a lever, and the faces of the desk ----
  const part = (name, at, room = helm) => {
      const m = new Mover(name, room, at);
      m.mat = matMove(...at);
      movers.push(m);
      return m;
    },
    glow = (m, x0, y0, z0, x1, y1, z1, c, g = 0.045) => m.box(x0, y0, z0, x1, y1, z1, c, { glow: g, solid: false, lampless: true }),
    stick = part("stick", HELM_STICK),
    lever = part("lever", HELM_LEVER);
  for (const m of [stick, lever]) {
    m.box(-0.011, 0, -0.011, 0.011, 0.13, 0.011, [0.62, 0.42, 0.2], S);
    m.box(-0.022, 0.12, -0.018, 0.02, 0.25, 0.018, [0.08, 0.085, 0.12], { kind: "rubber", solid: false });
    m.box(-0.018, 0.12, -0.022, 0.016, 0.25, 0.022, [0.08, 0.085, 0.12], { kind: "rubber", solid: false });
    m.box(-0.024, 0.25, -0.022, 0.024, 0.262, 0.022, [0.62, 0.42, 0.2], { solid: false, wear: 1 });
    glow(m, -0.012, 0.262, -0.012, 0.012, 0.285, 0.012, m === stick ? [1, 0.42, 0.15] : [0.35, 0.85, 0.95], 0.09);
  }
  // the desk's three leaves. Each lies in its own frame: x up its slope, z across it, y out of the glass
  const leaf = (x, y, z, yaw, tilt, w) => {
      const m = part("leaf", [x, y, z]);
      spacePose(m.mat, x, y, z, yaw, tilt, 0);
      m.box(0, -0.05, -w, 0.5, 0, w, [0.07, 0.08, 0.125], { kind: "rubber", solid: false });
      m.box(-0.016, -0.055, -w - 0.01, 0, 0.004, w + 0.01, [0.62, 0.42, 0.2], { wear: 1, solid: false });
      return m;
    },
    on = (l, name) => Object.assign(part(name, [l.mat[12], l.mat[13], l.mat[14]]), { mat: Float32Array.from(l.mat), fx: true }),
    dots = (m, x, z0, z1, n, c, g = 0.05, s = 0.0035) => { for (let i = 0; i < n; i++) { const z = lerp(z0, z1, n > 1 ? i / (n - 1) : 0); glow(m, x - s, 0, z - s, x + s, 0.0025, z + s, c, g); } }, // prettier-ignore
    CY = [0.3, 0.85, 0.95],
    AM = [1, 0.62, 0.26],
    mid = leaf(2.24, 0.66, 0, 0, 0.3, 0.52),
    left = leaf(2.2, 0.66, -1.06, -0.32, 0.3, 0.5),
    right = leaf(2.2, 0.66, 1.06, 0.32, 0.3, 0.5);
  // left leaf: five plates of light (your hull), the shield's line under them; right leaf: what the drive has left. Round them rows of points
  // nobody has read for a long time: only light, no writing
  const plates = [0, 1, 2, 3, 4].map(i => {
      const m = on(left, "plate");
      glow(m, 0.222, 0, -0.3 + i * 0.125, 0.262, 0.003, -0.2 + i * 0.125, AM);
      return m;
    }),
    shield = on(left, "shield"),
    power = on(right, "power"),
    dish = part("dish", RADAR.at);
  glow(shield, 0.155, 0, -0.3, 0.168, 0.003, 0.3, CY);
  for (let i = 0; i < 16; i++) glow(power, 0.222, 0, -0.32 + i * 0.04, 0.262, 0.003, -0.297 + i * 0.04, [1, 0.72, 0.3]);
  for (const [m, w] of [[left, 0.42], [right, 0.42]]) (dots(m, 0.4, -w, w, 34, CY), dots(m, 0.43, -w * 0.9, w * 0.4, 20, CY, 0.03), dots(m, 0.09, -w, w * 0.2, 15, AM), dots(m, 0.06, -w * 0.4, w, 11, [1, 0.3, 0.14]));
  for (const q of [-1, 1]) (dots(mid, 0.1, q * 0.3, q * 0.48, 7, AM, 0.05, 0.005), dots(mid, 0.4, q * 0.22, q * 0.48, 14, CY), dots(mid, 0.14, q * 0.3, q * 0.48, 4, [1, 0.3, 0.14], 0.05, 0.005));
  // the bowl in the middle, out of which the picture of what is round you rises
  for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832; for (const [q, s, c] of [[0.17, 0.003, AM], [0.125, 0.0022, CY]]) glow(mid, 0.2 + Math.cos(a) * q - s, 0, Math.sin(a) * q - s, 0.2 + Math.cos(a) * q + s, 0.0025, Math.sin(a) * q + s, c, 0.04); } // prettier-ignore
  mid.box(0.14, 0.0, -0.06, 0.26, 0.004, 0.06, [0.62, 0.42, 0.2], { wear: 1, solid: false });
  glow(mid, 0.165, 0.004, -0.035, 0.235, 0.006, 0.035, [0.6, 0.95, 1], 0.12);
  spacePose(dish.mat, ...RADAR.at, 0, RADAR.tilt, 0);
  for (const [n, q, s] of [[56, 1, 0.0021], [30, 0.62, 0.0017], [14, 0.27, 0.0015]]) for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; glow(dish, Math.cos(a) * RADAR.r * q - s, -s, Math.sin(a) * RADAR.r * q - s, Math.cos(a) * RADAR.r * q + s, s, Math.sin(a) * RADAR.r * q + s, CY, 0.05); } // prettier-ignore
  for (let i = 1; i < 9; i++) for (const q of [-1, 1]) glow(dish, i * 0.019 - 0.0012, -0.0012, q * i * 0.0125 - 0.0012, i * 0.019 + 0.0012, 0.0012, q * i * 0.0125 + 0.0012, CY, 0.03); // (what you see of it)
  glow(dish, -0.012, -0.003, -0.003, 0.012, 0.003, 0.003, [1, 0.9, 0.7], 0.12);
  glow(dish, -0.012, -0.002, -0.011, -0.005, 0.002, 0.011, [1, 0.9, 0.7], 0.12);
  // a raider in it: a red point over or under the plane, a smaller one in the plane below it
  const blips = [0, 1, 2, 3].map(() => {
    const m = part("blip", RADAR.at);
    glow(m, -0.006, -0.006, -0.006, 0.006, 0.006, 0.006, [1, 0.25, 0.12], 0.3);
    m.hidden = true;
    m.thread = part("thread", RADAR.at);
    glow(m.thread, -0.0025, -0.001, -0.0025, 0.0025, 0.001, 0.0025, [1, 0.45, 0.2], 0.08);
    Object.assign(m.thread, { hidden: true, fx: true });
    return m;
  });
  for (const m of [shield, power, dish, ...plates, ...blips]) m.fx = true;
  yield;
  // ---- what breaks ----
  const cracks = [glassCrack(helm, -0.92, 0.32, 0.5, 3), glassCrack(helm, 0.9, 0.86, 0.75, 8), glassCrack(helm, -0.45, 1.0, 1.0, 15), glassCrack(helm, 0.12, 0.45, 1.5, 21)], // prettier-ignore
    flap = part("flap", [1.98, 2.1, 1.02]),
    sparkL = sparks([2.2, 0.76, -0.92], helm, null, 1.1, 1),
    sparkR = sparks([1.95, 2.0, 1.1], helm, null, 1.7, -1),
    smoke = steam([2.3, 0.73, 0.86], helm, [-0.3, 0.6, -0.2], 9);
  movers.push(...cracks);
  flap.box(-0.5, -0.03, -0.2, 0, 0, 0.2, [0.2, 0.21, 0.29], { wear: 1, solid: false });
  flap.box(-0.47, -0.036, -0.16, -0.05, -0.03, 0.16, [0.3, 0.2, 0.15], { wear: 1, solid: false });
  for (const z of [-0.1, 0.03, 0.09]) flap.box(-0.44, -0.045, z, 0, -0.036, z + 0.012, z > 0.05 ? [0.5, 0.17, 0.09] : BLACK, { kind: "rubber", solid: false });
  for (const r of [helm, hold]) if (r.fx) movers.push(...r.fx);
  // the storm plates over all her windows, shut while she is berthed: shutters(1) shut, (0) gone up
  const plates2 = o.shutters ? shipShutters(helm, hold, movers) : null;
  yield;
  const kit = { berth, lock, crawl, shutters: plates2, ticks, helm, hold, stick, lever, plates, shield, power, dish, bowl, right, blips, cracks, flap, sparkL, sparkR, smoke, puffs: helm.fx.filter(m => m.name === "steam"), cabin, desk, sun, red, burst }; // prettier-ignore
  return {
    name: "Your ship",
    rooms: [helm, hold],
    movers,
    portals: [{ rooms: [hold, helm], box: [-0.25, 0, -0.55, 0.05, 2.0, 0.55] }],
    doors: { hatch: movers.find(m => m.name === "hatch") },
    kit,
    space: o.space === null ? undefined : yield* laneSteps(),
    spots: { helm: [0.35, 0.95], hold: [-3, 0.6], bunk: [-4.3, -0.8], bench: [-1.9, 1.0] },
    spawn: [-4.9, -0.4, 0.12],
    uses: [
      {
        at: [0.64, 1.41, 0], // (just over the back of the seat: seen from behind, from the side and from the front)
        near: 2.1,
        off: () => HELM.on,
        say: () => "Take the helm",
        go: () => helmSit(),
      },
    ],
    ready: () => helmReady(kit),
    tick: dt => {
      for (const t of ticks) t(dt);
      helmTick(dt);
    },
    ...o,
    ...(o.space === null ? { space: undefined } : {}),
  };
}
// steel plates that lie over the glass outside; each slides up out of the way (31 metres a minute, all together)
function shipShutters(helm, hold, movers) {
  const c = [0.36, 0.33, 0.34], list = [], th = GLASS_LEAN, sn = Math.sin(th), cs = Math.cos(th); // prettier-ignore
  const add = (room, at, mat, far, f) => {
    const m = new Mover("shutter", room, at);
    f((x0, y0, z0, x1, y1, z1, col = c, q = {}) => m.box(x0, y0, z0, x1, y1, z1, col, { wear: 1, solid: false, ...q }));
    Object.assign(m, { fx: true, home: mat, far, mat: Float32Array.from(mat) });
    movers.push(m);
    list.push(m);
  };
  const ribs = (b, w, h, d) => { b(-w, 0, 0, w, h, d); for (let y = 0.14; y < h - 0.05; y += 0.27) b(-w + 0.02, y, -0.018, w - 0.02, y + 0.05, d + 0.018, [0.29, 0.27, 0.3]); b(-w, 0.004, -0.02, w, 0.06, d + 0.02, [0.62, 0.42, 0.16], { kind: "hazard" }); }; // prettier-ignore
  // the front one lies along the slanted glass, the quarters beside it, then the two sides and the slot of the hold
  add(helm, [2.7, 1.5, 0], [0, 0, 1, 0, -sn, cs, 0, 0, -cs, -sn, 0, 0, 3.05, 0.72, 0, 1], [-sn * 1.6, cs * 1.6, 0], b => ribs(b, 1.68, 1.5, 0.035));
  for (const q of [-1, 1]) add(helm, [1.7, 1.5, 1.8 * q], [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1.72, 0.72, 1.78 * q - (q > 0 ? 0 : 0.03), 1], [0, 1.4, 0], b => ribs(b, 1.32, 1.36, 0.03));
  add(hold, [-2.35, 1.5, -2.3], [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -2.35, 1.2, -2.36, 1], [0, 0.6, 0], b => ribs(b, 0.5, 0.56, 0.03));
  const set = k => {
    for (const m of list) {
      for (let i = 0; i < 3; i++) m.mat[12 + i] = m.home[12 + i] + m.far[i] * (1 - k);
      m.hidden = k <= 0;
    }
  };
  set(1);
  return set;
}
addPlace("ship", () => shipPlace());
addPlace("flight", () => shipPlace({ raid: "first", ready: () => (helmReady(PLACE.kit), helmSit(true)) }));

// ----- the Concord: the great station, the same ship as in the old game (drift-fp/reference/concord). Two thick city rings, radius 900 and tube 95 in
// the old game's units, crossing like a gyroscope; a round core with amber lights and cyan reactor light; six spokes; the loading bay on struts under
// her. Built CONCORD_UNIT times that size (rings of 1500 m here). M.concord is all of it; M.concordParts { body, ringA, ringB, swarm } lets them move =====
const CONCORD_UNIT = 1500 / 900, CONCORD_BAY = [-680, -1150, 300]; // prettier-ignore
const CONCORD_PALE = [0.54, 0.64, 0.73], CONCORD_MID = [0.33, 0.42, 0.53], CONCORD_DEEP = [0.2, 0.24, 0.34], CONCORD_RIB = [0.78, 0.82, 0.84], CONCORD_RUST = [0.48, 0.27, 0.18]; // prettier-ignore
const CONCORD_LAMP = [[1, 0.72, 0.34], [0.45, 0.93, 0.97], [0.95, 0.3, 0.2], [0.93, 0.95, 0.96]]; // prettier-ignore (amber, cyan, red, white)
// two turns, one after the other (b first)
const concordTurn = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
// one box of hers: middle c, half sizes h (old units), turned by q
function concordBox(B, c, h, q, col, o = {}) {
  const s = CONCORD_UNIT, at = c.map(v => v * s), half = h.map(v => v * s); // prettier-ignore
  const b = B.box(at[0] - half[0], at[1] - half[1], at[2] - half[2], at[0] + half[0], at[1] + half[1], at[2] + half[2], col, { wear: 0.3, rim: 0.55, ...o }); // prettier-ignore
  if (!q) return b;
  const ax = [0, 1, 2].map(i => quatPut(q, [0, 1, 2].map(k => (k === i ? half[i] : 0)))), out = [0, 1, 2].map(k => Math.abs(ax[0][k]) + Math.abs(ax[1][k]) + Math.abs(ax[2][k])); // prettier-ignore
  b.quat = q;
  b.lo = at.map((v, i) => v - out[i]);
  b.hi = at.map((v, i) => v + out[i]);
  return b;
}
// a window of hers
const concordLit = (B, c, h, q, r) => {
  const k = r(), col = CONCORD_LAMP[k < 0.55 ? 0 : k < 0.82 ? 1 : k < 0.9 ? 2 : 3]; // prettier-ignore
  concordBox(B, c, h, q, col, { glow: 0.12 + 0.3 * r(), rim: 0, wear: 0 });
};
// one of the city rings: A stands across her (in x, y), B along her (in z, y). Plates in a checker, seams, patches, rust, rows of windows, bright ribs
function* concordRing(B, side, seed) {
  const R = 900, T = 95, N = 72, r = tailRnd(seed); // prettier-ignore
  const run = [];
  for (let j = 0; j < N; j++) {
    const a = ((j + 0.5) / N) * 6.2832, ca = Math.cos(a), sa = Math.sin(a), rib = j % 9 === 0; // prettier-ignore
    for (let i = 0; i < 8; i++) {
      const f = ((i + 0.5) / 8) * 6.2832, cf = Math.cos(f), sf = Math.sin(f), wide = T * 0.4142, long = (3.1416 * (R + T * cf)) / N; // prettier-ignore
      // a point of this face: `up` over the plate, `u` across it, `v` along the ring
      const at = (up, u, v) => {
        const rad = R + (T + up) * cf - u * sf, ax = (T + up) * sf + u * cf;
        return side ? [ax, rad * ca - v * sa, rad * sa + v * ca] : [rad * ca - v * sa, rad * sa + v * ca, ax];
      };
      const q = side ? concordTurn(quatTurn([a, 0, 0]), quatTurn([0, 0, -f])) : quatTurn([0, -f, a]);
      // (half sizes: how thick, how far along, how far across)
      const hs = (t, v, u) => (side ? [u, t, v] : [t, v, u]);
      const base = (i + j) % 2 ? CONCORD_PALE : CONCORD_MID, shade = 0.86 + 0.24 * r(), col = r() < 0.045 ? CONCORD_RUST : base.map(v => v * shade); // prettier-ignore
      concordBox(B, at(-8, 0, 0), hs(8, long + 0.6, wide + 0.6), q, col);
      if (r() < 0.45) concordBox(B, at(0.5, (r() - 0.5) * wide, (r() - 0.5) * long), hs(1.5, long * (0.2 + 0.35 * r()), wide * (0.15 + 0.3 * r())), q, col.map(v => v * (r() < 0.5 ? 0.72 : 1.18))); // prettier-ignore
      for (const [k, u] of [-18, 17].entries()) {
        const n = i * 2 + k;
        if (r() < 0.16) run[n] = !run[n];
        if (run[n] && r() < 0.8) for (const v of [-long * 0.48, long * 0.34]) if (r() < 0.75) concordLit(B, at(2, u, v), hs(1.5, 6, 3.6), q, r);
      }
      if (rib) concordBox(B, at(1, 0, 0), hs(6, 6.5, wide + 3), q, CONCORD_RIB, { rim: 0.8 });
      if (r() < 0.012) concordBox(B, at(14, 0, 0), hs(14, 4, 3), q, CONCORD_DEEP);
    }
    if (j % 12 === 11) yield;
  }
}
// a straight bar from p to e, w thick, its plates in turn pale and darker, a collar at each joint
function concordBar(B, p, e, w, step, r) {
  const d = e.map((v, i) => v - p[i]), l = len3(...d), u = d.map(v => v / l); // prettier-ignore
  const ax = vec.unit([u[2], 0, -u[0]]), half = Math.acos(clamp(u[1], -1, 1)) / 2; // prettier-ignore
  const q = Math.abs(u[1]) > 0.999 ? (u[1] > 0 ? [0, 0, 0, 1] : [1, 0, 0, 0]) : [...ax.map(v => v * Math.sin(half)), Math.cos(half)];
  const n = Math.ceil(l / step);
  for (let k = 0; k < n; k++) {
    const at = m => p.map((v, i) => v + d[i] * m);
    concordBox(B, at((k + 0.5) / n), [w, l / n / 2, w], q, k % 2 ? CONCORD_PALE : CONCORD_MID);
    if (k) concordBox(B, at(k / n), [w * 1.35, 5, w * 1.35], q, CONCORD_RIB);
    for (const s of [-1, 1]) if (r() < 0.6) concordLit(B, at((k + r()) / n).map((v, i) => v + (i === 2 ? s * w * 1.1 : 0)), [3, 4.5, 1.5], q, r);
  }
}
// the core and the spokes
function concordCore(B, r) {
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * 6.2832, q = quatTurn([0, 0, a]), at = (rad, z) => [Math.cos(a) * rad, Math.sin(a) * rad, z]; // prettier-ignore
    concordBox(B, at(150, 0), [22, 21, 25], q, k % 2 ? CONCORD_PALE : CONCORD_MID);
    concordBox(B, at(174, 0), [3, 9, 9], q, CONCORD_LAMP[k % 3 ? 0 : 3], { glow: 0.45, rim: 0 });
    for (const z of [-27, 27]) if (k % 2 === 0 || r() < 0.4) concordBox(B, at(150, z), [8, 8, 2], q, CONCORD_LAMP[k % 4 === 1 ? 1 : 0], { glow: 0.35, rim: 0 });
    if (k % 3 === 0) {
      concordBox(B, at(48, 0), [5, 5, 26], q, CONCORD_LAMP[1], { glow: 0.9, rim: 0 });
      concordBox(B, at(98, 0), [48, 7, 8], q, CONCORD_DEEP);
    }
    if (k % 2 === 0) concordBox(B, at(112, 0), [4, 16, 12], q, CONCORD_DEEP);
  }
  concordBox(B, [0, 0, 0], [35, 35, 30], null, CONCORD_DEEP);
  for (const s of [-1, 1]) concordBox(B, [0, 0, s * 32], [19, 19, 3], null, CONCORD_LAMP[1], { glow: 0.7, rim: 0 });
  for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) concordBar(B, [x * 168, y * 168, z * 168], [x * 815, y * 815, z * 815], 15, 108, r); // prettier-ignore
}
// the loading bay under her: a great box, ribbed, rows of landing lights on its roof, its mouth open and lit toward +z; struts up to the rings
function concordBay(B, r) {
  const [X, Y, Z] = CONCORD_BAY, at = (x, y, z) => [X + x, Y + y, Z + z]; // prettier-ignore
  const plate = () => (r() < 0.06 ? CONCORD_RUST : (r() < 0.5 ? CONCORD_PALE : CONCORD_MID).map(v => v * (0.82 + 0.25 * r())));
  for (let z = -200; z < 200; z += 50)
    for (let x = -260; x < 260; x += 65) {
      concordBox(B, at(x + 32.5, 90, z + 25), [32, 10, 24.6], null, plate());
      concordBox(B, at(x + 32.5, -90, z + 25), [32, 10, 24.6], null, plate());
    }
  for (let z = -200; z < 200; z += 50)
    for (let y = -80; y < 80; y += 40)
      for (const s of [-1, 1]) {
        concordBox(B, at(s * 250, y + 20, z + 25), [10, 19.6, 24.6], null, plate());
        if (r() < 0.25) concordLit(B, at(s * 261, y + 20, z + 25), [1.5, 4, 9], null, r);
      }
  for (let x = -240; x < 240; x += 80) for (let y = -80; y < 80; y += 53) concordBox(B, at(x + 40, y + 26.5, -192), [39.6, 26, 8], null, plate());
  for (let z = -198; z <= 140; z += 67) for (const [x, y, w, h] of [[0, 101, 264, 4], [0, -101, 264, 4], [261, 0, 4, 104], [-261, 0, 4, 104]]) concordBox(B, at(x, y, z), [w, h, 6], null, CONCORD_DEEP); // prettier-ignore
  // the landing lights on the roof, in rows
  for (let z = -175; z < 190; z += 40) for (const x of [-170, -60, 60, 170]) concordBox(B, at(x, 103, z), [9, 3, 6], null, CONCORD_LAMP[0], { glow: 0.55, rim: 0 }); // prettier-ignore
  // inside: a warm back wall, pads with their lights, the lit frame of the mouth
  concordBox(B, at(0, 0, -120), [240, 80, 3], null, [0.34, 0.22, 0.14], { glow: 0.04 });
  for (let x = -200; x <= 200; x += 50) for (const y of [-40, 20]) if (r() < 0.7) concordBox(B, at(x, y, -115), [13, 5, 2], null, CONCORD_LAMP[r() < 0.7 ? 0 : 1], { glow: 0.3, rim: 0 }); // prettier-ignore
  for (let x = -165; x <= 165; x += 110) for (let z = -60; z <= 180; z += 80) concordBox(B, at(x, -78, z), [5, 2, 5], null, CONCORD_LAMP[z > 100 ? 0 : 3], { glow: 0.6, rim: 0 }); // prettier-ignore
  for (const [x, y, w, h] of [[0, 92, 250, 9], [0, -92, 250, 9], [248, 0, 12, 100], [-248, 0, 12, 100]]) concordBox(B, at(x, y, 202), [w, h, 6], null, CONCORD_RIB);
  for (const [x, y, w, h] of [[0, 78, 228, 2.5], [0, -78, 228, 2.5], [228, 0, 2.5, 78], [-228, 0, 2.5, 78]]) concordBox(B, at(x, y, 206), [w, h, 2], null, [0.4, 0.72, 0.46], { glow: 0.06, rim: 0 }); // prettier-ignore
  const up = (R, x) => -Math.sqrt(R * R - x * x) + 60;
  for (const [p, e] of [[at(180, 100, -150), [0, -840, 0]], [at(-180, 100, -150), [-640, up(900, 640), 0]], [at(180, 100, 150), [0, up(900, 300), 300]]]) concordBar(B, p, e, 13, 120, r); // prettier-ignore
}
// the tiny ships that crowd in front of the open mouth: where each is (old units) and how big
const concordFlock = (n = 90) => {
  const r = tailRnd(73), [X, Y, Z] = CONCORD_BAY; // prettier-ignore
  return [...Array(n)].map(() => [X + (r() - 0.5) * 700, Y + (r() - 0.5) * 320, Z + 240 + r() * 900, 4 + r() * 7, r()]);
};
function* concordSteps(M) {
  const P = (M.concordParts = { body: new Boxes(), ringA: new Boxes(), ringB: new Boxes(), swarm: new Boxes() }), r = tailRnd(900); // prettier-ignore
  yield* concordRing(P.ringA, 0, 11);
  yield* concordRing(P.ringB, 1, 23);
  concordCore(P.body, r);
  yield;
  concordBay(P.body, r);
  for (const [x, y, z, s, k] of concordFlock()) {
    concordBox(P.swarm, [x, y, z], [s * 0.45, s * 0.3, s], null, k < 0.5 ? CONCORD_MID : CONCORD_PALE);
    concordBox(P.swarm, [x, y, z - s * 1.15], [s * 0.22, s * 0.18, 1.4], null, CONCORD_LAMP[k < 0.7 ? 0 : k < 0.9 ? 1 : 2], { glow: 0.5, rim: 0 });
  }
  for (const B of Object.values(P)) Object.assign(B, { pixel: 5, cell: 0 });
  M.concord = Object.assign(new Boxes(), { pixel: 5, cell: 0 });
  M.concord.list = Object.values(P).flatMap(B => B.list);
  yield;
}
// ---- the lane: the stretch of dark where the first fight is. A torn giant to the south, one that hangs over it, the living Holdfast
// far to the north, the Concord a day away with the light at its back ----
let LANE_MESHES = null;
const spaceLane = () => runAll(laneSteps());
function* laneSteps() {
  if (!LANE_MESHES) {
    const M = (LANE_MESHES = {});
    // the Lodestar: 900 m of dead freighter, her back broken
    const a = (M.wreck = new Boxes());
    oldHull(a, { x0: -460, x1: 380, R: 62, seed: 3, at: x => (x < -400 ? 0.7 : x > 250 ? 1 - (x - 250) / 210 : 1), broken: x => Math.max(0, 1 - Math.abs(x + 20) / 130) ** 0.6 * 1.05 + 0.05 }); // prettier-ignore
    oldTower(a, -260, 58, 0, 1.5, 4, 0);
    oldTower(a, 170, 60, 10, 0.9, 9, 0);
    oldTruss(a, -110, 70, 6, 10, 9);
    oldTruss(a, -80, 40, -22, -24, 6);
    for (const [y, z] of [[20, 26], [20, -26], [-22, 0]]) for (const [x, r] of [[-472, 15], [-486, 18], [-500, 20]]) for (let k = 0; k < 8; k++) { const t = (k / 8) * 6.2832; a.box(x - 7, y + r * 0.9, z - r * 0.42, x + 7, y + r, z + r * 0.42, [0.3, 0.24, 0.22], { turn: [t, 0, 0], pivot: [x, y, z], wear: 1 }); } // prettier-ignore
    for (let i = 0; i < 60; i++) { const x = -390 + (i % 20) * 13.5 + hash(i) * 2, q = Math.floor(i / 20); if (hash(i * 7) > 0.72) continue; a.box(x, -78 - 11 * hash(i * 3), -34 + q * 23, x + 11.5, -58, -14 + q * 23, [[0.5, 0.22, 0.12], [0.2, 0.33, 0.36], [0.42, 0.36, 0.24], [0.34, 0.33, 0.36]][Math.floor(hash(i * 5) * 4)], { wear: 1 }); } // prettier-ignore
    oldScrap(a, 90, [-150, -95, -120], [110, 95, 110], 5, 1.5);
    a.pixel = 0.7;
    yield;
    // a second one, a tanker, rolled over above
    const b = (M.tanker = new Boxes());
    oldHull(b, { x0: -210, x1: 210, R: 34, seed: 11, step: 20, flat: 1, tint: [0.38, 0.29, 0.27], at: x => (Math.abs(x) > 170 ? 0.66 : 1), broken: x => (x > 90 ? 0.55 : 0.08) }); // prettier-ignore
    oldTower(b, -120, 32, 0, 0.8, 21, 0);
    oldTruss(b, 190, 330, 0, 0, 10);
    b.pixel = 0.6;
    yield;
    // loose plates all through the lane, for the eye to hold on to
    const c = (M.scrap = new Boxes());
    oldScrap(c, 260, [-500, -170, -420], [900, 200, 330], 77, 1);
    c.pixel = 0.4;
    // the lane's lamps on their buoys
    const d = (M.buoy = new Boxes());
    d.box(-1.2, -3, -1.2, 1.2, 3, 1.2, [0.55, 0.3, 0.12], { kind: "hazard" });
    d.box(-2.2, -0.4, -2.2, 2.2, 0.4, 2.2, 15);
    d.box(-0.7, 3, -0.7, 0.7, 4.6, 0.7, [1, 0.62, 0.25], { glow: 0.6 });
    d.box(-0.2, -9, -0.2, 0.2, -3, 0.2, 15);
    d.pixel = 0.2;
    yield;
    // the Holdfast, alive, two and a half kilometres long
    const e = (M.holdfast = new Boxes());
    oldHull(e, { x0: -1300, x1: 1200, R: 150, seed: 23, step: 62, lit: 0.8, tint: [0.4, 0.38, 0.4], at: x => (x > 900 ? 1 - (x - 900) / 520 : x < -1150 ? 0.75 : 1) }); // prettier-ignore
    oldTower(e, -700, 146, 0, 5, 31, 0.9);
    oldTower(e, 300, 148, 20, 3.4, 37, 0.8);
    oldTower(e, 760, 140, -10, 2.2, 41, 0.8);
    e.pixel = 2;
    e.cell = 400;
    yield;
    yield* concordSteps(M); // (the Concord: below)
  }
  const M = LANE_MESHES,
    s = SPACE.sun,
    l = len3(...s),
    her = [(s[0] / l) * 9800 + 400, (s[1] / l) * 9800, (s[2] / l) * 9800], // (where the Concord stands: before the great lamp)
    things = [
      spaceThing(M.wreck, [330, -70, 235], [0.32, 0.06, 0.35]),
      spaceThing(M.tanker, [560, 165, -120], [2.2, -0.28, 2.6]),
      spaceThing(M.scrap, [0, 0, 0]),
      spaceThing(M.holdfast, [-2790, 70, 40], [Math.PI / 2, 0, 0.0], { noShade: true }),
      // (her rings turned three-quarter to where you begin, and less of the dark's haze over her: she is what you fly toward)
      spaceThing(M.concord, her, [-1.1 - Math.atan2(-s[0], -s[2]), 0.06, 0.08], { noShade: true, mist: 0.35 }),
    ],
    lights = [];
  for (let i = 0; i < 9; i++) {
    const x = -180 + i * 130,
      z = i % 2 ? 58 : -58,
      dead = i === 4 || i === 7;
    things.push(spaceThing(M.buoy, [x, -22 + 6 * hash(i), z], [i, 0.1, 0.12 * (hash(i * 3) - 0.5)]));
    if (!dead) lights.push({ at: [x, -17 + 6 * hash(i), z], c: [1, 0.5, 0.17], reach: 60, size: 9 });
  }
  // work lamps still burning on the wrecks, on their last cells
  lights.push({ at: [120, -4, 172], c: [1, 0.42, 0.13], reach: 110, size: 12, fail: 0.4 }, { at: [470, 6, 215], c: [0.55, 0.75, 1], reach: 120, size: 11 }, { at: [590, 118, -98], c: [1, 0.45, 0.15], reach: 90, size: 10, fail: 0.7 }, { at: [250, -30, 170], c: [1, 0.35, 0.1], reach: 130, size: 14 }); // prettier-ignore
  // the pale light the Concord stands in, on the side of her that you see (the great lamp is behind her)
  for (const [side, up, c] of [[-3000, 2600, [2.1, 2.7, 3.8]], [3600, -900, [0.7, 0.95, 1.5]]]) lights.push({ at: her.map((v, i) => v - (s[i] / l) * 3800 + (i === 1 ? up : i === 0 ? side : 0)), c, reach: 9500, size: 0.01 });
  things.push(...chaseThings()); // (herself, seen from outside: 31b)
  return spaceMake({
    things,
    lights,
    middle: [330, 20, 90],
    reach: 700,
    // big hulls as thick lines, for bumping into and hiding behind
    hits: [spaceLine(things[0].mat, -450, -85, 60), spaceLine(things[0].mat, 60, 360, 60), spaceLine(things[1].mat, -205, 205, 34)],
  });
}

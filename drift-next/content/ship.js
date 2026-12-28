// ===== your ship: an old courier, forty years of repairs. The helm in front, the hold where you live behind it. Bow to the east. Metres =====
//   x -6.2 .. -0.2  the hold (z -2.1..2.1, 2.4 high): bunk in the stern, stove and table to the south, the side hatch (z 2.2), a slot of window north
//   x 0 .. 2.9      the helm (z -1.6..1.6, 2.15 high): the seat at (1.02, 0), stick and throttle at (1.75, +-0.31), one wide window all round
// Space stands behind the glass (js/30-space.js). The same ship is the place "ship" (you walk) and "flight" (you sit, and they come).
const HELM_EYE = [1.2, 1.31, 0], // the pilot's eyes
  HELM_STICK = [1.78, 0.913, 0.332], // where the flight stick pivots, and the throttle (their grips are HELM_ARM above, leaned)
  HELM_LEVER = [1.763, 0.911, -0.324],
  HELM_ARM = 0.18, // from a pivot up to the middle of its grip
  // how each rests: turned in, raked toward you, leaned to the middle
  HELM_REST = { stick: { at: HELM_STICK, yaw: -0.12, pitch: 0.17, roll: 0.12 }, lever: { at: HELM_LEVER, yaw: 0.08, pitch: 0.07, roll: -0.08 } }, // prettier-ignore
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
    // pedals; the seat (your controls, and the thin arms they grow out of, are movers: below)
    for (const q of [-0.15, 0.15]) {
      r.box(1.9, 0.02, q - 0.06, 1.93, 0.24, q + 0.06, [0.4, 0.38, 0.38], { turn: [0, 0, -0.5], wear: 1, solid: false }); // prettier-ignore
      r.box(1.9, 0, q - 0.015, 2.3, 0.05, q + 0.015, 15, S);
    }
    r.box(0.86, 0, -0.1, 1.12, 0.43, 0.1, INK, { wear: 0.9 });
    r.box(0.62, 0.43, -0.245, 1.26, 0.49, 0.245, SLATE, { wear: 0.9 });
    r.box(0.78, 0.49, -0.235, 1.25, 0.565, 0.235, [0.3, 0.17, 0.12], { kind: "cloth" });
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
  // the two thin arms your controls grow out of, and what stands on them (movers: on a narrow screen they draw together, 31-flight)
  const posts = [HELM_STICK, HELM_LEVER].map(p => {
    const m = part("post", [0, 0, 0]),
      [x, y, z] = p,
      o = { wear: 1, solid: false },
      rubber = { kind: "rubber", solid: false },
      BRASS = [0.62, 0.42, 0.2],
      INK = [0.15, 0.16, 0.22];
    m.box(x - 0.02, 0.665, z - 0.02, 2.36, 0.69, z + 0.02, INK, o);
    glow(m, x + 0.035, 0.6905, z - 0.002, 2.24, 0.693, z + 0.002, [0.35, 0.85, 0.95], 0.03);
    m.box(x - 0.036, 0.66, z - 0.036, x + 0.036, 0.705, z + 0.036, BRASS, o);
    m.box(x - 0.024, 0.7, z - 0.024, x + 0.024, y - 0.045, z + 0.024, INK, o);
    m.box(x - 0.028, 0.74, z - 0.028, x + 0.028, 0.756, z + 0.028, BRASS, o);
    if (p === HELM_STICK) {
      // a brass cup and a rubber boot round the foot of the stick
      m.box(x - 0.032, y - 0.05, z - 0.032, x + 0.032, y - 0.03, z + 0.032, BRASS, o);
      m.box(x - 0.026, y - 0.03, z - 0.026, x + 0.026, y - 0.016, z + 0.026, BLACK, rubber);
      m.box(x - 0.021, y - 0.016, z - 0.021, x + 0.021, y - 0.004, z + 0.021, BLACK, rubber);
    } else {
      // the slotted brass block the throttle runs in
      m.box(x - 0.062, y - 0.05, z - 0.03, x + 0.062, y - 0.034, z + 0.03, INK, o);
      for (const s of [-1, 1]) {
        m.box(x - 0.062, y - 0.034, z + s * 0.012, x + 0.062, y - 0.008, z + s * 0.03, BRASS, o);
        m.box(x + s * 0.05, y - 0.034, z - 0.012, x + s * 0.062, y - 0.008, z + 0.012, BRASS, o);
        m.box(x + s * 0.053 - 0.003, y - 0.008, z - 0.022, x + s * 0.053 + 0.003, y - 0.006, z - 0.016, BLACK, { solid: false });
      }
      m.box(x - 0.05, y - 0.034, z - 0.012, x + 0.05, y - 0.031, z + 0.012, BLACK, { solid: false });
    }
    return m;
  });
  // the grips, each about its own middle (x ahead, y up it, z right), its pivot HELM_ARM below. The trigger and the thumbs' buttons move
  const trigger = part("trigger", HELM_STICK),
    stickTop = part("button", HELM_STICK),
    leverTop = part("button", HELM_LEVER),
    BR = [0.62, 0.42, 0.2],
    RUB = [0.075, 0.078, 0.11],
    DK = [0.15, 0.16, 0.22],
    P = HELM_ARM,
    // a round-ish length: two crossed boxes, r thick (ahead) and q (across), x0 ahead of the middle
    rod = (m, y0, y1, r, q, c, o = { kind: "rubber" }, x0 = 0) => {
      m.box(x0 - r, y0, -q * 0.7, x0 + r, y1, q * 0.7, c, { solid: false, ...o });
      m.box(x0 - r * 0.7, y0, -q, x0 + r * 0.7, y1, q, c, { solid: false, ...o });
    },
    brass = { wear: 1 };
  // the flight stick: ball, neck, brass collar, a rest flared under your little finger, a ribbed rubber grip, a brass-bound head
  rod(stick, -P - 0.01, -P + 0.012, 0.018, 0.018, BR, brass);
  rod(stick, -P, -0.07, 0.012, 0.012, DK, { wear: 1 });
  rod(stick, -0.092, -0.064, 0.02, 0.02, BR, brass);
  rod(stick, -0.064, -0.055, 0.028, 0.027, BR, brass, 0.002);
  rod(stick, -0.055, -0.0465, 0.035, 0.031, RUB, undefined, 0.004);
  rod(stick, -0.047, 0.045, 0.019, 0.019, RUB);
  for (const y of [-0.04, -0.022, -0.004]) stick.box(-0.0205, y, -0.008, -0.018, y + 0.006, 0.008, DK, { solid: false });
  rod(stick, 0.043, 0.05, 0.022, 0.021, BR, brass, -0.002);
  rod(stick, 0.05, 0.058, 0.02, 0.019, DK, { wear: 1 }, -0.004);
  stick.box(0.016, 0.04, -0.006, 0.024, 0.047, 0.006, DK, { solid: false }); // (what the trigger hangs from)
  trigger.box(0.0215, 0.016, -0.0045, 0.029, 0.042, 0.0045, BR, { solid: false, wear: 1 });
  trigger.box(0.0245, 0.012, -0.0045, 0.033, 0.019, 0.0045, BR, { solid: false, wear: 1 });
  glow(stickTop, -0.012, 0.056, -0.009, 0.008, 0.064, 0.009, [1, 0.42, 0.15], 0.09);
  // the throttle: a flat brass shaft through the slot, a thicker grip with two brass bands, a lit top
  stick.held = lever.held = false;
  lever.box(-0.014, -P - 0.012, -0.0065, 0.014, -0.068, 0.0065, BR, { solid: false, wear: 1 });
  rod(lever, -0.082, -0.062, 0.022, 0.022, DK, { wear: 1 });
  rod(lever, -0.062, -0.0465, 0.033, 0.032, BR, brass);
  rod(lever, -0.047, 0.045, 0.0235, 0.0235, RUB);
  for (const y of [-0.046, 0.04]) rod(lever, y, y + 0.006, 0.0247, 0.0247, BR, brass);
  rod(lever, 0.046, 0.058, 0.024, 0.023, DK, { wear: 1 }, -0.002);
  glow(lever, 0.012, 0.05, -0.016, 0.0225, 0.0585, 0.016, [0.35, 0.85, 0.95], 0.05);
  glow(leverTop, -0.013, 0.056, -0.01, 0.009, 0.064, 0.01, [0.35, 0.85, 0.95], 0.09);
  helmControls({ stick, lever, trigger, stickTop, leverTop, posts });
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
  const kit = { berth, lock, crawl, shutters: plates2, ticks, helm, hold, stick, lever, trigger, stickTop, leverTop, posts, plates, shield, power, dish, bowl, right, blips, cracks, flap, sparkL, sparkR, smoke, puffs: helm.fx.filter(m => m.name === "steam"), cabin, desk, sun, red, burst }; // prettier-ignore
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

// ----- the Concord: the great station, as it hung before the bar's window (drift-game/js/18r-cutfleet.js): a round city of patched plate, dark and
// full of lit windows, a band of its reactor's light round the middle; two rings of different size round it, each tilted its own way and turning; a long
// dock down from it with ships tied up, and the lit mouth of the loading bay at its end. Built the way the other old ships are (oldHull, 30): patched
// plate on a dark inside, towers, masts, pipes, holes. In units of CONCORD_UNIT metres (the outer ring is 1600 m from the middle).
// M.concord is all of it; M.concordParts { body, ringA, ringB, swarm } lets the rings turn (concordSpin) =====
const CONCORD_UNIT = 1500 / 900, CONCORD_BAY = [0, -1130, 60], CONCORD_BALL = 390; // prettier-ignore
// her rings: how far out, how thick, in how many joints, the way its axle points, how fast it turns (radians a second), which joints are gone
const CONCORD_RINGS = {
  ringA: { R: 700, T: 58, N: 76, axle: vec.unit([0.3, 0.46, 0.84]), spin: 0.026, seed: 11, gone: [0, 0] },
  ringB: { R: 965, T: 50, N: 100, axle: vec.unit([-0.62, 0.7, 0.36]), spin: -0.019, seed: 23, gone: [61, 66] },
}; // prettier-ignore
// her plates: what a length of ring is mostly made of, then what it is patched with
const CONCORD_TINTS = [[0.47, 0.45, 0.45], [0.4, 0.41, 0.46], [0.5, 0.45, 0.38], [0.38, 0.35, 0.36], [0.45, 0.38, 0.33]]; // prettier-ignore
const CONCORD_PATCH = [[0.46, 0.24, 0.14], [0.27, 0.33, 0.39], [0.52, 0.4, 0.22], [0.57, 0.54, 0.5], [0.33, 0.21, 0.18]]; // prettier-ignore
const CONCORD_INSIDE = [0.1, 0.1, 0.13], CONCORD_DEEP = [0.2, 0.19, 0.22], CONCORD_IRON = [0.31, 0.28, 0.29]; // prettier-ignore
const CONCORD_LAMP = [[1, 0.68, 0.32], [0.45, 0.93, 0.97], [0.95, 0.3, 0.2], [0.95, 0.88, 0.76]]; // prettier-ignore (amber, cyan, red, pale)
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
  const b = B.box(at[0] - half[0], at[1] - half[1], at[2] - half[2], at[0] + half[0], at[1] + half[1], at[2] + half[2], col, { wear: 0.9, rim: 0.6, ...o }); // prettier-ignore
  b.fine = [...h].sort((x, y) => x - y)[1] < (o.glow ? 2.2 : 6); // (too small to see from a day away)
  if (o.glow) Object.assign(b, { lamp: col, at });
  if (!q) return b;
  const ax = [0, 1, 2].map(i => quatPut(q, [0, 1, 2].map(k => (k === i ? half[i] : 0)))), out = [0, 1, 2].map(k => Math.abs(ax[0][k]) + Math.abs(ax[1][k]) + Math.abs(ax[2][k])); // prettier-ignore
  b.quat = q;
  b.lo = at.map((v, i) => v - out[i]);
  b.hi = at.map((v, i) => v + out[i]);
  return b;
}
// the colour of one plate: mostly the tint of its length, now and then a piece from another ship
const concordPlate = (r, tint, patch = 0.13) => {
  const c = r() < patch ? r.pick(CONCORD_PATCH) : tint, k = 0.78 + 0.45 * r(); // prettier-ignore
  return c.map(v => v * k);
};
// a row of lit windows, some of them dark: put(v, half, col, glow) sets one that lies at v along the row
function concordRow(r, long, put) {
  const cool = r() < 0.04; // prettier-ignore
  for (let v = -long + 4; v < long - 4; ) {
    const l = 2.4 + 5.5 * r() ** 2;
    if (r() < 0.72) put(v + l, l, CONCORD_LAMP[cool ? 1 : r() < 0.86 ? 0 : 3], 0.22 + 0.5 * r() ** 2);
    v += l * 2 + 2.2 + 5 * r() ** 2;
  }
}
// a house of the city: blocks on each other, lit rows, masts. box(up, u, v, h: half sizes [up, u, v], col, o) lays one on the face it stands on
function concordTower(box, r, u, v, high, wide, tint) {
  let y = 0, w = wide, l = wide * (0.8 + 0.7 * r()); // prettier-ignore
  for (let k = 0, n = r.int(2, 4); k < n; k++) {
    const h = (high / n) * (0.7 + 0.6 * r()), c = concordPlate(r, tint, 0.2); // prettier-ignore
    box(y + h / 2, u, v, [h / 2, w, l], c);
    box(y + h, u, v, [1.2, w + 1.6, l + 1.6], CONCORD_IRON);
    if (h > 9 && r() < 0.85) for (const s of [-1, 1]) {
      concordRow(r, l, (p, half, col, glow) => box(y + h * 0.58, u + s * w, v + p, [1.5, 0.7, half], col, { glow, rim: 0 }));
      if (r() < 0.6) concordRow(r, w, (p, half, col, glow) => box(y + h * 0.4, u + p, v + s * l, [1.5, half, 0.7], col, { glow, rim: 0 }));
    }
    y += h;
    w *= 0.55 + 0.35 * r();
    l *= 0.55 + 0.35 * r();
  }
  for (let k = r.int(1, 3); k > 0; k--) {
    const h = high * (0.2 + 0.4 * r()), p = u + (r() - 0.5) * w * 1.6, q = v + (r() - 0.5) * l * 1.6; // prettier-ignore
    box(y + h / 2, p, q, [h / 2, 0.9, 0.9], CONCORD_IRON, { rim: 1 });
    if (r() < 0.5) box(y + h * 0.7, p, q, [0.7, 5, 0.7], CONCORD_IRON);
    else if (r() < 0.5) box(y + h, p, q, [1.3, 1.3, 1.3], CONCORD_LAMP[2], { glow: 0.5, rim: 0 });
  }
}
// the turn that brings z to the way `to`
function concordLean(to) {
  const w = 1 + to[2], l = Math.hypot(to[0], to[1], w); // prettier-ignore
  return [-to[1] / l, to[0] / l, 0, w / l];
}
// turn one ring of hers by `a` about its own axle; body: the matrix of the ship it belongs to
function concordSpin(mat, body, axle, a) {
  const s = Math.sin(a / 2), q = [axle[0] * s, axle[1] * s, axle[2] * s, Math.cos(a / 2)]; // prettier-ignore
  for (let i = 0; i < 3; i++) {
    const v = quatPut(q, [i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0]);
    for (let j = 0; j < 3; j++) mat[i * 4 + j] = body[j] * v[0] + body[4 + j] * v[1] + body[8 + j] * v[2];
  }
  for (let j = 12; j < 15; j++) mat[j] = body[j];
}
// one of the rings. It was built and mended in lengths: each has its own thickness, plate and people, with a heavy hoop where two meet. The city grows
// on its outer side; pipes, tanks and hanging yards are on the inner side; four shafts go in to the round city; in the outer one a stretch is gone
function* concordRing(B, g) {
  const { R, N } = g, r = tailRnd(g.seed), lean = concordLean(g.axle); // prettier-ignore
  for (let k = 0; k < 4; k++) {
    const a = k * 1.5708 + 0.4, at = d => quatPut(lean, [Math.cos(a) * d, Math.sin(a) * d, 0]); // prettier-ignore
    concordBar(B, at(CONCORD_BALL - 5), at(R - g.T * 0.9), 9, 46, r);
  }
  let left = 0, T = g.T, tint, lit, city, torn; // prettier-ignore
  for (let j = 0; j < N; j++) {
    const first = !left;
    if (first) {
      left = Math.min(N - j, r.int(3, 7));
      T = g.T * (0.82 + 0.32 * r());
      tint = r.pick(CONCORD_TINTS);
      lit = 0.25 + 0.75 * r();
      city = r() < 0.72 ? 0.5 + 0.5 * r() : 0.1;
      torn = r() < 0.2 ? 0.55 : 0.05;
    }
    left--;
    const a = ((j + 0.5) / N) * 6.2832, ca = Math.cos(a), sa = Math.sin(a), wide = T * 0.4142, bare = j >= g.gone[0] && j < g.gone[1]; // prettier-ignore
    for (let i = 0; i < 8; i++) {
      const f = ((i + 0.5) / 8) * 6.2832, cf = Math.cos(f), sf = Math.sin(f), long = (3.1416 * (R + T * cf)) / N; // prettier-ignore
      const outer = i === 0 || i === 7, inner = i === 3 || i === 4; // prettier-ignore
      const q = concordTurn(lean, quatTurn([0, -f, a]));
      // a box on this face: `up` over it, `u` across it, `v` along the ring; half sizes the same way
      const box = (up, u, v, [h, hu, hv], c, o) => {
        const rad = R + (T + up) * cf - u * sf, ax = (T + up) * sf + u * cf;
        return concordBox(B, quatPut(lean, [rad * ca - v * sa, rad * sa + v * ca, ax]), [h, hv, hu], q, c, o);
      };
      // (the stretch that is gone: bent rails and ribs, nothing else)
      if (bare) {
        if (r() < 0.45) box(-4, 0, 0, [1.8, 1.8, long * (0.5 + 0.6 * r())], CONCORD_IRON, { rim: 1 });
        if (r() < 0.6) box(-2 + 5 * r(), 0, -long, [2.5, wide * 0.9, 2], CONCORD_IRON, { rim: 0.9 });
        continue;
      }
      // the dark inside
      box(-19, 0, 0, [13, wide - 3, long + 2], CONCORD_INSIDE, { rim: 0.3 });
      // the plates: two or three strips across, each in one to three lengths, no two at the same height
      const strips = r() < 0.6 ? 1 : 2; // prettier-ignore
      for (let s = 0, u0 = -wide; s < strips; s++) {
        const w = s === strips - 1 ? wide - u0 : ((2 * wide) / strips) * (0.75 + 0.5 * r()), n = r.int(1, 2); // prettier-ignore
        for (let k = 0, v0 = -long; k < n; k++) {
          const l = k === n - 1 ? long - v0 : long * (0.6 + 0.8 * r()), up = 0.5 + 5 * r() ** 2, mu = u0 + w / 2, mv = v0 + l / 2; // prettier-ignore
          v0 += l;
          if (r() < torn) {
            // (a hole: a bare rib, a pipe, now and then the light of somebody who lives behind it)
            box(-3, mu, mv, [2.5, w / 2, 1.8], CONCORD_IRON, { rim: 0.9 });
            if (r() < 0.5) box(-4, mu, mv, [1.6, 1.6, l / 2], [0.33, 0.22, 0.17], { rim: 0.9 });
            if (r() < 0.3) box(-5, mu, mv + l * 0.2, [1.5, w * 0.2, 3], CONCORD_LAMP[0], { glow: 0.3, rim: 0 });
            continue;
          }
          box(up / 2 - 3, mu, mv, [up / 2 + 3, w / 2 - 0.9, l / 2 - 1], concordPlate(r, tint));
          const g = r();
          if (g < 0.16) box(up + 1.5, mu, mv, [2, w * 0.2, l * 0.28], CONCORD_IRON);
          else if (g < 0.27) for (let m = -2; m <= 2; m++) box(up + 0.8, mu, mv + m * 4.4, [1.2, w * 0.3, 1], CONCORD_DEEP);
          else if (!outer && r() < lit * (inner ? 0.4 : 0.85)) {
            const at = mu + (r() - 0.5) * w * 0.4;
            box(up + 0.3, at, mv, [0.6, 3.4, l / 2 - 2.5], CONCORD_DEEP, { rim: 0.3 });
            concordRow(r, l / 2 - 1, (p, half, c, glow) => box(up + 1, at, mv + p, [0.8, 2.6, half], c, { glow, rim: 0 }));
          }
        }
        u0 += w;
      }
      // the hoop where two lengths meet, and lighter ribs between
      if (first) {
        box(3, 0, -long, [13, wide + 6, 5.5], CONCORD_DEEP, { rim: 0.8 });
        box(12, 0, -long, [6, wide + 9, 2.4], [0.44, 0.37, 0.32], { rim: 1 });
      } else if (j % 2) box(2, 0, -long, [5, wide + 2, 1.7], CONCORD_IRON, { rim: 0.8 });
      // pipes that run on from joint to joint
      if (r() < (inner ? 0.75 : 0.22)) box(8, wide * (r() - 0.5) * 1.5, 0, [2.2, 2.2, long + 3], r.pick(CONCORD_PATCH), { rim: 1 });
      // the city
      if ((outer || i === 1 || i === 6) && r() < city * (outer ? 0.95 : 0.4)) {
        const n = outer ? r.int(2, 4) : r.int(1, 2); // prettier-ignore
        for (let k = 0; k < n; k++) concordTower(box, r, (r() - 0.5) * wide * 1.3, ((k + 0.5) / n - 0.5) * long * 1.8, (outer ? 16 : 10) + (outer ? 62 : 20) * r() ** 2.4, 4 + 6 * r(), tint);
      }
      // tanks and yards that hang from her inner side
      if (inner && r() < 0.3) {
        const h = 14 + 30 * r();
        for (const s of [-1, 1]) box(h / 2, s * wide * 0.4, 0, [h / 2, 1.3, 1.3], CONCORD_IRON);
        box(h + 6, 0, 0, [7, wide * 0.65, long * (0.35 + 0.3 * r())], concordPlate(r, tint, 0.5));
        concordRow(r, long * 0.35, (p, half, c, glow) => box(h + 13.4, 0, p, [0.8, 2, half], c, { glow, rim: 0 }));
      }
    }
    if (j % 6 === 5) yield;
  }
}
// a shaft from p to e, w thick: patched lengths round a dark tube, four rails outside it, a collar at each joint, cabins stuck to it
function concordBar(B, p, e, w, step, r) {
  const d = e.map((v, i) => v - p[i]), l = len3(...d), u = d.map(v => v / l); // prettier-ignore
  const ax = vec.unit([u[2], 0, -u[0]]), half = Math.acos(clamp(u[1], -1, 1)) / 2; // prettier-ignore
  const q = Math.abs(u[1]) > 0.999 ? (u[1] > 0 ? [0, 0, 0, 1] : [1, 0, 0, 0]) : [...ax.map(v => v * Math.sin(half)), Math.cos(half)];
  // (m along it, x and z across it)
  const box = (m, x, z, h, c, o) => { const s = quatPut(q, [x, 0, z]); return concordBox(B, p.map((v, i) => v + u[i] * m + s[i]), h, q, c, o); }; // prettier-ignore
  box(l / 2, 0, 0, [w * 0.6, l / 2, w * 0.6], CONCORD_INSIDE);
  for (const x of [-1, 1]) for (const z of [-1, 1]) box(l / 2, x * w * 1.25, z * w * 1.25, [1.5, l / 2, 1.5], CONCORD_IRON, { rim: 1 });
  const n = Math.ceil(l / step), tint = r.pick(CONCORD_TINTS); // prettier-ignore
  for (let k = 0; k < n; k++) {
    const m0 = (k / n) * l, s = l / n, t = w * (0.75 + 0.3 * r()); // prettier-ignore
    if (r() < 0.86) box(m0 + s / 2, 0, 0, [t, s * (0.3 + 0.16 * r()), t], concordPlate(r, tint, 0.25));
    box(m0, 0, 0, [w * 1.5, 3, w * 1.5], CONCORD_DEEP, { rim: 0.9 });
    for (const y of [0.25, 0.75]) for (const z of [-1, 1]) (box(m0 + s * y, 0, z * w * 1.25, [w * 1.2, 1.1, 1.1], CONCORD_IRON), box(m0 + s * y, z * w * 1.25, 0, [1.1, 1.1, w * 1.2], CONCORD_IRON)); // prettier-ignore
    if (r() < 0.45) {
      const g = r() * 6.283, x = Math.cos(g) * w * 1.5, z = Math.sin(g) * w * 1.5, h = 7 + 12 * r(); // prettier-ignore
      box(m0 + s / 2, x, z, [w * 0.7, h, w * 0.7], concordPlate(r, tint, 0.4));
      concordRow(r, h, (v, half, c, glow) => { for (const y of [-1, 1]) box(m0 + s / 2 + v, x, z + y * w * 0.7, [1.8, half, 0.8], c, { glow, rim: 0 }); }); // prettier-ignore
    }
  }
}
// the round city: rows of plates round a dark ball, no two at one height; houses on it, thick at its top and round its waist; holes; and all round
// the middle the open band where the reactor's light comes out
function* concordCore(B, r) {
  const R = CONCORD_BALL, rows = 20, h = (3.1416 * R) / rows; // prettier-ignore
  const tilt = quatTurn([0.1, 0, -0.24]); // (it hangs a little aslant, its band of light with it)
  let count = 0;
  for (let k = 0; k < rows; k++) {
    const la = ((k + 0.5) / rows - 0.5) * 3.1416, n = Math.max(5, Math.round((6.2832 * R * Math.cos(la)) / 62)), off = r(); // prettier-ignore
    const waist = k === 9 || k === 10; // prettier-ignore
    let tint, lit; // prettier-ignore
    for (let m = 0; m < n; m++) {
      if (m % 5 === 0) ((tint = r.pick(CONCORD_TINTS)), (lit = 0.3 + 0.7 * r()));
      const lo = ((m + off) / n) * 6.2832, q = concordTurn(tilt, concordTurn(quatTurn([0, -lo, 0]), quatTurn([0, 0, la]))), w = (3.1416 * R * Math.cos(la)) / n; // prettier-ignore
      // a box on this spot: `up` over it, `u` toward the top, `v` round it
      const box = (up, u, v, hs, c, o) => concordBox(B, quatPut(q, [R + up, u, v]), hs, q, c, o);
      const hh = h / 2 + 1.5, ww = w + 2; // prettier-ignore
      if (waist) {
        // the band: deep in it the light, before it ribs and pipes, and here and there somebody's house built across
        const s = k === 9 ? -1 : 1;
        box(-34, 0, 0, [12, hh, ww], CONCORD_INSIDE);
        box(-20, -s * hh * 0.55, 0, [2, hh * 0.4, ww], [1, 0.47, 0.15], { glow: 0.18 + 0.3 * r(), rim: 0 });
        box(-6, s * hh * 0.62, 0, [15, hh * 0.38, w - 0.6], concordPlate(r, tint, 0.2));
        box(-6, 0, w, [13, hh, 2.2], CONCORD_IRON, { rim: 0.9 });
        if (r() < 0.5) box(3, -s * hh * 0.4, 0, [2, 2, ww], r.pick(CONCORD_PATCH), { rim: 1 });
        if (r() < 0.16) box(-2, -s * hh * 0.5, 0, [12, hh * 0.6, w * 0.5], concordPlate(r, tint, 0.5));
        concordRow(r, w, (p, half, c, glow) => box(10, s * hh * 0.6, p, [0.8, 2, half], c, { glow, rim: 0 }));
        if (r() < 0.55) concordTower((up, u, v, d, c, o) => box(9 + up, u, v, d, c, o), r, s * hh * 0.6, 0, 12 + 60 * r() ** 2.2, 5 + 5 * r(), tint);
        continue;
      }
      box(-16, 0, 0, [12, hh, ww], CONCORD_INSIDE, { rim: 0.3 });
      const cut = r() < 0.55 ? 2 : 1, torn = r() < 0.07; // prettier-ignore
      for (let c = 0; c < cut; c++) {
        const hv = w / cut, v = (c + 0.5) * hv * 2 - w, up = 1 + 9 * r() ** 2; // prettier-ignore
        if (torn && c === 0) {
          for (const u of [-0.5, 0, 0.5]) box(-2, u * h, v, [2, 1.4, hv], CONCORD_IRON, { rim: 0.9 });
          box(-3.4, (r() - 0.5) * h * 0.6, v, [1, h * 0.16, hv * 0.6], [1, 0.52, 0.2], { glow: 0.2, rim: 0 });
          continue;
        }
        box(up / 2 - 3, 0, v, [up / 2 + 3, h / 2 - 1, hv - 1], concordPlate(r, tint));
        for (const u of [-0.27, 0.02, 0.3]) if (r() < lit * 0.62) {
          box(up + 0.4, u * h, v, [0.6, 3.2, hv - 3], CONCORD_DEEP, { rim: 0.3 });
          concordRow(r, hv - 2, (p, half, c, glow) => box(up + 1.2, u * h, v + p, [0.8, 2.2, half], c, { glow, rim: 0 }));
        }
        if (r() < 0.2) box(up + 2, (r() - 0.5) * h * 0.5, v, [2.5, h * 0.14, hv * 0.4], CONCORD_IRON);
      }
      if (r() < 0.3) box(4, h / 2, 0, [7, 2, ww], CONCORD_DEEP, { rim: 0.9 });
      if (r() < 0.2) box(10, h * (r() - 0.5) * 0.7, 0, [2.2, 2.2, w * 1.6], r.pick(CONCORD_PATCH), { rim: 1 });
      // (the top is the oldest and the tallest part of the city)
      const town = la > 1 ? 0.95 : la > 0.5 ? 0.35 : la < -1.1 ? 0.6 : 0.16;
      if (r() < town) concordTower((up, u, v, d, c, o) => box(4 + up, u, v, d, c, o), r, 0, 0, 16 + (la > 1 ? 130 : 50) * r() ** 2, 6 + 9 * r(), tint);
      if (++count % 90 === 0) yield;
    }
  }
}
// the dock: a long shaft down from the round city to the loading bay, piers on both sides of it, ships of all kinds tied up along them
function concordDock(B, r) {
  const y0 = -CONCORD_BALL + 15, y1 = CONCORD_BAY[1] + 60, tint = CONCORD_TINTS[1]; // prettier-ignore
  const box = (x, y, z, h, c, o) => concordBox(B, [x, y, z], h, null, c, o);
  box(0, (y0 + y1) / 2, 0, [26, (y0 - y1) / 2, 20], CONCORD_INSIDE);
  for (let y = y0; y > y1; ) {
    const h = 26 + 26 * r();
    for (const s of [-1, 1]) {
      if (r() < 0.9) box(0, y - h / 2, s * 22, [27 + 2 * r(), h / 2 - 1, 4 + 2 * r()], concordPlate(r, tint, 0.2));
      if (r() < 0.9) box(s * 29, y - h / 2, 0, [4 + 2 * r(), h / 2 - 1, 19], concordPlate(r, tint, 0.2));
      for (const u of [-15, 12]) if (r() < 0.75) box(u, y - h / 2, s * 28, [1.8, h * 0.36, 0.8], CONCORD_LAMP[r() < 0.8 ? 0 : 3], { glow: 0.2 + 0.3 * r(), rim: 0 });
    }
    box(0, y, 0, [36, 3, 30], CONCORD_DEEP, { rim: 0.9 });
    y -= h;
  }
  for (const s of [-1, 1]) box(s * 36, (y0 + y1) / 2, 14, [2, (y0 - y1) / 2, 2], r.pick(CONCORD_PATCH), { rim: 1 });
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) {
    const y = y0 - 120 - k * 58 - 14 * r(), l = 60 + 55 * r(); // prettier-ignore
    if (r() < 0.12) continue;
    box(s * (30 + l), y, 0, [l, 3, 7], CONCORD_IRON, { rim: 0.9 });
    box(s * (30 + l), y - 6, 0, [l, 1, 1], CONCORD_IRON);
    for (let u = 20; u < l * 2; u += 26) box(s * (30 + u), y + 3.6, 7, [2.6, 1, 0.8], CONCORD_LAMP[0], { glow: 0.5, rim: 0 });
    // the ship at its end, or two
    for (const z of r() < 0.4 ? [-1, 1] : [r() < 0.5 ? -1 : 1]) {
      const m = 20 + 34 * r(), w = 6 + 6 * r(), x = s * (30 + l * 2 - w - 14 * r()), c = concordPlate(r, r.pick(CONCORD_TINTS), 0.4), zz = z * (9 + w); // prettier-ignore
      box(x, y, zz + z * m * 0.4, [w, w * 0.7, m], c);
      box(x, y + w * 0.8, zz + z * m * 0.1, [w * 0.6, w * 0.3, m * 0.5], concordPlate(r, c, 0.3));
      box(x, y, zz + z * m * 1.35, [w * 0.6, w * 0.45, m * 0.12], concordPlate(r, c, 0.3));
      for (const q of [-1, 1]) box(x + q * w * 1.15, y - 1, zz + z * m * 0.1, [w * 0.25, w * 0.4, m * 0.4], r.pick(CONCORD_PATCH));
      concordRow(r, m, (p, half, k, glow) => box(x, y + w * 0.2, zz + z * m * 0.4 + p, [w + 0.6, 1.1, half], k, { glow, rim: 0 }));
    }
  }
}
// the loading bay under her: a great patched shed, its mouth open and lit toward +z, a control house and cranes on its roof
function concordBay(B, r) {
  const [X, Y, Z] = CONCORD_BAY, tint = CONCORD_TINTS[3], k = 0.62; // prettier-ignore
  const box = (x, y, z, h, c, o) => concordBox(B, [X + x * k, Y + y * k, Z + z * k], h.map(v => v * k), null, c, o);
  // the dark inside of its walls, then plates in uneven strips on all sides
  for (const s of [-1, 1]) (box(0, s * 88, 0, [258, 6, 198], CONCORD_INSIDE), box(s * 248, 0, 0, [6, 88, 198], CONCORD_INSIDE));
  box(0, 0, -192, [250, 88, 6], CONCORD_INSIDE);
  const strips = (n, from, to) => { const out = []; for (let k = 0, p = from; k < n; k++) { const e = k === n - 1 ? to : p + ((to - from) / n) * (0.7 + 0.6 * r()); out.push([(p + e) / 2, (e - p) / 2 - 1]); p = e; } return out; }; // prettier-ignore
  for (const s of [-1, 1]) {
    for (const [z, hz] of strips(6, -200, 200)) {
      for (const [x, hx] of strips(6, -262, 262)) if (r() < 0.93) box(x, s * (95 + 2 * r()), z, [hx, 4, hz], concordPlate(r, tint, 0.2));
      for (const [y, hy] of strips(3, -88, 88)) if (r() < 0.93) {
        box(s * (256 + 3 * r()), y, z, [4, hy, hz], concordPlate(r, tint, 0.2));
        if (r() < 0.7) concordRow(r, hz, (p, half, c, glow) => box(s * 263, y, z + p, [0.8, 2.6, half], c, { glow, rim: 0 }));
      }
    }
    for (const x of [-150, 40, 190]) box(x + 20 * r(), s * 104, 0, [3, 3, 196], r.pick(CONCORD_PATCH), { rim: 1 });
  }
  for (const [x, hx] of strips(6, -250, 250)) for (const [y, hy] of strips(3, -88, 88)) box(x, y, -200 - 3 * r(), [hx, hy, 4], concordPlate(r, tint, 0.2));
  for (let z = -198; z <= 170; z += 61) for (const [x, y, w, h] of [[0, 103, 268, 6], [0, -103, 268, 6], [265, 0, 6, 108], [-265, 0, 6, 108]]) box(x, y, z, [w, h, 4], CONCORD_DEEP, { rim: 0.9 }); // prettier-ignore
  // on the roof: houses, two cranes that reach out over the mouth, a few landing lights; under it a truss with tanks
  const roof = (up, u, v, [h, hu, hv], c, o) => box(u, 100 + up, v, [hu, h, hv], c, o);
  for (const [x, z, h, w] of [[-170, -110, 74, 30], [60, -140, 44, 24], [180, -40, 58, 20], [-60, 10, 26, 18]]) concordTower(roof, r, x, z, h, w, tint);
  for (const x of [-205, 130]) {
    roof(30, x, 120, [30, 5, 5], CONCORD_IRON, { rim: 1 });
    roof(62, x, 175, [4, 4, 110], r.pick(CONCORD_PATCH), { rim: 1 });
    roof(30, x, 270, [30, 0.9, 0.9], CONCORD_IRON);
    roof(-6, x, 270, [9, 14, 9], concordPlate(r, tint, 1));
  }
  for (let z = 40; z < 190; z += 36) for (const x of [-40, 60]) roof(4, x, z, [2, 4, 3], CONCORD_LAMP[0], { glow: 0.5, rim: 0 });
  for (let x = -220; x < 230; x += 62) (box(x, -126, 0, [2, 24, 2], CONCORD_IRON), box(x + 30, -142, 0, [26, 12, 14 + 14 * r()], concordPlate(r, tint, 0.6)));
  box(0, -128, 0, [240, 2.4, 2.4], CONCORD_IRON, { rim: 1 });
  // inside: a warm back wall, stacked crates, lamps along the floor; the frame of the mouth, worn paint and a line of lamps
  box(0, 0, -120, [240, 80, 3], [0.4, 0.24, 0.13], { glow: 0.06 });
  for (let x = -215; x <= 215; x += 26) if (r() < 0.8) for (let k = 0, n = r.int(1, 4); k < n; k++) box(x, -72 + k * 17, -70 + 60 * r(), [11.5, 8, 18], r.pick(CONCORD_PATCH).map(v => v * 0.9)); // prettier-ignore
  for (const y of [-20, 30]) concordRow(r, 220, (p, half, c, glow) => box(p, y, -115, [half, 3, 1], c, { glow, rim: 0 }));
  for (let x = -190; x <= 190; x += 76) for (let z = 20; z <= 180; z += 80) box(x, 80, z, [9, 1.5, 3], CONCORD_LAMP[0], { glow: 0.6, rim: 0 });
  const frame = () => concordPlate(r, r() < 0.3 ? CONCORD_IRON : [0.46, 0.32, 0.17], 0.05);
  for (const s of [-1, 1]) {
    box(0, s * 95, 198, [268, 14, 5], CONCORD_DEEP);
    box(s * 254, 0, 198, [15, 108, 5], CONCORD_DEEP);
    for (const [x, hx] of strips(9, -266, 266)) box(x, s * 95, 203 + 3 * r(), [hx, 12, 5], frame(), { wear: 1 });
    for (const [y, hy] of strips(4, -82, 82)) box(s * 254, y, 203 + 3 * r(), [12, hy, 5], frame(), { wear: 1 });
  }
  for (let k = -5; k <= 5; k++) for (const s of [-1, 1]) (box(k * 44, s * 81, 210, [5, 1.8, 2], CONCORD_LAMP[0], { glow: 0.5, rim: 0 }), Math.abs(k) < 4 && box(s * 239, k * 21, 210, [1.8, 4, 2], CONCORD_LAMP[0], { glow: 0.5, rim: 0 })); // prettier-ignore
}
// the tiny ships that crowd in front of the open mouth: where each is (old units) and how big
const concordFlock = (n = 90) => {
  const r = tailRnd(73), [X, Y, Z] = CONCORD_BAY; // prettier-ignore
  return [...Array(n)].map(() => [X + (r() - 0.5) * 700, Y + (r() - 0.5) * 320, Z + 170 + r() * 900, 4 + r() * 7, r()]);
};
function* concordSteps(M) {
  const P = (M.concordParts = { body: new Boxes(), ringA: new Boxes(), ringB: new Boxes(), swarm: new Boxes() }), r = tailRnd(900); // prettier-ignore
  for (const k of ["ringA", "ringB"]) yield* concordRing(P[k], CONCORD_RINGS[k]);
  yield* concordCore(P.body, r);
  concordDock(P.body, r);
  yield;
  concordBay(P.body, r);
  for (const [x, y, z, s, k] of concordFlock()) {
    const c = concordPlate(r, CONCORD_TINTS[k < 0.5 ? 1 : 2], 0.35);
    concordBox(P.swarm, [x, y, z], [s * 0.36, s * 0.26, s], null, c);
    concordBox(P.swarm, [x, y + s * 0.3, z + s * 0.35], [s * 0.2, s * 0.16, s * 0.3], null, c.map(v => v * 0.8));
    for (const q of [-1, 1]) concordBox(P.swarm, [x + q * s * 0.46, y - s * 0.08, z - s * 0.45], [s * 0.13, s * 0.17, s * 0.6], null, r.pick(CONCORD_PATCH));
    concordBox(P.swarm, [x, y, z - s * 1.1], [s * 0.22, s * 0.18, s * 0.12], null, CONCORD_LAMP[k < 0.7 ? 0 : k < 0.9 ? 1 : 2], { glow: 0.5, rim: 0 });
  }
  for (const B of Object.values(P)) Object.assign(B, { pixel: 3, cell: 0 });
  // some of the lit windows, a little off the plate: [x, y, z, colour, how strong], for whoever draws her from very far off (36d)
  for (const B of [P.ringA, P.ringB, P.body]) B.lamps = B.list.filter(b => b.lamp).filter((b, i) => i % 34 === 0).map(b => [...b.at.map(v => v * 1.004), b.lamp, 0.5 + 0.9 * r() ** 2]); // prettier-ignore
  M.concord = Object.assign(new Boxes(), { pixel: 3, cell: 0 });
  M.concord.list = Object.values(P).flatMap(B => B.list.filter(b => !b.fine)); // (this one is seen from far off only)
  yield;
}
// what has grown on the Holdfast's back: houses with lit rows and masts, thick in some places and gone in others, and the pipes between them
function holdfastTown(B) {
  const r = tailRnd(517), box = (up, u, v, [h, hu, hv], c, o) => B.box(v - hv, 151 + up - h, u - hu, v + hv, 151 + up + h, u + hu, c, { wear: 0.9, rim: 0.6, ...o }); // prettier-ignore
  for (let x = -1080; x < 840; x += 34 + 30 * r()) {
    if ([-700, 300, 760].some(t => Math.abs(x - t) < 130) || Math.sin(x * 0.011 + 1) < -0.35) continue;
    concordTower(box, r, (r() - 0.5) * 84, x, 14 + 74 * r() ** 2.6, 8 + 9 * r(), CONCORD_TINTS[r.int(0, 4)]);
  }
  for (const [z, x0, x1] of [[-52, -1060, -380], [47, -560, 160], [-44, 60, 720]]) box(5, z, (x0 + x1) / 2, [2.4, 2.4, (x1 - x0) / 2], r.pick(CONCORD_PATCH), { rim: 1 }); // prettier-ignore
}
// ---- the lane: the stretch of dark where the first fight is. A torn giant to the south, one that hangs over it, the living Holdfast
// far to the north, the Concord three days away with the light at its back ----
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
    holdfastTown(e);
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
      // (her rings turned three-quarter to where you begin, and less of the dark's haze over her: she is what you fly toward. Small: she is three days
      // off, and nothing can stand farther out than the dark lets you see)
      openingSize(spaceThing(M.concord, her, [-1.1 - Math.atan2(-s[0], -s[2]), 0.06, 0.08], { noShade: true, mist: 0.35 }), 0.36),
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

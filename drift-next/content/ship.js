// ===== your ship: an old courier, forty years of repairs. The helm in front, the hold where you live behind it. Bow to the east. Metres =====
//   x -6.2 .. -0.2  the hold (z -2.1..2.1, 2.4 high): bunk in the stern, stove and table to the south, the side hatch (z 2.2), a slot of window north
//   x 0 .. 2.9      the helm (z -1.6..1.6, 2.15 high): the seat at (1.02, 0), sticks at (1.8, 0.25) and (1.8, -0.25), slanted glass all round
// Space stands behind the glass (js/30-space.js). The same ship is the place "ship" (you walk) and "flight" (you sit, and they come).
const HELM_EYE = [1.2, 1.31, 0], // the pilot's eyes
  HELM_STICK = [1.8, 0.75, 0.25],
  HELM_LEVER = [1.8, 0.75, -0.25],
  GLASS_LEAN = 0.4636; // how far the front glass leans back (radians)
// a crack in the front glass round (u right of the middle, v up along the glass from its foot), `size` long; hidden until she is hit
function glassCrack(room, u, v, size, seed) {
  const m = new Mover("crack", room, [2.9, 0.92, 0]),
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
      if (Math.abs(X) > 1.12 || Y < 0.02 || Y > 1.2) break;
      line(x, y, X, Y, 0.0015 - k * 0.0002, 0.75 - k * 0.15);
      if (k === 1 || (k === 2 && i % 2)) { const b = a + 1.5 + hash(i + k) * 0.5; line(X, Y, X + Math.cos(b) * l * 0.8, Y + Math.sin(b) * l * 0.8, 0.0008, 0.4); } // prettier-ignore
      x = X;
      y = Y;
      a += (hash(seed + i * 5 + k) - 0.5) * 0.7;
    }
  }
  m.mat = new Float32Array([0, 0, 1, 0, -s, c, 0, 0, -c, -s, 0, 0, 2.9, 0.92, 0, 1]);
  Object.assign(m, { hidden: true, fx: true });
  return m;
}
// the whole ship as a place. o: what `flight` changes
const shipPlace = (o = {}) => runAll(shipSteps(o));
// the same, made a little at a time (17-world makes it while you walk toward her)
function* shipSteps(o = {}) {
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
  // ---- the helm: floor, roof, sides ----
  {
    const r = helm,
      H = 2.15,
      th = GLASS_LEAN;
    deckAndRoof(r, 0, -1.6, 2.4, 1.6, H, { plate: 1.1, worn: 0.8, c: [0.24, 0.24, 0.29] });
    r.box(2.4, -0.3, -1.3, 3.05, -0.01, 1.3, [0.2, 0.2, 0.26]);
    const wall = { top: 1.93, core: 0.12, plate: 1, c: W, mix: 0.2, worn: 0.35 };
    for (const [side, z] of [["N", -1.6], ["S", 1.6]]) { // prettier-ignore
      const put = hullWall(r, side, z, 0, 2, H, [[0.86, 1.9, 1.84, 1.02]], wall);
      for (const [a, b, c, d] of [[0.82, 0.98, 1.94, 1.027], [0.82, 1.833, 1.94, 1.88], [0.824, 1.02, 0.869, 1.84], [1.891, 1.02, 1.936, 1.84]]) put(a, b, -0.112, c, d, 0.06, [0.3, 0.29, 0.33], { wear: 1, solid: false }); // prettier-ignore
      put(0.86, 1.02, -0.1, 1.9, 1.84, -0.09, [0.3, 0.36, 0.42], { kind: "glass", wear: 0.5 });
      put(1.36, 1.02, -0.097, 1.385, 1.84, -0.06, 15, S);
    }
    hullWall(r, "W", 0, -1.6, 1.6, H, [[-0.52, 0.52, 1.98]], { ...wall, core: 0.1 });
    // the front: a wall to the sill, the slanted frame, the glass
    r.box(2.86, -0.1, -1.18, 2.98, 0.9, 1.18, DARK);
    for (const z of [-0.78, 0, 0.78]) r.box(2.83, 0.05, z - 0.36, 2.86, 0.6, z + 0.36, W, { wear: 0.9 });
    r.box(2.8, 0.88, -1.2, 3.0, 0.935, 1.2, [0.33, 0.31, 0.34], { wear: 1 });
    r.box(2.24, 2.0, -1.2, 2.44, 2.16, 1.2, [0.3, 0.29, 0.34], { wear: 1 });
    const lean = (z, w, d, c, q = {}) => r.box(2.625 - d, 1.47 - 0.64, z - w, 2.625 + d, 1.47 + 0.64, z + w, c, { solid: false, turn: [0, 0, th], ...q });
    for (const z of [-1.15, 1.15]) (lean(z, 0.045, 0.05, [0.33, 0.31, 0.34], { wear: 1 }), lean(z * 0.985, 0.018, 0.062, RIM, { wear: 1 }));
    for (const z of [-0.7, 0.7]) lean(z, 0.014, 0.03, [0.27, 0.26, 0.31], { wear: 1 });
    for (const q of [-1, 1]) {
      // the quarters between the front glass and the sides
      const along = (x0, z0, x1, z1, y0, y1, d, c) => {
        const l = Math.hypot(x1 - x0, z1 - z0) / 2 + 0.02, x = (x0 + x1) / 2, z = (z0 + z1) / 2; // prettier-ignore
        r.box(x - l, y0, z - d, x + l, y1, z + d, c, { turn: [0, Math.atan2(-(z1 - z0), x1 - x0), 0], wear: 1 });
      };
      along(2, 1.62 * q, 2.92, 1.18 * q, -0.1, 0.9, 0.05, W);
      along(1.98, 1.6 * q, 2.92, 1.15 * q, 0.88, 0.935, 0.09, [0.33, 0.31, 0.34]);
      along(1.98, 1.6 * q, 2.36, 1.15 * q, 2.0, 2.16, 0.08, [0.3, 0.29, 0.34]);
      r.box(1.95, 0.003, 1.6 * q - 0.068, 2.05, H - 0.004, 1.6 * q + 0.068, [0.3, 0.29, 0.34], { wear: 1 });
      // her snub nose and the two cannons, out there
      r.box(2.6, 0.34, 1.62 * q - 0.12, 3.5, 0.6, 1.62 * q + 0.12, [0.3, 0.28, 0.3], { wear: 1 });
      r.box(2.7, 0.38, 1.1 * q, 3.1, 0.56, 1.6 * q, [0.24, 0.23, 0.27], { wear: 1 });
      r.box(3.5, 0.41, 1.62 * q - 0.045, 4.75, 0.5, 1.62 * q + 0.045, [0.2, 0.2, 0.25], { wear: 1 });
      r.box(4.62, 0.38, 1.62 * q - 0.075, 4.84, 0.53, 1.62 * q + 0.075, [0.42, 0.28, 0.18], { wear: 1 });
      r.box(3.1, 0.5, q * 0.45 - 0.3, 4.6, 0.74, q * 0.45 + 0.3, q > 0 ? [0.36, 0.34, 0.36] : [0.44, 0.25, 0.15], { wear: 1, turn: [q * 0.16, 0, -0.05] });
    }
    r.box(2.97, 0.36, -0.5, 4.6, 0.55, 0.5, [0.2, 0.2, 0.25], { wear: 1 });
    r.box(4.55, 0.42, -0.62, 4.95, 0.68, 0.62, [0.3, 0.29, 0.33], { wear: 1 });
    r.box(3.05, 0.71, -0.05, 4.9, 0.8, 0.05, [0.26, 0.25, 0.3], { wear: 1, turn: [0, 0, -0.03] });
    // ---- the desk: its slope, the hood with three round and square faces, plain switches ----
    r.box(2.12, 0, -1.12, 2.82, 0.66, 1.12, [0.2, 0.2, 0.26], { wear: 0.6 });
    r.box(2.08, 0.66, -1.14, 2.84, 0.71, 1.14, [0.29, 0.28, 0.32], { wear: 0.9 });
    r.box(2.36, 0.71, -0.62, 2.8, 0.985, 0.62, [0.17, 0.17, 0.23], { wear: 0.8 });
    r.box(2.3, 0.985, -0.65, 2.8, 1.01, 0.65, [0.3, 0.28, 0.31], { wear: 1 });
    for (const z of [-0.4, 0, 0.4]) {
      panelFrame(wallFace(r, "E", 2.36), z - 0.165, 0.745, z + 0.165, 0.97, 0.014, 0.02, 15);
      r.box(2.352, 0.759, z - 0.151, 2.36, 0.956, z + 0.151, [0.02, 0.026, 0.04], { kind: "rubber", solid: false });
    }
    for (let i = 0; i < 22; i++) {
      const z = -1.05 + i * 0.1,
        k = hash(i * 3.3);
      if (Math.abs(z) < 0.66 && i % 2) continue;
      r.box(2.16, 0.71, z, 2.19, 0.735 + k * 0.012, z + 0.035, k > 0.7 ? [0.55, 0.2, 0.1] : [0.4, 0.38, 0.36], S);
      if (Math.abs(z) > 0.66) {
        r.box(2.28 + k * 0.2, 0.71, z - 0.02, 2.32 + k * 0.2, 0.724, z + 0.05, [0.5, 0.46, 0.4], S);
        if (k > 0.45) r.box(2.56, 0.71, z, 2.576, 0.717, z + 0.016, k > 0.75 ? [1, 0.35, 0.15] : [1, 0.75, 0.35], { glow: 0.12, solid: false, lampless: true });
      }
    }
    // the two posts with your controls, pedals, seat
    for (const p of [HELM_STICK, HELM_LEVER]) {
      r.box(p[0] - 0.07, 0.56, p[2] - 0.075, 2.12, 0.655, p[2] + 0.075, [0.23, 0.23, 0.28], { wear: 1 });
      r.box(p[0] - 0.055, 0.655, p[2] - 0.055, p[0] + 0.055, 0.675, p[2] + 0.055, [0.33, 0.3, 0.3], { wear: 1, solid: false });
      r.box(p[0] - 0.035, 0.675, p[2] - 0.035, p[0] + 0.035, 0.75, p[2] + 0.035, BLACK, { kind: "rubber", solid: false });
      r.box(1.9, 0.02, p[2] * 0.6 - 0.06, 1.93, 0.24, p[2] * 0.6 + 0.06, [0.4, 0.38, 0.38], { turn: [0, 0, -0.5], wear: 1, solid: false }); // prettier-ignore
      r.box(1.9, 0, p[2] * 0.6 - 0.015, 2.12, 0.07, p[2] * 0.6 + 0.015, 15, S);
    }
    r.box(0.82, 0, -0.16, 1.2, 0.34, 0.16, [0.2, 0.2, 0.25], { wear: 0.9 });
    r.box(0.6, 0.34, -0.245, 1.26, 0.4, 0.245, [0.26, 0.25, 0.29], { wear: 0.9 });
    r.box(0.78, 0.4, -0.235, 1.25, 0.475, 0.235, [0.42, 0.2, 0.11], { kind: "cloth" });
    r.box(0.64, 0.42, -0.24, 0.76, 1.22, 0.24, [0.4, 0.19, 0.11], { kind: "cloth", turn: [0, 0, 0.1] });
    r.box(0.58, 0.3, -0.25, 0.66, 1.25, 0.25, [0.24, 0.24, 0.29], { wear: 1, turn: [0, 0, 0.1] });
    for (const z of [-0.2, 0.17]) r.box(0.735, 0.55, z - 0.015, 0.75, 1.2, z + 0.03, [0.16, 0.16, 0.18], { kind: "cloth", solid: false, turn: [0, 0, 0.1] }); // straps
    r.box(1.0, 0.476, -0.1, 1.09, 0.482, 0.08, [0.34, 0.34, 0.3], { kind: "cloth", solid: false, turn: [0, 0.3, 0] }); // a mended tear
    // overhead: switches, pipes, a charm that swings
    r.box(1.0, 2.02, -0.3, 1.62, 2.11, 0.3, [0.22, 0.22, 0.28], { wear: 0.9, solid: false });
    for (let i = 0; i < 12; i++) r.box(1.08 + (i % 4) * 0.13, 1.995, -0.22 + Math.floor(i / 4) * 0.17, 1.1 + (i % 4) * 0.13, 2.02, -0.17 + Math.floor(i / 4) * 0.17, i === 5 ? [0.7, 0.2, 0.1] : [0.45, 0.42, 0.4], S); // prettier-ignore
    pipe(r, [0, 2.06, -1.42], [2, 2.06, -1.42], 0.035, [0.42, 0.24, 0.16], { joints: 1.1 });
    pipe(r, [0, 2.07, 1.46], [2, 2.07, 1.46], 0.028, [0.2, 0.32, 0.35], { joints: 0.9 });
    for (const [i, y] of [1.95, 1.985, 2.02].entries()) cable(r, [0.02, y, 1.36 - i * 0.02], [2, y, 1.36 - i * 0.02], 0.05, [BLACK, [0.4, 0.16, 0.09], BLACK][i], 0.011); // prettier-ignore
    tapedCable(r, 0.05, 0.75, 2.05, 0.9);
  }
  yield;
  // ---- the lights of the helm ----
  const cabin = ceilingLamp(helm, 0.5, 0, 2.15, { w: 0.4, d: 0.16, power: 1.7, reach: 4, c: WARM, fill: 0.22, fail: "dip", failing: 0.3 }),
    desk = helm.lamp(2.18, 1.0, 0, { bare: true, shadow: false, dir: [-0.8, -0.6, 0], power: 0.5, reach: 1.7, c: [1, 0.6, 0.3], fill: 0.35 }),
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
      n = hullWall(r, "N", -2.1, -6.2, -0.2, H, [[-2.75, -1.95, 1.72, 1.24]], { ...wall, c: [0.38, 0.33, 0.31], plain: [[-4.4, -2.9]] }),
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
    m.box(-0.013, 0, -0.013, 0.013, 0.13, 0.013, [0.38, 0.36, 0.38], S);
    m.box(-0.024, 0.11, -0.02, 0.022, 0.255, 0.02, [0.1, 0.1, 0.13], { kind: "rubber", solid: false });
    m.box(-0.02, 0.11, -0.024, 0.018, 0.255, 0.024, [0.1, 0.1, 0.13], { kind: "rubber", solid: false });
    m.box(-0.03, 0.255, -0.026, 0.034, 0.285, 0.026, [0.34, 0.32, 0.34], { solid: false, wear: 1 });
    m.box(0.0, 0.285, -0.01, 0.02, 0.293, 0.01, m === stick ? [0.8, 0.2, 0.08] : [0.7, 0.5, 0.2], S);
  }
  // left face: five plates (five lamps), the shield under them. right face: energy. middle: who is round you
  const plates = [0, 1, 2, 3, 4].map(i => {
      const m = part("plate", [2.35, 0.9, -0.52 + i * 0.054]);
      glow(m, -0.004, -0.032, 0, 0, 0.032, 0.038, [1, 0.62, 0.24]);
      return m;
    }),
    shield = part("shield", [2.35, 0.8, -0.52]),
    power = part("power", [2.35, 0.86, 0.27]),
    dish = part("dish", [2.35, 0.857, 0]);
  glow(shield, -0.004, -0.014, 0, 0, 0.014, 0.254, [0.35, 0.7, 1]);
  glow(power, -0.004, -0.045, 0, 0, 0.045, 0.26, [1, 0.72, 0.3]);
  for (let i = 1; i < 10; i++) helm.box(2.344, 0.81, 0.265 + i * 0.026, 2.347, 0.91, 0.27 + i * 0.026, [0.03, 0.03, 0.05], { solid: false, rim: 0 }); // (the bar's divisions)
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832; for (const q of [0.092, 0.05]) dish.box(-0.003, Math.sin(a) * q - 0.0016, Math.cos(a) * q - 0.0016, -0.001, Math.sin(a) * q + 0.0016, Math.cos(a) * q + 0.0016, [0.8, 0.45, 0.2], { glow: 0.04, solid: false, lampless: true }); } // prettier-ignore
  glow(dish, -0.004, -0.004, -0.004, -0.001, 0.004, 0.004, [1, 0.9, 0.7], 0.1);
  const blips = [0, 1, 2, 3].map(() => {
    const m = part("blip", [2.346, 0.857, 0]);
    glow(m, -0.002, -0.007, -0.007, 0, 0.007, 0.007, [1, 0.25, 0.12], 0.3);
    m.hidden = true;
    return m;
  });
  for (const m of [...plates, shield, power, dish, ...blips]) m.fx = true;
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
  const kit = { shutters: plates2, ticks, helm, hold, stick, lever, plates, shield, power, blips, cracks, flap, sparkL, sparkR, smoke, puffs: helm.fx.filter(m => m.name === "steam"), cabin, desk, sun, red, burst }; // prettier-ignore
  return {
    name: "Your ship",
    rooms: [helm, hold],
    movers,
    portals: [{ rooms: [hold, helm], box: [-0.25, 0, -0.55, 0.05, 2.0, 0.55] }],
    doors: { hatch: movers.find(m => m.name === "hatch") },
    kit,
    space: o.space === null ? undefined : yield* laneSteps(),
    spots: { helm: [0.35, 0.95], hold: [-3, 0.6], bunk: [-4.3, -0.8], bench: [-1.9, 1.0] },
    spawn: [-4.2, 0.55, -0.12],
    uses: [
      {
        at: [0.9, 0.9, 0],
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
  add(helm, [2.7, 1.5, 0], [0, 0, 1, 0, -sn, cs, 0, 0, -cs, -sn, 0, 0, 3.02, 0.84, 0, 1], [-sn * 1.45, cs * 1.45, 0], b => ribs(b, 1.2, 1.36, 0.035));
  for (const q of [-1, 1]) {
    const a = Math.atan2(-0.44 * q, 0.92); // (along the sill from the front corner to the side)
    add(helm, [2.5, 1.5, 1.45 * q], [Math.cos(a), 0, Math.sin(a), 0, 0, 1, 0, 0, -Math.sin(a), 0, Math.cos(a), 0, 2.52, 0.84, 1.47 * q - (q > 0 ? 0 : 0.05), 1], [0, 1.3, 0], b => (ribs(b, 0.62, 1.22, 0.03), b(-0.62, 0, 0, 0.62, 1.22, 0.06)));
    add(helm, [1.38, 1.5, 1.8 * q], [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1.38, 0.98, 1.76 * q - (q > 0 ? 0 : 0.03), 1], [0, 1, 0], b => ribs(b, 0.6, 0.92, 0.03));
  }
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
    // the Concord: two loose rings round a sphere, all of it one dark shape before its own light
    const f = (M.concord = new Boxes());
    for (const [R, x, w, n] of [[1500, -380, 90, 44], [1180, 330, 70, 36]]) for (let k = 0; k < n; k++) { const t = (k / n) * 6.2832; f.box(x - w, R - w * 0.8, -((R * Math.PI) / n) * 1.04, x + w, R + w * 0.8, ((R * Math.PI) / n) * 1.04, [0.3, 0.27, 0.28], { turn: [t, 0, 0], pivot: [x, 0, 0] }); if (k % 4 === 0) f.box(x - w * 0.3, 380, -22, x + w * 0.3, R, 22, [0.3, 0.27, 0.28], { turn: [t, 0, 0], pivot: [x, 0, 0] }); f.box(x - w * 1.02, R - w * 0.3, -((R * Math.PI) / n) * 0.9, x - w, R + w * 0.3, ((R * Math.PI) / n) * 0.9, [0.2, 0.2, 0.25], { turn: [t, 0, 0], pivot: [x, 0, 0], kind: "screen", wear: 0.9 }); } // prettier-ignore
    for (let k = 0; k < 6; k++) for (let j = -2; j < 3; j++) { const r = Math.cos(j * 0.5) * 430; f.box(-Math.cos(j * 0.5) * 60 + j * 180 - 95, -r * 0.55, -r, j * 180 + 95, r * 0.55, r, [0.26, 0.24, 0.26], { turn: [(k / 6) * Math.PI, 0, 0], pivot: [0, 0, 0] }); } // prettier-ignore
    f.pixel = 8;
    f.cell = 0;
  }
  const M = LANE_MESHES,
    s = SPACE.sun,
    l = len3(...s),
    things = [
      spaceThing(M.wreck, [330, -70, 235], [0.32, 0.06, 0.35]),
      spaceThing(M.tanker, [560, 165, -120], [2.2, -0.28, 2.6]),
      spaceThing(M.scrap, [0, 0, 0]),
      spaceThing(M.holdfast, [-2790, 70, 40], [Math.PI / 2, 0, 0.0], { noShade: true }),
      spaceThing(M.concord, [(s[0] / l) * 9800 + 400, (s[1] / l) * 9800, (s[2] / l) * 9800], [0.55, 0.14, 0.2], { noShade: true }), // prettier-ignore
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
  return spaceMake({
    things,
    lights,
    middle: [330, 20, 90],
    reach: 700,
    // big hulls as thick lines, for bumping into and hiding behind
    hits: [spaceLine(things[0].mat, -450, -85, 60), spaceLine(things[0].mat, 60, 360, 60), spaceLine(things[1].mat, -205, 205, 34)],
  });
}

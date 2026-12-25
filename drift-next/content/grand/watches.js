// ===== the crossing's jobs on the ship herself (Watch) =====
// The knock (watch 1): the wall answers; behind it the hole you will hide in later, and the voice of the runner who hid there before you.
// Short of air (watch 2): the scrubber chokes; heat or the forward guns go dark; one lamp, one mask, two people.
// The sweep (watch 3): a patrol cutter puts its white light through her windows, one after another.
// All in place "lane"; how a job is written: GRAND-NOTES.md "Watch", js/73-crossing.js. What stays: facts cross.wall, cross.heat, cross.guns, cross.burnt, cross.seen, cross.hole.
const WATCH = { lamp: null, crawl: null, air: null, beam: null, panel: 0, panelTo: 0, fan: 1, fanV: 1, turn: 0, humT: 0, seen: 0 };
HOLDS.watchlamp = { at: [0, 0.06, 0.03], y: [1, 0, 0], z: [0, 1, 0], curl: 0.62, grip: "hold" };
// a hand lamp: a grip, a cage, a round of glass at its front end (+z)
ITEM_SHAPES.watchlamp = m => {
  m.box(-0.02, -0.07, -0.02, 0.02, 0.05, 0.02, [0.12, 0.12, 0.14], { kind: "rubber" });
  m.box(-0.045, 0.05, -0.045, 0.045, 0.13, 0.05, [0.5, 0.33, 0.14], { wear: 1 });
  m.box(-0.036, 0.058, 0.05, 0.036, 0.122, 0.056, [1, 0.82, 0.55], { glow: 0.9 });
  for (const y of [0.07, 0.088, 0.106]) m.box(-0.045, y, 0.058, 0.045, y + 0.005, 0.063, [0.3, 0.3, 0.32]);
};
// a voice out of a strip, out of a wall, out of a cutter
const WATCH_STRIP = { name: "The strip", voice: "tired", id: "strip", at: [-0.72, 0.42, -2.36] },
  WATCH_CUTTER = { name: "Patrol cutter", voice: "low", id: "cutter", at: [0.32, 1.4, -1.5] }; // prettier-ignore
// a lamp that moves and throws shadows: put it at `at`, looking to `to`
function watchAim(l, at, to) {
  const x = to[0] - at[0], y = to[1] - at[1], z = to[2] - at[2], k = 1 / (len3(x, y, z) || 1); // prettier-ignore
  for (let i = 0; i < 3; i++) l.at[i] = at[i];
  ((l.dir[0] = x * k), (l.dir[1] = y * k), (l.dir[2] = z * k));
  if (l.map >= 0) ((l.mat = lampMat(l)), (l.stale = true));
}
// ---------- what is built into her for them ----------
const SCRUB = { x: -5.87, z: -0.4, stand: [-5.12, -0.42], he: [-5.05, 0.5, Math.PI + 0.5], cart: [-5.98, 0.93, -0.55], out: [-5.55, 0.93, -0.55] };
const WATCH_NOOK = { x: -2.33, z: 1.72, yaw: -Math.PI / 2, h: 0.1 }; // (between the lock and the bench, right across from the slot)
addCrossBuild((P, hold, helm, part) => {
  const S = { solid: false }, o = { wear: 1 }, INK = [0.12, 0.12, 0.15], DK = [0.2, 0.2, 0.24], AMB = [0.62, 0.42, 0.16], W = (WATCH.crawl = {}), A = (WATCH.air = {}), B = (WATCH.beam = {}); // prettier-ignore
  Object.assign(WATCH, { panel: 0, panelTo: 0, fan: fact("cross.job.air") ? 1 : 1, fanV: 1 });
  // ---- the hole behind the wall: what the runner before you left ----
  hold.box(-2.06, 0.04, -2.55, -1.7, 0.16, -2.2, [0.3, 0.27, 0.22], { kind: "cloth", ...S }); // his bed: a rolled coat at one end
  hold.box(-1.66, 0.04, -2.54, -0.5, 0.075, -2.19, [0.2, 0.21, 0.24], { kind: "cloth", ...S });
  hold.box(-0.62, 0.08, -2.5, -0.54, 0.24, -2.42, [0.28, 0.4, 0.42], S); // an empty cup, a tin scraped clean
  hold.box(-0.78, 0.08, -2.52, -0.66, 0.12, -2.42, [0.5, 0.42, 0.28], { ...o, ...S });
  hold.box(-0.8, 0.3, -2.56, -0.46, 0.325, -2.36, DK, { ...o, ...S }); // a ledge with the strip on it
  // the pipe that knocks: thin, along the back, its end free by a finger's width
  W.pipe = part("crosspipe", hold, [-1.98, 0.64, -2.46], b => { b(-0.1, -0.016, -0.016, 1.45, 0.016, 0.016, [0.55, 0.36, 0.2], { ...o, ...S }); b(-0.13, -0.034, -0.034, -0.07, 0.034, 0.034, [0.4, 0.38, 0.38], { ...o, ...S }); }, {}); // prettier-ignore
  W.wrap = part("crosswrap", hold, [-2.0, 0.64, -2.46], b => { for (let i = 0; i < 5; i++) b(-0.1 + i * 0.09, -0.07 - 0.02 * (i % 2), -0.06, 0.0 + i * 0.09, 0.07, 0.07 + 0.015 * (i % 3), [0.34 + 0.03 * (i % 2), 0.2, 0.15], { kind: "cloth", ...S }); }, { hidden: true }); // prettier-ignore
  W.cloth = part("crossblanket", hold, [-1.92, 0.16, -2.36], b => { for (let i = 0; i < 4; i++) b(-0.17 + 0.03 * i, i * 0.045, -0.13, 0.17 - 0.02 * i, 0.045 + i * 0.045, 0.13, [0.34 + 0.03 * (i % 2), 0.2, 0.15], { kind: "cloth", ...S }); }, {}); // prettier-ignore
  // the strip: a flat tin with a slot and one button that still has light in it
  W.strip = part("crossstrip", hold, [-0.64, 0.325, -2.44], b => { b(-0.075, 0, -0.045, 0.075, 0.035, 0.045, [0.3, 0.31, 0.34], { ...o, ...S }); b(-0.055, 0.035, -0.02, 0.02, 0.0365, -0.012, INK, S); b(-0.055, 0.035, 0.006, 0.02, 0.0365, 0.014, INK, S); }, {}); // prettier-ignore
  W.button = part("crossbutton", hold, [-0.595, 0.362, -2.44], b => b(-0.01, 0, -0.01, 0.01, 0.007, 0.01, [1, 0.5, 0.14], { glow: 0.5, ...S, lampless: true }), { fx: true });
  // eleven strokes on the inside of the panel, cut with something blunt. They go with it when it slides
  W.marks = part("crossmarks", hold, [CRAWL.x, 0, -2.085], b => {
    for (let i = 0; i < 11; i++) {
      const x = 0.255 - i * 0.047 - (i > 4 ? 0.02 : 0) - (i > 9 ? 0.02 : 0), h = 0.026 + 0.008 * hash(i * 3), y = 0.612 + 0.006 * hash(i * 5), q = { ...S, rim: 0, noShadow: true, turn: [0, 0, (hash(i) - 0.5) * 0.3] }; // prettier-ignore
      b(x - 0.0055, y - h - 0.002, -0.0185, x + 0.0015, y + h, -0.0168, [0.14, 0.09, 0.07], q);
      b(x - 0.0028, y - h, -0.0195, x + 0.0042, y + h, -0.0178, [0.95, 0.83, 0.64], q);
    }
  }, {}); // prettier-ignore
  W.lamp = hold.lamp(CRAWL.x + 0.2, 0.72, -2.4, { rank: 90, bare: true, pure: true, shadow: false, mine: true, on: 0, power: 0.55, reach: 1.8, c: [1, 0.68, 0.36], fill: 0.55 });
  W.ends = [-1.62, -0.95].map((x, i) => hold.lamp(x, 0.84, -2.3, { rank: 90, bare: true, pure: true, shadow: false, mine: true, on: 0, power: 2.6, reach: 1.5, dir: [i ? 0.6 : -0.6, -0.8, -0.1], c: [1, 0.68, 0.36], fill: 0.6 })); // (what the little light of the strip and yours give, to its two ends)
  W.slit = hold.lamp(CRAWL.x, 0.47, -1.99, { rank: 60, bare: true, pure: true, shadow: false, mine: true, on: 0, power: 1.1, reach: 5.5, dir: [0, 0.02, -1], cone: 95, c: [1, 0.66, 0.38], fill: 0.2 });
  // ---- the scrubber: her lung, on the stern wall between the bunk and the drive ----
  {
    const x = SCRUB.x, z0 = -0.92, z1 = 0.16; // prettier-ignore
    hold.box(-6.12, 0.38, z0, x - 0.02, 0.44, z1, INK, o);
    hold.box(-6.12, 1.6, z0, x, 1.68, z1, INK, o);
    for (const z of [z0, z1 - 0.05]) hold.box(-6.12, 0.38, z, x, 1.68, z + 0.05, INK, o);
    hold.box(-6.12, 0.44, z0, -6.08, 1.6, z1, [0.07, 0.07, 0.08], S);
    hold.box(-6.1, 0.72, z0 + 0.05, x - 0.01, 0.76, z1 - 0.05, DK, { ...o, ...S }); // a shelf: the cartridge above it, valves under it
    hold.box(-6.1, 1.13, z0 + 0.05, x - 0.01, 1.17, z1 - 0.05, DK, { ...o, ...S });
    for (let i = 0; i < 4; i++) hold.box(-6.05, 0.5, z0 + 0.14 + i * 0.22, -5.95, 0.68, z0 + 0.22 + i * 0.22, [0.42, 0.26, 0.15], { ...o, ...S });
    pipe(hold, [-6.0, 1.68, -0.7], [-6.0, 2.3, -0.7], 0.05, [0.3, 0.32, 0.36], { joints: 0.5 });
    pipe(hold, [-6.0, 1.68, -0.1], [-6.0, 2.3, -0.1], 0.04, [0.42, 0.24, 0.16], { joints: 0.4 });
    // the fan's round, a cage before it
    for (let i = 0; i < 12; i++) hold.box(-5.96, 1.38 + 0.185, -0.4 - 0.05, -5.93, 1.38 + 0.2, -0.4 + 0.05, AMB, { ...o, ...S, turn: [(i / 12) * 6.2832, 0, 0], pivot: [-5.95, 1.38, -0.4] });
    for (const a of [0, 1.0472, 2.0944]) hold.box(-5.925, 1.374, -0.6, -5.915, 1.386, -0.2, [0.3, 0.3, 0.33], { ...S, turn: [a, 0, 0], pivot: [-5.92, 1.38, -0.4] });
    A.fan = part("crossfan", hold, [-5.98, 1.38, -0.4], b => { for (let i = 0; i < 5; i++) b(-0.006, 0.03, -0.045, 0.006, 0.175, 0.045, [0.42, 0.43, 0.47], { ...S, wear: 0.6, turn: [(i / 5) * 6.2832, 0.35, 0], pivot: [0, 0, 0] }); b(-0.02, -0.03, -0.03, 0.02, 0.03, 0.03, AMB, S); }, {}); // prettier-ignore
    // its lid: a plate that slides up over the fan; the cartridge behind it
    A.lid = part("crosslid", hold, [x, 0.94, -0.38], b => { b(-0.02, -0.19, -0.48, 0.005, 0.19, 0.48, [0.52, 0.33, 0.15], { ...o, ...S }); b(0.005, -0.03, -0.12, 0.03, -0.01, 0.12, INK, S); b(0.005, -0.17, -0.46, 0.008, -0.13, 0.46, AMB, { kind: "hazard", ...S }); }, {}); // prettier-ignore
    A.cart = part("crosscart", hold, SCRUB.cart, b => { b(-0.09, -0.14, -0.16, 0.08, 0.14, 0.16, [0.24, 0.23, 0.22], { ...o, ...S }); for (let i = 0; i < 6; i++) b(0.08, -0.115 + i * 0.04, -0.14, 0.09, -0.09 + i * 0.04, 0.14, [0.035, 0.032, 0.03], { ...S, rim: 0, kind: "cloth" }); b(0.09, -0.015, -0.05, 0.115, 0.015, 0.05, AMB, S); }, {}); // prettier-ignore
    A.clean = part("crossclean", hold, [0, -9, 0], b => { for (let i = 0; i < 6; i++) b(0.0905, -0.115 + i * 0.04, -0.14, 0.094, -0.09 + i * 0.04, 0.14, [0.6, 0.55, 0.42], { ...S, rim: 0, kind: "cloth" }); }, { hidden: true }); // prettier-ignore
    // the board beside it: two thick handles (up: it burns), a third for all of her, one lever that starts the fan
    hold.box(-6.14, 0.7, 0.2, -6.1, 1.62, 0.36, DK, o);
    hold.box(-6.14, 1.7, -0.95, -6.1, 1.98, 0.36, DK, o);
    A.handle = [-0.72, -0.4, 0.12].map((z, i) => part("crosshandle", hold, [-6.06, 1.84, z], b => { b(-0.035, -0.02, -0.02, 0.02, 0.02, 0.02, INK, S); b(0.0, -0.014, -0.014, 0.1, 0.014, 0.014, [0.3, 0.3, 0.33], S); b(0.085, -0.03, -0.045, 0.12, 0.03, 0.045, [[0.85, 0.35, 0.1], [0.3, 0.6, 0.72], [0.75, 0.7, 0.6]][i], { kind: "rubber", ...S }); }, {})); // prettier-ignore
    A.eyes = [-0.72, -0.4, 0.12].map((z, i) => part("crosseye", hold, [-6.095, 1.935, z], b => b(0, -0.012, -0.012, 0.012, 0.012, 0.012, [[1, 0.42, 0.12], [0.4, 0.85, 1], [1, 0.85, 0.6]][i], { glow: 0.4, ...S, lampless: true }), { fx: true }));
    A.lever = part("crosslever", hold, [-6.08, 1.1, 0.28], b => { b(-0.02, -0.03, -0.03, 0.03, 0.03, 0.03, INK, S); b(0.02, -0.012, -0.012, 0.16, 0.012, 0.012, [0.5, 0.36, 0.18], S); b(0.15, -0.02, -0.03, 0.19, 0.02, 0.03, [0.7, 0.18, 0.1], { kind: "rubber", ...S }); }, {}); // prettier-ignore
    // the one mask she has
    hold.box(-6.12, 1.5, 0.42, -6.06, 1.53, 0.46, INK, S);
    A.mask = part("crossmask", hold, [-6.03, 1.4, 0.44], b => { b(-0.02, -0.06, -0.055, 0.05, 0.05, 0.055, [0.2, 0.21, 0.23], { kind: "rubber", ...S }); b(0.05, -0.05, -0.025, 0.09, 0.0, 0.025, [0.5, 0.36, 0.18], { ...o, ...S }); b(-0.03, -0.005, -0.06, -0.015, 0.1, 0.06, [0.33, 0.25, 0.16], { kind: "cloth", ...S }); b(0.0, -0.16, -0.03, 0.05, -0.06, 0.03, [0.35, 0.45, 0.46], { ...o, ...S }); }, {}); // prettier-ignore
    // soot that falls out of it
    A.soot = Array.from({ length: 26 }, (_, i) => ({ m: part("crosssoot", hold, [0, -9, 0], b => { const s = 0.006 + 0.02 * hash(i * 3.1) ** 2; b(-s, -s * 0.5, -s, s, s * 0.5, s, [0.04, 0.036, 0.034], { ...S, rim: 0 }); }, { hidden: true, fx: true }), v: [0, 0, 0] })); // prettier-ignore
    WATCH.light = hold.lamp(-5.0, 1.3, 0.4, { first: true, bare: true, pure: true, shadow: true, mine: true, on: 0, power: 9, reach: 6, cone: 88, dir: [-1, -0.1, -0.2], c: [1, 0.78, 0.5], fill: 0.12 });
  }
  // ---- the patrol: its light (one lamp for each window), its cutter ----
  B.lamps = [hold, helm].map((r, i) => r.lamp(i ? 4.6 : -2.35, 2.2, -4.4, { bare: true, pure: true, shadow: true, mine: true, on: 0, power: i ? 140 : 190, reach: 12, cone: i ? 72 : 60, dir: [0, -0.2, 1], c: [0.86, 0.95, 1], fill: 0.02 }));
  B.bounce = [hold.lamp(-2.35, 1.5, 0.9, { bare: true, pure: true, shadow: false, mine: true, on: 0, power: 1.4, reach: 4, c: [0.75, 0.88, 1], fill: 0.8 }), helm.lamp(1.4, 1.6, 0.6, { bare: true, pure: true, shadow: false, mine: true, on: 0, power: 1.2, reach: 3.4, c: [0.75, 0.88, 1], fill: 0.8 })]; // prettier-ignore
  // steel slats that come down over the slot, on a roll above it
  hold.box(-2.84, 1.79, -2.06, -1.86, 1.89, -1.98, INK, { ...o, ...S });
  B.slats = part("crossslats", hold, [0, 0, 0], b => { for (let i = 0; i < 9; i++) b(-2.81, -0.066 * (i + 1), -0.012, -1.89, -0.066 * i - 0.004, 0.004, [0.24 + 0.03 * (i % 2), 0.23, 0.25], { ...o, solid: false }); b(-2.5, -0.6, -0.014, -2.2, -0.585, 0.024, AMB, { ...o, ...S }); }, {}); // prettier-ignore
  // a cup, left on the corner of the little table
  B.cup = part("crosscup", hold, [-1.97, 0.741, -1.93], b => { b(-0.032, 0, -0.032, 0.032, 0.082, 0.032, [0.5, 0.38, 0.26], { ...o, ...S }); b(-0.025, 0.079, -0.025, 0.025, 0.083, 0.025, [0.05, 0.05, 0.06], S); b(0.032, 0.02, -0.006, 0.05, 0.06, 0.006, [0.42, 0.32, 0.22], { ...o, ...S }); }, {}); // prettier-ignore
  Object.assign(WATCH, { shut: 0, shutTo: 0 });
  // a small grille by the helm's way: what comes in over the lane
  helm.box(0.24, 1.3, -1.545, 0.44, 1.5, -1.5, INK, { ...o, ...S });
  for (let i = 0; i < 5; i++) helm.box(0.265, 1.33 + i * 0.03, -1.5, 0.415, 1.342 + i * 0.03, -1.494, AMB, { ...o, ...S });
  B.eye = part("crosscom", helm, [0.415, 1.475, -1.495], b => b(-0.01, -0.01, 0, 0.01, 0.01, 0.008, [1, 0.3, 0.12], { glow: 0.6, ...S, lampless: true }), { hidden: true, fx: true });
  // the cutter: a blunt dark wedge, all lamp at its front end
  if (!WATCH_CUTTER.mesh) {
    const c = (WATCH_CUTTER.mesh = new Boxes()), H = [0.2, 0.22, 0.27], q = { wear: 1 }; // prettier-ignore
    c.box(-22, -3.4, -4.2, 12, 3.2, 4.2, H, q);
    c.box(12, -2.6, -3.2, 21, 2.2, 3.2, H, { ...q, turn: [0, 0, -0.05] });
    c.box(-16, 3.2, -2, -4, 6.4, 2, [0.25, 0.26, 0.3], q);
    c.box(-4.2, 4.2, -1.7, -3.9, 5.6, 1.7, [0.9, 0.75, 0.5], { glow: 0.5 });
    for (const z of [-5.6, 5.6]) (c.box(-24, -1.8, z - 1.5, -4, 1.8, z + 1.5, [0.27, 0.2, 0.17], q), c.box(-24.6, -1.2, z - 1, -24, 1.2, z + 1, [1, 0.45, 0.14], { glow: 0.8 }));
    for (let i = 0; i < 9; i++) c.box(-20 + i * 3.6, -3.5 - (i % 2) * 0.5, -3.6, -18 + i * 3.6, 3.4, 3.6 + (i % 3) * 0.8, [0.17, 0.18, 0.22], q);
    for (const z of [-2.4, 2.4]) c.box(8, -4.8, z - 0.4, 20, -3.9, z + 0.4, [0.14, 0.14, 0.17], q);
    c.box(19.5, 1.6, -1.1, 21.6, 3.8, 1.1, [0.9, 0.96, 1], { glow: 1 });
    c.pixel = 0.3;
  }
  B.thing = spaceThing(WATCH_CUTTER.mesh, [0, -9e3, 0], [0, 0, 0], { still: false, hidden: true, noShade: true });
  P.space.things.push(B.thing);
}); // prettier-ignore
// every frame of the crossing: the panel, the fan, the light in somebody's hand
CROSS_TICKS.push(dt => {
  const W = WATCH, K = PLACE.kit, A = W.air, C = W.crawl; // prettier-ignore
  W.panel += clamp(W.panelTo - W.panel, -dt * 1.5, dt * 1.5);
  K.crawl.at[0] = C.marks.at[0] = CRAWL.x + smooth(W.panel) * 0.86;
  C.marks.mat[12] = C.marks.at[0];
  C.wrap.hidden = fact("cross.wall") !== "packed" && !C.wrapped;
  C.cloth.hidden = !C.wrap.hidden;
  if (C.shiver > 0) ((C.shiver = Math.max(0, C.shiver - dt)), (C.pipe.mat[13] = 0.64 + Math.sin(time * 90) * 0.006 * C.shiver));
  W.fanV += clamp(W.fan - W.fanV, -dt / 5, dt / 2.5);
  W.turn += dt * W.fanV * 9;
  spacePose(A.fan.mat, ...A.fan.at, 0, 0, W.turn);
  if (W.fanV > 0.2 && (W.humT -= dt) < 0) ((W.humT = 1.7), sfx("hum", A.fan.at, 0.1 * W.fanV));
  A.handle.forEach((m, i) => { const down = i === 0 ? fact("cross.heat") === "off" : i === 1 ? fact("cross.guns") === "dark" : W.dead; m.k = (m.k ?? (down ? 1 : 0)) + clamp((down ? 1 : 0) - (m.k ?? 0), -dt * 5, dt * 5); spacePose(m.mat, ...m.at, 0, 0.55 - 1.3 * m.k, 0); A.eyes[i].hidden = m.k > 0.5; }); // prettier-ignore
  spacePose(A.lever.mat, ...A.lever.at, 0, W.fan > 0.5 ? 0.5 : -0.5, 0);
  // the hand lamp
  const it = SCENES.items.watchlamp, l = W.light, B = W.beam; // prettier-ignore
  W.shut += clamp(W.shutTo - W.shut, -dt * 1.3, dt * 1.3);
  ((B.slats.mat[5] = Math.max(0.03, smooth(W.shut))), (B.slats.mat[13] = B.slats.at[1] = 1.8), (B.slats.mat[14] = B.slats.at[2] = -2.04));
  const cj = CROSS.job, c = cj && cj.id === "sweep" ? cj.d.cup || 0 : 0; // (the cup lives on the table, but not while you two cook on it)
  B.cup.hidden = !!(cj && (cj.id === "pot" || cj.id === "hums")) || (typeof NIGHT === "object" && !!NIGHT.linger);
  if (!W.cupDown) spacePose(B.cup.mat, -1.97 + 0.004 * Math.sin(time * 41) * (c > 0 && c < 1 && !cj.d.cupHeld ? 1 : 0), 0.741, -1.93 + 0.41 * c, c * 2, 0, 0);
  l.on += clamp((it && it.show ? 1 : 0) - l.on, -dt * 3, dt * 3);
  l.power = W.lap ? 1.5 : CROSS.job && CROSS.job.id === "knock" ? 3.5 : 9;
  if (l.on > 0.01 && it) {
    const F = it.F, p = F.p, to = W.lampTo; // prettier-ignore
    if (to) { const d = [to[0] - p[0], to[1] - p[1] - 0.09, to[2] - p[2]], n = 1 / (len3(...d) || 1); if (!it.by) d[1] *= 1; watchAim(l, [p[0] + d[0] * n * 0.13, p[1] + 0.09 + d[1] * n * 0.13, p[2] + d[2] * n * 0.13], to); } // prettier-ignore
  }
  for (const s of A.soot) {
    if (s.m.hidden) continue;
    s.v[1] -= 5 * dt;
    for (let i = 0; i < 3; i++) s.m.at[i] = s.m.mat[12 + i] += s.v[i] * dt;
    if (s.m.mat[13] < 0.012) ((s.m.mat[13] = s.m.at[1] = 0.012), s.v.fill(0));
  }
}); // prettier-ignore
// he has the lamp in his right hand, held out; or it is put away
function watchLamp(on, to, lap) {
  const man = crossMan(), S = SCENES.items; // prettier-ignore
  WATCH.lampTo = to || WATCH.lampTo;
  WATCH.lap = !!lap;
  if (!on) return void (S.watchlamp && ((S.watchlamp.show = false), (S.watchlamp.by = null), man && (man.arms[1].holding = null)));
  if (!man) return;
  const it = S.watchlamp || itemMake({ name: "watchlamp", kind: "watchlamp", at: [man.pos[0], 1, man.pos[2]] });
  it.show = true;
  if (lap) armHold(man, 1, [-0.1, -0.02, 0.4], [0, 0.8, -0.6], [0.9, 0, 0.1], 0.6, 0.62);
  else armHold(man, 1, [-0.12, 0.17, 0.42], [0, 0.1, 1], [0.9, 0, 0.1], 0.6, 0.62);
  if (it.by !== man) (itemInHand(it.F, man, 1, it.kind), itemTake(it, man, 1), (it.settle = 1));
}
const watchSay = (t, secs) => { const m = crossMan(); m && !m.hidden && say(m, t, secs); }; // prettier-ignore
const watchGo = (steps, loop) => { delete SCENES.actors.man; const m = crossMan(); if (!m) return; m.dropWant = 0; m.shut = false; m.leanWant = m.crouchWant = 0; actorRun("man", [...(m.sitting || m.sit > 0.02 ? [["call", p => personStand(p)], ["when", () => m.sit <= 0.02]] : []), ["call", p => armRest(p, 0, 0.6)], ...steps], loop); }; // prettier-ignore

// ---------- 1. the knock ----------
const WATCH_TAPE = [
  ["Day one. They came through the lock three abreast. I'm in the wall. They walk past my face.", 1.2],
  ["Day four. They've found out about walls. They go along and knock, three knocks, and then they stand and listen.", 1.4],
  ["The pipe in here knocks back. Whatever hits the hull, it gives three. I hold it in my hand so it can't.", 1.4],
  ["Day eleven. No boots since yesterday. I'm so thirsty I've been licking the frost off her.", 1.4],
  ["I think they've gone. I think I can let go of the pipe.", 2.4],
];
const watchKnock = (vol = 1) => (sfx("crossknock", [-1.7, 0.6, -2.2], vol), (WATCH.crawl.shiver = 1.2));
const watchIn = J => {
  const e = [...bodyCam(1).eye], y = BODY.yaw, to = y + spTurn(Math.PI / 2 - y), Q = CRAWL; // prettier-ignore
  J.d.s = "going";
  sfx("cloth", null, 0.9);
  bodyPose([[0, e[0], e[1], e[2], y, BODY.pitch, 0], [0.7, lerp(e[0], Q.x, 0.7), 1.25, lerp(e[2], -1.35, 0.75), y + spTurn(-Math.PI / 2 - y) * 0.6, -0.5, 0.05], [1.4, Q.x - 0.1, 0.8, -1.72, y + spTurn(-Math.PI / 2 - y), -0.35, 0.1], [2.1, Q.x - 0.05, 0.52, -2.12, y + spTurn(-Math.PI / 2 - y) * 0.4 + (to - y) * 0.6, 0, 0.25], [2.8, Q.x, Q.y, Q.z, to, 0.09, 0]], () => { // prettier-ignore
    Object.assign(CROSS, { eye: [Q.x, Q.y, Q.z], yaw0: Math.PI / 2, turn: 1.72 });
    J.d.s = "in";
    J.d.in = 0;
    crossSeq(J, [[0.7, () => watchSay("I'll shut it. I want to see what they saw.", 2)], [2.6, () => ((WATCH.panelTo = 0), sfx("doorShut", [Q.x, 0.4, -2], 0.5), watchAcross())], [3.6, () => ((J.d.shut = true), hudTell("Eleven strokes, cut from this side. A tin with one light on it, by your head.", 5))]]); // prettier-ignore
  }); // prettier-ignore
  BODY.pose.legs = [[0, e[0], 0.93, e[2], e[0], SELF.ankle, e[2], 0], [0.7, Q.x, 0.7, -1.2, Q.x, SELF.ankle, -0.9, 0], [1.4, Q.x + 0.05, 0.4, -1.5, Q.x + 0.2, 0.1, -1.1, 0.5], [2.1, Q.x + 0.3, 0.25, -2.0, Q.x + 0.5, 0.14, -1.6, 1], [2.8, Q.x + 0.5, 0.25, -2.38, Q.x + 0.9, 0.15, -2.4, 1]]; // prettier-ignore
};
// the panel: you hook your fingers behind its edge and pull; it comes as far as you pull it, and creeps back when you let go
const watchLow = () => USE_CAM.pitch < -0.4;
function watchPanel(J) {
  const at = [-1.5, 0.53, -2.05], d = J.d, open = () => { d.open = true; handFree(1, 0.4); WATCH.panelTo = 1; sfx("locker", [CRAWL.x, 0.5, -2.1], 0.7); sfx("adhiss", [CRAWL.x, 0.5, -2.1], 0.2); crossSeq(J, [[0.7, () => watchSay("A hole. Runners always have one. Whose was it?", 2.6)], [0.9, () => (d.hole = true)]]); }; // prettier-ignore
  stageAct({ say: "Pull at the panel", at: () => (watchLow() ? at : [0, -9, 0]), near: 1.9, secs: 1.1, done: k => k && CROSS.job === J && open(), tick: (k, on) => { if (on && !d.hook) handTouch(1, { at: () => [CRAWL.x - 0.18 + 0.86 * smooth(WATCH.panel), 0.53, -2.05], n: [0, 0, 1], form: "hook" }, 0.3); if (!on && d.hook) handFree(1, 0.4); if (on && Math.random() < 0.06) sfx("rattle", at, 0.3); d.hook = on; if (!d.open) WATCH.panelTo = k * 0.3; } }); // prettier-ignore
}
// he sits down on the deck across from the slot, the lamp in his lap: through it you see his face, listening
function watchAcross() {
  const m = crossMan(); // prettier-ignore
  if (!m) return;
  const f = seatFront(m, WATCH_NOOK);
  watchGo([["walk", crossWay(m, f[0], f[2]), 1.3, WATCH_NOOK.yaw], ["sit", WATCH_NOOK], ["lap", 0, 0.7], ["call", () => (watchLamp(true, m.neck.p, true), crossFace(3, [0.1, 0.1, -0.62]))], ["look", [CRAWL.x, 0.5, -2]]]);
}
// he told you how he did it: the pipe is there, by your feet, and your hand goes round it as his did
function watchGrip(J) {
  const at = [-1.78, 0.64, -2.44], d = J.d; // prettier-ignore
  stageAct({ say: "Hold the pipe", at, near: 1.4, secs: 1e6, most: 60, tick: (k, on) => { if (on && !d.gripped) handTouch(1, { at, n: [0, 1, 0.2], form: "grip", along: [1, 0, 0] }, 0.35); if (!on && d.gripped) handFree(1, 0.4); d.gripped = on; } }); // prettier-ignore
}
// up again and to the wall, till his legs stand before the slit; and back out of your way
const watchToWall = near => { const m = crossMan(), at = near ? [CRAWL.x + 0.04, -1.5] : [-2.45, -0.35]; m && (watchLamp(false), crossFace(near ? 1.6 : 0, [0.2, -0.3, -0.75]), watchGo([["walk", crossWay(m, ...at), near ? 1 : 0.9, near ? -Math.PI / 2 : -1], ["look", [CRAWL.x, 0.7, -2.1]]])); }; // prettier-ignore
const watchOut = (J, then) => {
  stageActStop();
  handFree(1, 0.4);
  J.d.tape = false;
  const Q = CRAWL, y = BODY.yaw, to = y + spTurn(Math.PI / 2 - y); // prettier-ignore
  WATCH.panelTo = 1;
  sfx("cloth", null, 0.8);
  J.d.s = "leaving";
  crossSeq(J, [[0.8, () => {
    CROSS.eye = null;
    bodyPose([[0, Q.x, Q.y, Q.z, y, BODY.pitch, 0], [0.9, Q.x, 0.62, -1.95, to, 0.1, 0.12], [1.9, Q.x - 0.1, 1.15, -1.35, to, 0.1, 0.04], [2.7, Q.x - 0.15, WALK.eye - WALK.bob * 2, -0.95, to, -0.02, 0]], then); // prettier-ignore
    BODY.pose.legs = [[0, Q.x + 0.5, 0.25, -2.38, Q.x + 0.9, 0.15, -2.4, 1], [0.9, Q.x + 0.2, 0.3, -2.1, Q.x + 0.4, 0.12, -1.8, 0.8], [1.9, Q.x - 0.1, 0.6, -1.4, Q.x - 0.1, SELF.ankle, -1.1, 0], [2.7, Q.x - 0.15, 0.93, -1, Q.x - 0.15, SELF.ankle, -1, 0]]; // prettier-ignore
  }]]); // prettier-ignore
}; // prettier-ignore
const watchWallTalk = J => ({
  start: "a",
  nodes: {
    a: {
      say: ["I heard him. Through the wall. Eleven days.", "A search like that has a paper under it. Somebody signs."],
      opts: [
        ["You signed it?", "sign"],
        ["He should have held on to the pipe", "pipe"],
        ["I've done that knocking. Three men, four minutes a ship", "guard", () => (J.d.friend = 1), { need: () => isFrom("guard"), tag: "Guard" }],
        ["My house had men who went along the walls", "ring", () => (J.d.friend = 1), { need: () => isFrom("fallen"), tag: "Fallen house" }],
        ["Leave it. He's gone", "gone"],
      ],
    },
    sign: { say: ["I signed four hundred. They came in a tray, with my cup.", "Nobody ever wrote on the back how long it took."], opts: [["You're in the wall now. You know how long", "know", () => (J.d.friend = 1)], ["So it was you who killed him", "kill", () => (J.d.friend = -1)], ["You couldn't have known", "soft"]] },
    pipe: { say: ["You try it. Eleven days, with your hand shut."] },
    guard: { say: ["Then we did it together, you and I. I sat, and you walked.", "...Show me later how it's done. I'd like to know what I signed."] },
    ring: { say: ["I know. I had them from your house, some years.", "They were very good at it."] },
    gone: { say: ["Yes. That's what the paper says too."] },
    know: { say: ["Yes. That's a fair thing to say to me."] },
    kill: { say: ["...Yes."] },
    soft: { say: ["I could have asked. It's the smallest thing there is, asking."] },
  },
}); // prettier-ignore
addCrossJob("knock", {
  watch: 1, order: 2, gap: 24, wait: 75,
  line: J => (J.st === "sign" ? (J.t > 4 ? "Something knocked in the hull" : "") : J.d.s === "knock" ? "It answers. Look behind the wall" : ""),
  mark: J => (J.st === "sign" || J.d.s === "knock" ? [-1.32, 0.8, -2.06] : null),
  sign: J => {
    J.d.s = "sign";
    watchKnock();
    crossSeq(J, [[1.6, () => { crossManDo(null); const m = crossMan(); m && personLook(m, [-1.32, 0.9, -2.1]); watchSay("That wasn't us.", 1.8); }], [5, () => HELM.on && hudTell("Three knocks, behind you, in the hull.", 3)], [14, () => watchKnock(0.9)], [17, () => watchSay("Three again. I counted.", 2)], [32, () => watchKnock(0.9)], [50, () => watchKnock(0.7)]]); // prettier-ignore
  },
  start: J => {
    J.d.n = 0;
    J.d.s = "knock";
    if (typeof score === "function") score("dread", 4);
    watchGo([["call", () => watchLamp(true, [-1.3, 0.75, -2.1])], ["walk", crossWay(crossMan(), -2.35, -0.62), 0.9, -0.75], ["look", [-1.32, 0.7, -2.1]]]);
  },
  tick: (dt, J) => {
    const d = J.d, W = WATCH.crawl, inside = d.s === "in" || !!CROSS.eye; // prettier-ignore
    if (d.s === "in") d.in += dt;
    // (you are in here of your own will: push with your feet and you are out again)
    d.shove = CROSS.eye && (d.s === "choose" || (d.s === "in" && d.shut)) && !TALK.on && (INPUT.f || INPUT.s) ? (d.shove || 0) + dt : 0;
    if (d.shove > 0.7) { d.wall = "left"; return watchOut(J, () => watchAfter(J)); } // prettier-ignore
    W.lamp.on += clamp((inside || (WATCH.panel > 0.4 && d.s !== "done") ? (d.scare > 0 ? 0.25 + 0.5 * hash(Math.floor(time * 12)) : 1) : 0) - W.lamp.on, -dt * 4, dt * 2);
    for (const l of W.ends) l.on = W.lamp.on;
    W.slit.on += clamp((inside && WATCH.panel < 0.3 ? (d.shade || 1) : 0) - W.slit.on, -dt * 5, dt * 3);
    if (d.scare > 0) d.scare -= dt;
    // what is on the strip, one piece after another; then the knocking that isn't on it
    if (!d.tape) return;
    if ((d.wait -= dt) > 0) return;
    if (d.line < WATCH_TAPE.length) { const [t, gap] = WATCH_TAPE[d.line++]; d.wait = stageSub(t, WATCH_STRIP) + gap; if (d.line === 3) watchGrip(J); if (d.line === WATCH_TAPE.length - 1) worldAfter(d.wait * 0.4, () => J.d.tape && watchToWall(true)); W.button.hidden = false; return; } // prettier-ignore
    d.tape = false;
    const mute = !!d.gripped; // (your hand is shut round the pipe: it can't give it back)
    d.mute = mute;
    sfx("knocks", [CRAWL.x, 0.6, -2.0], 1);
    stageShake(0.35, 0.5);
    d.scare = 1.1;
    d.shade = 0.12; // (somebody stands before the slit)
    W.shiver = 1;
    if (typeof score === "function") score("none", 0.5);
    const wall = voiceAt("Him", "through the wall", [CRAWL.x, 1.2, -1.7], "man"); // prettier-ignore
    crossSeq(J, [[0.95, () => (mute ? sfx("adheart", null, 0.7) : watchKnock(1))], [2.6, () => say({ ...wall, voice: (crossMan() || {}).voice }, mute ? "...Nothing. I knocked and there's nobody. Are you in there?" : "It's me. It's only me. I'm sorry.", 2)], [5.4, () => (say({ ...wall, voice: (crossMan() || {}).voice }, mute ? "You held it. You'd have lived. He let go." : "I knocked, and it knocked back. That's how they had him.", 2.6), (d.shade = 1), watchToWall(false))], [8, () => (stageActStop(), handFree(1, 0.5), (d.s = "choose"), hudTell("The pipe by your feet gives every knock back. His blanket lies under it.", 5))]]); // prettier-ignore
  },
  uses: [
    { at: [-1.2, 1.18, -2.05], near: 2.1, say: J => (J.st === "sign" || (J.d.s === "knock" && !J.d.open && !(J.d.can && watchLow())) ? "Knock back" : ""), touch: { at: [-1.2, 1.18, -2.05], n: [0, 0, 1], form: "fist", raps: 2, d: 0.6 }, // prettier-ignore
      go: J => { J.take(); const n = (J.d.n = (J.d.n || 0) + 1); crossSeq(J, [[0.95, () => watchKnock()], [2.7, () => watchSay(n === 1 ? "Don't. ...It answered you." : n === 2 ? "Two, you gave it. It says three. It always says three." : "It isn't counting. It only knows the one thing.", 2.6)], [4.5, () => (J.d.can || watchPanel(J), (J.d.can = true))]]); } }, // prettier-ignore
    { at: [-1.34, 0.4, -2.18], near: 2.0, say: J => (J.d.hole && J.d.s === "knock" ? "Crawl in" : ""), go: J => watchIn(J) },
    { at: [-0.62, 0.36, -2.42], near: 1.2, say: J => (J.d.s === "in" && J.d.shut && !J.d.played ? "Press the light" : ""), touch: { at: [-0.595, 0.37, -2.44], n: [0, 1, 0], form: "press", hold: 0.3, s: -1, stand: [CRAWL.x, CRAWL.z] }, // prettier-ignore
      go: J => { J.d.played = J.d.tape = true; J.d.line = 0; J.d.wait = 1; sfx("switch", WATCH_STRIP.at, 0.6); } }, // prettier-ignore
    { at: [-1.9, 0.5, -2.3], near: 1.3, say: J => (J.d.s === "choose" ? "Wrap his blanket round the pipe" : ""), touch: { at: [-1.75, 0.58, -2.4], n: [0, 1, 0], form: "take", hold: 0.8, s: 1, stand: [CRAWL.x, CRAWL.z] }, // prettier-ignore
      go: J => { J.d.s = "wrap"; J.d.wall = "packed"; WATCH.crawl.wrapped = true; sfx("cloth", [-1.9, 0.6, -2.4], 1); crossSeq(J, [[1.3, () => sfx("knocks", [CRAWL.x, 0.9, -2.0], 0.7)], [3, () => watchSay("Nothing. Now it's a wall.", 2)], [3.6, () => watchOut(J, () => watchAfter(J))]]); }, // prettier-ignore
      say2: J => (J.d.s === "choose" && isFrom("tinker") ? "Lead its end off to the stern (Tinker)" : ""), go2: J => { J.d.s = "wrap"; J.d.wall = "rigged"; sfx("rattle", [-1.9, 0.6, -2.4], 0.7); crossSeq(J, [[1.6, () => sfx("knocks", [CRAWL.x, 0.9, -2.0], 0.7)], [2.8, () => sfx("crossknock", [-6, 0.5, 0.9], 1)], [4.6, () => watchSay("It came from the drive! ...They'd take the drive apart.", 2.6)], [5.4, () => watchOut(J, () => watchAfter(J))]]); } }, // prettier-ignore
    { at: [CRAWL.x, 0.47, -2.1], near: 1.0, say: J => (J.d.s === "choose" ? "Leave it as it was. Get out" : J.d.s === "in" && J.d.shut ? "Get out" : ""), go: J => { J.d.wall = "left"; watchOut(J, () => watchAfter(J)); } }, // prettier-ignore
  ],
  ends: {
    packed: { facts: { "cross.wall": "packed" } }, rigged: { facts: { "cross.wall": "rigged" } }, left: { facts: { "cross.wall": "left" } },
    passed: { say: ["It stopped. I don't like that better.", 2.4] },
  },
  stop: J => { stageActStop(); crossFace(0); WATCH.panelTo = 0; CROSS.eye = null; WATCH.crawl.lamp.on = WATCH.crawl.slit.on = 0; for (const l of WATCH.crawl.ends) l.on = 0; watchLamp(false); crossFriend(J.d.friend); if (typeof score === "function") score("wonder", 6); }, // prettier-ignore
}); // prettier-ignore
function watchAfter(J) {
  const m = crossMan();
  J.d.s = "done";
  watchLamp(false);
  if (m) armRest(m, 1, 0.8);
  WATCH.panelTo = 0;
  sfx("doorShut", [CRAWL.x, 0.4, -2], 0.4);
  if (!m || !J.d.played) return J.end(J.d.wall);
  personLook(m, "you");
  worldAfter(0.6, () => talkOpen(m, watchWallTalk(J), () => J.end(J.d.wall)));
}

// ---------- 2. short of air ----------
// he holds the lamp for you: its light goes where you look, on that wall
function watchLampLook() {
  const c = USE_CAM, x = Math.cos(c.yaw) * Math.cos(c.pitch), k = (-5.95 - c.eye[0]) / (x || 1e-6); // prettier-ignore
  if (k < 0.1 || k > 4) return;
  const y = clamp(c.eye[1] + Math.sin(c.pitch) * k, 0.3, 2), z = clamp(c.eye[2] + Math.sin(c.yaw) * Math.cos(c.pitch) * k, -1, 0.6), to = (WATCH.lampTo = [...(WATCH.lampTo || [-5.95, 1, -0.45])]); // prettier-ignore
  for (const [i, v] of [[1, y], [2, z]]) to[i] += (v - to[i]) * 0.09; // prettier-ignore
}
const watchBreath = dt => { if ((WATCH.bt = (WATCH.bt || 0) - dt) < 0) { const a = CROSS.job.d.air; WATCH.bt = lerp(1.7, 4.4, a); sfx("adbreath", null, lerp(0.75, 0.2, a)); if (a < 0.4) worldAfter(0.6, () => sfx("adheart", null, 0.5 - a)); } }; // prettier-ignore
const watchSoot = (at, n = 26) => WATCH.air.soot.slice(0, n).forEach((s, i) => { const h = k => hash(i * 3.7 + k + time); s.m.hidden = false; for (let j = 0; j < 3; j++) s.m.at[j] = s.m.mat[12 + j] = at[j] + (h(j) - 0.5) * 0.24; s.v = [0.2 + 0.7 * h(4), 0.3 * h(5), (h(6) - 0.5) * 0.8]; }); // prettier-ignore
const watchCartAt = (at, tilt = 0) => { const A = WATCH.air; for (const m of [A.cart, A.clean]) (spacePose(m.mat, at[0], at[1], at[2], 0, tilt, 0), (m.at[0] = at[0]), (m.at[1] = at[1]), (m.at[2] = at[2])); }; // prettier-ignore
addCrossJob("air", {
  watch: 2, order: 2, gap: 30, wait: 55,
  line: J => (J.st === "sign" ? (J.t > 7 ? "The air has gone stale. The fan by the bunk" : "") : { dark: "Heat, or the forward guns", pull: "Pull out the cartridge", soot: "Knock the soot out of it", home: "Put it back, clean side out", go: "Start the fan" }[J.d.s] || ""),
  mark: J => (J.st === "sign" || J.d.s === "lid" ? [SCRUB.x, 1.1, SCRUB.z] : null),
  sign: J => {
    J.d.air = 1;
    WATCH.fan = 0;
    crossLight(0.6, 4);
    sfx("lightsOut", WATCH.air.fan.at, 0.4);
    crossSeq(J, [[3.5, () => sfx("adgrunt", (crossMan() || {}).pos, 0.4)], [5.2, () => watchSay("Do you taste that? Like a coin on your tongue.", 2.6)], [18, () => HELM.on && hudTell("Something behind you has stopped turning. The air is thick.", 4)], [30, () => watchSay("The fan's stopped. That's her lung, isn't it?", 2.6)]]); // prettier-ignore
  },
  // you let it be: he does it by himself, by hand, and gives up the heat
  pass: J => {
    J.d.s = "his";
    watchGo([["walk", crossWay(crossMan(), SCRUB.stand[0], SCRUB.stand[1]), 1.1, Math.PI], ["touch", 1, [-5.9, 1.0, -0.4], [-1, 0, 0], 0.6]]);
    crossSeq(J, [[1, () => watchSay("Then I will.", 1.4)], [9, () => (factSet("cross.heat", "off"), sfx("locked", SCRUB.cart, 1))], [12, () => sfx("adgrunt", SCRUB.cart, 1)], [13, () => watchSay("It's hot. Why is it hot!", 2)], [18, () => ((WATCH.fan = 1), crossLight(1, 2))], [21, () => J.end("passed")]]); // prettier-ignore
  },
  start: J => {
    const d = J.d;
    d.s = "lid";
    d.lid = 1;
    sfx("locker", WATCH.air.lid.at, 0.8);
    if (typeof score === "function") score("dread", 3);
    watchGo([["walk", crossWay(crossMan(), SCRUB.he[0], SCRUB.he[1]), 1.15, SCRUB.he[2]], ["call", () => watchLamp(true, [-5.95, 1.05, -0.45])], ["look", [-5.95, 1.0, -0.45]]]);
    crossSeq(J, [[2.6, () => watchSay("Choked black. When did anybody last look in here?", 2.4)], [6.4, () => ((d.s = "dark"), watchSay("She can't pull a clean one through on what she has left. Something goes dark. The heat, or the forward guns.", 4.4))]]); // prettier-ignore
  },
  tick: (dt, J) => {
    const d = J.d, A = WATCH.air, man = crossMan(); // prettier-ignore
    d.lidK = (d.lidK || 0) + clamp((d.lid || 0) - (d.lidK || 0), -dt * 2, dt * 2);
    A.lid.at[1] = A.lid.mat[13] = 0.94 + 0.4 * smooth(d.lidK);
    if (J.passing || (J.st === "sign" && J.t < 6)) return;
    if (d.s === "over") return;
    // how much there is left to breathe: less for whoever has no mask
    const on = J.st === "on";
    if (on && SCENES.items.watchlamp && SCENES.items.watchlamp.by) watchLampLook();
    d.air = clamp(d.air + (d.worn === "you" ? dt / 14 : -dt / (on ? (d.worn === "man" ? 62 : 84) : 200)), 0, 1);
    watchBreath(dt);
    CROSS.dimTo = lerp(0.34, 1, smooth(clamp(d.air * 1.5, 0, 1)));
    if (!on) return;
    // half way he can't hold it any longer: the lamp sinks
    if (!d.sank && ["soot", "home"].includes(d.s) && d.air < 0.8 && man) {
      d.sank = 1;
      crossFace(1.5, [-0.5, 0.12, -0.3]);
      watchSay("I'm only... sitting down.", 2);
      man.crouchWant = 1;
      man.dropWant = 0.5;
      const it = SCENES.items.watchlamp;
      crossSeq(J, [[1.1, () => { if (it) (itemPut(it, [-5.2, 0.075, 0.42], 0), (it.by = null), (man.arms[1].holding = null)); WATCH.lampTo = [-5.95, 0.75, -0.3]; armRest(man, 1, 0.6); sfx("clank", man.pos, 0.6); }], [2.6, () => hudTell("He's going under. There is one mask, on the hook.", 4)]]); // prettier-ignore
    }
    if (d.air <= 0 && !d.out) {
      // you go down as well; the rest is his
      d.out = true;
      if (HELM.on) ((HELM.away.t = 0), (HELM.k = 1), helmRise());
      CROSS.lying = CROSS.sat = null;
      d.s = "over";
      sfx("bodyFall", null, 0.9);
      stageFade(0, 0.8);
      crossSeq(J, [[2.4, () => sfx("clank", null, 0.4)], [3.6, () => sfx("adgrunt", null, 0.7)], [5, () => { WATCH.fan = 1; crossLight(1, 0.1); watchCartAt(SCRUB.cart); A.clean.hidden = false; d.lid = 0; if (!fact("cross.heat") && !fact("cross.guns")) factSet("cross.heat", "off"); A.mask.hidden = true; watchLamp(false); if (man) (delete SCENES.actors.man, (man.crouchWant = 0.8), (man.dropWant = 0), personPlace(man, -4.2, -0.1, Math.PI + 0.4), personLook(man, "you")); if (HANDS.hold) HANDS.hold = null; CROSS.dim = CROSS.dimTo = 1; const e = -0.42; bodyPose([[0, -5.0, 0.34, e, 0.1, 0.3, 1.1], [1.3, -5.0, 0.4, e, 0.15, 0.25, 0.8], [2.2, -5.0, 0.9, e, 0.2, 0.1, 0.1], [2.9, -5.0, WALK.eye - 0.028, e, 0.2, 0, 0]], null); BODY.pose.legs = [[0, -4.6, 0.2, -0.45, -4.2, 0.1, -0.5, 1], [1.3, -4.6, 0.2, -0.45, -4.2, 0.1, -0.5, 1], [2.2, -4.95, 0.45, -0.45, -4.7, 0.1, -0.45, 0], [2.9, -5, 0.93, -0.42, -5, SELF.ankle, -0.42, 0]]; stageFade(1, 1.6); }], [7, () => watchSay("There you are. Breathe. No, slower. I did the rest.", 3)], [11, () => J.end("carried")]]); // prettier-ignore
    }
  },
  uses: () => {
    const dark = (what, z) => ({ at: [-6.0, 1.82, z], near: 1.95, say: J => (J.d.s === "dark" ? (what === "heat" ? "Pull the heat" : what === "guns" ? "Pull the forward guns" : "") : ""), touch: { at: () => [-5.95, 1.86, z], n: [1, 0, 0], form: "grip", hold: 0.5, d: 0.62 }, go: J => watchDark(J, what) }); // prettier-ignore
    return [
      { at: [SCRUB.x, 1.0, SCRUB.z], near: 2.0, say: J => (J.st === "sign" && J.t > 5 && !J.passing ? "Open her lung" : ""), touch: { at: [SCRUB.x + 0.03, 0.92, -0.4], n: [1, 0, 0], form: "hook", hold: 0.5 }, go: J => J.take() },
      dark("heat", -0.72), dark("guns", -0.4),
      { at: [-6.0, 1.2, 0.0], near: 1.9, say: J => (J.d.s === "dark" && isFrom("tinker") ? "Take a little from everything (Tinker)" : ""), touch: { at: [-6.0, 1.3, 0.02], n: [1, 0, 0], form: "take", hold: 0.9 }, go: J => watchDark(J, "bridge") }, // prettier-ignore
      { at: SCRUB.cart, near: 1.9, say: J => (J.d.s === "pull" ? "Pull it out" : ""), touch: { at: [-5.86, 0.93, -0.55], n: [1, 0, 0], form: "take", hold: 0.35, s: 1 }, go: J => { J.d.s = "soot"; sfx("adtear", SCRUB.cart, 0.35); handsGrab(1, WATCH.air.cart, true); watchSoot([-5.8, 0.9, -0.55], 12); } }, // prettier-ignore
      { at: [-5.3, 0.12, -0.45], near: 2.0, say: J => (J.d.s === "soot" && !BODY.pose ? (J.d.bangs ? "Again" : "Knock it on the deck") : ""), go: J => watchBang(J) },
      { at: [-5.95, 0.93, -0.5], near: 1.9, say: J => (J.d.s === "home" ? "Push it home" : ""), touch: { at: [-5.84, 0.93, -0.55], n: [1, 0, 0], form: "take", hold: 0.3, s: 1 }, go: J => { HANDS.hold = null; WATCH.air.clean.hidden = false; watchCartAt(SCRUB.cart); J.d.s = "go"; sfx("doorShut", SCRUB.cart, 0.5); } }, // prettier-ignore
      { at: [-5.92, 1.12, 0.28], near: 1.9, say: J => (J.d.s === "go" ? "Start it" : ""), touch: { at: [-5.92, 1.05, 0.28], n: [1, 0, 0], form: "grip", hold: 0.5 }, go: J => watchStart(J) }, // prettier-ignore
      { at: [-6.0, 1.42, 0.44], near: 2.0, say: J => (J.d.sank && !J.d.mask && !J.d.out ? "Take the mask" : ""), touch: { at: [-5.97, 1.4, 0.44], n: [1, 0, 0], form: "take", hold: 0.3, s: -1 }, go: J => { J.d.mask = "held"; WATCH.air.mask.hidden = true; sfx("pickup", null, 0.7); hudTell("One mask.", 2); } }, // prettier-ignore
      { at: () => { const m = crossMan(); return m ? [m.pos[0], m.neck.p[1], m.pos[2]] : [0, -9, 0]; }, near: 2.1, say: J => (J.d.mask === "held" ? "Put it on him" : ""), say2: J => (J.d.mask === "held" ? "Wear it yourself" : ""), go: J => watchMask(J, "man"), go2: J => watchMask(J, "you") }, // prettier-ignore
    ];
  },
  ends: {
    mended: { friend: 2 }, quick: { friend: 0, say: ["You were quick. I was... somewhere else.", 2.6] }, alone: { friend: -1 },
    carried: { friend: 1, facts: { "cross.burnt": true } }, passed: { friend: -1, facts: { "cross.burnt": true }, say: ["It's done. Don't get up.", 2.4] }, // prettier-ignore
  },
  stop: () => { const A = WATCH.air, m = crossMan(); crossFace(0); WATCH.fan = 1; CROSS.dimTo = 1; crossLight(1, 2); watchLamp(false); A.lid.at[1] = A.lid.mat[13] = 0.94; A.mask.hidden = false; A.mask.mat.set(matMove(-6.03, 1.4, 0.44)); if (m) ((m.crouchWant = 0), (m.dropWant = 0)); if (typeof score === "function") score("wonder", 8); }, // prettier-ignore
}); // prettier-ignore
function watchDark(J, what) {
  J.d.s = "wait";
  sfx("locked", [-6, 1.8, -0.5], 1);
  if (what === "bridge") (factSet("cross.bridge", true), crossLight(0.45, 1.5), sfx("spark", [-6, 1.2, 0], 1));
  else factSet(what === "heat" ? "cross.heat" : "cross.guns", what === "heat" ? "off" : "dark");
  if (what === "heat") sfx("lightsOut", [-6, 1, 1], 0.8);
  const words = { heat: "There goes the warm. Well. I've been colder in better rooms.", guns: "Then let's not meet anybody.", bridge: "...You just asked every lamp in her for a little. I never thought of asking." }[what];
  crossSeq(J, [[0.8, () => watchSay(words, 2.8)], [1.2, () => ((J.d.s = "pull"), WATCH.lampTo = [-5.95, 0.95, -0.5])]]); // prettier-ignore
}
// down with it, one hard blow on the grating, and up: each blow is yours. Three do it
function watchBang(J) {
  const d = J.d, e = [...bodyCam(1).eye], y = BODY.yaw, to = y + spTurn(Math.PI - y), x = Math.max(-5.05, Math.min(e[0], -4.8)), z = -0.42; // prettier-ignore
  if (BODY.pose) return;
  bodyPose([[0, e[0], e[1], e[2], y, BODY.pitch, 0], [0.4, x, 1.0, z, to, -0.55, 0], [0.55, x - 0.04, 0.88, z, to, -0.62, 0.03], [0.8, x, 1.0, z, to, -0.5, 0], [1.3, x, WALK.eye - WALK.bob * 2, z, to, -0.35, 0]], () => { if (CROSS.job === J && d.bangs > 2 && d.s === "soot") d.s = "home"; }); // prettier-ignore
  BODY.pose.legs = [[0, e[0], 0.93, e[2], e[0], SELF.ankle, e[2], 0], [0.4, x + 0.2, 0.45, z, x + 0.05, SELF.ankle, z, 0], [0.8, x + 0.2, 0.45, z, x + 0.05, SELF.ankle, z, 0], [1.3, x + 0.1, 0.93, z, x + 0.1, SELF.ankle, z, 0]]; // prettier-ignore
  worldAfter(0.55, () => { d.bangs = (d.bangs || 0) + 1; sfx("clank", [-5.4, 0.1, -0.4], 1); stageShake(0.12, 0.2); watchSoot([-5.5, 0.35, -0.42]); }); // prettier-ignore
}
function watchMask(J, who) {
  const man = crossMan();
  J.d.mask = "on";
  J.d.worn = who;
  sfx("adhiss", null, 0.4);
  if (who === "you") return void (hudTell("The rubber tastes of somebody else. You can breathe.", 3.4), man && ((man.dropWant = 0.8), (man.shut = true)));
  if (!man) return;
  WATCH.air.mask.hidden = false;
  man.dropWant = 0;
  J.d.face = true;
  crossSeq(J, [[1.2, () => ((man.crouchWant = 0), watchLamp(true, [-5.95, 0.98, -0.5]))], [2.4, () => watchSay("...Now you. Hurry.", 2)]]); // prettier-ignore
}
CROSS_TICKS.push(() => {
  // (the mask on his face goes where his face goes)
  const J = CROSS.job, m = J && J.id === "air" && J.d.face && crossMan(), h = m && m.head && m.head(); // prettier-ignore
  if (!h) return;
  const a = m.yaw, k = WATCH.air.mask; // prettier-ignore
  spacePose(k.mat, h[0] + Math.cos(a) * 0.1, h[1] - 0.055, h[2] + Math.sin(a) * 0.1, -a, 0, 0);
  for (let i = 0; i < 3; i++) k.at[i] = k.mat[12 + i];
});
function watchStart(J) {
  const d = J.d;
  d.s = "over";
  WATCH.fan = 1;
  sfx("lift", SCRUB.cart, 0.5);
  sfx("adfill", SCRUB.cart, 0.7);
  d.lid = 0;
  crossLight(fact("cross.bridge") ? 0.8 : 1.15, 2.5);
  CROSS.dimTo = 1;
  const man = crossMan(), how = d.worn === "man" ? "mended" : d.worn === "you" ? "alone" : d.sank ? "quick" : "quick"; // prettier-ignore
  crossSeq(J, [[1.6, () => { d.face = false; WATCH.air.mask.hidden = true; if (man) ((man.crouchWant = 0), (man.shut = false), (man.dropWant = 0), personLook(man, "you")); }], [3.4, () => { if (!man || how === "quick") return J.end(how); talkOpen(man, how === "mended" ? { start: "a", nodes: { a: { say: ["There was one mask.", "I sat at a table with eleven people who would all have kept it."], opts: [["You were holding the lamp", "b"], ["I needed you awake", "c"], ["Don't make it more than it was", "d"]] }, b: { say: ["Yes. That's what I'll tell people. I held the lamp."] }, c: { say: ["That's what I told myself about people, too. It isn't always a lie."] }, d: { say: ["No. All right. ...Thank you."] } } } : { start: "a", nodes: { a: { say: ["There was one mask, wasn't there.", "I heard you put it on."], opts: [["Somebody had to stay awake", "b"], ["You'd have done the same", "c"], ["Yes", "d"]] }, b: { say: ["That's true. I'd have written it down just like that."] }, c: { say: ["A month ago. Yes."] }, d: { say: ["Good. Don't explain it. It's better when nobody explains it."] } } }, () => J.end(how)); }]]); // prettier-ignore
}

// ---------- 3. the sweep ----------
// SWEEP: when what happens, in seconds from the hail. The light goes over the slot of the hold from stern to bow, then over the helm's glass
const SWEEP = { look: 27, hold: 15, gap: 2.2, helm: 11, slot: [-2.35, 1.48, -2.1] };
const watchMine = J => J.id === "sweep";
// is a head at (x, y, z) in the white light now? (what the light sees through the slot, or through the glass)
function watchLit(x, y, z) {
  if (WATCH.shut > 0.8 && x < 0) return false;
  const [a, b] = WATCH.beam.lamps, s = a.on > 0.5 ? a.at : b.on > 0.5 ? b.at : null; // prettier-ignore
  if (!s) return false;
  if (s === b.at) return x > 0.05;
  if (x > -0.2) return false;
  const k = (-2.1 - s[2]) / (z - s[2]), X = s[0] + (x - s[0]) * k, Y = s[1] + (y - s[1]) * k; // prettier-ignore
  return X > -2.78 && X < -1.92 && Y > 1.2 && Y < 1.76;
}
// the beam at t seconds of its pass; false when it is over
function watchBeam(t, dt, J) {
  const B = WATCH.beam, [a, b] = B.lamps, W = SWEEP, back = J.d.pass > 1; // prettier-ignore
  const go = (l, k, on) => ((l.on = on ? smooth(clamp(Math.min(k, 1 - k) * 9, 0, 1)) : 0), l.on > 0.004);
  const k1 = (t - 0) / W.hold, k2 = (t - W.hold - W.gap) / W.helm; // prettier-ignore
  // through the slot: the lamp goes by outside, bow-ward, a little up and down with the hand that turns it
  if (go(a, k1, k1 > 0 && k1 < 1)) { const u = back ? 1 - k1 : k1, q = 2 * u - 1, x = -2.4 + 3.9 * (0.72 * q * q * q + 0.28 * q); watchAim(a, [x, 1.86 + 0.34 * Math.cos((u - 0.5) * 8), -4.9], [W.slot[0], W.slot[1], W.slot[2]]); } // prettier-ignore
  if (go(b, k2, k2 > 0 && k2 < 1)) { const u = back ? 1 - k2 : k2, w = lerp(-1.95, 0.35, u); watchAim(b, [1.6 + Math.cos(w) * 6, 2.3 + 0.4 * Math.sin(k2 * 6), Math.sin(w) * 6], [1.3, 1.15, 0]); } // prettier-ignore
  B.bounce[0].on = a.on * 0.55 * (1 - WATCH.shut);
  a.on *= 1 - 0.97 * smooth(WATCH.shut);
  B.bounce[1].on = b.on * 0.6;
  // what of it falls on you, and do you move
  const lit = watchLit(BODY.x, USE_CAM.eye[1], BODY.z), v = Math.hypot(BODY.vx, BODY.vz); // prettier-ignore
  if (lit && !J.d.wasLit) sfx("adheart", null, 0.7);
  J.d.wasLit = lit;
  if (lit) (J.d.lit = (J.d.lit || 0) + dt);
  if (lit && v > 0.35) J.d.moved = (J.d.moved || 0) + dt;
  // and of him: they write down what they see, not what is there
  const m = crossMan(), h = m && !m.hidden && J.d.hid !== "cargo" ? m.head() : null; // prettier-ignore
  if (h && watchLit(h[0], h[1], h[2])) J.d.sawMan = (J.d.sawMan || 0) + dt;
  return k2 < 1;
}
// the cutter outside: it comes up from astern, hangs off your side, goes on
function watchCutter(J, dt) {
  const B = WATCH.beam, S = SPACE.ship.at, t = B.thing, d = J.d; // prettier-ignore
  d.shipK = (d.shipK || 0) + clamp((d.leave ? 2 : 1) - (d.shipK || 0), 0, dt * (d.leave ? 0.14 : 1 / SWEEP.look));
  const k = d.shipK, x = k <= 1 ? lerp(-900, -34, 1 - (1 - k) ** 2.4) : lerp(-34, 900, (k - 1) ** 2.2), y = lerp(70, 13, Math.min(1, k)), z = lerp(-260, -78, smooth(Math.min(1, k))); // prettier-ignore
  t.hidden = false;
  spacePose(t.mat, S[0] + x + (d.along || 0), S[1] + y, S[2] + z, 0.04, 0, 0.03);
}
// she rocks in the wash of the cutter, and the cup on the table begins to walk to the edge. A hand on it, or it falls, and they see something move
function watchCup(J, d, dt) {
  const go = d.b > SWEEP.hold * 0.2 && d.b < SWEEP.hold * 0.8 && !WATCH.cupDown, B = WATCH.beam; // prettier-ignore
  const at = () => [B.cup.mat[12], 0.79, B.cup.mat[14]]; // prettier-ignore
  if (go && !d.cupAct) d.cupAct = stageAct({ say: "Hold the cup", at, near: 1.5, secs: 1e6, most: SWEEP.hold * 0.62, tick: (k, on) => { if (on && !d.cupHeld) handTouch(1, { at, n: [0, 0.3, 1], form: "round" }, 0.3); if (!on && d.cupHeld) handFree(1, 0.4); d.cupHeld = on; }, done: () => (handFree(1, 0.4), (d.cupHeld = false), (d.cupAct = null), (d.cupDone = true)) }); // prettier-ignore
  if (!go || d.cupHeld || d.cupDone) return;
  d.cup = (d.cup || 0) + dt / 6.5;
  if ((d.cupT = (d.cupT || 0) - dt) < 0) ((d.cupT = 0.7), sfx("rattle", at(), 0.25), d.cup > 0.3 && !d.cupSaid && ((d.cupSaid = true), watchSay("The cup.", 1.2)));
  if (d.cup < 1) return;
  WATCH.cupDown = d.fell = true;
  stageActStop();
  handFree(1, 0.4);
  let y = 0.741, v = 0; // prettier-ignore
  const fall = () => { v += 0.16; y = Math.max(0.035, y - v * 0.016); spacePose(B.cup.mat, -1.97, y, -1.49, 1.2, 0, 1.55 * Math.min(1, (0.741 - y) * 2)); y > 0.036 ? worldAfter(0.016, fall) : sfx("clank", [-1.97, 0.1, -1.49], 1); }; // prettier-ignore
  fall();
}
const watchHail = (t, secs) => stageSub(t, WATCH_CUTTER, secs);
addCrossJob("sweep", {
  watch: 3, order: 2, gap: 22, wait: 1e9,
  line: J => { if (J.d.s === "ask") return "They want an answer. The grille by the helm"; const d = J.d, n = Math.max(0, Math.ceil(SWEEP.look - (d.t || 0))); return d.s !== "come" || (d.t || 0) < 7 ? (d.s === "beam" ? (d.dead ? "Don't move while it is on you" : "") : "") : d.dead ? `Get down, out of its way. ${n}` : `Its light is here in ${n}`; }, // prettier-ignore
  mark: J => (J.d.s === "ask" && !HELM.on ? [0.34, 1.4, -1.5] : J.d.s === "come" && !J.d.hid && !J.d.dead && fact("cross.wall") ? [CRAWL.x, 0.5, -2.06] : null),
  sign: J => {
    Object.assign(J.d, { s: "come", t: 0, pass: 1, moved: 0, warm: fact("cross.heat") !== "off" });
    WATCH.beam.eye.hidden = false;
    WATCH.dead = false;
    sfx("shipalarm", null, 0.4);
    if (typeof score === "function") score("dread", 2);
    crossSeq(J, [[1.6, () => watchHail("Small craft on the lane. Hold as you are. We are going to look at you.")], [2.2, () => { crossManDo(null); const m = crossMan(); if (m) (watchGo([["walk", crossWay(m, -1.5, -0.35), 1.2, -2.2]]), personLook(m, "you")); }], [6.6, () => watchSay(HELM.on ? "Patrol. If they count two, somebody sells it. Get up, or talk to them." : "Patrol. If they count two of us, somebody will sell that.", 3.4)], [11, () => hudTell(fact("cross.wall") ? "Its light sees what it falls on. Put him in the wall, shut the slot, kill her lamps by the bunk, or talk to them at the helm." : "Its light sees what it falls on. Hide him, shut the slot, kill her lamps by the bunk, or talk to them at the helm.", 6)]]); // prettier-ignore
  },
  tick: (dt, J) => {
    const d = J.d, man = crossMan(), B = WATCH.beam; // prettier-ignore
    d.t += dt;
    if (d.s !== "gone") watchCutter(J, dt);
    B.eye.hidden = Math.floor(time * 3) % 2 > 0 && d.s !== "talk";
    // (from the seat the button is under your thumb)
    if (HELM.on && HELM.k >= 1 && !TALK.on && !STAGE.act && (d.s === "ask" || (d.s === "come" && d.t > 5 && !d.dead))) d.thumb = stageAct({ say: d.s === "ask" ? "Answer them" : "Talk to them", secs: 0.5, done: k => k && watchAnswer(J) }); // prettier-ignore
    if (d.thumb && STAGE.act === d.thumb && (!HELM.on || !["ask", "come"].includes(d.s))) stageActStop();
    if (d.s === "ask" && !TALK.on && (d.silent += dt) > 16) watchSilent(J);
    if (d.s === "come" && d.t > SWEEP.look && !TALK.on) (d.hid === "wall" && man && !man.hidden && watchInWall(man), (d.s = "beam"), (d.b = 0), sfx("shiplock", null, 0.5), J.take(), man && !d.hid && !d.dead && watchSay("Here it comes.", 1.4)); // prettier-ignore
    if (d.s === "beam") {
      d.b += dt;
      d.along = clamp((d.b / (SWEEP.hold + SWEEP.gap + SWEEP.helm)) * 62, 0, 62) * (d.pass > 1 ? -1 : 1) + (d.pass > 1 ? 62 : 0);
      const on = watchBeam(d.b, dt, J);
      if (d.dead) watchCup(J, d, dt);
      // he breathes, down there, when it is on him
      if (d.dead && man && !man.hidden && !d.hush && d.b > SWEEP.hold * 0.45) ((d.hush = true), man.shut = true, sfx("adbreath", man.pos, 0.25)); // prettier-ignore
      if (d.dead && d.moved > 0.35 && !d.caught) { d.caught = true; d.s = "back"; d.b2 = 0; B.lamps[0].on = B.lamps[1].on = 0; crossSeq(J, [[0.5, () => watchHail("There. Something moved in there. Put your lamps on.")], [4.4, () => watchTalk(J)]]); return; } // prettier-ignore
      if (!on) watchJudge(J);
    }
  },
  draw: (time, J) => {
    // the lamp itself, out there, and its beam
    const m = WATCH.beam.thing.mat, d = J.d, k = d.s === "beam" ? 1 : d.s === "come" ? clamp((d.t - 1) / 6, 0, 1) : d.leave ? clamp(2 - (d.shipK || 0), 0, 1) * 0.5 : 0.6; // prettier-ignore
    if (WATCH.beam.thing.hidden) return;
    const x = m[0] * 21 + m[4] * 2.7 + m[12], y = m[1] * 21 + m[5] * 2.7 + m[13], z = m[2] * 21 + m[6] * 2.7 + m[14], S = SPACE.ship.at; // prettier-ignore
    spaceLight(x + 4, y, z, 60, 2.4 * k, 2.6 * k, 2.8 * k);
    spaceSprite(0, x, y, z, x, y, z, 26, 0.8 * k, 0.92 * k, 1.1 * k, 1);
    spaceSprite(0, x, y, z, x, y, z, 6, 3 * k, 3.1 * k, 3.3 * k, 1);
    if (d.s === "beam") for (let i = 1; i < 7; i++) { const u = i / 7; spaceSprite(0, lerp(x, S[0], u), lerp(y, S[1], u), lerp(z, S[2], u), lerp(x, S[0], u), lerp(y, S[1], u), lerp(z, S[2], u), 4 + 5 * u, 0.1, 0.12, 0.14, 1); } // prettier-ignore
  },
  uses: () => [
    { at: [CRAWL.x, 0.62, -2.05], near: 2.1, say: J => (J.d.s === "come" && !J.d.hid && fact("cross.wall") ? "Put him in the wall" : ""), go: J => watchHide(J, "wall") },
    { at: () => { const m = crossMan(); return m ? [m.pos[0], m.neck.p[1], m.pos[2]] : [0, -9, 0]; }, near: 2.0, say: J => (J.d.s === "come" && !J.d.hid && !J.d.dead ? (fact("cross.wall") ? "Into the wall with you" : "Behind the cargo with you") : ""), go: J => watchHide(J, fact("cross.wall") ? "wall" : "cargo") }, // prettier-ignore
    { at: [-6.0, 1.84, 0.12], near: 2.0, say: J => (J.d.s === "come" && !J.d.dead ? "Kill everything that burns" : ""), touch: { at: [-5.95, 1.86, 0.12], n: [1, 0, 0], form: "grip", hold: 0.4 }, go: J => watchKill(J) }, // prettier-ignore
    { at: [0.34, 1.4, -1.5], near: 1.9, say: J => (J.d.s === "ask" ? "Answer them" : J.d.s === "come" && !J.d.dead && J.d.t > 5 ? "Talk to them" : ""), touch: { at: [0.415, 1.475, -1.49], n: [0, 0, 1], form: "press", hold: 0.3 }, go: J => watchAnswer(J) }, // prettier-ignore
    { at: [-2.35, 1.74, -2.05], near: 1.9, say: J => (J.d.s === "come" ? (WATCH.shutTo ? "Open the slot" : "Shut the slot") : ""), touch: { at: [-2.35, 1.72, -2.03], n: [0, 0, 1], form: "hook", hold: 0.5 }, go: () => ((WATCH.shutTo = WATCH.shutTo ? 0 : 1), sfx("rattle", [-2.35, 1.6, -2], 0.8), WATCH.shutTo && worldAfter(0.7, () => sfx("locker", [-2.35, 1.2, -2], 0.4))) }, // prettier-ignore
  ],
  ends: {
    dead: { friend: 1, facts: { "cross.seen": 0 } }, hid: { friend: 1, facts: { "cross.seen": 1 } }, word: { facts: { "cross.seen": 1 } }, rank: { facts: { "cross.seen": 2 } },
    paid: { facts: { "cross.seen": 1 } }, lied: { facts: { "cross.seen": 2 } }, seen: { facts: { "cross.seen": 2 } }, holed: { friend: 0, facts: { "cross.seen": 2, "cross.hole": true } },
  }, // prettier-ignore
  stop: () => { const B = WATCH.beam, m = crossMan(); for (const l of [...B.lamps, ...B.bounce]) l.on = 0; B.eye.hidden = B.thing.hidden = true; WATCH.dead = WATCH.cupDown = false; WATCH.panelTo = WATCH.shutTo = 0; WATCH.fan = 1; stageActStop(); handFree(1, 0.4); crossLight(1, 1.5); HELM.kit.desk.on = 1; if (m) ((m.hidden = false), (m.shut = false), (m.dropWant = m.crouchWant = 0)); stageSub(""); if (typeof score === "function") score("dread", 8); }, // prettier-ignore
}); // prettier-ignore
// he goes into the wall and the panel shuts; or he folds himself in behind the cargo, where the light can't fall
function watchInWall(m, open) {
  const it = SCENES.items.hispack;
  delete (open ? {} : SCENES.actors).man;
  m.path = null;
  m.hidden = true;
  if (it) it.show = false;
  if (!open) WATCH.panelTo = 0;
  sfx("cloth", [CRAWL.x, 0.4, -2.3], 1);
}
function watchHide(J, where) {
  const m = crossMan(), d = J.d; // prettier-ignore
  if (!m || d.hid) return;
  d.hid = where;
  if (where === "wall") {
    const near = Math.abs(BODY.z + 1.62) < 0.75 && Math.abs(BODY.x - CRAWL.x) < 0.75, side = near ? BODY.x + (BODY.x > CRAWL.x ? -0.72 : 0.72) : CRAWL.x; // (you stand at the panel yourself: he comes beside you)
    WATCH.panelTo = 1;
    sfx("locker", [CRAWL.x, 0.5, -2.1], 0.6);
    watchSay("Eleven days, he said. Come and get me sooner.", 2.2);
    watchGo([["walk", crossWay(m, side, -1.62), 1.5, -Math.PI / 2], ["set", "crouchWant", 1], ["set", "leanWant", 0.6], ["wait", 0.9], ["call", () => watchInWall(m, 1)], ["wait", 0.5], ["call", () => ((WATCH.panelTo = 0), sfx("doorShut", [CRAWL.x, 0.4, -2], 0.5))]]); // prettier-ignore
  } else {
    watchSay("I'm too old to be cargo.", 1.8);
    watchGo([["walk", crossWay(m, -4.36, -0.9), 1.5, 0.3], ["walk", [[-4.36, -1.35]], 0.7, 0.4], ["set", "crouchWant", 1], ["set", "dropWant", 0.4]]);
  }
}
// all her lamps out, the fan, the drive: a dead ship. He sits down on the deck against the wall, right where the slot looks
function watchKill(J) {
  const m = crossMan(), d = J.d; // prettier-ignore
  J.take();
  d.dead = WATCH.dead = true;
  WATCH.fan = 0;
  crossLight(0, 0.5);
  HELM.kit.desk.on = 0.12;
  sfx("lightsOut", null, 0.8);
  sfx("locked", [-6, 1.8, 0.1], 1);
  hudTell(d.warm ? "Dark. But she is still warm, and that shows from outside. It may come back a second time." : "Dark. And cold already. From outside she has been dead for years.", 5);
  if (!m || d.hid) return;
  watchSay("Then lie down and be dead. I'll show you, I've had practice.", 2.6);
  const f = seatFront(m, WATCH_NOOK);
  watchGo([["walk", crossWay(m, f[0], f[2]), 1.4, WATCH_NOOK.yaw], ["sit", WATCH_NOOK], ["lap", 0, 0.7], ["lap", 1, 0.7], ["look", [-2.35, 1.5, -4]], ["set", "dropWant", 0.25]]);
}
// the light has gone over her
function watchJudge(J) {
  const d = J.d;
  WATCH.beam.lamps[0].on = WATCH.beam.lamps[1].on = 0;
  if (d.dead) {
    if ((d.warm || d.fell) && d.pass === 1) { d.pass = 2; d.s = "again"; d.moved = Math.min(d.moved, 0.1); return crossSeq(J, [[1, () => watchHail(d.fell ? "Something fell, in there. Go over her again." : "No lamps. No drive. But she's warm. Go over her again.")], [4.6, () => ((d.s = "beam"), (d.b = 0), (d.hush = false), sfx("shiplock", null, 0.5))]]); } // prettier-ignore
    d.s = "leaving";
    return crossSeq(J, [[1.2, () => watchHail(d.warm ? "Nothing. She'll be cold by the bell. Mark her for the tugs." : "Cold right through. She's been dead a long time. Mark her for the tugs.")], [5, () => (d.leave = true)], [6, () => watchSay("...Don't move yet.", 1.6)], [9.5, () => { crossLight(1, 3); WATCH.dead = false; WATCH.fan = 1; sfx("hum", null, 0.6); }], [11.5, () => watchSay("Somebody has just written us down as dead. I slept better in the wall of my own house.", 3.4)], [12, () => J.end("dead")]]); // prettier-ignore
  }
  watchTalk(J);
}
// how many they can count: before the light has been in, what you say; after it, what it fell on
const watchTwo = d => d.caught || (!d.hid && (d.early || d.sawMan > 0.3));
const watchAsk = d => (d.caught ? "We've got lamps again, look at that. Two of you, playing dead. Who's the other?" : d.early ? "Somebody's home. How many aboard?" : watchTwo(d) ? "I count two. The paper from the docks says one. Who's the other?" : d.hid === "cargo" ? "I count one, and something warm behind your cargo. What's that?" : d.lit > 0.3 ? "I count one. Is that right?" : "I count nobody, and your lamps are lit. How many aboard?"); // prettier-ignore
function watchAnswer(J) {
  const d = J.d;
  J.take();
  if (d.s === "come") d.early = true;
  stageSub("");
  watchTalk(J, true);
}
// nobody answers: they write down what they saw
function watchSilent(J) {
  const d = J.d, two = watchTwo(d); // prettier-ignore
  d.s = "leaving";
  watchHail(two ? "Two, and neither of them talks. Two, then. On your way." : "One, and doesn't talk. Scrap. On your way.");
  crossSeq(J, [[2.6, () => (d.leave = true)], [5, () => watchBack(d)], [10, () => J.end(two ? "seen" : "hid")]]);
}
function watchTalk(J, now) {
  const d = J.d, two = watchTwo(d), T = { ...WATCH_CUTTER }; // prettier-ignore
  if (!now) {
    // (they ask over the lane; you go to the grille and answer, or you don't)
    d.s = "ask";
    d.silent = 0;
    J.take();
    WATCH.beam.eye.hidden = false;
    if (d.dead) (crossLight(1, 0.4), (WATCH.dead = false), (WATCH.fan = 1));
    return void watchHail(watchAsk(d));
  }
  d.s = "talk";
  J.take();
  WATCH.beam.eye.hidden = false;
  if (d.dead) (crossLight(1, 0.4), (WATCH.dead = false), (WATCH.fan = 1));
  const m = crossMan(), pay = Math.min(6, Math.max(4, Math.floor((QUEST.cells || 0) / 3))), bye = how => () => (d.how = how); // prettier-ignore
  const opts = two
    ? [
        ["My brother. He doesn't talk", "brother"],
        [`${pay} cells say you counted one`, "pay", () => ((QUEST.cells -= pay), (QUEST.showCells = 4), sfx("cell", null, 0.8)), { need: () => (QUEST.cells || 0) >= pay }],
        ["Six years in that coat. You're four minutes over on a small craft. Write it down short", "coat", null, { need: () => isFrom("guard"), tag: "Guard" }],
        ["Put that lamp down. Do you know whose glass you are shining into?", "rank", null, { need: () => isFrom("fallen"), tag: "Fallen house" }],
        ["Somebody you don't want to have met", "threat"],
      ]
    : [
        ["One. Me, and scrap for the tugs", "one"],
        ["Come in and look, if you like the smell", "smell"],
        ["Six years in that coat. You're four minutes over on a small craft. Write it down short", "coat", null, { need: () => isFrom("guard"), tag: "Guard" }],
      ]; // prettier-ignore
  const ask = watchAsk(d);
  talkOpen(T, { start: "a", nodes: {
    a: { say: [ask], opts },
    brother: { say: ["Has he got a name?"], opts: [["Mott. He carries, I fly", "named"], ["He'd tell you himself, if he could", "mute"]] },
    named: { say: ["Mott. There's a Mott on every second ship. All right. Two. I'm writing two."], run: bye("lied") },
    mute: { say: ["Then he can't complain either. Two, then. On you go."], run: bye("lied") },
    pay: { say: ["...One. I must be tired.", "Send it over in the lock tin. Go on."], run: bye("paid") },
    coat: { say: ["Who's that? ...Never mind who that is. I didn't ask.", "One craft, nothing seen, on her way."], run: bye("word") },
    rank: { say: ["...Beg pardon. Lamp down! Put the lamp down!", "Two aboard. I have to write two, you understand. I'll write it small."], run: bye("rank") },
    threat: { say: ["Is that so."], run: bye("holed") },
    one: { say: [d.early ? "We'll see what we see." : "One. Scrap. Nobody steals scrap. On your way."], run: bye("hid") },
    smell: { say: ["No. I've smelt runners. On your way."], run: bye("hid") },
  } }, () => { // prettier-ignore
    const how = d.how || "seen";
    d.s = "leaving";
    if (d.early && how === "hid") { d.early = false; if (d.hid !== "wall") d.hid = "cargo"; d.s = "beam"; d.b = 0; if (d.t < SWEEP.look) d.t = SWEEP.look; return; } // prettier-ignore
    if (how === "holed") crossSeq(J, [[1.1, () => { stageShake(1, 1.1); sfx("hullhit", null, 1); sfx("shipheavy", null, 0.6); WATCH.beam.bounce[1].on = 1; crossLight(0.2, 0.05); HELM.lit = 1.4; }], [1.5, () => ((WATCH.beam.bounce[1].on = 0), crossLight(1, 2))], [2.4, () => watchHail("That one was for your manners. Good watch to you.")], [6, () => (d.leave = true)], [8, () => (watchSay("One plate. You sold one plate for a good line.", 2.8), J.end(how))]]); // prettier-ignore
    else crossSeq(J, [[0.8, () => (d.leave = true)], [3, () => watchBack(d)], [8, () => J.end(how)]]);
  });
}
// he comes out of the wall
function watchBack(d) {
  const m = crossMan();
  if (!m) return;
  if (d.hid === "wall") {
    WATCH.panelTo = 1;
    sfx("locker", [CRAWL.x, 0.5, -2.1], 0.6);
    worldAfter(0.7, () => { personPlace(m, CRAWL.x, -1.45, Math.PI / 2); m.hidden = false; m.crouch = m.crouchWant = 1; const it = SCENES.items.hispack; if (it) it.show = true; worldAfter(0.8, () => ((m.crouchWant = 0), (WATCH.panelTo = 0), watchSay("You can hear everything in there. You did that well.", 2.6))); }); // prettier-ignore
  } else ((m.crouchWant = 0), watchSay(d.how === "paid" ? "That's what I cost now. I'm glad I know." : "They'll have it in a book by the bell. Two aboard.", 2.6));
}

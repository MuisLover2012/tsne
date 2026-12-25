// ===== fall: from the quiet lane to the crawl space. He sits and talks; the big ship puts out the stars; one blow; they cut the lock and take him =====
// Also here: the airlock (hatchDress, lockRoom), the big ship seen from outside (bigHullSteps, BIGHULL), the way up in its shadow (fallShadowOpen).
// FALL is where it is up to. Steps are those of js/39-adrift.js: "quiet" = the big ship comes, "hook" = boarded. Words: content/meets.js.
// Facts: fall.taken, gave ("ring" "key"), saw ("face" "boots"), breath ("held" "slipped"), trust, gun (you pushed), hob, bag, choice, shadow ("dark" "lit").
const FALL = { eye: null, s: -1, lean: 0, push: -1, panel: 0, panelTo: 0, torch: 0, hit: 0, eclipse: 0, big: null, glass: [], docked: false, wheel: 0, yaw0: 0, look: 0, held: true }; // prettier-ignore
const fallFact = (k, v) => (v === undefined ? fact("fall." + k) : factSet("fall." + k, v));
const fallTrusts = () => (fact("with.view") || 0) >= 0 && fact("adrift.word") !== "no" && fact("with.truth") !== "lied" && fact("bar.man") !== "angry";

// ---------- the airlock: two doors with a small room between. It leads out toward +z. The same room stands in the big ship (Boarding) ----------
const LOCKROOM = { x0: -3.95, x1: -2.65, z0: 1.0, z1: 2.1, h: 2.05 };
const LOCK_IN = { x: -3.3, z: 1.0, w: 0.5, n: 5, h: 0.4 }; // the inner door: five steps of steel, each a hand thick, that go up one after another
const lockInside = () => BODY.x > LOCKROOM.x0 && BODY.x < LOCKROOM.x1 && BODY.z > LOCKROOM.z0 + 0.12 && BODY.z < 2.35;
// the walls, lamp and inner door. Gives { door, lamp, warn, frost }; door.want 1 open, 0 shut
function lockRoom(r, movers, dx = 0, dy = 0, dz = 0, open = 1) {
  const L = LOCKROOM, S = { solid: false }, o = { wear: 1 }, INK = [0.15, 0.16, 0.2], PAD = [0.3, 0.26, 0.24], AMB = [0.62, 0.42, 0.16], b = (x0, y0, z0, x1, y1, z1, c, q) => r.box(x0 + dx, y0 + dy, z0 + dz, x1 + dx, y1 + dy, z1 + dz, c, q); // prettier-ignore
  for (const q of [-1, 1]) {
    const x = q < 0 ? L.x0 : L.x1, out = q * 0.08; // prettier-ignore
    b(Math.min(x, x + out), 0, L.z0 - 0.04, Math.max(x, x + out), 2.4, L.z1 + 0.06, [0.28, 0.28, 0.31], o);
    // padded inside: four rows, a rail to pull yourself along, a pipe that lets the air out
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) b(x - (q > 0 ? 0.05 : 0), 0.2 + j * 0.44, L.z0 + 0.1 + i * 0.5, x + (q > 0 ? 0 : 0.05), 0.6 + j * 0.44, L.z0 + 0.56 + i * 0.5, PAD.map(v => v * (0.8 + 0.3 * hash(j * 3 + i + q))), { kind: "cloth", solid: false }); // prettier-ignore
    b(x - q * 0.1 - 0.015, 1.02, L.z0 + 0.2, x - q * 0.1 + 0.015, 1.05, L.z1 - 0.12, AMB, { ...o, solid: false });
    for (const z of [L.z0 + 0.22, L.z1 - 0.18]) b(Math.min(x, x - q * 0.1), 1.02, z, Math.max(x, x - q * 0.1), 1.05, z + 0.04, INK, S);
    // the frame of the inner door, its rails, rubber lips
    const f0 = q < 0 ? L.x0 - 0.08 : LOCK_IN.x + LOCK_IN.w, f1 = q < 0 ? LOCK_IN.x - LOCK_IN.w : L.x1 + 0.08; // prettier-ignore
    b(f0, 0, L.z0 - 0.02, f1, 2.4, L.z0 + 0.1, INK, o);
    b(q < 0 ? f1 - 0.03 : f0, 0, L.z0 - 0.045, q < 0 ? f1 : f0 + 0.03, 1.99, L.z0 - 0.02, [0.05, 0.05, 0.06], { kind: "rubber", solid: false });
    b(q < 0 ? f0 : f0 + 0.09, 0, L.z0 - 0.32, q < 0 ? f1 - 0.09 : f1, 2.38, L.z0 - 0.02, [0.24, 0.24, 0.28], o);
    for (let j = 0; j < 6; j++) b(q < 0 ? f1 - 0.088 : f0 + 0.06, 0.16 + j * 0.36, L.z0 - 0.33, q < 0 ? f1 - 0.06 : f0 + 0.088, 0.24 + j * 0.36, L.z0 - 0.05, AMB, { ...o, solid: false });
    for (let j = 0; j < 5; j++) b(q < 0 ? f0 + 0.05 : f1 - 0.09, 0.3 + j * 0.42, L.z0 - 0.335, q < 0 ? f0 + 0.09 : f1 - 0.05, 0.34 + j * 0.42, L.z0 - 0.32, RIM, S);
  }
  b(LOCK_IN.x - LOCK_IN.w, 1.98, L.z0 + 0.0, LOCK_IN.x + LOCK_IN.w, 2.4, L.z0 + 0.1, INK, o);
  b(L.x0, L.h, L.z0 + 0.1, L.x1, L.h + 0.08, L.z1, [0.22, 0.22, 0.26], o);
  b(LOCK_IN.x - LOCK_IN.w, 0, L.z0 - 0.3, LOCK_IN.x + LOCK_IN.w, 0.012, L.z0 + 0.1, AMB, { kind: "hazard", solid: false });
  for (let i = 0; i < 7; i++) b(L.x0 + 0.1, 0.002, L.z0 + 0.2 + i * 0.12, L.x1 - 0.1, 0.012, L.z0 + 0.24 + i * 0.12, [0.32, 0.31, 0.33], { ...S, wear: 1 }); // a grating
  // light: one cold tube, one lamp that turns when air goes
  const face = b(L.x0 + 0.25, 2.025, L.z0 + 0.45, L.x1 - 0.25, 2.05, L.z0 + 0.51, [0.75, 0.9, 1], { glow: 0.3, solid: false }),
    lamp = r.lamp(-3.3 + dx, 1.98 + dy, L.z0 + 0.48 + dz, { face, shadow: false, power: 1.5, reach: 2.6, c: [0.7, 0.88, 1], fill: 0.5 }),
    bulb = b(-3.36, 1.9, L.z1 - 0.2, -3.24, 2.02, L.z1 - 0.08, [1, 0.5, 0.12], { glow: 0.5, solid: false }),
    warn = r.lamp(-3.3 + dx, 1.86 + dy, L.z1 - 0.22 + dz, { face: bulb, on: 0, pure: true, shadow: false, power: 3.4, reach: 3, c: [1, 0.42, 0.08], fill: 0.4 }); // prettier-ignore
  // the inner door
  const steps = [], D = { want: open, open, speed: 0, at: [LOCK_IN.x + dx, 1.1 + dy, L.z0 - 0.15 + dz], steps }; // prettier-ignore
  for (let i = 0; i < LOCK_IN.n; i++) {
    const m = new Mover("lockstep", r, [LOCK_IN.x + dx, dy, L.z0 - 0.3 + i * 0.052 + dz]), w = 0.47, y0 = i * 0.396 + 0.006, y1 = y0 + 0.4, c = i % 2 ? [0.52, 0.31, 0.13] : [0.46, 0.27, 0.12]; // prettier-ignore
    if (i === 3) {
      // the step your eyes are at has a small thick window
      m.box(-w, y0, 0, -0.13, y1, 0.05, c, o);
      m.box(0.13, y0, 0, w, y1, 0.05, c, o);
      m.box(-0.13, y0, 0, 0.13, y0 + 0.1, 0.05, c, o);
      m.box(-0.13, y1 - 0.09, 0, 0.13, y1, 0.05, c, o);
      m.box(-0.13, y0 + 0.1, 0.02, 0.13, y1 - 0.09, 0.03, [0.26, 0.32, 0.38], { kind: "glass", wear: 0.4 });
      for (const [a, e, f, g] of [[-0.15, y0 + 0.08, 0.15, y0 + 0.1], [-0.15, y1 - 0.09, 0.15, y1 - 0.07], [-0.15, y0 + 0.08, -0.13, y1 - 0.07], [0.13, y0 + 0.08, 0.15, y1 - 0.07]]) m.box(a, e, -0.012, f, g, 0, RIM, S); // prettier-ignore
    } else m.box(-w, y0, 0, w, y1, 0.05, c, o);
    m.box(-w, y0, -0.006, w, y0 + 0.03, 0.056, [0.05, 0.05, 0.06], { kind: "rubber", solid: false }); // its lip
    m.box(-w + 0.04, y1 - 0.05, -0.012, w - 0.04, y1 - 0.02, 0, [0.62, 0.42, 0.16], { ...S, wear: 1 });
    if (i !== 3) for (const x of [-0.36, -0.12, 0.12, 0.36]) m.box(x - 0.02, y0 + 0.14, -0.01, x + 0.02, y0 + 0.18, 0, RIM, S);
    if (i === 0) m.box(-w, y0, -0.004, w, y0 + 0.14, 0, [0.62, 0.42, 0.16], { kind: "hazard", solid: false });
    m.y0 = dy;
    movers.push(m);
    steps.push(m);
  }
  D.tick = dt => {
    const was = D.open;
    D.open = clamp(D.open + clamp(D.want - D.open, -(D.rate || 0.62) * dt, (D.rate || 0.62) * dt), 0, 1);
    // the lowest goes first and takes the others with it
    const up = D.open * 1.98;
    let far = 0;
    steps.forEach((m, i) => ((far = Math.max(0, up - i * 0.396)), (m.at[1] = m.y0 + far)));
    if (was !== D.open && Math.floor(was * 5) !== Math.floor(D.open * 5)) sfx("locked", D.at, 0.35);
  };
  D.tick(0);
  // frost, that comes when the air goes
  const frost = Object.assign(new Mover("frost", r, [dx, dy, dz]), { hidden: true });
  for (let i = 0; i < 34; i++) { const h = k => hash(i * 3.1 + k), s = 0.012 + 0.05 * h(1), q = i % 2 ? 1 : -1, x = q > 0 ? L.x1 - 0.052 : L.x0 + 0.05; frost.box(x, 0.2 + 1.6 * h(2), L.z0 + 0.15 + 0.85 * h(3), x + 0.004, 0.2 + 1.6 * h(2) + s * 2, L.z0 + 0.15 + 0.85 * h(3) + s, [0.75, 0.82, 0.9], { solid: false, rim: 0 }); } // prettier-ignore
  movers.push(frost);
  return { door: D, lamp, warn, frost };
}
// the outer door: a plug a hand and a half thick with cut corners, a wheel in a sunk dish, bolts all round, a small round window
function hatchDress(d, room, movers) {
  const S = { solid: false }, o = { wear: 1 }, C = [0.6, 0.35, 0.13], D = [0.42, 0.25, 0.11], INK = [0.12, 0.12, 0.15]; // prettier-ignore
  d.list.length = 0;
  // (first the whole outer layer: what a hand and a wall ask for)
  d.box(-0.5, 0.006, 0.0, 0.5, 1.42, 0.07, D, o);
  for (const [a, b, c, e] of [[-0.5, 1.42, -0.12, 2.04], [0.12, 1.42, 0.5, 2.04], [-0.12, 1.42, 0.12, 1.46], [-0.12, 1.7, 0.12, 2.04]]) d.box(a, b, 0, c, e, 0.07, D, o); // prettier-ignore
  d.box(-0.12, 1.46, 0.02, 0.12, 1.7, 0.035, [0.2, 0.26, 0.33], { kind: "glass", wear: 0.5 });
  // the inner layer: round a sunk dish
  for (const [a, b, c, e] of [[-0.5, 0.2, -0.27, 1.86], [0.27, 0.2, 0.5, 1.86], [-0.27, 0.006, 0.27, 0.8], [-0.27, 1.36, 0.27, 1.45], [-0.27, 1.71, 0.27, 2.04], [-0.27, 1.45, -0.13, 1.71], [0.13, 1.45, 0.27, 1.71]]) d.box(a, b, -0.075, c, e, 0, C, { ...o, solid: false }); // prettier-ignore
  for (const [x, y, t] of [[-0.36, 0.13, 0.785], [0.36, 0.13, -0.785], [-0.36, 1.93, -0.785], [0.36, 1.93, 0.785]]) d.box(x - 0.17, y - 0.06, -0.07, x + 0.17, y + 0.06, 0, C, { ...o, solid: false, turn: [0, 0, -t] }); // the cut corners
  for (const s of [-1, 1]) {
    const f = (x0, y0, z0, x1, y1, z1, c, q) => d.box(x0, y0, (s < 0 ? -0.075 : 0.07) + z0 * s, x1, y1, (s < 0 ? -0.075 : 0.07) + z1 * s, c, { solid: false, ...q });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; d.box(-0.178, 1.58 - 0.048, s < 0 ? -0.097 - 0.002 * (i % 3) : 0.07, -0.112, 1.58 + 0.048, s < 0 ? -0.07 : 0.09 + 0.002 * (i % 3), RIM, { solid: false, turn: [0, 0, a], pivot: [0, 1.58, 0] }); } // prettier-ignore
    for (const [x0, y0, x1, y1] of [[-0.49, 0.22, -0.465, 1.84], [0.465, 0.22, 0.49, 1.84]]) f(x0, y0, 0, x1, y1, 0.012, [0.05, 0.05, 0.06], { kind: "rubber" }); // prettier-ignore
    for (const y of [0.3, 0.72, 1.42, 1.8]) for (const x of [-0.42, 0.38]) f(x, y, 0, x + 0.04, y + 0.04, 0.01, RIM);
    f(-0.4, 0.42, 0, 0.4, 0.5, 0.008, [0.75, 0.52, 0.18], { kind: "hazard" });
    for (let i = 0; i < 7; i++) { const h = k => hash(i * 3.7 + k + s); f(-0.42 + 0.7 * h(1), 0.1 + 0.6 * h(2), 0.0004 + i * 0.0006, -0.36 + 0.7 * h(1) + 0.08 * h(3), 0.14 + 0.6 * h(2) + 0.1 * h(4), 0.002 + i * 0.0006, i % 2 ? [0.3, 0.27, 0.27] : [0.32, 0.2, 0.14], { rim: 0, wear: 1 }); } // prettier-ignore
  }
  d.box(-0.26, 0.81, -0.006, 0.26, 1.35, 0, INK, S);
  d.touch = [[-0.19, 1.08, -0.05, 0, 0, -1], [-0.3, 1.08, 0.08, 0, 0, 1]]; // prettier-ignore
  // the wheel, and the rods it drives: each a mover that goes with the leaf
  const part = f => { const m = Object.assign(new Mover("hatchpart", room, d.at), { mat: matMove(...d.at) }); f((...a) => m.box(...a)); movers.push(m); return m; }; // prettier-ignore
  const wheel = part(b => {
    for (let i = 0; i < 14; i++) b(0.185, -0.05, -0.024, 0.215, 0.05, 0.004, [0.66, 0.18, 0.07], { ...S, wear: 0.7, turn: [0, 0, (i / 14) * 6.2832], pivot: [0, 0, 0] });
    for (let i = 0; i < 3; i++) b(-0.2, -0.014, -0.016, 0.2, 0.014, 0, [0.6, 0.17, 0.07], { ...S, wear: 1, turn: [0, 0, (i / 3) * 3.1416], pivot: [0, 0, 0] });
    b(-0.045, -0.045, -0.034, 0.045, 0.045, 0.03, RIM, S);
    b(-0.045, -0.045, -0.034, 0.045, 0.045, 0.03, RIM, { ...S, turn: [0, 0, 0.785], pivot: [0, 0, 0] });
  });
  const rods = [[1, 0, 0.6], [1, 0, 1.08], [1, 0, 1.6], [-1, 0, 0.6], [-1, 0, 1.08], [-1, 0, 1.6]].map(([q, , y]) => Object.assign(part(b => (b(q > 0 ? 0.3 : -0.5, -0.022, -0.012, q > 0 ? 0.5 : -0.3, 0.022, 0.012, [0.72, 0.7, 0.68], { ...S, wear: 0.6 }), b(q > 0 ? 0.31 : -0.36, -0.045, -0.016, q > 0 ? 0.36 : -0.31, 0.045, 0.016, [0.3, 0.29, 0.32], S))), { q, y })); // prettier-ignore
  d.bolt = 1;
  d.turn = 0;
  const tick = d.tick, lay = () => { // prettier-ignore
    spacePose(wheel.mat, d.at[0], 1.08, d.at[2] - 0.045, 0, 0, 0);
    adSpinZ(wheel.mat, d.turn);
    for (const m of rods) spacePose(m.mat, d.at[0] + m.q * (d.bolt * 0.075 - 0.035), m.y, d.at[2] - 0.088, 0, 0, 0);
  };
  d.wheel = wheel;
  d.tick = dt => {
    tick(dt);
    // shut: the wheel runs round and the bolts go home. (A wheel that hands hold turns with them: hatchTurn)
    const to = d.open === 0 && d.want === 0 ? 1 : 0;
    if (!d.byHand) {
      const go = clamp(to - d.bolt, -dt * 1.3, dt * 1.3);
      d.bolt += go;
      d.turn += go * 4.7;
      if (go > 0 && d.bolt === 1) sfx("locked", d.at, 0.8);
    }
    lay();
  };
  d.tick(0);
}
// turn the wheel with both hands: three pulls, hand over hand. dir 1: bolts home, -1: bolts out. Then `done`
function hatchTurn(d, dir, done, secs = 3) {
  if (d.byHand) return;
  d.byHand = true;
  let t = 0, pull = -1; // prettier-ignore
  const from = d.bolt, to = dir > 0 ? 1 : 0, a0 = d.turn, grip = s => () => { const a = d.hand + (s > 0 ? 0.35 : Math.PI - 0.35); return [d.at[0] - Math.cos(a) * 0.2, 1.08 + Math.sin(a) * 0.2, d.at[2] - 0.055]; }; // prettier-ignore
  d.hand = 0;
  const take = s => handTouch(s, { form: "grip", at: grip(s), n: [0, 0, -1], along: [0.35 * s, 0.93, 0] }, 0.4);
  let both = false;
  take(-1);
  sfx("cloth", null, 0.4);
  const go = dt => {
    t += dt;
    // (the hand that began it has let go by now: it takes the rim as well. You stand an arm's length off)
    if (t > 0.12 && !both) ((both = true), take(1));
    const zz = d.at[2] - 0.72; // prettier-ignore
    if (ADR.float) ADR.draw = [d.shut, 0.02, zz];
    else ((BODY.x += (d.shut - BODY.x) * Math.min(1, dt * 5)), (BODY.z += (zz - BODY.z) * Math.min(1, dt * 5)));
    const k = clamp((t - 0.45) / secs, 0, 1), n = Math.min(2, Math.floor(k * 3)), u = smooth(clamp((k * 3 - n) * 1.25, 0, 1)); // prettier-ignore
    if (k > 0 && n !== pull) {
      pull = n;
      sfx("lift", d.at, 0.18);
      sfx(n === 2 ? "locked" : "rattle", d.at, 0.6);
    }
    d.turn = a0 + dir * 1.5 * (n + u);
    // (hands go round with it, and between two pulls they take hold further back)
    d.hand = dir * (1 - 2 * Math.abs(u - 0.5)) * 0.0 + dir * (u - 0.5) * 1.1 * (k < 1 ? 1 : 0);
    d.bolt = lerp(from, to, (n + u) / 3);
    if (t < secs + 0.7) return;
    d.byHand = false;
    FALL.turning = null;
    ADR.draw = null;
    handFree(1, 0.4);
    handFree(-1, 0.4);
    if (done) done();
  };
  FALL.turning = go;
}

// ---------- the big ship from outside: three and a half kilometres of black slab, a hammer for a bow, fins under it, a wound of bare ribs ----------
let BIGHULL = null;
const BULK = { R: 210, x0: -1900, x1: 1700, eye: [140, -95, 236], top: 190, low: -150 };
function* bigHullSteps() {
  if (BIGHULL) return BIGHULL;
  const B = new Boxes(), h = (a, b = 0) => hash(a * 3.17 + b * 7.31 + 5), INK = [0.15, 0.15, 0.185], pale = (k, a = 1) => INK.map(v => v * (0.75 + 0.9 * k) * a), o = { wear: 0.9 }; // prettier-ignore
  const half = x => (x > 1430 ? 1.35 : x > 1330 ? 0.62 : x < -1600 ? 0.75 : 1 - 0.1 * Math.cos(x / 320)); // how wide it is there: a neck behind the hammer
  for (let i = 0, x = BULK.x0; x < BULK.x1; x += 50, i++) {
    const k = half(x + 25), w = 200 * k, y0 = BULK.low * (k > 1.2 ? 1.5 : k), y1 = BULK.top * (k > 1.2 ? 1.25 : k), hurt = x > -420 && x < -170; // prettier-ignore
    if (!hurt) B.box(x, y0 + 12, -w + 12, x + 50, y1 - 12, w - 12, [0.04, 0.04, 0.055], { rim: 0.2 });
    // where something went through her once: ribs, and nothing between them
    if (hurt) {
      for (const q of [-1, 1]) (B.box(x + 8, y0, q * w - 9, x + 17, y1, q * w + 9, [0.2, 0.11, 0.08], { ...o, turn: [q * (h(i) - 0.5) * 0.3, 0, (h(i, 2) - 0.5) * 0.2] }), B.box(x, y1 - 30 * h(i, 3), q * w - 20, x + 50, y1 - 30 * h(i, 3) + 7, q * w - 12, [0.16, 0.1, 0.08], o));
      for (const y of [y0, y1 - 10]) B.box(x + 8, y, -w, x + 17, y + 10, w, [0.18, 0.1, 0.08], o);
      B.box(x, -24, -30, x + 50, 24, 30, [0.07, 0.06, 0.07], o);
      continue;
    }
    for (const q of [-1, 1]) {
      // the flank in four strakes, some proud, some sunk, some gone; a deep groove along the third, where the lamps are
      for (let j = 0; j < 5; j++) {
        const a = lerp(y0, y1, j / 5), b = lerp(y0, y1, (j + 1) / 5) - 4, g = h(i * 5 + j, q + 3), d = j === 1 ? -7 : 3 + 11 * h(Math.floor(i / 3) + j * 9, q); // prettier-ignore
        if (g > 0.95) continue;
        B.box(x + 1.5, a, q > 0 ? w - 14 : -w - d, x + 48.5, b, q > 0 ? w + d : -w + 14, pale(h(i, j + q)), o);
        if (g < 0.3) B.box(x + 8, a + 6, q > 0 ? w + d : -w - d - 6, x + 8 + 30 * h(i, j), a + 16 + 10 * g, q > 0 ? w + d + 6 : -w - d, pale(h(j, i), 0.8), o);
        else if (g < 0.5) for (let n = 0; n < 4; n++) B.box(x + 6 + n * 10, a + 4, q > 0 ? w + d : -w - d - 3, x + 10 + n * 10, b - 4, q > 0 ? w + d + 3 : -w - d, pale(0.2), o);
        if (g > 0.55 && g < 0.72 && j > 1) B.box(x + 5, a + 14, q > 0 ? w + d : -w - d - 0.6, x + 44, a + 17, q > 0 ? w + d + 0.6 : -w - d, [0.14, 0.13, 0.15], { kind: "screen", wear: 0.55 * h(i, j + 8) });
      }
      B.box(x, y1 - 8, q > 0 ? w - 30 : -w - 10, x + 6, y1 + 9, q > 0 ? w + 10 : -w + 30, pale(0.6), o);
    }
    for (let j = -2; j < 3; j++) { const u = (j * w) / 2.5; B.box(x + 1, y1 - 12, u - w / 5.4, x + 49, y1 + 9 * h(i, j + 20), u + w / 5.4, pale(h(i, j + 30)), o); B.box(x + 1, y0 - 12 * h(i, j + 40), u - w / 5.4, x + 49, y0 + 12, u + w / 5.4, pale(h(i, j + 50)), o); } // prettier-ignore
    // blocks and masts on her back, fins under her: long blades of different lengths, like a comb with broken teeth
    if (h(i, 60) > 0.55) B.box(x, y1, -w * 0.5 * h(i, 61), x + 30 + 40 * h(i, 62), y1 + 14 + 60 * h(i, 63) ** 2, w * 0.6 * h(i, 64), pale(h(i, 65)), o);
    if (h(i, 66) > 0.8) B.box(x + 20, y1, -4, x + 25, y1 + 150 * h(i, 67), 1, pale(0.5), o);
    if (i % 2 === 0 && h(i, 70) > 0.18) { const l = 40 + 210 * h(i, 71) * (0.4 + 0.6 * Math.sin(((x - BULK.x0) / 3600) * 3.14)), z = (i % 4 ? 1 : -1) * w * 0.34; B.box(x + 10, y0 - l, z - 5, x + 44, y0, z + 5, pale(h(i, 72), 0.9), { ...o, turn: [0, 0, 0.12] }); B.box(x + 16, y0 - l - 14, z - 2, x + 26, y0 - l + 4, z + 2, pale(0.9), { ...o, turn: [0, 0, 0.12] }); } // prettier-ignore
    if (i % 6 === 0) yield;
  }
  // her eye: a round pit in rings in the flank, under the middle
  const [ex, ey, ez] = BULK.eye;
  for (const [r, w, d, c] of [[52, 12, 16, [0.17, 0.16, 0.19]], [36, 8, 9, [0.12, 0.12, 0.15]], [22, 6, 20, [0.2, 0.18, 0.19]]]) for (let i = 0; i < 16; i++) for (const q of [-1, 1]) B.box(ex + r - w, ey - r * 0.21, q > 0 ? ez - 6 : -ez - d, ex + r, ey + r * 0.21, q > 0 ? ez + d : -ez + 6, c, { ...o, turn: [0, 0, (i / 16) * 6.2832], pivot: [ex, ey, 0] }); // prettier-ignore
  // her drives: a wall of six dark mouths astern
  for (let i = 0; i < 6; i++) { const y = i % 2 ? 60 : -50, z = (Math.floor(i / 2) - 1) * 95; B.box(-1990, y - 42, z - 40, -1890, y + 42, z + 40, pale(0.5), o); B.box(-1992, y - 32, z - 30, -1988, y + 32, z + 30, [0.5, 0.16, 0.06], { glow: 0.02, solid: false }); } // prettier-ignore
  B.pixel = 3;
  B.cell = 420;
  return (BIGHULL = B);
}
// put her somewhere: middle, yaw; and her lamps, `lit` of 0..1 from the bow back
function hullPut(x, y, z, yaw, lit = 1, eye = 0, roll = 0) {
  const G = FALL.big;
  G.thing.hidden = false;
  spacePose(G.thing.mat, x, y, z, yaw, 0, roll);
  Object.assign(G, { on: true, lit, eye });
}
const hullAt = (x, y, z, o = []) => { const m = FALL.big.thing.mat; for (let i = 0; i < 3; i++) o[i] = m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i]; return o; }; // prettier-ignore

// ---------- what this part adds to the place "adrift": the seat, the crawl space, the glass, the torch's line, the big ship ----------
const CRAWL = { x: -1.32, y: 0.47, z: -2.38, x0: -1.72, x1: -0.92, top: 0.82 };
// the wall round the crawl space, in every ship: nobody would look twice (content/ship.js leaves the hole)
function crawlBuild(r, movers) {
  const S = { solid: false }, o = { wear: 1 }, Q = CRAWL, W = [0.38, 0.33, 0.31], DK = [0.09, 0.085, 0.09]; // prettier-ignore
  r.box(Q.x0 + 0.03, Q.top + 0.06, -2.1, Q.x1 - 0.03, 1.42, -2.055, W, o);
  r.box(Q.x0 + 0.03, 1.46, -2.1, Q.x1 - 0.03, 2.08, -2.05, W.map(v => v * 0.86), o);
  for (const x of [Q.x0 + 0.08, Q.x1 - 0.12]) for (const y of [0.95, 1.34, 1.54, 1.98]) r.box(x, y, -2.055, x + 0.04, y + 0.04, -2.045, RIM, S);
  r.box(Q.x0 - 0.02, Q.top, -2.2, Q.x1 + 0.02, Q.top + 0.05, -2.05, 15, { ...o, solid: false });
  r.box(Q.x0, -0.02, -2.2, Q.x1, 0.03, -2.05, 15, { ...o, solid: false });
  // inside: a long dark slot between two skins, pipes, somebody's blanket
  r.box(-2.1, 0, -2.6, -0.4, 0.04, -2.16, DK, { kind: "cloth" });
  r.box(-2.1, 0.95, -2.6, -0.4, 1.0, -2.16, DK, S);
  r.box(-2.1, 0, -2.6, -0.4, 1.0, -2.56, DK, S);
  for (const x of [-2.14, -0.44]) r.box(x, 0, -2.6, x + 0.04, 1, -2.16, DK, S);
  for (const [y, c] of [[0.72, [0.3, 0.17, 0.1]], [0.8, [0.22, 0.24, 0.25]]]) r.box(-2.1, y, -2.56, -0.4, y + 0.05, -2.5, c, S);
  const m = new Mover("crawlpanel", r, [Q.x, 0, -2.085]), w = 0.415; // prettier-ignore
  const plate = (y0, y1) => m.box(-w, y0, -0.016, w, y1, 0.014, W, o);
  plate(0.035, 0.405);
  plate(0.535, Q.top);
  for (const x of [-w, w - 0.05]) m.box(x, 0.405, -0.016, x + 0.05, 0.535, 0.014, W, o);
  for (const y of [0.399, 0.53]) m.box(-w + 0.04, y, -0.02, w - 0.04, y + 0.011, 0.026, RIM, S);
  for (const x of [-0.36, 0.32]) for (const y of [0.08, 0.72]) m.box(x, y, 0.014, x + 0.04, y + 0.04, 0.024, RIM, S);
  movers.push(m);
  return m;
}
function* fallBuild(P, helm, hold, K) {
  const F = FALL, S = { solid: false }, part = (name, room, at, f, q = {}) => { const m = Object.assign(new Mover(name, room, at), { mat: matMove(...at), ...q }); f((...a) => m.box(...a), m); P.movers.push(m); return m; }; // prettier-ignore
  F.big = null;
  // the torch's line round the inner door, in the order it is drawn
  const line = [], x0 = -0.46, x1 = 0.46, y0 = 0.06, y1 = 1.93, way = [[x1, y0], [x1, y1], [x0, y1], [x0, y0], [x1, y0]]; // prettier-ignore
  for (let k = 0; k < 4; k++) { const [a, b] = way[k], [c, d] = way[k + 1], l = Math.hypot(c - a, d - b), n = Math.round(l / 0.065); for (let i = 0; i < n; i++) { const u = lerp(a, c, (i + 0.5) / n), v = lerp(b, d, (i + 0.5) / n), z = LOCKROOM.z0 - 0.304 + Math.min(4, Math.floor(v / 0.396)) * 0.052 - 0.012, w = 0.007 + 0.006 * hash(i * 3 + k); line.push(part("cutline", hold, [LOCK_IN.x + u, v, z], b2 => b2(a === c ? -w : -0.036, a === c ? -0.036 : -w, -0.004, a === c ? w : 0.036, a === c ? 0.036 : w, 0.004, [1, 0.42, 0.1], { glow: 0.5, solid: false, lampless: true, noShadow: true }), { hidden: true, fx: true })); } } // prettier-ignore
  const head = [LOCK_IN.x, 0.1, 0.6];
  F.cut = { line, head, sparks: sparks(head, hold, null, 0.045, -1), lamp: hold.lamp(...head, { bare: true, pure: true, shadow: false, on: 0, power: 3.2, reach: 4.5, c: [1, 0.62, 0.3], fill: 0.5 }), core: part("cuthead", hold, head, b => b(-0.02, -0.02, -0.008, 0.02, 0.02, 0.008, [1, 0.95, 0.85], { glow: 1.2, solid: false, lampless: true }), { hidden: true, fx: true }) }; // prettier-ignore
  yield;
  // light: the white of the blow (helm and hold), the cold light behind the men in the lock
  const flash = room => room.lamp(room === helm ? 2.1 : -0.35, 1.45, 0, { bare: true, pure: true, shadow: false, on: 0, power: 60, reach: 9, dir: [-1, -0.1, 0], c: [0.78, 0.9, 1], fill: 0.7 });
  F.flash = [flash(helm), flash(hold)];
  F.behind = hold.lamp(-3.3, 1.55, 2.02, { bare: true, pure: true, shadow: true, on: 0, power: 26, reach: 9, cone: 100, dir: [0.18, -0.16, -1], c: [0.75, 0.88, 1], fill: 0.12 });
  F.torch2 = hold.lamp(CRAWL.x + 0.3, 0.62, -2.36, { bare: true, pure: true, shadow: false, on: 0, power: 2.6, reach: 2.6, cone: 120, dir: [-0.4, -0.3, 0.9], c: [1, 0.86, 0.62], fill: 0.3 });
  // glass
  F.glass = Array.from({ length: 34 }, (_, i) => { const h = k => hash(i * 5.3 + k), s = 0.02 + 0.07 * h(1) ** 2, m = part("shard", helm, [2.5, 1.4, 0], b => (b(-s, -s * (0.3 + 0.6 * h(2)), -0.003, s, s * (0.3 + 0.6 * h(3)), 0.003, [0.55, 0.68, 0.78], { ...S, noShadow: true, glow: i % 4 ? 0 : 0.03 }), b(-s * 0.4, -s, -0.003, s * 0.5, s, 0.003, [0.5, 0.62, 0.72], { ...S, noShadow: true, turn: [0, 0, h(4) * 3] })), { hidden: true, fx: true }); return { m, p: [0, 0, 0], v: [0, 0, 0], a: [h(5) * 6, h(6) * 6, 0], w: [(h(7) - 0.5) * 14, (h(8) - 0.5) * 14, 0] }; }); // prettier-ignore
  F.plateM = part("ad plate", hold, [-0.95, 0.2, 0.25], b => { b(-0.42, -0.012, -0.36, 0.42, 0.012, 0.36, [0.3, 0.27, 0.27], { ...S, wear: 1 }); b(-0.4, 0.012, -0.36, 0.4, 0.04, -0.32, [0.55, 0.36, 0.18], { ...S, wear: 1 }); b(-0.4, 0.012, 0.32, 0.4, 0.04, 0.36, [0.55, 0.36, 0.18], { ...S, wear: 1 }); }, { hidden: true }); // prettier-ignore
  // what he gives you
  F.ring = part("ad ring", hold, [0, -9, 0], b => { for (let i = 0; i < 10; i++) b(0.0105, -0.0045, -0.0045, 0.0145, 0.0045, 0.0045, [0.85, 0.62, 0.26], { ...S, turn: [0, 0, (i / 10) * 6.2832], pivot: [0, 0, 0] }); b(-0.007, 0.011, -0.007, 0.007, 0.021, 0.007, [0.3, 0.75, 0.8], { ...S, glow: 0.06 }); }, { hidden: true }); // prettier-ignore
  F.key = part("ad key", hold, [0, -9, 0], b => (b(-0.008, -0.045, -0.003, 0.008, 0.045, 0.003, [0.7, 0.7, 0.74], S), b(-0.02, 0.03, -0.004, 0.02, 0.055, 0.004, [0.18, 0.18, 0.22], S), b(-0.012, -0.04, -0.005, -0.004, -0.02, 0.005, [0.95, 0.6, 0.2], { ...S, glow: 0.1 })), { hidden: true });
  // his bag, left by the fold-down seat; Hob's mark on the plate beside the helm's way
  F.bag = part("ad bag", helm, [0.98, 0, -1.4], b => (b(-0.17, 0, -0.1, 0.17, 0.26, 0.1, [0.26, 0.2, 0.17], { kind: "cloth", solid: false }), b(-0.175, 0.17, -0.105, 0.175, 0.28, 0.105, [0.33, 0.25, 0.2], { kind: "cloth", solid: false }), b(-0.02, 0.14, 0.1, 0.02, 0.2, 0.112, RIM, S), b(-0.15, 0.28, -0.012, 0.15, 0.31, 0.012, [0.2, 0.15, 0.13], S)));
  hold.box(-0.215, 1.34, -0.93, -0.195, 1.5, -0.68, [0.45, 0.42, 0.4], { ...S, wear: 1 });
  for (const [z, l, t] of [[-0.86, 0.05, 0.12], [-0.825, 0.055, 0.08], [-0.79, 0.048, 0.14], [-0.755, 0.052, 0.1]]) hold.box(-0.219, 1.42 - l, z - 0.004, -0.214, 1.42 + l, z + 0.004, [0.85, 0.8, 0.7], { ...S, rim: 0, turn: [t, 0, 0] });
  hold.box(-0.2192, 1.385, -0.875, -0.214, 1.393, -0.725, [0.85, 0.8, 0.7], { ...S, rim: 0 });
  yield;
  const mesh = yield* bigHullSteps(), thing = spaceThing(mesh, [0, -9e4, 0], [0, 0, 0], { still: false, hidden: true, noShade: true });
  P.space.things.push(thing);
  P.eyeRoom = () => (HELM.kit && CAM.eye[2] < -1.9 && CAM.eye[2] > -2.7 && CAM.eye[0] > CRAWL.x0 - 0.5 && CAM.eye[0] < CRAWL.x1 + 0.5 && CAM.eye[1] < 1.1 && !ADR.vac ? HELM.kit.hold : null); // (in the wall)
  F.big = { thing, on: false, lit: 0, eye: 0, beam: 0 };
  yield* arriveBuild(P, hold); // (what hangs under her, and what the blow does to the cabin: 74)
}
// the package is on his back until they have taken him: you see it go (content/story.js draws it on the way here)
function fallPack() {
  const m = adMan("man"), S = SCENES.items; // prettier-ignore
  if (!m || (QUEST.on && !fact("story.packed"))) return;
  if (adAt() < 2 && !m.hidden) {
    const it = S.hispack || itemMake({ name: "hispack", kind: "hispack", at: [m.pos[0], 1.2, m.pos[2]] });
    it.show = true;
    if (it.on !== m) itemWear(it, m, PACK_AT);
  } else if (S.hispack) S.hispack.show = false;
}
// (the place has just opened)
function fallReady() {
  const F = FALL;
  Object.assign(F, { eye: null, s: -1, lean: 0, push: -1, panel: 0, panelTo: 0, torch: 0, torchOn: false, hit: 0, eclipse: 0, docked: false, wake: null, turning: null, look: 0, held: true, gone: false, talked: false, tilt: 0, shadow: null, lit: 0, starts: 0, crank: 0, missed: 0, off: 0, nudge: false, hullAt: null, daze: 0, dazeTo: 0, side: 0, breathT: 0, breathed: false, gun: 0, last: 0, jam: 0, word: 0, cool: 0, shot: false, pushed: false, jammed: 0, left: false, peer: 0, toldGun: false, flashT: 0, gift: null, plateOff: 0, plateK: 0, wait: 0 }); // prettier-ignore
  F.big.on = false;
  F.big.beam = 0;
  F.big.thing.hidden = true;
  for (const g of F.glass) g.m.hidden = true;
  PLACE.space.draw = t => (helmDraw(t), fallDraw(t), arriveDraw(t));
  if (PLACE.kit.lock) PLACE.kit.lock.door.want = PLACE.kit.lock.door.open = 0;
}

// ---------- the lane: he comes forward, sits beside you, and talks ----------
const FALL_SEAT = { x: 1.42, z: -1.2, yaw: 0.75, h: 0.47 };
const fallLines = () => {
  const gun = fact("heist.gun") || fact("story.gunHow");
  return gun === "bought" ? "You paid Tamo's price for that thing. Nobody pays Tamo's price."
    : gun === "traded" ? "You haggled him down. I heard he sat there for an hour afterwards."
    : gun === "stolen" ? "You never paid for that gun. I'm not asking. I just like to know who I sit beside."
    : gun === "secret" || gun === "blackmail" ? "You frightened that gun out of him. With words. I used to do that for a living."
    : gun === "force" ? "You took that gun out of his hands. He'll dream of you."
    : "I haven't sat down since the Well."; // prettier-ignore
};
const FALL_TALK = () => ({
  start: "hello",
  nodes: {
    hello: {
      say: [fallLines(), "Listen to that. Nothing at all. I'd forgotten there was nothing."],
      opts: [
        ["What is in the package?", "what"],
        ["Who are you running from?", "who"],
        [fact("story.hobShip") || fact("fall.hob") ? "Hob arranged this ship. Did you know?" : "Who paid for this ship? It wasn't me", "ship"],
        ["The lane guard looked away too easily", "guard", null, { need: () => isFrom("guard"), tag: "Guard" }],
        ["You talk like the upper rings", "ring", null, { need: () => isFrom("fallen"), tag: "Fallen house" }],
        ["Her drive has been mended by somebody good. Lately", "drive", null, { need: () => isFrom("tinker"), tag: "Tinker" }],
      ],
    },
    what: { say: ["Something old that thinks. I was told not to talk to it.", "I talked to it."], next: "ask" },
    who: { say: ["I signed papers. That was all of it, signing papers. Then nine rings had no heat.", "I never went to look. So now I'm looking."], next: "ask" },
    ship: { say: [fact("story.hobShip") ? "I paid him for a runner. I never paid him for a ship." : "It wasn't me either.", "...That should worry us more than it does."], next: "ask" },
    guard: { say: ["Then you saw it too. Somebody paid for that gap."], next: "ask" },
    ring: { say: ["So do you, when you're tired. I won't ask which house."], next: "ask" },
    drive: { say: ["For whom, I wonder. Not for a runner who's behind on the rent."], next: "ask" },
    ask: {
      say: ["If they come for me. Would you give me up?"],
      opts: [
        ["No. You came with me, you go home with me", "good", () => (factSet("adrift.word", "yes"), typeof withJudge === "function" && withJudge(1))],
        ["You're cargo that talks. I look after my own neck", "cold", () => (factSet("adrift.word", "no"), typeof withJudge === "function" && withJudge(-1))],
        ["I don't know yet", "maybe"],
      ],
    },
    good: { say: ["Then I'll try to be worth the fuel."] },
    cold: { say: ["Honest. I've worked with worse."] },
    maybe: { say: ["That's the first true thing anybody told me this week."] },
  },
}); // prettier-ignore
// called by js/34 while she glides; true when the quiet is over
function fallGlide(dt, A) {
  const F = FALL, man = PEOPLE.find(p => p.id === "man"), t = (A.quiet = (A.quiet || 0) + dt), once = (n, f) => (A.told ||= {})[n] || ((A.told[n] = 1), f()); // prettier-ignore
  if (!man) return t > 4;
  if (t > 0.4) once("sit", () => {
    mateStop();
    WITH.on = false;
    actorRun("man", [["walk", [[-0.05, 0.02], [0.32, -0.62], [0.98, -0.86]], 0.85, 0.3], ["sit", FALL_SEAT], ["lap", 0, 0.8], ["lap", 1, 0.8]]); // prettier-ignore
  });
  const sits = man.sitting && man.sit > 0.95;
  if (sits) once("look", () => personLook(man, [6, 1.4, 1]));
  if (t > 9 && !A.talk && (sits || t > 15)) {
    A.talk = true;
    personLook(man, "you");
    talkOpen(man, FALL_TALK(), () => ((A.talk = 2), (A.done = t), personLook(man, [6, 1.4, 1])));
    BODY.gaze = null;
  }
  // you look at who talks to you, unless you look away yourself: your aim is drawn round softly
  if (A.talk === true && t > 75 && TALK.on) ((TALK.done = null), talkShut(), (A.talk = 2), (A.done = t));
  if (A.talk === 2) once("quiet", () => (A.done = t));
  return A.talk === 2 && t > A.done + 4;
}
// the fight is lost: nothing works any more, they stop shooting and leave, and he wonders why. Then the step "quiet" begins, with a wreck
const FALL_DOWN = 9.5; // seconds from the last blow to there
function fallDowned(man) {
  const t = HELM.dead, n = FALL.down || 0, next = (k, at, f) => n === k && t > at && ((FALL.down = k + 1), f()); // prettier-ignore
  next(0, 0.1, () => (fallFact("downed", true), (HELM.lock = null)));
  next(1, 1.2, () => hudTell("No drive. No guns. She is dead in the lane.", 4));
  next(2, 3, () => say(man, "Are you hurt? ...Then stay in that chair.", 2.6));
  next(3, 6.2, () => say(man, "They're leaving. They had us, and they're leaving.", 3));
}
// the fight is won: he says so, once
function fallLaneTick() {
  const H = HELM, man = PEOPLE.find(p => p.id === "man"); // prettier-ignore
  if (!man || H.raid !== "first") return;
  if (H.dead && helmStory()) return fallDowned(man);
  FALL.down = 0;
  if (H.wave !== FALL.wave) {
    FALL.wave = H.wave;
    const w = [null, "One. One is a hungry man in a bad ship.", "Two now. They were waiting to see what the first one cost.", "That one can fly. Don't look at me, look at him!"][H.wave];
    if (w) worldAfter(3.6, () => say(man, w, 2.4));
  }
  if (H.won && !FALL.cheer) ((FALL.cheer = true), worldAfter(1.2, () => say(man, H.plates >= 4 ? "Ha! ...You did that. You did all of that. I'm sorry I said you'd do." : "Ha! We're alive. She's full of holes, and we're alive!", 3)));
  if (!H.won) FALL.cheer = false;
}

// ---------- step "quiet": the radar goes strange, the stars go out, and there is only the one blow ----------
const FALL_AT = { dead: 4, come: 7.5, lamps: 13, charge: 21, fire: 24.2 };
// you fly her yourself. stick, drive: 0..1, what is left of each. (HELM.hold keeps the fight's own flying out: 31)
function fallFly(dt, stick, drive) {
  const H = HELM, S = SPACE.ship, w = H.wish, take = 1 - Math.exp(-FLY.ease * dt), ty = H.mx * take, tp = H.my * take; // prettier-ignore
  H.hold = 1;
  H.mx -= ty;
  H.my -= tp;
  H.rate[0] += (H.keyX * 1.4 - H.rate[0]) * (1 - Math.exp(-12 * dt));
  // (your eyes are your own; the ship comes after them as well as she can)
  H.aim[0] = S.yaw + clamp(H.aim[0] - S.yaw + ty + H.rate[0] * dt, -1.5, 1.5);
  H.aim[1] = S.pitch + clamp(H.aim[1] - S.pitch + tp + H.keyY * dt, -0.7, 0.7);
  const n = (1 - Math.exp(-FLY.nose * 0.5 * dt)) * stick, top = (H.boostKey ? 70 : 42) * drive; // prettier-ignore
  S.yaw += (H.aim[0] - S.yaw) * n;
  S.pitch += (clamp(H.aim[1], -0.5, 0.5) - S.pitch) * n;
  S.roll += (-w[1] * 0.14 * drive - S.roll) * (1 - Math.exp(-3 * dt));
  helmAxes();
  for (let i = 0; i < 3; i++) {
    const want = (SPAX.f[i] * w[0] + SPAX.r[i] * w[1] * 0.7 + SPAX.u[i] * w[2] * 0.6) * top, push = Math.abs(w[0]) + Math.abs(w[1]) + Math.abs(w[2]) > 0.1 ? 1.3 * drive : 0.12 + 0.3 * drive, dv = (want - S.vel[i]) * (1 - Math.exp(-push * dt)); // prettier-ignore
    S.vel[i] += dv;
    H.acc[i] = dv / Math.max(dt, 1e-4);
    S.at[i] += S.vel[i] * dt;
  }
}
// E while she is dead: the drive catches for a breath or two. When the lance is about to come, that throws her out of its way, once
function fallStart(man) {
  const F = FALL, A = ADR;
  if (STAGE.act || F.lit > 0 || TALK.on) return;
  stageAct({ say: "Start her again", secs: 1.3, tick: (k, on) => { if (on && Math.floor(k * 7) !== F.crank) ((F.crank = Math.floor(k * 7)), sfx("rattle", [0.9, 0.9, 0.2], 0.5), (A.joltV[1] += 0.25)); }, done: ok => {
    if (!ok || !HELM.on || A.step !== "quiet") return;
    F.lit = 2.4;
    F.starts = (F.starts || 0) + 1;
    sfx("shipheavy", null, 0.8);
    A.joltV[0] -= 1.1;
    if (F.starts === 1) worldAfter(2.3, () => A.step === "quiet" && (sfx("shipalarm", null, 0.2), man && say(man, "She caught! Again. Do that again.", 2)));
    if (F.starts === 3) worldAfter(1, () => A.step === "quiet" && hudTell("Every time she coughs, a lamp on that wall turns this way.", 3.4));
  } }); // prettier-ignore
}
function fallBigTick(dt) {
  const F = FALL, A = ADR, H = HELM, S = SPACE.ship, K = H.kit, t = A.t, man = adMan("man"), M = adMeets(), T = FALL_AT, s = SPACE.sun; // prettier-ignore
  if (!H.on) return void helmSit(true);
  const down = !!fallFact("downed"); // (you lost the fight: she lies there already. No need to shoot: they take hold of her)
  if (H.away === null) H.away = { k: "adrift", t: 9, said: 99 }; // (not now: you can't get up)
  F.lit = Math.max(0, (F.lit || 0) - dt);
  // everything dies under your hands, one after another: dish, guns, drive, stick
  const cough = t > T.dead + 1 && Math.sin(t * 23) + Math.sin(t * 9.1) > 0.2 ? 0.15 : 1, drive = down ? 0 : F.lit > 0 ? 1.4 : t < T.dead + 3.5 ? cough : 0, stick = down ? 0.12 : F.lit > 0 ? 0.8 : lerp(1, 0.14, clamp((t - T.dead - 2.5) / 4, 0, 1)); // prettier-ignore
  fallFly(dt, stick, drive);
  // something has hold of her nose, and turns it to where the light was. You can lean against it
  const pull = smooth(clamp((t - T.come) / 3, 0, 1)) * (1 - Math.exp(-0.45 * dt)), dy = spTurn(Math.atan2(s[2], s[0]) + 0.1 - S.yaw) * pull, dp = (0.07 - S.pitch) * pull; // prettier-ignore
  (S.yaw += dy), (S.pitch += dp), (H.aim[0] += dy), (H.aim[1] += dp);
  if (t > T.come && t < T.come + 2.2 && !F.nudge) { const k = 1 - Math.exp(-1.3 * dt); if (Math.abs(H.mx) + Math.abs(H.my) > 0.002) F.nudge = true; ((H.aim[0] += (S.yaw - H.aim[0]) * k), (H.aim[1] += (S.pitch - H.aim[1]) * k)); } // (once, softly, until you look for yourself) // prettier-ignore
  helmAxes();
  if (!down) {
    if (t > T.dead - 1.4) adOnce("d1", () => (sfx("shipalarm", null, 0.2), hudTell("The dish has gone mad.", 2)));
    if (t > T.dead + 0.6 && H.fire) adOnce("d2", () => (sfx("locked", null, 0.7), hudTell("The guns click. Nothing.", 2)));
    if (t > T.dead + 1) adOnce("d3", () => (sfx("shipheavy", null, 0.35), (A.joltV[0] += 1.2)));
    if (t > T.dead + 3.5) adOnce("d4", () => (sfx("shipalarm", null, 0.3), (A.joltV[0] += 1), hudTell("The drive goes out under your hand. The stick is full of sand.", 3.4), hudLine("")));
    if (t > T.dead + 5 && t < T.fire) fallStart(man);
  } else if (t > T.dead) adOnce("dead", () => (sfx("shipalarm", null, 0.3), hudTell("Something has hold of her nose. She turns.", 4), hudLine("")));
  if (t > 1.4) adOnce("dead0", () => man && (down ? say(man, "Raiders don't leave a wreck. Somebody told them to stop here.", 2.6) : fact("after.meets") && say(man, M.quiet, 3.4)));
  if (t > T.come + 0.8) adOnce("stars", () => (man && (personLook(man, [8, 2.2, 0]), say(man, "Runner. The stars are going out.", 2.6)), adMuffle(1)));
  if (t > T.lamps) adOnce("hush", () => (adMuffle(2), score("wonder", 1.5), scoreHit("reveal"), (ARRIVE.edge = time)));
  if (t > T.lamps + 3) adOnce("one", () => (adMuffle(1), man && say(man, "That's one ship. All of that is one ship.", 3.4), score("dread", 6)));
  if (t > T.charge - 1.4) adOnce("come", () => man && say(man, M.big, 3));
  // the picture over the desk: marks where nothing is, then a dark that eats it from the edge, then nothing
  if (t > T.dead - 1.4) {
    const odd = t < T.come + 3, D = K.dish.mat; // prettier-ignore
    K.blips.forEach((m, i) => { m.hidden = m.thread.hidden = !odd || hash(Math.floor(t * 9) + i * 7) < 0.35; const a = i * 1.57 + Math.floor(t * 4 + i) * 2.1, r = RADAR.r * (0.4 + 0.6 * hash(Math.floor(t * 4) + i)); for (let j = 0; j < 3; j++) m.mat[12 + j] = D[12 + j] + D[j] * Math.cos(a) * r + D[8 + j] * Math.sin(a) * r + (j === 1 ? 0.05 * hash(i + Math.floor(t * 6)) : 0); }); // prettier-ignore
    K.dish.hidden = !odd ? true : Math.sin(t * 31) > 0.7;
    if (!odd) K.bowl.on = 0.1;
  }
  // she comes across the light: her bow from the left, and then more of her, and more
  if (t > T.come - 2) {
    const u = clamp((t - T.come + 2) / 15, 0, 1), e = 1 - (1 - u) ** 2.2, n = Math.hypot(s[0], s[2]), ax = -s[2] / n, az = s[0] / n, D = lerp(800, 560, smooth(clamp((t - T.lamps) / 10, 0, 1))), go = lerp(-2650, -160, e); // prettier-ignore
    // (wherever you fly to, she is there)
    if (!F.hullAt || t < T.come - 1.9) F.hullAt = [...S.at];
    else for (let i = 0; i < 3; i++) F.hullAt[i] += (S.at[i] - F.hullAt[i]) * (1 - Math.exp(-(t < T.lamps ? 0.9 : 0.16) * dt));
    hullPut(F.hullAt[0] + s[0] * D + ax * go, F.hullAt[1] + s[1] * D + 40, F.hullAt[2] + s[2] * D + az * go, Math.atan2(az, ax), clamp((t - T.lamps) / 6, 0, 1), down ? 0 : clamp((t - T.charge) / (T.fire - T.charge), 0, 1));
    F.eclipse = smooth(clamp((go + BULK.x1 + 120) / 260, 0, 1));
  }
  K.sun.on *= 1 - F.eclipse;
  if (t > T.lamps - 1 && t < T.lamps + 6 && Math.floor(t * 2.5) !== Math.floor((t - dt) * 2.5)) adSuitSfx("adheart", 0.5);
  const e = F.big.eye;
  if (down && t > T.charge) (adOnce("reach", () => (adMuffle(1), sfx("adhum", null, 1), hudTell("She takes hold of you. Every plate in the floor groans.", 3))), (A.joltV[1] += (Math.random() - 0.5) * dt * 4));
  if (e > 0) adOnce("charge", () => (adMuffle(1), sfx("adhum", null, 1), sfx("fallcharge", null, 1)));
  F.flash[0].on = e * e * 0.06;
  A.joltV[1] += (Math.random() - 0.5) * e * e * dt * 5;
  F.big.beam = t > T.fire && !down ? clamp((t - T.fire) / 0.22, 0, 1) : 0;
  // she throws the lance, and you are not there any more
  if (t > T.fire && !down && !F.missed && F.lit > 0.2) {
    F.missed = 0.001;
    fallFact("missed", true);
    A.joltV[1] += 1.6;
    for (const k of ["adhook", "adtear"]) sfx(k, null, 0.6);
    stageShake(0.8, 1.2);
    stageActStop();
    if (man) worldAfter(1.0, () => A.step === "quiet" && say(man, "She missed. I didn't know they could miss.", 2.2));
  }
  if (F.missed > 0 && F.missed < 9) {
    F.missed += dt;
    F.flash[0].on = 1.2 * Math.exp(-F.missed * 3);
    F.big.beam = F.missed < 0.5 ? 1 : 0;
    F.off = F.missed < 0.5 ? 46 : 0;
    if (F.missed < 0.5) return;
    ((F.missed = 9), (F.off = 0), (A.t = T.charge - 0.3), delete A.told.charge);
    return;
  }
  if (t > T.fire + 0.2) {
    F.hit = down ? 0.3 : 1;
    F.flash[0].on = F.flash[1].on = down ? 0.1 : 1;
    adMuffle(0);
    sfx("adhook", null, 1);
    sfx("adtear", null, 1);
    sfx("hullhit", null, 1);
    sfx("fallglass", null, 1);
    adGo("hook");
  }
}
Object.assign(SFX, {
  fallcharge: k => (k.tone("sine", 48, 190, 3.1, 0.5, 0, 2.6), k.tone("sawtooth", 96, 380, 3.1, 0.05, 0, 2.8, 900), k.nz(3.1, 300, 3200, 0.16, "bandpass", 1.2, 0, 2.7)),
  fallglass: k => { k.nz(0.5, 6500, 2400, 0.7, "bandpass", 0.7); for (let i = 0; i < 9; i++) k.tone("triangle", 1900 + hash(i) * 3200, 1700 + hash(i) * 2600, 0.18, 0.08, 0.05 + i * 0.09); }, // prettier-ignore
  fallclamp: k => (k.tone("sine", 58, 22, 1.3, 1), k.nz(0.25, 900, 90, 0.8), k.tone("triangle", 118, 110, 1.9, 0.22, 0.05)),
  falltorch: k => k.nz(0.5, 3400, 2600, 0.14, "bandpass", 0.6, 0, 0.1),
}); // prettier-ignore

// ---------- what is drawn in space: her lamps, her eye, the blow, the wake you follow ----------
const FALLP = new Float64Array(3), FALLQ = new Float64Array(3), FALL_LAMP = [[1, 0.58, 0.24], [0.5, 0.75, 1]]; // prettier-ignore
function fallDraw(time) {
  const F = FALL, G = F.big, E = SPACE.eye; // prettier-ignore
  if (!adHere() || !G) return;
  if (G.on) {
    // the far light behind her: she is cut out of it (these lie far off, so her hull covers them)
    const s = SPACE.sun, m = G.thing.mat, w = ADR.step === "where" ? 0.5 : F.eclipse; // prettier-ignore
    if (w > 0) for (const [a, c, k] of [[0, 3600, 0.62], [-2300, 2600, 0.3], [2400, 2700, 0.32], [-4600, 2400, 0.16], [4700, 2400, 0.17]]) { const x = E[0] + s[0] * 6000 + m[0] * a, y = E[1] + s[1] * 6000 + 260, z = E[2] + s[2] * 6000 + m[2] * a; spaceSprite(0, x, y, z, x, y, z, c, 1.0 * k * w, 0.5 * k * w, 0.24 * k * w); } // prettier-ignore
    const n = 64;
    for (let i = 0; i < n; i++) {
      const on = clamp(G.lit * (n + 6) - i, 0, 1) * (hash(i * 7.7) > 0.93 ? spNoise(time * 2, i) : 1);
      if (on <= 0) continue;
      const x = lerp(BULK.x1 + 120, BULK.x0 + 40, (i + 0.5) / n), hurt = x > -430 && x < -160; // prettier-ignore
      if (hurt) continue;
      for (const q of [-1, 1]) {
        if (q < 0 && F.shadow && ARRIVE.u && ARRIVE.u.moor && Math.abs(x - ARRIVE_LOCK.x) < 130) continue; // (you hang there now: 74)
        const p = hullAt(x, -72, q * 246, FALLP), c = FALL_LAMP[+(i % 9 === 4)]; // prettier-ignore
        spaceSprite(0, p[0], p[1], p[2], p[0], p[1], p[2], 13, c[0] * on, c[1] * on, c[2] * on);
        spaceSprite(0, p[0], p[1], p[2], p[0], p[1], p[2], 3.2, 2 * on, 1.6 * on, 1.1 * on);
        if (i % 5 === 0) spaceLight(p[0], p[1], p[2], 130, c[0] * on * 1.6, c[1] * on * 1.6, c[2] * on * 1.6);
      }
    }
    // small craft that go about their work along her side: they say how large she is
    for (let i = 0; i < 5; i++) { const u = (time * (0.006 + 0.003 * i) + hash(i * 3)) % 1, p = hullAt(lerp(-1500, 1300, i % 2 ? u : 1 - u), -120 + 60 * hash(i), 290 + 60 * hash(i * 5), FALLP), b = Math.sin(time * 3 + i * 2) > 0.6 ? 1 : 0.25; if (G.lit > 0.7) (spaceSprite(0, p[0], p[1], p[2], p[0], p[1], p[2], 5, 0.9 * b, 0.25 * b, 0.12 * b), spaceSprite(0, p[0] + 6, p[1], p[2], p[0] + 6, p[1], p[2], 3, 0.4, 0.6, 0.8)); } // prettier-ignore
    if (G.eye > 0 || G.beam > 0) {
      const e = G.eye, p = hullAt(BULK.eye[0], BULK.eye[1], 1 * (BULK.eye[2] + 34), FALLP); // prettier-ignore
      spaceSprite(0, p[0], p[1], p[2], p[0], p[1], p[2], 30 + 170 * e * e, 0.5 * e, 0.8 * e, 1.1 * e);
      spaceSprite(1, p[0], p[1], p[2], p[0], p[1], p[2], 4 + 24 * e, 0.8, 0.95, 1.2);
      for (let i = 0; i < 4; i++) { const u = (time * 1.4 + i / 4) % 1; spaceSprite(2, p[0], p[1], p[2], p[0], p[1], p[2], 10 + 130 * (1 - u), 0.4, 0.8, 1.2, u * e * 1.2); } // prettier-ignore
      spaceLight(p[0], p[1], p[2], 420, 1.6 * e, 2.4 * e, 3.2 * e);
      if (G.beam > 0) {
        const f = SPACE.fwd, q = F.off || 0, r = SPACE.right, x = E[0] + f[0] * (5 + q) + r[0] * q * 0.5, y = E[1] + f[1] * 5 - 0.6 + q * 0.12, z = E[2] + f[2] * (5 + q) + r[2] * q * 0.5; // prettier-ignore
        for (let i = 0; i < 3; i++) FALLQ[i] = lerp(p[i], i ? (i > 1 ? z : y) : x, G.beam);
        spaceSprite(4, p[0], p[1], p[2], FALLQ[0], FALLQ[1], FALLQ[2], 26, 0.5, 0.8, 1.3);
        spaceSprite(4, p[0], p[1], p[2], FALLQ[0], FALLQ[1], FALLQ[2], 9, 2.4, 2.8, 3.2);
        if (G.beam > 0.6) spaceSprite(0, x, y, z, x, y, z, 26 * G.beam, 2.2, 2.6, 3);
      }
    }
  }
  if (F.hit > 0.3) { const f = SPACE.fwd, k = (F.hit - 0.3) / 0.7, x = E[0] + f[0] * 5, y = E[1] + f[1] * 5, z = E[2] + f[2] * 5; spaceSprite(0, x, y, z, x, y, z, 40, 3 * k, 3.4 * k, 4 * k); } // prettier-ignore
  // the wake: cold sparks in two long lines, the way she went
  const W = F.wake;
  if (W) for (let i = 0; i < 90; i++) { const a = ((i * 23 - W.t * 210) % 2070 + 2070) % 2070, q = i % 2 ? 1 : -1, r = (hash(i * 3.7) - 0.5) * 34, u = (hash(i * 9.1) - 0.5) * 20 + 14, p = FALLP, k = W.k * clamp(a / 60, 0, 1) * (0.4 + 0.6 * hash(i)); for (let j = 0; j < 3; j++) p[j] = SPACE.ship.at[j] + W.dir[j] * a + W.side[j] * (q * 62 + r) + (j === 1 ? u + a * 0.03 : 0); spaceSprite(0, p[0], p[1], p[2], p[0], p[1], p[2], 2.6 + 10 * hash(i * 5) ** 4, 0.9 * k, 0.42 * k, 0.2 * k); } // prettier-ignore
}

// ---------- step "hook": thrown, cut open, pushed into the wall ----------
const FALL_WHEN = { stand: 7.6, clamp: 6, torch: 8, talk: 12, last: 25, torchSecs: 17 };
// (adDress calls it when the step begins, by the blow or from a save)
function fallBoardBegin() {
  const F = FALL, A = ADR, H = HELM, man = adMan("man"), thrown = H.on; // prettier-ignore
  H.plates = 1;
  helmBreak(4);
  arriveHit(thrown);
  F.wake = null;
  hudTell("", 0.1);
  if (TALK.on) ((TALK.done = null), talkShut());
  if (thrown) {
    const c = USE_CAM.eye, e = [HELM_EYE[0], HELM_EYE[1], HELM_EYE[2]], y0 = spTurn(USE_CAM.yaw || 0), to = 1.95, y = v => y0 + spTurn(to - y0) * v; // prettier-ignore
    adRise();
    stageActStop();
    for (const q of [-1, 1]) handFree(q, 0.03);
    // through the doorway and down; from there on your body is your own again, as far as the plate lets it
    bodyPose([[0, ...e, y0, c ? USE_CAM.pitch : 0, 0], [0.28, 0.72, 1.62, 0.1, y(0.06), 0.25, 0.25], [0.75, -0.75, 1.12, 0.2, y(0.18), 0.6, 0.62], [1.12, -1.5, 0.36, 0.3, y(0.3), 0.5, 0.75], [1.35, -1.62, 0.42, 0.3, y(0.32), 0.45, 0.6]], () => fallFloored(man)); // prettier-ignore
    BODY.pose.legs = [0, 0.28, 0.75, 1.12, 1.35].map((t, i) => [t, [1, 1.1, 0.1, -0.95, -0.95][i], [0.6, 0.9, 0.7, 0.2, 0.18][i], [0, 0.05, 0.1, 0.1, 0.08][i], [1.8, 1.7, 0.8, -0.2, -0.2][i], [0.1, 0.5, 0.6, 0.14, 0.1][i], [0, 0, 0, -0.05, -0.05][i], 0]); // prettier-ignore
    A.joltV[0] -= 3;
    A.joltV[1] += 1.4;
    for (const [i, g] of F.glass.entries()) {
      const h = k => hash(i * 2.9 + k);
      Object.assign(g, { p: [2.3 + 0.4 * h(1), 0.95 + 0.9 * h(2), (h(3) - 0.5) * 2.6], v: [-3.2 - 6 * h(4), 0.4 + 2.2 * h(5), (h(6) - 0.5) * 2.4], rest: false });
      g.m.hidden = false;
    }
    if (man) worldAfter(1.2, () => (delete SCENES.actors.man, personStand(man), (man.sit = 0), personPlace(man, -3.1, -0.5, 0.3), personLook(man, "you"), (man.leanWant = 0.35)));
  } else {
    A.t = FALL_WHEN.stand;
    bodyPlace(-2.3, -1.05, 1.95);
    if (man) (delete SCENES.actors.man, personStand(man), (man.sit = 0), personPlace(man, -2.7, 0.2, -0.4));
  }
}
// you lie on the floor of the hold with a plate of your own roof on your legs. Push it off, or he drags it off you
function fallFloored(man) {
  const F = FALL;
  F.daze = F.dazeTo = 1;
  const up = by => {
    if (F.dazeTo === 0) return;
    F.dazeTo = 0;
    F.plateOff = 0.01;
    stageGrip(null);
    sfx("hullhit", [-1.1, 0, 0.3], 0.5);
    fallFact("plate", by);
  };
  stageGrip({ slow: 0, most: 9.5, why: "a plate lies on your legs" });
  hudTell("A plate of your own roof lies on your legs.", 3);
  stageAct({ say: "Push the plate off you", secs: 1.8, most: 6.2, tick: (k, on) => ((F.plateK = k), on && Math.random() < 0.05 && sfx("rattle", [-1.1, 0.2, 0.3], 0.4)), done: ok => {
    if (ok) return up("you");
    if (!man) return up("alone");
    personWalk(man, [[-1.95, -0.35]], 1.4, 0.8);
    worldAfter(1.0, () => (sfx("adgrunt", man.pos, 0.7), up("him")));
  } }); // prettier-ignore
}
// what he says to what you do, while the torch goes round the door
const FALL_SAYS = {
  a: ["That's a torch. We have as long as the door has.", "It's me they want. They don't know there is a you."],
  hide: () => (arriveKnows() ? (fact("cross.wall") === "rigged" ? "The hole. You know what happened to the last one who trusted it. In." : "The hole. You know who sat in it before you. Sit stiller than he did.") : "Runners always have a hole. This is yours. In, before the door goes."),
  gun: () => (isFrom("guard") ? "They go in threes. You take the first, and the second takes you. You know the count. Get in." : "Three in the lock. Three hundred behind them. Live. That's the harder job."),
  jam: () => (isFrom("tinker") ? "How long will that hold? ...Then we have half of it. Come here." : "That buys us a breath. Take it. Come here."),
  cold: "I'd got that far myself. But if they see you, they'll ask you things. Get in the wall.",
};
// he takes you by the arm and puts you in the wall
function fallPush(self) {
  const F = FALL, man = adMan("man"), Q = CRAWL, e = [...bodyCam(1).eye], y = BODY.yaw, to = y + spTurn(Math.PI / 2 - y), s = BODY.x < Q.x ? -1 : 1; // prettier-ignore
  F.push = 0;
  F.panelTo = 1;
  HANDS.hold = null;
  sfx("cloth", null, 1);
  if (!self) (sfx("adgrunt", man && man.pos, 0.5), (ADR.joltV[0] += 0.5 * s));
  fallFact("in", self ? "you" : "him");
  stageActStop();
  hudLine("");
  bodyPose([[0, e[0], e[1], e[2], y, BODY.pitch, 0], [0.9, lerp(e[0], Q.x, 0.7), 1.45, lerp(e[2], -1.3, 0.75), lerp(y, to, 0.5), -0.05, 0.12], [1.7, Q.x, 0.95, -1.62, to, 0.05, 0.05], [2.5, Q.x, 0.5, -2.1, to, 0.2, -0.04], [2.9, Q.x, Q.y, Q.z, to, 0.2, 0]], () => ((F.eye = [Q.x, Q.y, Q.z]), (F.yaw0 = Math.PI / 2))); // prettier-ignore
  BODY.pose.legs = [0, 0.9, 1.7, 2.5, 3].map((t, i) => [t, [e[0], Q.x, Q.x + 0.05, Q.x + 0.3, Q.x + 0.5][i], [0.9, 0.75, 0.4, 0.25, 0.25][i], [e[2], -1.4, -1.8, -2.3, -2.38][i], [e[0], Q.x, Q.x + 0.4, Q.x + 0.8, Q.x + 0.9][i], [SELF.ankle, SELF.ankle, 0.12, 0.15, 0.15][i], [e[2], -1.1, -1.7, -2.3, -2.4][i], 0]); // prettier-ignore
  if (man) {
    delete SCENES.actors.man;
    worldAfter(self ? 1.6 : 0, () => personWalk(man, [[Q.x - 0.1, -1.0]], 1.5, -Math.PI / 2)); // (he makes room for you)
    personLook(man, "you");
    for (const i of [0, 1]) armHold(man, i, [i ? 0.14 : -0.14, 0.02, 0.44], [0, 0, 1], [0, -1, 0], 0.5, 0.4);
  }
}
function fallPushTick(dt) {
  const F = FALL, A = ADR, man = adMan("man"), t = (F.push += dt), was = t - dt, near = a => t >= a && was < a, trust = fallTrusts(); // prettier-ignore
  // (he goes down on his heels before the hole, so that his face is there; your eyes go to it, then to what he puts in your hand)
  if (near(1.9) && man) man.crouchWant = 1;
  if (near(3.05)) stageNudge(() => (man ? man.head() : [CRAWL.x, 0.7, -1.2]), 1);
  if (near(2.6) && man) ((man.leanWant = 0.3), armRest(man, 0, 0.6), armHold(man, 1, [0.05, -0.32, 0.6], [0, -0.3, 1], [0, 1, 0], 0.7, 0.5));
  if (near(3.3)) {
    const m = trust ? F.ring : F.key, at = () => { const f = man && man.arms && man.arms[1] && man.arms[1].hand; return f && f.p ? [f.p[0], f.p[1] + 0.03, f.p[2]] : [CRAWL.x + 0.06, 0.42, -1.72]; }; // prettier-ignore
    fallFact("gave", trust ? "ring" : "key");
    fallFact("trust", trust ? "yes" : "no");
    say(man || AD_NOBODY, trust ? "Take this. My ring. If you come looking, it opens my door." : "Take this. The key to that thing. I'd rather you had it than they did.", 3.2);
    m.hidden = false;
    F.gift = { m, at };
    stageAct({ say: trust ? "Take his ring" : "Take the key", most: 2.4, done: ok => (F.gift && (F.gift = null), fallTake(m, ok, man)) }); // prettier-ignore
  }
  if (F.gift) { const p = F.gift.at(); spacePose(F.gift.m.mat, p[0], p[1], p[2], 0.4, 0.3, 0.2); } // prettier-ignore
  // (his small lamp shines in on the wall behind your head, and comes back on your hand: you see what it is)
  if (t > 2.8 && t < 8.8) (Object.assign(F.torch2, { on: clamp((t - 2.8) * 2, 0, 1) * clamp((8.8 - t) * 3, 0, 1) }));
  else F.torch2.on = 0;
  if (near(6.4)) (say(man || AD_NOBODY, trust ? "Don't breathe. And whatever I say out there, it isn't true." : "I don't trust you, runner. I trust that you want to live.", 3), handTouch(1, { form: "fist", at: () => fallView(0.3, 0.1, -0.13), n: [0, 1, 0], still: [0.6, 0.2, -0.5] }, 0.8)); // prettier-ignore
  if (near(8.6)) (man && ((man.crouchWant = 0), (man.leanWant = 0)), (F.panelTo = 0), sfx("doorShut", [CRAWL.x, 0.4, -2], 0.6));
  if (near(9.5)) {
    sfx("locked", [CRAWL.x, 0.4, -2], 0.8);
    F.s = 0;
    F.push = -1;
    if (man) ((man.leanWant = 0), personWalk(man, [[-3.2, -0.75]], 1.1, 1.6), personLook(man, [-3.3, 1.5, 1]));
    F.torch = Math.max(F.torch, 0.84);
    hudTell(adKeys("W: closer to the slit. S: back. A, D: along it.", "Left stick: closer to the slit, back, or along it.", "Left thumb: closer to the slit, back, or along it."), 5);
  }
}
// it is in your hand: you took it, or he put it there and shut your fingers round it
function fallTake(m, ok, man) {
  handTouch(1, { form: "loose", at: () => [CRAWL.x + 0.1, 0.4, -2.07], n: [0, 1, 0], still: [0.1, 0.1, 1] }, ok ? 0.3 : 0.6);
  worldAfter(0.5, () => {
    const f = HANDS.arms[1].last.f; // prettier-ignore
    if (f) (spacePose(m.mat, f.p[0] + f.x[0] * 0.09 + f.z[0] * 0.02, f.p[1] + f.x[1] * 0.09 + 0.03, f.p[2] + f.x[2] * 0.09, 0.4, 0.3, 0.2), handsGrab(1, m));
    sfx("pickup", null, 0.7);
    if (man) armRest(man, 1, 0.6);
  });
}
// a spot before your eyes in the crawl space: ahead, to the right, up
const fallView = (f, r, u) => { const c = Math.cos(USE_CAM.yaw), q = Math.sin(USE_CAM.yaw); return [USE_CAM.eye[0] + c * f - q * r, USE_CAM.eye[1] + u, USE_CAM.eye[2] + q * f + c * r]; }; // prettier-ignore
const AD_NOBODY = { name: "The man", at: [-1.4, 1.2, -1], voice: "mid", id: "man" };

// what you see through the slit. s: seconds since he shut it
function fallSlitTick(dt) {
  const F = FALL, A = ADR, K = PLACE.adrift, L = PLACE.kit.lock, man = adMan("man"), lead = adMan("lead"), grab = adMan("grab"), third = adMan("third"), M = adMeets(), was = F.s, s = (F.s += dt), at = a => s >= a && was < a, trust = fallFact("trust") !== "no"; // prettier-ignore
  // closer or back; your eyes go up and down a little with your look
  const want = Math.abs(INPUT.f) > 0.3 ? Math.sign(INPUT.f) : 0;
  F.lean = clamp(F.lean + want * dt * 1.5, 0, 1);
  F.side = clamp(F.side + (Math.abs(INPUT.s) > 0.3 ? Math.sign(INPUT.s) : 0) * dt * 0.45, -0.26, 0.26);
  fallGunHand(dt);
  if (F.gone && s - F.in > 3 && s - F.in < 33 && F.lean > 0.75) F.seen = (F.seen || 0) + dt;
  if (at(0.1)) ((F.seen = 0), (F.look = 0), (F.held = true));
  if (F.torch >= 1 && !F.gone && s > 2) {
    // the last of the line: a kick, and the steps of the door go up with a scream. Cold light, smoke, three shapes
    F.gone = true;
    F.in = s;
    arriveDoorGoes();
    L.door.want = 1;
    L.door.rate = 2.6;
    doorSet(PLACE.doors.hatch, true);
    sfx("adtear", L.door.at, 0.9);
    sfx("fallclamp", L.door.at, 0.7);
    A.joltV[1] -= 0.8;
  }
  F.behind.on += ((F.gone && !F.left ? 1 : 0) - F.behind.on) * Math.min(1, dt * 7);
  if (!F.gone) return void (F.s = Math.min(F.s, 2.5));
  if (!F.t0) F.t0 = s;
  const q = s - F.in, p = q - dt, on = a => q >= a && p < a; // prettier-ignore
  if (on(0.8)) for (const [m, x, z, x1, z1, wait, y] of [[lead, -3.3, 1.75, -2.75, 0.28, 0.9, -0.9], [grab, -3.62, 2.0, -3.5, 0.35, 1.7, -1.0], [third, -3.0, 2.05, -3.3, 1.35, 3, -Math.PI / 2]]) if (m) ((m.hidden = false), personPlace(m, x, z, -Math.PI / 2), worldAfter(wait, () => ((m.hidden = false), personPlace(m, x, z, -Math.PI / 2), (m.leanWant = 0), personWalk(m, [[-3.3, 0.7], [x1, z1]].slice(z1 > 1 ? 1 : 0), 0.95, y), m === lead && personLook(m, () => man.neck.p)))); // prettier-ignore
  if (on(5.6)) (personWalk(man, [[-2.6, -0.75]], 0.8, 1.75), personLook(man, () => lead.neck.p)); // (he steps between them and the wall)
  if (on(4.2)) say(lead, fallFact("downed") && M.lost ? M.lost : M.come, 2.8);
  if (on(8.3)) say(man, trust ? "I flew her. There was nobody else would." : "There was a runner. Went out with the glass.", 2.8);
  if (on(11.6)) say(lead, arriveLook0(), 2.4);
  if (on(12)) (personWalk(grab, [[-2.3, 0.35], [-1.75, -0.6], [-1.42, -1.25]], 0.75, -Math.PI / 2), hudTell("Boots. They come this way.", 3));
  if (on(13)) fallBreath();
  if (on(15.4)) arriveKnock(grab); // (three knocks, as the old runner wrote)
  // he stands before the slit: move, and he hears it
  if (q > 14 && q < 20) {
    if (Math.floor(q * 1.7) !== Math.floor(p * 1.7)) sfx("adheart", null, 0.9);
    F.look += Math.abs(BODY.yaw - (F.yaw1 ?? BODY.yaw)) + Math.abs(BODY.pitch - (F.pit1 ?? BODY.pitch));
    // (three knocks and a long listening: without your breath held he hears that, and puts his eye to the slit)
    if (F.held && on(17.6) && !F.breathed && !(F.breathT > 0.4)) ((F.held = false), (F.look = -99), sfx("adbreath", null, 0.9), (grab.crouchWant = 0.75), (grab.leanWant = 0.3), personLook(grab, "you"), say(grab, "...It breathes, this wall.", 1.8), (F.peer = 1));
    if (F.held && (Math.abs(INPUT.f) + Math.abs(INPUT.s) > 0.4 || F.look > 2.2)) {
      F.held = false;
      sfx("cloth", null, 1);
      sfx("rattle", null, 0.5);
      personLook(grab, [CRAWL.x, 0.4, -2]);
      say(grab, "...Something in the wall.", 1.6);
    }
  }
  F.yaw1 = BODY.yaw;
  F.pit1 = BODY.pitch;
  if (on(20)) {
    fallFact("breath", F.held ? "held" : "slipped");
    F.peer = 0;
    grab.crouchWant = 0;
    if (!F.shot) grab.leanWant = 0;
    if (F.shot) personWalk(grab, [[-2.2, 0.3]], 0.7, 2.7);
    else if (!F.held) {
      // he makes a noise of his own, and takes the blow for it
      say(man, "Hey. I'm over here. Or are you afraid of rats as well?", 2.2);
      personWalk(grab, [[-1.75, -0.7]], 1.3, 2.7);
      worldAfter(1.9, () => armHold(grab, 1, [-0.05, 0.12, 0.5], [0, -0.3, 1], [1, 0, 0], 0.13, 1));
      worldAfter(2.0, () => (sfx("adgrunt", man.pos, 1), sfx("stepSoft", man.pos, 1), (man.leanWant = 0.7)));
      worldAfter(2.6, () => armRest(grab, 1, 0.5));
      worldAfter(3.4, () => (man.leanWant = 0));
    } else (say(grab, arriveHeard(), 2), personWalk(grab, [[-1.75, -0.7]], 0.8, 2.7));
  }
  if (on(24.4)) {
    // he stands up straight, and is somebody
    man.leanWant = -0.06;
    personLook(man, () => lead.neck.p);
    for (const i of [0, 1]) armHold(man, i, [i ? 0.12 : -0.12, -0.05, 0.36], [0, 0, 1], [0, 1, 0], 0.8, 0.2);
    say(man, trust ? "Enough. You have me, and I have it on me. There's nothing else on this ship worth your time." : "Enough. Take me and take the thing, and stop breaking what's left. I'm asking you once.", 4.4);
  }
  if (on(30.4)) (say(lead, F.shot ? "And whoever is in that wall stays in that wall. Bring him." : M.take, 3), personWalk(grab, [[-1.95, -0.95]], 0.8, 1.7));
  if (on(32.2)) (armHold(grab, 1, [0.0, 0.1, 0.42], [0, 0, 1], [1, 0, 0], 0.5, 0.9), hudTell("", 0.1));
  if (on(32.6) && fact("cross.burnt")) say(grab, "Look at his hands. All bandage.", 2);
  if (on(33.2)) {
    delete SCENES.actors.man;
    armRest(man, 0, 0.6);
    armRest(man, 1, 0.6);
    personLook(man, [CRAWL.x, 0.5, -2.1]); // (one look, at the slit, and away)
    worldAfter(1.5, () => personLook(man, null));
    worldAfter(1.2, () => personWalk(man, [[-3.45, -0.05], [-3.38, 0.65], [-3.3, 2.0]], 0.85));
    worldAfter(2.0, () => personWalk(grab, [[-2.7, -0.6], [-3.42, 0.0], [-3.33, 0.6], [-3.3, 1.75]], 0.85));
    if (third) worldAfter(1.4, () => personWalk(third, [[-3.3, 2.1]], 0.9));
  }
  if (on(37.1)) man.hidden = true;
  if (on(35.6)) say(lead, M.loose, 3);
  if (on(37.6)) (personWalk(lead, [[-3.3, 0.6], [-3.3, 2.0]], 1), third && (third.hidden = true));
  if (on(38)) grab.hidden = true;
  if (on(41)) {
    lead.hidden = true;
    F.left = true;
    L.door.want = 0;
    L.door.rate = 0.9;
    doorSet(PLACE.doors.hatch, false);
    for (const [k, v] of [["man", "taken"], ["parcel", "gone"], ["how", "hide"]]) adFact(k, v);
    fallFact("saw", F.seen > 4 ? "face" : "boots");
    fallFact("taken", true);
    if (F.gun === 1) F.gun = 0;
  }
  // the clamps let go: all weight goes with them, and the pin of the panel falls upward
  if (on(43.6)) (sfx("fallclamp", null, 1), (A.joltV[1] += 1.5), (A.joltV[0] -= 0.9), HANDS.hold && ((HANDS.hold.mover.hidden = true), (HANDS.hold = null)), handFree(1, 0.5));
  if (on(44.2)) ((K.red.want = 1), adLoose(true), (A.loose = true), sfx("adtear", null, 0.5));
  if (q > 44.2 && q < 47) adFloats(dt, true);
  if (on(44.4)) stageAct({ say: "Push the panel", secs: 0.5, most: 1.6, done: ok => ok && ((F.panelTo = 1), sfx("rattle", [CRAWL.x, 0.4, -2], 0.7)) });
  if (on(46.1) && F.panelTo < 1) ((F.panelTo = 1), sfx("rattle", [CRAWL.x, 0.4, -2], 0.7), hudTell("They are gone. The panel floats off by itself.", 3));
  if (on(46.8)) {
    const e = [...bodyCam(1).eye], y = BODY.yaw;
    F.eye = null;
    F.s = -1;
    adGo("dark");
    bodyPose([[0, ...e, y, BODY.pitch, 0], [0.9, CRAWL.x, 0.5, -1.95, y, 0.1, 0.06], [2.4, CRAWL.x - 0.15, 1.1, -1.05, y + spTurn(2.0 - y), 0, 0]], () => ((BODY.y = -0.56), BODY.old && (BODY.old[1] = BODY.y), adFact("fuse") || hudTell("Your own ship, and nobody in it but you.", 3.5))); // prettier-ignore
    saveLater();
  }
}
// your breath, while his boots stand before the slit: hold E, and it is quiet in there
function fallBreath() {
  const F = FALL;
  stageAct({ say: "Hold your breath", secs: 4.2, most: 7, tick: (k, on) => { if (on && !F.inhale) ((F.inhale = true), sfx("adbreath", null, 0.35)); if (!on) F.inhale = false; F.breathT = on ? F.breathT + frameDt : Math.max(0, F.breathT - frameDt * 2); }, done: ok => { if (!ok) return; F.breathed = true; worldAfter(3, () => sfx("adbreath", null, 0.5)); } }); // prettier-ignore
}
// your gun lies under you. To get at it you must move; it fits the slit, once
const fallHasGun = () => !!(fact("heist.gun") || fact("tamo.won") || fact("pledge.gun") || (typeof gunNow === "function" && FIGHT.on && gunNow()));
function fallGunHand(dt) {
  const F = FALL, q = F.s - F.in; // prettier-ignore
  if (F.flashT > 0) ((F.flashT -= dt), (F.torch2.on = clamp(F.flashT * 14, 0, 6)));
  else F.torch2.on = F.peer ? 0.9 : 0;
  if (F.gun === 1 && q > 14 && q < 19.5 && !F.shot && KEYS.Mouse0) fallShoot();
}
function fallShoot() {
  const F = FALL, A = ADR, man = adMan("man"), lead = adMan("lead"), grab = adMan("grab"), q = F.s - F.in; // prettier-ignore
  if (F.shot || !F.gone || F.left || q > 29) return;
  F.shot = true;
  F.gun = 2;
  F.held = false;
  F.flashT = 0.14;
  stageActStop();
  sfx("hullhit", null, 1), sfx("fallclamp", null, 0.6), (A.joltV[2] += 1.6), stageShake(0.7, 0.5), adMuffle(2), worldAfter(3, () => adMuffle(1)), worldAfter(5.5, () => adMuffle(0));
  arriveCloud(CRAWL.x, 0.3, -1.7, 0.35, 0.3, 7);
  fallFact("shot", "arm");
  score("hunt", 0.5);
  if (grab) (sfx("adgrunt", grab.pos, 1), (grab.path = null), (grab.leanWant = 0.6), armHold(grab, 0, [0.12, 0.05, 0.2], [0, 0, 1], [1, 0, 0], 0.12, 1), personWalk(grab, [[-2.2, 0.2]], 1.3, 2.7), say(grab, "My arm! The wall shot me!", 2));
  // one of them shoots back at what cannot be seen; the wall takes it, and a splinter of the wall takes you
  worldAfter(1.6, () => { if (!adHere() || F.s < 0) return; sfx("hullhit", [CRAWL.x, 0.6, -2], 1); F.flashT = 0.1; A.joltV[0] += 1.4; stageShake(0.8, 0.5); FIGHT.hp = Math.max(1, (FIGHT.hp || 2) - 1); sfx("adgrunt", null, 0.6); hudTell("A hole beside your ear, and light in it. A splinter has your cheek.", 3); }); // prettier-ignore
  worldAfter(2.4, () => { if (!adHere() || F.s < 0) return; if (man) (personWalk(man, [[-1.75, -0.95]], 1.6, 1.4), say(man, "Stop! It's a spring gun. Every runner has one in the wall. It has gone off, it's empty. Stop!", 3.6)); F.s = Math.max(F.s, F.in + 20.02); }); // prettier-ignore
}
const saveLater = () => worldAfter(3, () => adKeep());
// between the torch and the wall: he opens the hole and calls you. What you do meanwhile is yours; in the end he takes you by the arm
function fallWait(dt, man) {
  const F = FALL, A = ADR, W = FALL_WHEN, t = A.t; // prettier-ignore
  if (t < W.talk - 1.6 || F.daze > 0.4) return;
  if (!F.talked) {
    F.talked = true;
    F.wait = 0;
    if (man) (personLook(man, "you"), say(man, FALL_SAYS.a[0], 2.8), worldAfter(3.2, () => F.push < 0 && F.s < 0 && say(man, FALL_SAYS.a[1], 2.8)));
  }
  const w = F.wait, q = (F.wait += dt), on = a => q >= a && w < a; // prettier-ignore
  if (on(1.2) && man) personWalk(man, [[-2.0, -0.7], [-2.02, -1.45]], 1.2, -0.3);
  if (on(3)) ((F.panelTo = 1), sfx("rattle", [CRAWL.x, 0.4, -2], 0.8), hudLine("There is a hole in the wall"));
  if (on(6.4) && man) (say(man, FALL_SAYS.hide(), 3.6), armHold(man, 1, [0.25, -0.15, 0.5], [0, -0.4, 1], [0, 1, 0], 0.6, 0.6));
  if (!F.toldGun && q > 2 && (GUN.ads || GUN.firing || KEYS.Mouse0 || KEYS.Mouse2) && FIGHT.on && man) ((F.toldGun = true), say(man, FALL_SAYS.gun(), 3));
  const late = q > 13 + (F.jam ? 0 : 0) + (F.jammed || 0);
  if (late || F.torch > 0.985) { if (man) (say(man, "No time. Come here!", 1.6), armRest(man, 1, 0.3)); fallPush(); }
}
// the whole step, second by second
function fallBoardTick(dt) {
  const F = FALL, A = ADR, K = PLACE.adrift, W = FALL_WHEN, t = A.t, was = t - dt, at = a => t >= a && was < a, man = adMan("man"), M = adMeets(); // prettier-ignore
  if (t < 40) K.cold(dt);
  F.daze += (F.dazeTo - F.daze) * (1 - Math.exp(-(F.dazeTo ? 9 : 2.6) * dt));
  K.sparks(dt);
  F.hit = Math.max(0, F.hit - dt * 1.5);
  for (const l of F.flash) l.on = F.hit ** 2 * (l === F.flash[0] ? 1 : 0.5);
  F.eclipse = 1;
  HELM.kit.sun.on = 0;
  F.big.beam = 0;
  F.big.eye = Math.max(0, F.big.eye - dt * 0.5);
  F.tilt += ((t > W.clamp && F.s < 43 ? 0.045 : 0) - F.tilt) * (1 - Math.exp(-2 * dt));
  if (at(1.12)) (sfx("land", null, 1), sfx("hullhit", null, 0.5), (A.joltV[1] -= 1.4));
  if (at(1.6)) (adMuffle(2), worldAfter(2.6, () => adMuffle(1)), worldAfter(5, () => adMuffle(0)));
  if (at(4.4) && man) (say(man, "Up. Runner. Up.", 2), (man.leanWant = 0));
  if (at(W.clamp)) (sfx("fallclamp", [-3.3, 1, 2.4], 1), (A.joltV[1] -= 1.6), (A.joltV[2] += 1.1), worldAfter(0.8, () => sfx("fallclamp", [-5, 1, 2.4], 0.7)));
  if (at(W.torch - 0.6)) (hudLine("They are coming aboard"), man && personLook(man, [-3.3, 1.2, 0.8]));
  if (at(W.torch)) (sfx("falltorch", LOCKROOM, 0.1), (F.torchOn = true), stageNudge([-3.1, 0.9, 0.7], 1.6));
  F.jam = Math.max(0, F.jam - dt);
  if (F.torchOn && F.torch < 1 && !(F.jam > 0)) F.torch = Math.min(1, F.torch + dt / (F.s >= 0 ? 7 : W.torchSecs * (F.torch > 0.8 ? 4 : 1)));
  if (F.push < 0 && F.s < 0) {
    fallWait(dt, man);
  } else if (F.push >= 0) fallPushTick(dt);
  else fallSlitTick(dt);
}
// ---------- every frame: the line of the torch, glass in the air, the panel, the lock ----------
function fallTick(dt) {
  const F = FALL, A = ADR, C = F.cut, L = PLACE.kit.lock; // prettier-ignore
  if (F.turning) F.turning(dt);
  fallPack();
  const n = C.line.length, k = F.torch * n, cool = F.gone ? (F.cool = (F.cool || 0) + dt) : (F.cool = 0); // prettier-ignore
  C.line.forEach((m, i) => (m.hidden = i >= k || cool > 0.5));
  const burning = F.torchOn && F.torch < 1 && F.torch > 0, h = C.line[Math.min(n - 1, Math.floor(k))].at; // prettier-ignore
  C.core.hidden = !burning;
  C.lamp.on = burning ? 0.75 + 0.35 * spNoise(time * 6, 2) : 0;
  if (burning) {
    for (let j = 0; j < 3; j++) ((C.head[j] = h[j] - (j === 2 ? 0.02 : 0)), (C.core.mat[12 + j] = C.head[j]), (C.core.at[j] = C.head[j]), (C.lamp.at[j] = h[j] - (j === 2 ? 0.16 : 0)));
    if (Math.floor(time * 2.6) !== Math.floor((time - dt) * 2.6)) sfx("falltorch", h, 0.7);
  }
  C.sparks(burning ? dt : dt * 0.2);
  for (const g of F.glass) {
    if (g.m.hidden) continue;
    const loose = A.loose;
    if (!g.rest) {
      const slow = A.step === "hook" && A.t < 0.5 ? 0.35 : 1; // (for a blink everything hangs)
      if (!loose) g.v[1] -= 9 * dt * slow;
      for (let j = 0; j < 3; j++) ((g.p[j] += g.v[j] * dt * slow), j < 2 && (g.a[j] += g.w[j] * dt * slow));
      if (g.p[1] < 0.02) ((g.p[1] = 0.02), (g.v[1] *= -0.25), (g.v[0] *= 0.6), (g.v[2] *= 0.6), Math.abs(g.v[1]) < 0.3 && ((g.rest = true), (g.a[1] = 0)));
      if (g.p[0] < 0.1 && Math.abs(g.p[2]) > 0.5 && g.p[0] > -0.1) g.v[0] *= -0.2;
      if (g.p[0] < -5.9) ((g.p[0] = -5.9), (g.v[0] *= -0.3));
      g.m.room = g.p[0] < -0.1 ? HELM.kit.hold : HELM.kit.helm;
    }
    matAt(g.m, ...g.p, g.a[0], g.a[1], g.rest ? 1.57 : 0);
  }
  F.panel += clamp(F.panelTo - F.panel, -dt * 1.7, dt * 1.7);
  PLACE.kit.crawl.at[0] = CRAWL.x + smooth(F.panel) * 0.86;
  if (!F.bag) return;
  F.bag.hidden = adAt() < 1 || !!fallFact("bag");
  // (the blow threw it to the doorway; without weight it hangs off the floor there, and turns a little)
  const was = adAt() < 2, bx = was ? 0.98 : 0.42, bz = was ? -1.4 : -0.82;
  F.bagUp = lerp(F.bagUp || 0, ADR.float ? 0.62 + Math.sin(time * 0.5) * 0.03 : 0, Math.min(1, dt * (ADR.float ? 0.6 : 7)));
  matAt(F.bag, bx, F.bagUp, bz, was ? 0 : 0.5 + (ADR.float ? time * 0.05 : 0));
  if (L) (L.warn.on = (F.warn = Math.max(0, (F.warn || 0) - dt)) > 0 ? (Math.sin(time * 7) > 0 ? 1 : 0.15) : 0);
  if (F.plateM) {
    // (what fell on you: it lies over your legs, tips as you push, and slides off to the side)
    const on = ADR.step === "hook" && (F.daze > 0.3 || F.plateOff > 0), k = F.dazeTo ? F.plateK || 0 : 1;
    F.plateM.hidden = !on;
    if (F.plateOff > 0) F.plateOff = Math.min(1, F.plateOff + dt * 2);
    if (on) { const o = F.plateOff || 0; spacePose(F.plateM.mat, -0.98 + 0.12 * o, lerp(0.24 + 0.1 * k, 0.02, o * o), 0.28 + 0.62 * smooth(o), 0.3 + 0.4 * o, 0.12 * (1 - o), (0.1 + 0.3 * k) * (1 - o)); } // prettier-ignore
  }
  if (F.shadow) fallShadowTick(dt);
}
{
  const step = bodyStep, cam = bodyCam, self = selfPlace; // prettier-ignore
  bodyStep = dt => {
    if (!adHere() || !FALL.eye || BODY.pose) return step(dt);
    const b = BODY, F = FALL, y = spTurn(b.yaw - F.yaw0); // prettier-ignore
    // in the wall: only your head moves
    b.yaw = F.yaw0 + clamp(y, -0.85, 0.85);
    b.pitch = clamp(b.pitch, -0.45, 0.6);
    b.x = b.old[0] = F.eye[0];
    b.z = b.old[2] = F.eye[2];
    b.y = b.old[1] = 0;
    b.vx = b.vz = b.vy = b.pace = 0;
    b.fresh = true;
  };
  bodyCam = t => {
    const C = cam(t), F = FALL; // prettier-ignore
    if (!adHere()) return C;
    if (F.tilt > 0.001) C.roll += F.tilt;
    if (F.daze > 0.003 && ADR.step === "hook" && !BODY.pose && !F.eye) ((C.eye[1] -= F.daze * (WALK.eye - 0.42)), (C.roll += F.daze * 0.6));
    if (!F.eye || BODY.pose) return C;
    const k = smooth(F.lean), e = C.eye, side = spTurn(C.yaw - F.yaw0); // prettier-ignore
    e[0] = F.eye[0] + F.side + side * 0.12 + ADR.jolt[0] * 0.5;
    e[1] = F.eye[1] - 0.03 * k - C.pitch * lerp(0.1, 0.05, k) + Math.sin(time * 1.3) * (F.s > 14 && F.held ? 0.001 : 0.004) + ADR.jolt[1] * 0.4;
    e[2] = F.eye[2] + k * 0.205;
    C.roll = side * 0.04 + F.tilt;
    return C;
  };
  selfPlace = c => {
    if (!adHere() || (!(FALL.daze > 0.05 && ADR.step === "hook" && !BODY.pose) && (!FALL.eye || BODY.pose) && !(ADR.step === "hook" && ADR.t < 0.8))) return self(c);
    if (SELF.all) for (const m of SELF.all) m.hidden = true;
  };
}

// ---------- after them: along the wake, up under her with your lamps off, and into her side ----------
function fallShadowOpen() {
  const F = FALL, S = SPACE.ship, d = [Math.cos(S.yaw), 0, Math.sin(S.yaw)]; // prettier-ignore
  F.shadow = { t: 0, over: 0, dir: d, side: [-d[2], 0, d[0]], yaw: S.yaw };
  F.wake = { t: 0, k: 0, dir: d, side: [-d[2], 0, d[0]] };
  const K = PLACE.adrift; // (the wreck lies far behind by now)
  PLACE.portals = PLACE.portals.filter(p => !p.rooms.includes(K.out));
  worldNear("bigship");
  return F.shadow;
}
function fallShadowTick(dt) {
  FALL.wake.t += dt;
  HELM.kit.sun.on *= 1 - FALL.eclipse;
  if (!FALL.docked) arriveShadowTick(dt, FALL.shadow); // (js/74-bigarrive.js: under her, her lamps, the mooring)
}
// into her: the wheel has been turned
function fallAboard() {
  if (typeof bigGo === "function") return bigGo();
  if (PLACES.bigship) return worldJoin("bigship", { move: typeof BIGLOCK === "undefined" ? [0, 0, 0] : BIGLOCK });
  ADR.go = "end";
  if (!QUEST.on) ((HUD.end = true), playStop("end"));
}
// ---------- what you can lay a hand on here (js/39 adds these to the place's rows) ----------
function fallUses(K, hatch) {
  const F = FALL, A = ADR, row = (at, near, on, say, go, touch) => ({ at, near, off: () => !adHere() || !on(), say: () => val(say), go, touch: touch === null ? null : () => ({ at: val(at), n: [-1, 0, 0], form: "take", hold: 0.3, ...val(touch) }) }); // prettier-ignore
  const lock = () => PLACE.kit.lock.door, shutIn = () => lock().open === 0 && lock().want === 0, LEVER = [-2.72, 1.3, 1.3]; // prettier-ignore
  const wheel = () => [hatch.at[0] - 0.02, 1.12, hatch.at[2] - 0.06];
  return [
    row([CRAWL.x, 0.5, -2.08], 1.9, () => A.step === "hook" && F.push < 0 && F.s < 0 && F.panelTo === 1 && F.talked, "Crawl into the wall", () => fallPush(true), null), // prettier-ignore
    row(() => { const m = adMan("man"); return m ? [m.pos[0], 1.25, m.pos[2]] : [0, -9, 0]; }, 1.7, () => A.step === "hook" && F.push < 0 && F.s < 0 && F.talked && F.wait > 3 && !F.word, "Point him at the door: go out to them", () => { F.word = 1; factSet("adrift.word", "no"); typeof withJudge === "function" && withJudge(-1); const m = adMan("man"); m && say(m, FALL_SAYS.cold, 3.4); }, { n: [0, 0, 1], form: "point", hold: 0.5 }), // prettier-ignore
    row([-3.3, 1.1, 0.72], 1.8, () => A.step === "hook" && F.push < 0 && F.s < 0 && F.torchOn && !F.jammed, "Jam the door with its own bar", () => { F.jammed = isFrom("tinker") ? 9 : 5; F.jam = F.jammed; fallFact("jam", true); sfx("fallclamp", [-3.3, 1, 0.8], 0.6); const m = adMan("man"); m && say(m, FALL_SAYS.jam(), 3); }, { n: [0, 0, -1], form: "grip", hold: 0.8 }), // prettier-ignore
    row(() => fallView(0.24, 0.04, -0.13), 1.2, () => F.s > 0 && F.eye && F.gone && !F.left && !F.gun && fallHasGun() && F.s - F.in < 29 && BODY.pitch < -0.12, "Reach under you for the gun", () => { const q = F.s - F.in; F.gun = 1; sfx("cloth", null, 0.8); if (q > 14 && q < 20 && F.held) ((F.held = false), sfx("rattle", null, 0.5)); hudTell("It comes up between your knees. It just fits the slit.", 3); }, null), // prettier-ignore
    row(() => { const m = adMan("grab"); return m && !m.hidden ? [m.pos[0], 0.62, Math.max(-2.0, m.pos[2] - 0.5)] : [0, -9, 0]; }, 4.2, () => F.s > 0 && F.eye && F.gun === 1 && !F.shot && !F.left && F.s - F.in > 5 && F.s - F.in < 29, "Fire through the slit", () => fallShoot(), null), // prettier-ignore
    row([CRAWL.x, 0.62, -2.09], 1.2, () => F.s > 0 && F.eye && F.gone && !F.left && !F.pushed && F.s - F.in > 25 && F.s - F.in < 43, "Push the panel open", () => { F.pushed = true; fallFact("gun", true); sfx("locked", [CRAWL.x, 0.5, -2], 0.7); hudTell("He pinned it from outside. He knew you would try.", 3.5); }, { n: [0, 0, -1], form: "flat", hold: 0.5, s: -1 }), // prettier-ignore
    // the lock, from inside it
    row(LEVER, 1.9, () => (A.step === "suited" || F.docked) && lockInside() && lock().want === 1, "Shut the inner door", () => ((lock().want = 0), (lock().rate = 0.62), sfx("doorShut", lock().at, 1), adOnce("ears", () => worldAfter(1.6, () => (sfx("adhiss", lock().at, 0.35), !F.docked && adMuffle(1))))), { n: [-1, 0, 0], form: "fist", hold: 0.5 }), // prettier-ignore
    row(wheel, 2.0, () => (A.step === "suited" || F.docked) && lockInside() && shutIn() && !hatch.byHand && !A.venting, () => "Turn the wheel", () => { F.warn = 9; hatchTurn(hatch, -1, () => (F.docked ? fallAboard() : adVent(K, hatch))); sfx("adhiss", hatch.at, 0.5); }, { n: [0, 0, -1], form: "grip", hold: 0.05, s: 1 }), // prettier-ignore
    // his things, and whose ship this is
    row(() => [0.4, 0.28 + (F.bagUp || 0), -0.8], 1.9, () => adAt() >= 2 && !fallFact("bag") && !HELM.on, "Open his bag", () => { fallFact("bag", true); F.bag.hidden = true; sfx("cloth", F.bag.at, 1); hudTell("A council seal. A list of cold rings, each crossed out by hand. Berth Row is the next one, and it is not crossed out.", 7); }, { n: [0, 1, 0], hold: 0.8, d: 0.55 }), // prettier-ignore
    row([-0.22, 1.42, -0.81], 1.7, () => adAt() >= 2 && !fallFact("hob"), "Look at the scratches", () => { fallFact("hob", true); if (!fact("story.hobShip")) factSet("story.hobShip", true); hudTell("Four strokes, and a line through them. Hob cuts that into every door that is paid for. This was his ship. He knew your lane, and your hour.", 7); }, { n: [-1, 0, 0], form: "flat", hold: 0.8 }), // prettier-ignore
  ];
}
// the light on the glass dies with the rest
addEventListener("DOMContentLoaded", () => {
  const draw = glassDraw, place = handsPlace, look = eyesLook; // prettier-ignore
  // (in the wall you are outside every room: the hold's lamps light your hands there)
  eyesLook = here => look(adHere() && FALL.eye && HELM.kit ? HELM.kit.hold : here);
  // (for the first blink of the blow your arms are not where your eyes are)
  handsPlace = cam => {
    place(cam);
    if (adHere() && ADR.step === "hook" && ADR.t < 0.95) for (const s of [-1, 1]) for (const m of HANDS.arms[s].list) m.hidden = true;
  };
  glassDraw = t => (adHere() && FALL.shadow && FALL.shadow.over > 0 && fallFact("shadow") === "dark" ? undefined : adHere() && ADR.step === "quiet" && ADR.t > FALL_AT.come && (ADR.t > FALL_AT.lamps - 1.5 || hash(Math.floor(t * 14)) > 0.6) ? undefined : draw(t));
});

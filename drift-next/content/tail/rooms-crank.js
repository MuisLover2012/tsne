// ===== rooms of the crank ship: a crew turned her by hand, in shifts, for years. Wood where hands were, brass where eyes were, iron for the rest =====
// Its one thing: the cranks (tailCrankPost). A needle points at one part of the ship; three turns give that part light and a minute of power, and all the rest is dark

// ---------- the cranks ----------
const TAIL_TURNS = { W: null, sec: 0, left: 0, spin: 0, most: 60, posts: [] };
Object.assign(SFX, {
  // iron teeth over a pawl, and a long low groan in the shafts
  tailTurn: k => {
    for (let i = 0; i < 7; i++) (k.nz(0.05, 900, 300, 0.3, "bandpass", 3, 0.09 * i + 0.012 * (i % 2)), k.tone("triangle", 190, 120, 0.06, 0.16, 0.09 * i));
    k.tone("sine", 52, 68, 0.9, 0.35, 0, 0.2), k.tone("triangle", 104, 131, 0.8, 0.1, 0.05, 0.2, 500);
  },
  tailRunDown: k => {
    k.tone("sine", 74, 38, 1.8, 0.35, 0, 0.1), k.tone("triangle", 148, 70, 1.6, 0.1, 0, 0.1, 500);
    for (let i = 0; i < 6; i++) k.nz(0.04, 600, 250, 0.16, "bandpass", 3, 0.1 * i + 0.05 * i * i);
  },
});
// where the needle points, and what power there is
function tailTurnsTo(sec, left) {
  const T = TAIL_TURNS;
  if (typeof tailPower === "function") for (let i = 0; i < T.n; i++) tailPower(i, i === sec && left > 0);
  T.sec = sec;
  T.left = left;
}
// one post: a big wheel in an iron frame on the wall, a brass dial with a lamp for each part of the ship. Returns its stretch of wall, or null
function tailCrankPost(K, o = {}) {
  const s = tailMust(K, () => K.along(1.5, 0.95, o));
  if (!s) return null;
  const p = s.put, u = (s.a + s.b) / 2, C = TAILK, n = K.plan.parts || 3, ns = s.side === "N" || s.side === "S", at = (a, v, d) => tailAt(p, a, v, d); // prettier-ignore
  p(u - 0.62, 0, 0.05, u + 0.62, 0.14, 0.62, C.iron, TAILW), p(u - 0.6, 0.14, 0.05, u - 0.44, 1.72, 0.3, C.iron, TAILW), p(u + 0.44, 0.14, 0.05, u + 0.6, 1.72, 0.3, C.iron, TAILW), p(u - 0.6, 1.72, 0.05, u + 0.6, 2.24, 0.26, C.green, TAILW), p(u - 0.62, 2.24, 0.05, u + 0.62, 2.3, 0.3, C.brass, TAILS);
  p(u - 0.1, 0.92, 0.05, u + 0.1, 1.12, 0.36, C.brass, TAILS);
  // the wheel, with a peg for each hand
  const w = new Mover("crankWheel", K.r, at(u, 1.02, 0.46));
  tailWheel(w, ns ? 2 : 0, 0.5, 0.07, C.iron, { t: 0.07, spokes: 3, spoke: C.wood, hub: C.brass });
  for (const q of [-1, 1]) { const z = ns ? [-0.03, q * 0.46 - 0.03, p.side === "N" ? 0.03 : -0.2, 0.03, q * 0.46 + 0.03, p.side === "N" ? 0.2 : -0.03] : [p.side === "W" ? 0.03 : -0.2, q * 0.46 - 0.03, -0.03, p.side === "W" ? 0.2 : -0.03, q * 0.46 + 0.03, 0.03]; w.box(...z, C.wood, { wear: 1, solid: false }); } // prettier-ignore
  K.mover(w);
  // the dial: numbers in a row, a lamp over each, the needle a brass slide under them
  p(u - 0.54, 1.78, 0.26, u + 0.54, 2.18, 0.272, C.cream, TAILS);
  const step = Math.min(0.26, 1 / n), us = Array.from({ length: n }, (_, i) => u + p.dir * (i - (n - 1) / 2) * step); // prettier-ignore
  const lit = us.map((q, i) => {
    digits(p, i + 1, q, 1.87, 0.272, 0.11, [0.24, 0.06, 0.05], p.dir);
    p(q - 0.03, 2.05, 0.272, q + 0.03, 2.12, 0.284, [0.12, 0.1, 0.09], SOFT);
    const m = new Mover("crankLamp", K.r, at(q, 2.085, 0.29));
    Object.assign(m.box(-0.022, -0.026, -0.022, 0.022, 0.026, 0.022, [1, 0.7, 0.3], { glow: 0.5, solid: false }), { lampless: true });
    m.hidden = true;
    return K.mover(m);
  });
  const slide = new Mover("crankNeedle", K.r, at(us[0], 1.815, 0.285));
  slide.box(-0.028, -0.022, -0.028, 0.028, 0.03, 0.028, C.brass, SOFT);
  K.mover(slide);
  const T = TAIL_TURNS,
    row = {
      at: at(u, 1.1, 0.5),
      near: 1.9,
      say: () => (T.left > T.most - 8 ? "" : T.left > 0 ? "Turn it on" : "Turn the wheel"),
      touch: () => ({ at: () => at(u - 0.3, 1.02 + 0.3 * Math.sin(T.spin * 2), 0.6), n: TAIL_OUT[p.side], form: "hook", hold: 0.8 }),
      go: () => { T.push = 1; T.wheel = w; sfx("tailTurn", w.at, 1); tailLoud(w.at[0], w.at[2], 7); tailTurnsTo(T.sec, Math.min(T.most, T.left + 20)); tailEmit("crank", { section: T.sec, left: T.left }); }, // prettier-ignore
      say2: () => (n > 1 ? `Point it at ${((T.sec + 1) % n) + 1}` : ""),
      touch2: () => ({ at: () => slide.at, n: TAIL_OUT[p.side], form: "press", hold: 0.2 }),
      go2: () => { sfx("switch", w.at, 0.8); tailTurnsTo((T.sec + 1) % n, T.left); }, // prettier-ignore
    };
  K.use(row);
  K.tick(dt => {
    const a = at(us[Math.min(n - 1, T.sec)], 1.815, 0.285), k = ns ? 0 : 2; // prettier-ignore
    slide.at[k] += (a[k] - slide.at[k]) * Math.min(1, dt * 12);
    lit.forEach((m, i) => (m.hidden = !(i === T.sec && T.left > 0 && (T.left > 10 || (T.left * 3) % 1 > 0.4))));
    if (T.wheel === w && T.push > 0) w.a = (w.a || 0) + dt * 3.6 * Math.min(1, T.push * 2);
    else w.a = (w.a || 0) + dt * 0.12 * (T.left > 0 ? 1 : 0);
    tailSpin(w, ns ? 2 : 0, w.a);
  });
  return s;
}
// the minute runs down: the lamps dip at ten seconds, then the dark comes
Object.assign(TAIL.hulls.crank, {
  built(W) {
    const T = TAIL_TURNS, E = W.plan.rooms.find(q => q.id === W.plan.entry); // prettier-ignore
    Object.assign(T, { W, n: W.plan.parts || 1, spin: 0, push: 0, wheel: null });
    // (somebody turned her not long ago: the part you come in by still has a little)
    const k = W.run.done && W.run.done["crank:" + W.n];
    T.first = [k ? k[0] : E ? E.power || 0 : 0, k ? k[1] : 45];
  },
  tick(dt, W) {
    const T = TAIL_TURNS;
    if (T.first) (tailTurnsTo(...T.first), (T.first = null));
    T.push = Math.max(0, (T.push || 0) - dt);
    T.spin += dt * (T.left > 0 ? 1 : 0.05);
    if (T.left <= 0) return;
    const was = T.left;
    T.left = Math.max(0, was - dt);
    if (was > 10 && T.left <= 10) sfx("tailRunDown", null, 0.5);
    if (T.left <= 10 && W.lamps) for (const v of W.lamps) if (v.sec === T.sec) v.l.on = (v.base ?? 1) * (0.35 + 0.65 * (T.left / 10)) * (Math.sin(T.left * 9) > -0.6 ? 1 : 0.6);
    if (!T.left) (tailTurnsTo(T.sec, 0), sfx("lightsOut", null, 0.7), tailEmit("dark", { section: T.sec }));
    if (W.run.done && Math.floor(was) !== Math.floor(T.left)) W.run.done["crank:" + W.n] = [T.sec, Math.round(T.left)];
  },
});

// ---------- pieces ----------
// the number of the part this room belongs to, on a brass plate beside each door
function tailPartPlate(K) {
  for (const d of K.doors) {
    const p = K.wall[d.side], u = d.at + (d.w / 2 + 0.42) * (d.at + d.w / 2 + 0.7 < (d.side === "N" || d.side === "S" ? K.x1 : K.z1) ? 1 : -1); // prettier-ignore
    p(u - 0.13, 1.5, 0.034, u + 0.13, 1.8, 0.052, TAILK.brass, TAILS), digits(p, (K.room.power || 0) + 1, u, 1.55, 0.052, 0.2, [0.2, 0.07, 0.05], p.dir);
  }
}
// the holder, the flame and its glass on wall p at (u, v). Gives the flame
function tailWickOn(p, u, v) {
  p(u - 0.07, v - 0.14, 0.05, u + 0.07, v - 0.11, 0.2, TAILK.brass, SOFT), p(u - 0.05, v - 0.11, 0.08, u + 0.05, v - 0.03, 0.18, TAILK.brass, TAILS), p(u - 0.08, v - 0.2, 0.03, u + 0.08, v + 0.18, 0.062, TAILK.brass, TAILS);
  const f = p(u - 0.016, v - 0.03, 0.115, u + 0.016, v + 0.05, 0.147, [1, 0.72, 0.36], { glow: 0.6, solid: false });
  p(u - 0.045, v - 0.03, 0.084, u + 0.045, v + 0.12, 0.088, [0.4, 0.36, 0.28], { kind: "glass", solid: false });
  return f;
}
// a small lamp with a flame of its own, on a wall: it burns whoever turns. Not much, but you see your hands
function tailWick(K, o = {}) {
  const s = K.along(0.4, 0.25, o), lamp = { power: (o.power || 2.4) * 1.7, reach: (o.reach || 4.2) + 2, c: [1, 0.56, 0.22], fill: 0.5, shadow: !!o.shadow, fail: "dip", failing: 0.25 }; // prettier-ignore
  if (K.w * K.d > 48 && !o.far) tailWick(K, { ...o, far: true, shadow: false });
  if (!s) {
    // (no wall free: it stands on the floor, on a stand as high as your hip)
    const q = K.spot(0.35, 0.35, { edge: true }); if (!q) return null; // prettier-ignore
    const { x, z } = q, B = K.r; B.box(x - 0.13, 0, z - 0.13, x + 0.13, 0.03, z + 0.13, TAILK.iron, TAILW), B.box(x - 0.015, 0.03, z - 0.015, x + 0.015, 0.95, z + 0.015, TAILK.iron, SOFT), B.box(x - 0.09, 0.95, z - 0.09, x + 0.09, 0.98, z + 0.09, TAILK.brass, SOFT), B.box(x - 0.05, 0.98, z - 0.05, x + 0.05, 1.06, z + 0.05, TAILK.brass, SOFT); // prettier-ignore
    const f = B.box(x - 0.016, 1.06, z - 0.016, x + 0.016, 1.14, z + 0.016, [1, 0.72, 0.36], { glow: 0.6, solid: false }); // prettier-ignore
    return K.light(B.lamp(x, 1.2, z, { ...lamp, cone: 180, dir: [0, 1, 0], face: f }), { own: true });
  }
  const p = s.put, u = (s.a + s.b) / 2, v = o.v || 1.62; // prettier-ignore
  const f = tailWickOn(p, u, v);
  const [x, y, z] = tailAt(p, u, v + 0.03, 0.26);
  return K.light(K.r.lamp(x, y, z, { ...lamp, cone: 175, dir: TAIL_OUT[p.side].map((q, i) => (i === 1 ? -0.5 : q)), face: f }), { own: true });
}
// a round lamp in a brass cage under the ceiling: this ship's own power
function tailCage(K, x, z, o = {}) {
  const y = K.h - 0.42, r = K.r; // prettier-ignore
  r.box(x - 0.012, y + 0.12, z - 0.012, x + 0.012, K.h, z + 0.012, 15, SOFT), r.box(x - 0.13, y + 0.08, z - 0.13, x + 0.13, y + 0.13, z + 0.13, TAILK.brass, TAILS);
  for (const [a, b] of [[-0.12, -0.12], [0.1, -0.12], [-0.12, 0.1], [0.1, 0.1]]) r.box(x + a, y - 0.1, z + b, x + a + 0.02, y + 0.09, z + b + 0.02, TAILK.brass, SOFT); // prettier-ignore
  r.box(x - 0.12, y - 0.12, z - 0.12, x + 0.12, y - 0.1, z + 0.12, TAILK.brass, SOFT);
  const f = r.box(x - 0.065, y - 0.08, z - 0.065, x + 0.065, y + 0.08, z + 0.065, [1, 0.87, 0.6], { glow: 0.5, solid: false });
  return K.light(r.lamp(x, y - 0.16, z, { power: 10, reach: 8, cone: 170, fill: 0.36, c: [1, 0.76, 0.4], ...o, face: f }));
}
// a wheel with teeth standing in the room, half in the floor's frame; it turns while there is power. Axis ax, middle (x, y, z)
function tailCog(K, ax, x, y, z, R, w, c, speed, o = {}) {
  const m = new Mover("cog", K.r, [x, y, z]);
  tailWheel(m, ax, R, w, c, { teeth: true, spoke: tailDim(c, 0.8), ...o });
  K.mover(m);
  K.tick(dt => { m.v = lerp(m.v || 0, tailLive(K) * speed, Math.min(1, dt * 0.9)); if (Math.abs(m.v) < 1e-3 && m.mat) return; m.a = (m.a ?? o.a ?? 0) + m.v * dt; tailSpin(m, ax, m.a); }); // prettier-ignore
  tailSpin(m, ax, (m.a = o.a || 0));
  return m;
}

// ---------- the rooms ----------
// where the shift came in: a peg and a pair of clogs for each, the rota on the wall, the first crank
addTailRoom("k-pegs", {
  hulls: ["crank"], role: "entry", slot: { w: [4, 9], d: [4, 9] }, w: [4.5, 8], d: [4, 7], h: 3, holds: ["aside", "log", "kit", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILK; // prettier-ignore
    tailCrankPost(K, { far: true }), tailPartPlate(K);
    for (let i = 0; i < 2; i++) {
      const s = K.along(2.6, 0.5); if (!s) break; const p = s.put, left = rnd.int(1, 3); // prettier-ignore
      p(s.a, 1.7, 0.04, s.b, 1.82, 0.09, C.wood, TAILS), p(s.a, 0.36, 0.05, s.b, 0.42, 0.42, C.wood, TAILW);
      for (const u of [s.a + 0.04, s.b - 0.12]) p(u, 0, 0.06, u + 0.08, 0.36, 0.38, C.wood, TAILW);
      tailCut(s.a + 0.1, s.b - 0.1, 0.42, (a, b, j) => { const u = (a + b) / 2, k = rnd(); p(u - 0.02, 1.74, 0.09, u + 0.02, 1.78, 0.18, C.brass, SOFT), digits(p, i * 6 + j + 1, u, 1.86, 0.04, 0.1, [0.3, 0.12, 0.08], p.dir); if (k < 0.55 || j < left) for (const q of [-0.09, 0.02]) (p(u + q, 0, 0.14, u + q + 0.08, 0.07, 0.38, tailDim(C.wood, 1.3), TAILS), p(u + q, 0.07, 0.14, u + q + 0.08, 0.13, 0.24, tailDim(C.wood, 1.2), TAILS)); if (k > 0.72) (p(u - 0.16, 0.85, 0.1, u + 0.16, 1.7, 0.2, rnd.pick([CLOTHS.grey, CLOTHS.sand, C.ox]), TAILC), p(u - 0.2, 1.05, 0.11, u - 0.15, 1.62, 0.21, CLOTHS.grey, TAILC)); }); // prettier-ignore
    }
    // the rota: brass hooks in rows, a disc for who still came
    const s = K.along(1.7, 0.3); if (s) { const p = s.put; p(s.a, 1.02, 0.05, s.b, 1.98, 0.08, C.wood, TAILS), panelFrame(p, s.a - 0.04, 0.98, s.b + 0.04, 2.02, 0.05, 0.1, C.brass); for (let i = 0; i < 40; i++) { const u = s.a + 0.12 + (i % 10) * 0.162, v = 1.8 - Math.floor(i / 10) * 0.21, on = rnd() < 0.7 - (i % 10) * 0.07; p(u - 0.006, v, 0.08, u + 0.006, v + 0.02, 0.1, WORN, SOFT), on && p(u - 0.04, v - 0.085, 0.08, u + 0.04, v - 0.005, 0.092, i % 10 > 6 ? [0.5, 0.2, 0.14] : C.brass, SOFT); } } // prettier-ignore
    tailCage(K, K.x0 + K.w * 0.5, K.z0 + K.d * 0.5, { power: 11 }), tailWick(K);
    const t = K.spot(1.3, 0.8); if (t) (r.box(t.x - 0.6, 0.4, t.z - 0.18, t.x + 0.6, 0.45, t.z + 0.18, C.wood, TAILW), [-0.5, 0.42].forEach(u => r.box(t.x + u, 0, t.z - 0.15, t.x + u + 0.08, 0.4, t.z + 0.15, C.wood, TAILW))); // prettier-ignore
    tailStand(K, "bin", 0.5, 0.4);
  },
});
// the ring passage: a flat belt runs along it on wooden wheels; when there is power it moves, and slaps
addTailRoom("k-ring", {
  hulls: ["crank"], role: "way", slot: { w: [1.5, 24], d: [1.5, 24] }, w: [6, 14], d: [2.5, 3.5], h: 2.9, most: 8, straight: true, holds: ["body", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILK, long = K.w >= K.d, l = long ? K.w : K.d, a = long ? K.x0 : K.z0, sides = long ? ["N", "S"] : ["W", "E"], side = rnd.pick(sides), p = K.wall[side], mid = long ? (K.z0 + K.z1) / 2 : (K.x0 + K.x1) / 2; // prettier-ignore
    tailPartPlate(K);
    // the belt, over your head on the wall's side: two runs and wheels under them
    const y = 2.2;
    for (const v of [0, 0.36]) p(a + 0.3, y + v - 0.012, 0.3, a + l - 0.3, y + v + 0.012, 0.46, C.belt, { kind: "rubber", solid: false });
    tailCut(a + 0.45, a + l - 0.45, 2.6, (u, v, i, n) => [u].concat(i === n - 1 ? [v] : []).forEach(q => { p(q - 0.05, y + 0.12, 0.03, q + 0.05, y + 0.24, 0.52, C.iron, TAILS); const m = tailAt(p, q, y + 0.18, 0.38); tailCog(K, long ? 2 : 0, m[0], m[1], m[2], 0.165, 0.14, C.wood, (side === "N" || side === "E" ? -1 : 1) * 4, { teeth: false, n: 10, spokes: 2 }); })); // prettier-ignore
    // marks on the belt, so that you see it go
    const marks = Array.from({ length: 5 }, (_, i) => { const m = new Mover("beltMark", r, tailAt(p, a + 0.4 + (i * (l - 0.8)) / 5, y - 0.02, 0.38)); long ? m.box(-0.06, -0.004, -0.07, 0.06, 0.004, 0.07, tailDim(C.brass, 0.8), SOFT) : m.box(-0.07, -0.004, -0.06, 0.07, 0.004, 0.06, tailDim(C.brass, 0.8), SOFT); return K.mover(m); }); // prettier-ignore
    K.tick(dt => { const v = tailLive(K) * 0.66 * dt; if (!v) return; const k = long ? 0 : 2; for (const m of marks) if ((m.at[k] += v) > a + l - 0.35) m.at[k] = a + 0.35; }); // prettier-ignore
    tailCut(a, a + l, 4.6, (u, v, i) => { const q = (u + v) / 2; tailCage(K, long ? q : mid, long ? mid : q, { power: 9, reach: 7, shadow: i < 2 }); }); // prettier-ignore
    tailWick(K), l > 8 && tailWick(K, { far: true });
    if (rnd() < 0.4) tailCrankPost(K);
    // gauges in a row on the other wall, stools where people waited their turn
    for (let i = 0; i < l / 4; i++) { const s = K.along(0.9, 0.25, { not: [side] }); if (s) for (const u of [s.a + 0.25, s.b - 0.25]) { const b = 0.13; s.put(u - b, 1.45, 0.034, u + b, 1.45 + b * 2, 0.09, C.brass, TAILS), s.put(u - b + 0.025, 1.475, 0.09, u + b - 0.025, 1.425 + b * 2, 0.096, C.cream, SOFT), s.put(u - 0.005, 1.54, 0.096, u + 0.005, 1.66, 0.1, C.iron, { solid: false, turn: spin(s.put, rnd() * 4 - 2) }); } } // prettier-ignore
    for (let i = 0; i < l / 5; i++) { const s = K.along(rnd.pick([0.6, 1.4]), 0.55); if (!s) continue; const m = tailMid(s, 0.1); s.b - s.a > 1 ? (s.put(s.a + 0.05, 0.38, 0.08, s.b - 0.05, 0.43, 0.42, C.wood, TAILW), [s.a + 0.12, s.b - 0.2].forEach(u => s.put(u, 0, 0.1, u + 0.08, 0.38, 0.4, C.wood, TAILW))) : modelAt(r, "stool", m[0], 0, m[1], s.side); } // prettier-ignore
    footDirt(r, ...(long ? [a + 0.5, mid, a + l - 0.5, mid] : [mid, a + 0.5, mid, a + l - 0.5]), 0, Math.round(l * 1.4));
  },
});
// the wheel hall: the wheel you walked in, as high as three men; round it the bench where the next shift sat
addTailRoom("k-wheel", {
  hulls: ["crank"], role: "heart", slot: { w: [8.5, 14], d: [8.5, 14] }, w: [9.5, 12], d: [9, 11.5], h: [5.8, 6.4], holds: ["person", "log", "thing", "aside"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILK, ax = rnd() < 0.5 ? 0 : 2, R = 2.35, W = 1.5; // prettier-ignore
    tailPartPlate(K);
    const s = tailMust(K, () => (ax ? K.spot(R * 2 + 0.5, W + 1.5, { mid: true }) : K.spot(W + 1.5, R * 2 + 0.5, { mid: true })));
    if (s) {
      const { x, z } = s, B = (u0, v0, d0, u1, v1, d1, c, o = TAILW) => (ax ? r.box(x + u0, v0, z + d0, x + u1, v1, z + d1, c, o) : r.box(x + d0, v0, z + u0, x + d1, v1, z + u1, c, o)); // prettier-ignore
      // the trestles it hangs in, the curb round it, the steps up into it
      for (const q of [-1, 1]) { B(-0.24, 0, q * (W / 2 + 0.34) - 0.12, 0.24, 2.9, q * (W / 2 + 0.34) + 0.12, C.iron), B(-R, 0, q * (W / 2 + 0.34) - 0.16, R, 0.24, q * (W / 2 + 0.34) + 0.16, C.wood), B(-0.34, 2.45, q * (W / 2 + 0.34) - 0.17, 0.34, 2.9, q * (W / 2 + 0.34) + 0.17, C.brass, TAILS); for (const e of [-1, 1]) B(e * 0.8 - 0.09, -0.15, q * (W / 2 + 0.34) - 0.07, e * 0.8 + 0.09, 2.7, q * (W / 2 + 0.34) + 0.07, C.wood, { ...TAILS, turn: ax ? [0, 0, e * 0.52] : [-e * 0.52, 0, 0] }); } // prettier-ignore
      B(-R - 0.05, 0, -W / 2 - 0.2, -R + 0.15, 1.0, W / 2 + 0.2, C.iron), B(R - 0.15, 0, -W / 2 - 0.2, R + 0.05, 1.0, W / 2 + 0.2, C.iron);
      B(-1.2, 0.16, -W / 2 + 0.05, 1.2, 0.2, W / 2 - 0.05, BLACK, { solid: true });
      // the wheel: two rims, treads all round worn hollow in the middle, spokes
      const m = new Mover("great", r, [x, 2.66, z]), n = 26, P = (r0, r1, v, d0, d1, a, c) => (ax ? m.box(-v, r0, d0, v, r1, d1, c, { ...TAILS, turn: [0, 0, a], pivot: [0, 0, 0] }) : m.box(d0, r0, -v, d1, r1, v, c, { ...TAILS, turn: [a, 0, 0], pivot: [0, 0, 0] })); // prettier-ignore
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.28319, h = R * Math.tan(Math.PI / n) * 1.03; for (const q of [-1, 1]) P(R - 0.2, R, h, q * W * 0.5 - 0.06, q * W * 0.5 + 0.06, a, i % 2 ? C.ox : tailDim(C.ox, 1.3)); P(R - 0.15, R - 0.1, h * 0.8, -W * 0.5 + 0.06, W * 0.5 - 0.06, a, tailDim(C.wood, i % 3 ? 1 : 1.35)), P(R - 0.1, R - 0.02, 0.035, -W * 0.5 + 0.06, W * 0.5 - 0.06, a, C.wood); } // prettier-ignore
      for (let i = 0; i < 4; i++) for (const q of [-1, 1]) P(-R + 0.2, R - 0.2, 0.06, q * W * 0.5 - 0.04 - i * 0.0013, q * W * 0.5 + 0.04 + i * 0.0013, (i / 4) * Math.PI + 0.1, C.wood);
      P(-0.12, 0.12, 0.12, -W * 0.5 - 0.5, W * 0.5 + 0.5, 0.4, C.brass);
      K.mover(m), (K.great = m);
      K.tick(dt => { const T = TAIL_TURNS, want = (T.push > 0 ? 0.9 : 0.24) * (tailLive(K) && T.left > 0 ? 1 : 0) + (K.wheelBy || 0); m.v = lerp(m.v || 0, want, Math.min(1, dt * 0.8)); m.a = (m.a || 0) + m.v * dt; tailSpin(m, ax, m.a); if (m.v > 0.03 && (m.tock = (m.tock || 0) + m.v * dt) > 0.24) ((m.tock = 0), sfx("clank", m.at, 0.16)); }); // prettier-ignore
      tailSpin(m, ax, 0);
    }
    yield;
    tailCrankPost(K);
    // the bench where they waited, worn in seats; hand wraps on a line; a jar of grease at each end
    for (let i = 0; i < 3; i++) { const q = K.along(3, 0.7); if (!q) break; const p = q.put; p(q.a, 0.4, 0.06, q.b, 0.46, 0.5, C.wood, TAILW), p(q.a, 0.75, 0.05, q.b, 1.0, 0.1, C.wood, TAILS); tailCut(q.a + 0.1, q.b - 0.1, 0.9, (u, v, j) => { p(u, 0, 0.1, u + 0.09, 0.4, 0.46, C.wood, TAILW), p(u + 0.22, 0.46, 0.14, v - 0.12, 0.463, 0.46, tailDim(C.wood, 1.5), { solid: false, wear: 1, rim: 0 }); }); rnd() < 0.7 && (p(q.b - 0.3, 0.46, 0.2, q.b - 0.16, 0.6, 0.34, C.cream, TAILS), p(q.b - 0.31, 0.6, 0.19, q.b - 0.15, 0.63, 0.35, C.brass, TAILS)); } // prettier-ignore
    yield;
    const L = [[0.22, 0.25], [0.78, 0.75]]; // prettier-ignore
    L.forEach(([a, b], i) => K.light(tailPendant(r, lerp(K.x0, K.x1, a), lerp(K.z0, K.z1, b), 3.7, K.h - 0.03, { size: 0.34, shade: C.green, power: i ? 18 : 26, reach: 12, c: [1, 0.76, 0.4], fill: 0.42 })));
    tailWick(K, { power: 4, reach: 6 }), tailWick(K, { power: 4, reach: 6, far: true });
    for (let i = 0; i < 2; i++) { const t = K.spot(1.1, 1.1); if (!t) break; raidCrate(r, t.x - 0.45, t.z - 0.45, 0.9, 0.9, 1.0, i ? C.ox : C.green); } // prettier-ignore
  },
});
// the gear room: wheels as big as tables, standing in rows, each in its frame. They are the walls you go between, and when there is power they move
addTailRoom("k-gears", {
  hulls: ["crank"], role: "set", slot: { w: [5.5, 14], d: [5.5, 14] }, w: [8, 10], d: [7, 9], h: 3.8, holds: ["thing", "body", "log", "cut"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILK, ax = K.w > K.d ? 2 : 0; // prettier-ignore
    tailPartPlate(K);
    let n = 0, dir = 1; // prettier-ignore
    for (let i = 0; i < 6; i++) {
      const R = rnd.pick([0.95, 1.15, 1.3]), s = ax ? K.spot(R * 2 + 0.3, 0.7) : K.spot(0.7, R * 2 + 0.3); // prettier-ignore
      if (!s) continue;
      const { x, z } = s, B = (u0, v0, d0, u1, v1, d1, c, o = TAILW) => (ax ? r.box(x + u0, v0, z + d0, x + u1, v1, z + d1, c, o) : r.box(x + d0, v0, z + u0, x + d1, v1, z + u1, c, o)), y = R + 0.16; // prettier-ignore
      B(-R - 0.1, 0, -0.3, R + 0.1, 0.14, 0.3, C.iron), B(-0.13, 0.14, -0.3, 0.13, y + 0.1, -0.16, C.iron), B(-0.13, 0.14, 0.16, 0.13, y + 0.1, 0.3, C.iron);
      B(-R * 0.62, y - R * 0.62, -0.02, R * 0.62, y + R * 0.62, 0.02, tailDim(C.iron, 0.8), TAILW); // (the web: you cannot see or shoot through the middle)
      tailCog(K, ax, x, y, z, R, 0.2, [C.brass, C.green, C.ox, [0.34, 0.33, 0.36]][n % 4], (dir = -dir) * (1.1 / R), { a: rnd() * 6, t: R * 0.2, spokes: 3 });
      B(-0.09, y - 0.09, -0.36, 0.09, y + 0.09, 0.36, C.brass, TAILS), pipe(r, ax ? [x, y + 0.08, z - 0.23] : [x - 0.23, y + 0.08, z], ax ? [x, K.h - 0.1, z - 0.23] : [x - 0.23, K.h - 0.1, z], 0.05, C.iron);
      n++;
      yield;
    }
    tailCrankPost(K);
    const b = K.along(1.9, 0.8); if (b) { modelAt(r, "bench", ...((m) => [m[0], 0, m[1]])(tailMid(b, 0.07)), b.side, { w: 1.8 }), modelAt(r, "tools", ...((m) => [m[0], 0.74, m[1]])(tailMid(b, 0.15)), b.side), b.put(b.a + 0.15, 1.2, 0.05, b.b - 0.15, 1.9, 0.07, C.wood, TAILS); for (let i = 0; i < 4; i++) disc((...q) => b.put(q[0] + b.a + 0.4 + i * 0.36, q[2] + 1.55, q[1], q[3] + b.a + 0.4 + i * 0.36, q[5] + 1.55, q[4], q[6], q[7]), 0, 0, 0.08 + 0.03 * (i % 3), 0.07, 0.1, i % 2 ? C.brass : WORN, { solid: false }); } // prettier-ignore
    tailCage(K, K.x0 + K.w * 0.35, K.z0 + K.d * 0.5, { power: 15, reach: 9 }), tailCage(K, K.x0 + K.w * 0.8, K.z0 + K.d * 0.35, { power: 9, shadow: false });
    tailWick(K, { power: 3.4, reach: 5, shadow: true });
    const g = K.spot(1, 1); if (g) (puddle(r, g.x, g.z, 0.9, 0.7, [0.05, 0.04, 0.03]), modelAt(r, "bucket", g.x + 0.3, 0, g.z + 0.2, "N")); // prettier-ignore
  },
});
// where the shift slept: cloths slung in rows from wall to wall, three deep, no room to turn over
addTailRoom("k-slings", {
  hulls: ["crank"], role: "rest", slot: { w: [4, 10], d: [4, 10] }, most: 2, w: [6, 8], d: [4.5, 6], h: 2.9, holds: ["person", "aside", "body", "log"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILK, cl = [CLOTHS.sand, CLOTHS.grey, C.ox, CLOTHS.moss, C.cream]; // prettier-ignore
    tailPartPlate(K);
    for (let i = 0; i < 5; i++) {
      const s = K.spot(2.5, 0.85) || K.spot(0.85, 2.5); if (!s) break; const lx = (s.x1 ?? s.x + 1.25) - (s.x0 ?? s.x - 1.25) > 1.5, B = (u0, v0, d0, u1, v1, d1, c, o) => (lx ? r.box(s.x + u0, v0, s.z + d0, s.x + u1, v1, s.z + d1, c, o) : r.box(s.x + d0, v0, s.z + u0, s.x + d1, v1, s.z + u1, c, o)); // prettier-ignore
      for (const u of [-1.18, 1.1]) B(u, 0, -0.05, u + 0.09, K.h - 0.1, 0.05, C.wood, TAILW);
      for (const y of rnd() < 0.7 ? [0.55, 1.25, 1.95] : [0.55, 1.25]) { const c = tailDim(rnd.pick(cl), 0.8 + 0.3 * rnd()), k = rnd(); if (k < 0.22) { B(-1.08, y - 0.1, -0.03, -0.95, y + 0.2, 0.03, c, TAILC); continue; } for (let j = 0; j < 9; j++) { const u = -0.99 + j * 0.22, q = 1 - ((j - 4) / 4.6) ** 2, v = y + 0.22 - 0.3 * q; B(u, v, -0.3 * Math.sqrt(q), u + 0.224, v + 0.03, 0.3 * Math.sqrt(q), c, TAILC); for (const e of [-1, 1]) B(u, v, e * 0.3 * Math.sqrt(q) - 0.02, u + 0.224, v + 0.1, e * 0.3 * Math.sqrt(q) + 0.02, tailDim(c, 1.15), TAILC); } for (const e of [-1, 1]) B(e < 0 ? -1.1 : 0.98, y + 0.2, -0.02, e < 0 ? -0.98 : 1.1, y + 0.23, 0.02, C.belt, TAILS); if (k > 0.7) B(-0.55, y - 0.02, -0.24, 0.5, y + 0.1, 0.24, rnd.pick(cl), TAILC); } // prettier-ignore
    }
    // a stove for the feet, wraps on a string, a row of little boxes with numbers
    tailStand(K, "potStove", 1, 0.45);
    const b = K.along(1.8, 0.45); if (b) for (let i = 0; i < 12; i++) { const u = b.a + 0.05 + (i % 6) * 0.285, v = 0.12 + Math.floor(i / 6) * 0.42; b.put(u, v, 0.05, u + 0.27, v + 0.4, 0.4, tailDim(C.wood, 0.85 + 0.3 * rnd()), { wear: 1, solid: i < 6 }), rnd() < 0.25 ? b.put(u + 0.03, v + 0.04, 0.4, u + 0.24, v + 0.36, 0.402, BLACK, SOFT) : digits(b.put, i + 1, u + 0.135, v + 0.15, 0.4, 0.1, C.cream, b.put.dir); } // prettier-ignore
    washLine(r, K.x0 + 0.1, K.z0 + K.d * 0.35, K.x1 - 0.1, K.z0 + K.d * 0.35, 2.55, 6, rnd.int(1, 99), 0.1);
    tailCage(K, K.x0 + K.w * 0.5, K.z0 + K.d * 0.6, { power: 7, reach: 6 }), tailWick(K, { power: 3, shadow: true });
  },
});
// where hands were mended: a long trough, jars of grease, strips of cloth on a roll, a chair with a rest for the arm
addTailRoom("k-hands", {
  hulls: ["crank"], role: "side", slot: { w: [3, 14], d: [3, 14] }, most: 3, w: [4.5, 6], d: [4, 5.5], h: 2.8, holds: ["thing", "log", "kit", "body"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILK, W = [0.56, 0.58, 0.55]; // prettier-ignore
    tailPartPlate(K);
    const t = tailMust(K, () => K.along(2.4, 0.75));
    if (t) { const p = t.put; p(t.a, 0.62, 0.05, t.b, 0.68, 0.6, W, TAILW), p(t.a, 0.68, 0.05, t.b, 0.92, 0.1, W, TAILW), p(t.a, 0.68, 0.55, t.b, 0.86, 0.6, W, TAILW), p(t.a, 0.68, 0.1, t.a + 0.05, 0.86, 0.55, W, TAILW), p(t.b - 0.05, 0.68, 0.1, t.b, 0.86, 0.55, W, TAILW), p(t.a + 0.05, 0.68, 0.1, t.b - 0.05, 0.72, 0.55, [0.1, 0.13, 0.13], { wet: 1, solid: false, rim: 0 }); for (const u of [t.a + 0.1, t.b - 0.2]) p(u, 0, 0.1, u + 0.1, 0.62, 0.5, C.iron, TAILW); p(t.a + 0.1, 1.24, 0.04, t.b - 0.1, 1.29, 0.09, C.brass, TAILS); tailCut(t.a + 0.2, t.b - 0.2, 0.55, (a, b) => { const u = (a + b) / 2; p(u - 0.02, 1.14, 0.05, u + 0.02, 1.25, 0.24, C.brass, SOFT), p(u - 0.02, 1.08, 0.2, u + 0.02, 1.14, 0.24, C.brass, SOFT), p(u - 0.05, 1.29, 0.05, u + 0.05, 1.32, 0.09, C.iron, SOFT); }); } // prettier-ignore
    // the chair and its arm board, the roll of cloth on a spindle
    const c = K.spot(1.4, 1.2); if (c) { modelAt(r, "chair", c.x - 0.2, 0, c.z - 0.3, "N", { c: C.ox }), r.box(c.x + 0.05, 0.68, c.z - 0.1, c.x + 0.6, 0.72, c.z + 0.12, C.wood, TAILS), r.box(c.x + 0.28, 0, c.z - 0.03, c.x + 0.34, 0.68, c.z + 0.03, C.iron, TAILW), r.box(c.x + 0.2, 0.721, c.z - 0.09, c.x + 0.42, 0.726, c.z + 0.1, [0.36, 0.12, 0.09], TAILC), tailStem(r, [c.x + 0.4, 0.73, c.z], [c.x + 0.55, 0.02, c.z + 0.3], 0.02, rnd, W, 0.05); } // prettier-ignore
    const g = K.along(1.7, 0.45); if (g) goodsRack(g.put, g.a, g.b, rnd.int(1, 99), [C.cream, C.brass, [0.5, 0.52, 0.46], C.wood], { from: 0.05, deep: 0.34, gap: 0.2 }); // prettier-ignore
    const m = K.along(1.2, 0.35); if (m) { const u = (m.a + m.b) / 2; m.put(u - 0.45, 1.4, 0.05, u - 0.41, 1.5, 0.3, C.iron, TAILS), m.put(u + 0.41, 1.4, 0.05, u + 0.45, 1.5, 0.3, C.iron, TAILS), m.put(u - 0.4, 1.36, 0.12, u + 0.4, 1.56, 0.3, W, TAILC), m.put(u - 0.41, 1.4, 0.1, u + 0.41, 1.52, 0.32, tailDim(W, 0.9), TAILC), m.put(u - 0.1, 0.5, 0.305, u + 0.34, 1.42, 0.312, W, TAILC); } // prettier-ignore
    tailStand(K, "bucket", 0.4, 0.4), tailStand(K, "stool", 0.5, 0.4);
    tailCage(K, K.x0 + K.w * 0.5, K.z0 + K.d * 0.5, { power: 9, reach: 7 }), tailWick(K, { power: 3 });
  },
});
// the jar room: what they turned was kept here, in rows of glass. With power the jars wake, one after another
addTailRoom("k-jars", {
  hulls: ["crank"], role: "side", slot: { w: [3, 14], d: [3, 14] }, most: 3, w: [5, 6.5], d: [4.5, 6], h: 3, holds: ["thing", "kit", "cut", "body"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILK, glow = []; // prettier-ignore
    tailPartPlate(K);
    for (let i = 0; i < 4; i++) {
      const s = i < 1 ? tailMust(K, () => K.along(2.4, 0.6)) : K.along(rnd.pick([1.8, 2.4]), 0.6); if (!s) continue; const p = s.put; // prettier-ignore
      for (const v of [0.18, 0.92, 1.66]) (p(s.a, v - 0.04, 0.05, s.b, v, 0.5, C.wood, { wear: 1, solid: v < 1 }), p(s.a + 0.04, v + 0.5, 0.24, s.b - 0.04, v + 0.525, 0.3, C.brass, SOFT));
      for (const u of [s.a - 0.004, s.b - 0.066]) p(u, 0, 0.05, u + 0.07, 2.3, 0.52, C.wood, TAILW);
      tailCut(s.a + 0.09, s.b - 0.09, 0.27, (a, b, j) => [0.18, 0.92, 1.66].forEach(v => { const k = rnd(), u = (a + b) / 2; if (k < 0.1) return; const live = k > 0.5; p(u - 0.1, v, 0.15, u + 0.1, v + 0.4, 0.4, live ? [0.16, 0.24, 0.22] : [0.12, 0.12, 0.12], { kind: "glass", solid: false }), p(u - 0.085, v + 0.004, 0.16, u + 0.085, v + 0.26 * k + 0.05, 0.39, live ? [0.3, 0.36, 0.2] : [0.16, 0.13, 0.1], { solid: false, rim: 0 }), p(u - 0.08, v + 0.4, 0.17, u + 0.08, v + 0.44, 0.38, C.brass, TAILS), p(u - 0.015, v + 0.44, 0.255, u + 0.015, v + 0.51, 0.285, C.brass, SOFT); if (live && glow.length < 26) { const [x, y, z] = tailAt(p, u, v + 0.17, 0.275), m = new Mover("jar", r, [x, y, z]); Object.assign(m.box(-0.035, -0.14, -0.035, 0.035, 0.14, 0.035, [0.75, 1, 0.5], { glow: 0.4, solid: false }), { lampless: true }); m.hidden = true; glow.push(K.mover(m)); } })); // prettier-ignore
    }
    const l = K.light(r.lamp((K.x0 + K.x1) / 2, 1.7, (K.z0 + K.z1) / 2, { power: 7, reach: 7, c: [0.7, 1, 0.45], pure: true, cone: 180, fill: 0.5, shadow: false }));
    l.bare = true;
    let t = 0;
    K.tick(dt => { t = clamp(t + (tailLive(K) ? dt * 0.4 : -dt * 0.8), 0, 1); glow.forEach((m, i) => (m.hidden = t * glow.length <= i)); }); // prettier-ignore
    t = 1;
    const b = K.along(1.4, 0.4); if (b) { const u = (b.a + b.b) / 2; b.put(u - 0.6, 0.9, 0.05, u + 0.6, 1.9, 0.09, [0.2, 0.21, 0.22], TAILS); for (let i = 0; i < 4; i++) (b.put(u - 0.45 + i * 0.28, 1.2, 0.09, u - 0.41 + i * 0.28, 1.6, 0.13, C.brass, SOFT), b.put(u - 0.47 + i * 0.28, 1.28 + 0.2 * (i % 2), 0.13, u - 0.39 + i * 0.28, 1.34 + 0.2 * (i % 2), 0.24, C.wood, TAILS)); } // prettier-ignore
    tailCage(K, K.x0 + K.w * 0.5, K.z0 + K.d * 0.5, { power: 6, reach: 6 }), tailWick(K, { power: 2.4 });
  },
});
// the warm berth: the one room all of it was for. Quilts, a radiator, a lamp that is always lit, a chair for whoever sat up
addTailRoom("k-berth", {
  hulls: ["crank"], role: "goal", slot: { w: [5.5, 13], d: [5.5, 13] }, w: [6.5, 8.5], d: [5.5, 7], h: 2.9, holds: ["person", "thing", "aside", "log"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILK, Q = [CLOTHS.wine, CLOTHS.sand, [0.24, 0.34, 0.28], C.cream, [0.5, 0.26, 0.14]]; // prettier-ignore
    tailPartPlate(K);
    const s = tailMust(K, () => K.along(3.2, 2.3, { far: true }));
    if (s) {
      const p = s.put, m = (s.a + s.b) / 2; // prettier-ignore
      // a box bed under a wooden roof, walls hung with quilts of squares
      for (const u of [s.a, s.b - 0.09]) for (const d of [0.05, 2.1]) p(u, 0, d, u + 0.09, 2.35, d + 0.09, C.wood, TAILW); // prettier-ignore
      p(s.a - 0.05, 2.35, 0.05, s.b + 0.05, 2.42, 2.25, C.wood, TAILS), p(s.a - 0.06, 2.24, 2.19, s.b + 0.06, 2.42, 2.26, C.brass, TAILS);
      p(s.a + 0.09, 0, 0.06, s.b - 0.09, 0.34, 1.35, C.wood, TAILW), p(s.a + 0.12, 0.34, 0.1, s.b - 0.12, 0.5, 1.33, [0.5, 0.46, 0.38], { kind: "cloth", wear: 1 });
      const quilt = (u0, v0, d0, u1, v1, d1, k) => { for (let i = 0; u0 + i * k < u1 - 0.01; i++) for (let j = 0; (d1 - d0 > 0.1 ? d0 + j * k < d1 - 0.01 : v0 + j * k < v1 - 0.01); j++) d1 - d0 > 0.1 ? p(u0 + i * k, v0, d0 + j * k, Math.min(u1, u0 + i * k + k), v1 + 0.004 * ((i + j) % 2), Math.min(d1, d0 + j * k + k), tailDim(Q[(i * 2 + j * 3 + Math.floor(rnd() * 2)) % 5], 0.8 + 0.3 * rnd()), TAILC) : p(u0 + i * k, v0 + j * k, d0, Math.min(u1, u0 + i * k + k), Math.min(v1, v0 + j * k + k), d1 + 0.004 * ((i + j) % 2), tailDim(Q[(i * 2 + j * 3 + Math.floor(rnd() * 2)) % 5], 0.8 + 0.3 * rnd()), TAILC); }; // prettier-ignore
      quilt(s.a + 0.95, 0.5, 0.14, s.b - 0.14, 0.555, 1.38, 0.25), quilt(s.a + 0.12, 0.8, 0.055, s.b - 0.12, 2.2, 0.075, 0.28);
      p(s.a + 0.2, 0.5, 0.25, s.a + 0.75, 0.62, 1.1, C.cream, TAILC), p(s.a + 0.95, 0.2, 1.38, s.b - 0.14, 0.5, 1.4, Q[4], TAILC);
      const f = p(m + 0.9, 1.5, 0.08, m + 1.1, 1.72, 0.2, [1, 0.72, 0.4], { glow: 0.45, solid: false }), [x, y, z] = tailAt(p, m + 0.6, 1.75, 0.95); p(m + 0.86, 1.46, 0.07, m + 1.14, 1.5, 0.24, C.brass, SOFT); // prettier-ignore
      K.light(r.lamp(x, y, z, { power: 11, reach: 7.5, c: [1, 0.62, 0.29], cone: 172, face: f, fill: 0.5 }), { own: true });
      // things of a child, or of somebody who stayed one: a little wheel, a row of carved figures, marks of height on the post
      for (let i = 0; i < 6; i++) (p(s.a + 0.35 + i * 0.2, 1.36, 0.08, s.a + 0.41 + i * 0.2, 1.44 + 0.07 * hash(i), 0.14, tailDim(C.wood, 1.3), SOFT), p(s.a + 0.36 + i * 0.2, 1.44 + 0.07 * hash(i), 0.09, s.a + 0.4 + i * 0.2, 1.48 + 0.07 * hash(i), 0.13, C.cream, SOFT));
      p(s.a + 0.25, 1.33, 0.05, s.a + 1.6, 1.36, 0.2, C.wood, TAILS), heightMarks((u, v, d, a, b, c, col, o) => p(u + s.a + 0.045, v, d, a + s.a + 0.045, b, c, col, o), 0, 2.19, 8);
    }
    const h = K.along(1.5, 0.35); if (h) { tailCut(h.a + 0.05, h.b - 0.05, 0.14, (a, b) => h.put(a + 0.01, 0.12, 0.08, b - 0.02, 0.9, 0.24, C.cream, TAILW)); h.put(h.a, 0.18, 0.12, h.b, 0.23, 0.2, C.brass, TAILS), h.put(h.a, 0.8, 0.12, h.b, 0.85, 0.2, C.brass, TAILS); } // prettier-ignore
    const c = K.spot(1, 1.1); if (c) (modelAt(r, "chair", c.x, 0, c.z - 0.3, rnd.pick(["N", "W"]), { c: C.ox }), r.box(c.x - 0.22, 0.45, c.z - 0.3, c.x + 0.2, 0.5, c.z + 0.12, Q[2], TAILC)); // prettier-ignore
    const g = K.along(1.6, 0.6); if (g) { const p = g.put; p(g.a, 0, 0.06, g.b, 0.84, 0.5, C.wood, TAILW), p(g.a - 0.03, 0.84, 0.05, g.b + 0.03, 0.88, 0.54, tailDim(C.wood, 1.3), TAILS); for (let i = 0; i < 6; i++) (p(g.a + 0.06 + (i % 3) * 0.51, 0.08 + (i > 2 ? 0.38 : 0), 0.5, g.a + 0.53 + (i % 3) * 0.51, 0.42 + (i > 2 ? 0.38 : 0), 0.515, tailDim(C.wood, 1.2), TAILS), p(g.a + 0.26 + (i % 3) * 0.51, 0.24 + (i > 2 ? 0.38 : 0), 0.515, g.a + 0.33 + (i % 3) * 0.51, 0.27 + (i > 2 ? 0.38 : 0), 0.54, C.brass, SOFT)); const [x, z] = tailMid(g, 0.3); modelAt(r, "jugs", x, 0.88, z, g.side, { scale: 0.5, solid: false }); } // prettier-ignore
    tailCage(K, K.x0 + K.w * 0.5, K.z0 + K.d * 0.5, { power: 7, reach: 7 });
  },
});
// the standing table: a counter in a horseshoe where you ate in ten minutes, on your feet; over it the clock that told you when to go
addTailRoom("k-counter", {
  hulls: ["crank"], role: "rest", slot: { w: [4, 10], d: [4, 10] }, most: 2, w: [6.5, 8.5], d: [5.5, 7], h: 3, holds: ["aside", "log", "thing", "person"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILK, s = tailMust(K, () => K.spot(3.4, 2.4)); // prettier-ignore
    tailPartPlate(K);
    if (s) {
      const { x, z } = s, open = rnd() < 0.5 ? 1 : -1, B = (a, b, c, d, e, f, col, o = TAILW) => r.box(x + a, b, z + c * open, x + d, e, z + f * open, col, o); // prettier-ignore
      for (const [a, c, d, f] of [[-1.65, -1.15, 1.65, -0.65], [-1.65, -0.65, -1.15, 1.15], [1.15, -0.65, 1.65, 1.15]]) (B(a + 0.08, 0, c + 0.08, d - 0.08, 0.98, f - (f > 0 ? 0.08 : 0), C.ox), B(a, 0.98, c, d, 1.04, f, C.wood)); // prettier-ignore
      B(-1.6, 0.18, -1.24, 1.6, 0.22, -1.2, C.brass, TAILS);
      for (let i = 0; i < 9; i++) { const k = rnd(), px = lerp(-1.4, 1.4, i / 8), pz = Math.abs(px) > 1.1 ? 0.2 : -0.9; if (k < 0.35) continue; modelAt(r, "tray", x + px, 1.04, z + pz * open, "N", { solid: false }), k > 0.7 && modelAt(r, "mug", x + px + 0.14, 1.04, z + (pz + 0.1) * open, "N", { solid: false }); } // prettier-ignore
      B(-0.35, 0, -0.3, 0.35, 0.8, 0.25, C.iron), B(-0.3, 0.8, -0.25, 0.3, 1.12, 0.2, [0.42, 0.42, 0.44], TAILS), B(-0.32, 1.12, -0.27, 0.32, 1.15, 0.22, C.brass, TAILS);
      K.light(tailPendant(r, x, z, 2.05, K.h - 0.03, { size: 0.4, shade: C.green, power: 12, reach: 8, c: [1, 0.76, 0.42] }));
    }
    // the clock: one hand, ten marks, stopped
    const c = K.along(1.2, 0.3); if (c) { const u = (c.a + c.b) / 2, p = c.put; disc((...q) => p(q[0] + u, q[2] + 1.72, q[1], q[3] + u, q[5] + 1.72, q[4], q[6], q[7]), 0, 0, 0.42, 0.05, 0.1, C.brass, { solid: false }), disc((...q) => p(q[0] + u, q[2] + 1.72, q[1], q[3] + u, q[5] + 1.72, q[4], q[6], q[7]), 0, 0, 0.36, 0.1, 0.108, C.cream, { solid: false }); for (let i = 0; i < 10; i++) p(u - 0.012, 1.72 + 0.27, 0.108, u + 0.012, 1.72 + 0.34, 0.112, i ? C.iron : [0.6, 0.12, 0.08], { solid: false, turn: spin(p, (i / 10) * 6.2832), pivot: p.side === "N" || p.side === "S" ? [u, 1.72, p.line] : [p.line, 1.72, u] }); const q = rnd() * 6.28; p(u - 0.014, 1.72, 0.113, u + 0.014, 2.02, 0.118, C.iron, { solid: false, turn: spin(p, q), pivot: p.side === "N" || p.side === "S" ? [u, 1.72, p.line] : [p.line, 1.72, u] }); } // prettier-ignore
    const g = K.along(2, 0.5); if (g) goodsRack(g.put, g.a, g.b, rnd.int(1, 99), [[0.44, 0.43, 0.45], C.brass, C.cream, C.ox], { from: 0.05, gap: 0.35 }); // prettier-ignore
    tailStand(K, "chest", 1.9, 0.9) || tailStand(K, "crateStack", 0.8, 0.8), tailWick(K, { power: 3 }), tailWick(K, { far: true });
  },
});
// the turner's shop: a lathe as long as a man, coils of spring steel, a heap of bright shavings
addTailRoom("k-lathe", {
  hulls: ["crank"], role: "side", slot: { w: [3, 14], d: [3, 14] }, most: 3, w: [5, 7], d: [4.5, 6], h: 2.9, holds: ["kit", "thing", "body"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILK, s = tailMust(K, () => K.along(2.6, 1)); // prettier-ignore
    tailPartPlate(K);
    if (s) {
      const p = s.put; // prettier-ignore
      p(s.a + 0.1, 0, 0.15, s.a + 0.55, 0.72, 0.75, C.green, TAILW), p(s.b - 0.5, 0, 0.15, s.b - 0.1, 0.72, 0.75, C.green, TAILW), p(s.a, 0.72, 0.2, s.b, 0.84, 0.7, C.iron, TAILW), p(s.a + 0.02, 0.84, 0.18, s.a + 0.6, 1.24, 0.72, C.green, TAILW), p(s.b - 0.45, 0.84, 0.28, s.b - 0.15, 1.16, 0.62, C.green, TAILW), p(s.a + 1.1, 0.84, 0.15, s.a + 1.45, 0.98, 0.8, C.brass, TAILS), p(s.a + 1.2, 0.98, 0.3, s.a + 1.32, 1.08, 0.5, WORN, TAILS);
      const [x, y, z] = tailAt(p, s.a + 1.35, 1.05, 0.45), ns = s.side === "N" || s.side === "S", m = new Mover("work", r, [x, y, z]); // prettier-ignore
      for (const [a, b, k] of [[-0.75, -0.6, 0.13], [-0.6, 0.5, 0.05], [0.5, 0.78, 0.03], [-0.2, 0.1, 0.085]]) for (const [e, f] of [[k, k * 0.55], [k * 0.55, k]]) ns ? m.box(a, -e, -f, b, e, f, k > 0.1 ? C.iron : [0.6, 0.6, 0.62], { solid: false, wear: 0.5 }) : m.box(-f, -e, a, f, e, b, k > 0.1 ? C.iron : [0.6, 0.6, 0.62], { solid: false, wear: 0.5 }); // prettier-ignore
      K.mover(m), K.tick(dt => { m.v = lerp(m.v || 0, tailLive(K) * 7, Math.min(1, dt)); m.a = (m.a || 0) + m.v * dt; tailSpin(m, ns ? 0 : 2, m.a); }); // prettier-ignore
      const f = tailAt(p, s.a + 1.4, 0, 0.75); for (let i = 0; i < 40; i++) { const a = f[0] + (rnd() - 0.5) * 1.1, b = f[2] + (rnd() - 0.5) * 0.7, k = 0.02 + 0.05 * rnd(); r.box(a - k, 0.002, b - 0.008, a + k, 0.012 + 0.06 * rnd(), b + 0.008, rnd() < 0.5 ? C.brass : [0.6, 0.6, 0.63], { solid: false, turn: [0, rnd() * 3, rnd() - 0.5] }); } // prettier-ignore
      const l = tailAt(p, s.a + 1.3, 0, 0.6); K.light(tailPendant(r, l[0], l[2], 1.85, K.h - 0.03, { size: 0.22, shade: C.ox, power: 7, reach: 6, c: [1, 0.78, 0.44] })); // prettier-ignore
    }
    const c = K.along(1.6, 0.4); if (c) for (let i = 0; i < 4; i++) { const u = c.a + 0.22 + i * 0.4, k = 0.13 + 0.04 * (i % 2); c.put(u - 0.02, 1.6 + k, 0.05, u + 0.02, 1.64 + k, 0.24, C.iron, SOFT); for (let j = 0; j < 3; j++) panelFrame((a, b, d, e, f, g, col, o) => c.put(a, b, d + 0.06 + j * 0.05, e, f, g + 0.06 + j * 0.05, col, o), u - k, 1.6 - k, u + k, 1.6 + k, 0.022, 0.03, i % 3 ? WORN : C.brass); } // prettier-ignore
    const t = K.along(1.7, 0.75); if (t) (modelAt(r, "bench", ...((m) => [m[0], 0, m[1]])(tailMid(t, 0.07)), t.side, { w: 1.6 }), modelAt(r, "toolTray", ...((m) => [m[0], 0.74, m[1]])(tailMid(t, 0.32)), t.side, { scale: 0.6, solid: false })); // prettier-ignore
    tailStand(K, "crateStack", 0.8, 0.8) || tailStand(K, "bin", 0.5, 0.4), tailWick(K, { power: 3, shadow: true });
    tailCage(K, K.x0 + K.w * 0.6, K.z0 + K.d * 0.6, { power: 6, shadow: false });
  },
});

// what stands in for more than one role: the same kind, asked for otherwise by the plan
addTailRoom("k-gears-hall", { ...TAIL.rooms["k-gears"], role: "hall", slot: { w: [6, 16], d: [6, 16] }, most: 2 });
addTailRoom("k-counter-hall", { ...TAIL.rooms["k-counter"], role: "hall", slot: { w: [6, 16], d: [6, 16] }, most: 1 });
addTailRoom("k-gears-heart", { ...TAIL.rooms["k-gears"], role: "heart", slot: { w: [6, 14], d: [6, 14] }, most: 2 });

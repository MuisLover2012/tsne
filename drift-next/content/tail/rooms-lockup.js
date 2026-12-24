// ===== rooms of the guard cutter: hard white light, bars, and everything twice. Left and right of her are the same =====
// Its one thing: the gate board (tailBoard). Every gate hangs on one chain with another gate: when one runs open the other falls shut, wherever it is. From the board you do it without a step

// ---------- the gates, two on a chain ----------
const TAIL_CHAINS = { W: null, pairs: [], boards: [] };
Object.assign(SFX, {
  tailChain: k => { for (let i = 0; i < 6; i++) k.nz(0.03, 2600, 1500, 0.22, "bandpass", 3, i * 0.055 + 0.012 * Math.random()); k.tone("triangle", 95, 70, 0.3, 0.2, 0.05); }, // prettier-ignore
  tailGateFar: k => (k.nz(0.35, 420, 160, 0.5, "lowpass", 0.8), k.tone("triangle", 82, 58, 0.7, 0.4, 0.02), k.tone("sine", 190, 184, 0.9, 0.1, 0.03)),
});
SFX_WET.tailGateFar = 0.9;
// which gates of a deck hang together: the ones without a lock, two and two. The number of a gate is its place in this list, from 1
const tailChainOf = plan => { const l = plan.doors.filter(d => d.kind === "gate" && !d.lock).slice(0, 10); return l.slice(0, l.length - (l.length % 2)); }; // prettier-ignore
Object.assign(TAIL.hulls.lockup, {
  built(W) {
    const C = Object.assign(TAIL_CHAINS, { W, pairs: [] }), l = tailChainOf(W.plan).map(d => W.doors[d.id]).filter(D => D && D.m); // prettier-ignore
    TAIL_CHAINS.boards = TAIL_CHAINS.boards.filter(b => b.W === W);
    for (let i = 0; i + 1 < l.length; i += 2) {
      const [a, b] = [l[i], l[i + 1]];
      a.m.open = a.m.want ? 1 : 0;
      b.m.want = b.m.open = 1 - a.m.want;
      for (const D of [a, b]) doorTick(D.m, 0);
      C.pairs.push({ a, b, was: a.m.want });
      // its number on both faces of the plate by its handle
      for (const [D, n] of [[a, i + 1], [b, i + 2]]) for (const s of [1, -1]) digits((u0, v0, d0, u1, v1, d1, c, o) => (D.d.ax ? D.m.box(s * d0, v0, u0, s * d1, v1, u1, c, { ...o, glow: undefined }) : D.m.box(u0, v0, s * d0, u1, v1, s * d1, c, { ...o, glow: undefined })), n, D.d.w / 2 - 0.15, 1.0, 0.076, 0.15, [0.95, 0.95, 0.95], D.d.ax ? -s : s); // prettier-ignore
    }
  },
  tick(dt, W) {
    if (TAIL_CHAINS.W !== W) return;
    for (const p of TAIL_CHAINS.pairs) {
      const A = p.a.m, B = p.b.m; // prettier-ignore
      if (A.want !== B.want) { p.was = A.want; continue; } // prettier-ignore
      // one of them was moved by hand: the other goes the other way
      const D = A.want === p.was ? p.a : p.b, far = len2(D.x - BODY.x, D.z - BODY.z); // prettier-ignore
      doorSet(D.m, !D.m.want);
      p.was = A.want;
      tailChainWork(D, far);
    }
    for (const b of TAIL_CHAINS.boards) b.tick(dt);
  },
});
// a gate went by its chain: you hear it where it is, however far, and so do they
function tailChainWork(D, far) {
  const k = far > 9 ? 9 / far : 1; // (a sound is only as far off as its place says: what is far is brought near enough to be heard)
  sfx("tailGateFar", [lerp(BODY.x, D.x, k), 1, lerp(BODY.z, D.z, k)], far > 9 ? 0.55 : 0.9);
  tailLoud(D.x, D.z, 6);
  for (const [s, v] of [["open:", D.m.want], ["shut:", !D.m.want]]) if (typeof tailSetDone === "function") tailSetDone(s + D.id, !!v);
}
// pair i of the board is thrown over
function tailThrow(i) {
  const p = TAIL_CHAINS.pairs[i];
  if (!p) return;
  const on = !p.a.m.want;
  p.was = +on;
  doorSet(p.a.m, on), doorSet(p.b.m, !on);
  for (const D of [p.a, p.b]) tailChainWork(D, len2(D.x - BODY.x, D.z - BODY.z));
  tailEmit("gates", { pair: i, open: on ? p.a.id : p.b.id, shut: on ? p.b.id : p.a.id });
}
// the board: a beam for every two gates, on a pin, a number and a lamp at each end. The end that is down is open (white), the end that is up is shut (red). put: a wall or the back of a desk; its lowest edge at v
function tailBoard(K, put, u, v) {
  const n = Math.max(1, Math.floor(tailChainOf(K.plan).length / 2)), C = TAILL, step = 0.24, H = Math.max(3, n) * step + 0.2, ns = put.side === "N" || put.side === "S", list = []; // prettier-ignore
  put(u - 0.62, v, 0.02, u + 0.62, v + H, 0.12, C.dark, TAILW), put(u - 0.58, v + 0.04, 0.12, u + 0.58, v + H - 0.04, 0.126, C.pale, TAILS);
  put(u - 0.004, v + 0.06, 0.126, u + 0.004, v + H - 0.06, 0.129, C.dark, SOFT);
  for (let i = 0; i < n; i++) {
    const y = v + H - 0.1 - step * (i + 0.5), m = new Mover("beam", K.r, tailAt(put, u, y, 0.17)), D = (u0, v0, d0, u1, v1, d1, c, o) => { const q = TAIL_OUT[put.side]; ns ? m.box(u0, v0, q[2] * d0, u1, v1, q[2] * d1, c, o) : m.box(q[0] * d0, v0, u0, q[0] * d1, v1, u1, c, o); }; // prettier-ignore
    D(-0.27, -0.025, -0.016, 0.27, 0.025, 0.016, C.steel, SOFT), D(-0.035, -0.035, -0.04, 0.035, 0.035, 0.03, C.dark, SOFT);
    for (const s of [-1, 1]) D(s * 0.25 - 0.03, -0.035, -0.01, s * 0.25 + 0.03, 0.035, 0.075, C.line, SOFT);
    K.mover(m);
    const lamps = [-1, 1].map(s => {
      digits(put, i * 2 + (s < 0 ? 1 : 2), u + put.dir * s * 0.39, y - 0.055, 0.126, 0.11, C.dark, put.dir);
      put(u + put.dir * s * 0.51 - 0.04, y - 0.04, 0.126, u + put.dir * s * 0.51 + 0.04, y + 0.04, 0.14, BLACK, SOFT);
      return [[1, 0.13, 0.08], [0.9, 0.96, 1]].map(c => { const l = new Mover("pip", K.r, tailAt(put, u + put.dir * s * 0.51, y, 0.147)); Object.assign(l.box(-0.026, -0.026, -0.008, 0.026, 0.026, 0.008, c, { glow: 0.55, solid: false }), { lampless: true }); if (!ns) { l.list.length = 0; Object.assign(l.box(-0.008, -0.026, -0.026, 0.008, 0.026, 0.026, c, { glow: 0.55, solid: false }), { lampless: true }); } l.hidden = true; return K.mover(l); }); // prettier-ignore
    });
    const e = { m, lamps, a: 0 };
    list.push(e);
    const at = () => tailAt(put, u + put.dir * -0.25, y + 0.07 * Math.sin(e.a * 3), 0.24);
    K.use({ at: tailAt(put, u, y, 0.2), near: 1.8, say: () => (TAIL_CHAINS.pairs[i] ? `Open gate ${i * 2 + (TAIL_CHAINS.pairs[i].a.m.want ? 2 : 1)}, shut gate ${i * 2 + (TAIL_CHAINS.pairs[i].a.m.want ? 1 : 2)}` : ""), touch: () => ({ at, n: TAIL_OUT[put.side], form: "hook", hold: 0.45 }), go: () => (sfx("tailChain", tailAt(put, u, y, 0.2), 0.9), tailThrow(i)) }); // prettier-ignore
  }
  TAIL_CHAINS.boards.push({ W: K.W, tick(dt) { list.forEach((e, i) => { const p = TAIL_CHAINS.pairs[i], on = p ? p.a.m.want : 0; e.a += ((on ? 1 : -1) * 0.24 - e.a) * Math.min(1, dt * 9); const k = p && tailLive(K) > 0.4; tailSpin(e.m, ns ? 2 : 0, e.a * (ns ? put.dir : -put.dir)); e.lamps.forEach((l, s) => { const open = p && (s ? !on : on); l[0].hidden = !k || open; l[1].hidden = !k || !open; }); }); } }); // prettier-ignore
  return { u, v, H };
}

// ---------- pieces ----------
const TAIL_HARD = [0.86, 0.94, 1];
// a hard white tube in the roof, along ax, l long
function tailTube(K, x, z, l, ax, o = {}) {
  const r = K.r, B = (u0, v0, d0, u1, v1, d1, c, q) => (ax ? r.box(x + d0, v0, z + u0, x + d1, v1, z + u1, c, q) : r.box(x + u0, v0, z + d0, x + u1, v1, z + d1, c, q)), y = K.h; // prettier-ignore
  B(-l / 2, y - 0.07, -0.13, l / 2, y - 0.01, 0.13, TAILL.steel, TAILS);
  const face = B(-l / 2 + 0.05, y - 0.095, -0.05, l / 2 - 0.05, y - 0.07, 0.05, o.dead ? [0.2, 0.22, 0.25] : [0.92, 0.97, 1], o.dead ? SOFT : { glow: 0.55, solid: false });
  if (o.dead) return null;
  return K.light(r.lamp(x, y - 0.13, z, { power: 9, reach: 7, c: TAIL_HARD, pure: true, cone: 165, fill: 0.2, ...o, face }), o);
}
// tubes in one straight row down the middle of a room, all the same distance: some are dead
function tailTubeRow(K, o = {}) {
  const ax = o.ax ?? (K.w >= K.d ? 0 : 1), l = ax ? K.d : K.w, n = Math.max(1, Math.round(l / 3.6)), mx = (K.x0 + K.x1) / 2, mz = (K.z0 + K.z1) / 2, dead = n > 1 ? K.rnd.int(0, n * 2) : -1; // prettier-ignore
  for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * l; tailTube(K, ax ? mx : mx + u, ax ? mz + u : mz, Math.min(1.8, l / n - 0.8), ax, { dead: i === dead, fail: i === dead - n ? "stutter" : undefined, failing: 0.5, shadow: i < 3, ...o }); } // prettier-ignore
}
// a leaf of bars that stands still, its middle at u on `line`
function tailBarsAt(r, ax, line, u, w) {
  const m = new Boxes();
  tailBars(m, w, 2.03);
  for (const { a, b, c, solid } of m.list) ax ? r.box(line + a[2], a[1], u + a[0], line + b[2], b[1], u + b[0], c, { wear: 0.8, solid }) : r.box(u + a[0], a[1], line + a[2], u + b[0], b[1], line + b[2], c, { wear: 0.8, solid }); // prettier-ignore
}
// a fence of bars from a to b on `line` (ax 0: along x, 1: along z), h high. o.gaps: [[a, b]...] left open; o.leafs: a leaf of bars stands open beside each gap
function tailFence(r, ax, line, a, b, h, o = {}) {
  const B = (u0, v0, d0, u1, v1, d1, c, q) => (ax ? r.box(line + d0, v0, u0, line + d1, v1, u1, c, q) : r.box(u0, v0, line + d0, u1, v1, line + d1, c, q)), C = TAILL, w = { wear: 0.8, solid: true }; // prettier-ignore
  let u = a; // prettier-ignore
  for (const [p, q] of [...(o.gaps || []), [b, b]]) {
    if (p - u > 0.1) { for (const v of [0, 1.02, h - 0.08]) B(u, v, -0.03, p, v + 0.08, 0.03, C.steel, w); for (const e of [u, p - 0.06]) B(e, 0.08, -0.034, e + 0.06, h - 0.08, 0.034, C.steel, w); tailCut(u + 0.06, p - 0.06, 0.135, (s, t, i) => i && (B(s - 0.013, 0.08, -0.013, s + 0.013, 1.02, 0.013, C.bar, SOFT), B(s - 0.013, 1.1, -0.013, s + 0.013, h - 0.08, 0.013, C.bar, SOFT))); } // prettier-ignore
    if (q > p) {
      B(p, 2.05, -0.03, q, 2.12, 0.03, C.steel, TAILS);
      if (h > 2.2) (B(p, h - 0.08, -0.03, q, h, 0.03, C.steel, TAILS), tailCut(p, q, 0.135, (s, t, i) => i && B(s - 0.013, 2.12, -0.013, s + 0.013, h - 0.08, 0.013, C.bar, SOFT)));
      if (o.leafs) { const l = q - p - 0.04; tailBarsAt(r, ax, line + 0.075, (p + q) / 2 + (o.leafs(p) ? l + 0.02 : 0), l); } // prettier-ignore
    }
    u = q;
  }
}
// the same thing on both sides of the room's middle: fn(s, at) with s -1 and 1; at(u, d) gives [x, z] with u along the room and d out from its middle line
function tailTwice(K, fn) {
  const ax = K.w >= K.d ? 0 : 1, mx = (K.x0 + K.x1) / 2, mz = (K.z0 + K.z1) / 2; // prettier-ignore
  for (const s of [-1, 1]) fn(s, (u, d) => (ax ? [mx + s * d, mz + u] : [mx + u, mz + s * d]), ax);
}
// a plate of steel for a bed, a pan, and what somebody scratched: strokes in fives
function tailTally(put, u, v, n, rnd) {
  for (let i = 0; i < n; i++) { const k = i % 5, x = u + Math.floor(i / 5) * 0.13 + k * 0.022, y = v - 0.12 * Math.floor(i / 25); k < 4 ? put(x, y, 0.0375, x + 0.006, y + 0.07 + 0.01 * rnd(), 0.0385, TAILL.dark, SOFT) : put(x - 0.095, y + 0.03, 0.039, x, y + 0.036, 0.04, TAILL.dark, { solid: false, turn: spin(put, 0.4) }); } // prettier-ignore
}
const tailNumber = (put, n, u, v) => (put(u - 0.15, v - 0.03, 0.0365, u + 0.15, v + 0.2, 0.0385, TAILL.dark, SOFT), digits(put, n, u, v, 0.0385, 0.17, [0.8, 0.84, 0.88], put.dir)); // prettier-ignore

// ---------- the rooms ----------
// the way in: a frame you must walk through, trays on both sides, footprints painted where you stand to be searched
addTailRoom("l-scan", {
  hulls: ["lockup"], role: "entry", slot: { w: [4, 9], d: [4, 9] }, w: [4.5, 7], d: [4, 6.5], h: 2.7, holds: ["kit", "aside", "log"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILL, mx = (K.x0 + K.x1) / 2, mz = (K.z0 + K.z1) / 2; // prettier-ignore
    if (tailFree(K, mx - 0.35, mz - 0.95, mx + 0.35, mz + 0.95)) {
      for (const s of [-1, 1]) (r.box(mx - 0.3, 0, mz + s * 0.72 - 0.14, mx + 0.3, 2.2, mz + s * 0.72 + 0.14, C.pale, TAILW), [0.5, 0.95, 1.4, 1.85].forEach(y => r.box(mx - 0.302, y, mz + s * 0.72 - 0.05, mx - 0.3, y + 0.05, mz + s * 0.72 + 0.05, y < 1 ? [1, 0.2, 0.1] : [0.2, 0.05, 0.04], { solid: false, glow: y < 1 ? 0.35 : undefined }))); // prettier-ignore
      r.box(mx - 0.3, 2.2, mz - 0.86, mx + 0.3, 2.42, mz + 0.86, C.steel, TAILW), r.box(mx - 0.32, 2.26, mz - 0.5, mx - 0.3, 2.34, mz + 0.5, C.line, SOFT);
      K.light(r.lamp(mx, 2.1, mz, { power: 3, reach: 4, c: [1, 0.24, 0.14], pure: true, cone: 170, fill: 0.5, shadow: false }), { own: true });
    }
    for (const s of [-1, 1]) for (const k of [0, 1]) { const x = mx - 1.25, z = mz + s * 0.0 + (k ? 0.09 : -0.19); s < 0 && (r.box(x, 0, z, x + 0.28, 0.003, z + 0.1, C.line, { solid: false, rim: 0 })); } // prettier-ignore
    for (let i = 0; i < 2; i++) { const s = K.along(1.7, 0.7); if (!s) break; const p = s.put, m = (s.a + s.b) / 2; p(s.a, 0.8, 0.07, s.b, 0.86, 0.68, C.steel, TAILW); for (const u of [s.a + 0.05, s.b - 0.13]) p(u, 0, 0.1, u + 0.08, 0.8, 0.62, C.steel, TAILW); p(s.a, 0.86, 0.6, s.b, 0.94, 0.68, C.steel, TAILS); [-0.5, 0, 0.5].forEach(u => { if (rnd() < 0.2) return; p(m + u - 0.2, 0.86, 0.14, m + u + 0.2, 0.87, 0.5, C.dark, SOFT); for (const [a, b, c, d] of [[-0.2, 0.14, 0.2, 0.16], [-0.2, 0.48, 0.2, 0.5], [-0.2, 0.16, -0.18, 0.48], [0.18, 0.16, 0.2, 0.48]]) p(m + u + a, 0.87, b, m + u + c, 0.95, d, C.dark, SOFT); rnd() < 0.7 && p(m + u - 0.08, 0.87, 0.22, m + u + 0.1, 0.92, 0.36, rnd.pick(TAIL_COLS), SOFT); }); heightMarks(p, s.b + 0.25 < (s.side === "N" || s.side === "S" ? K.x1 : K.z1) ? s.b + 0.2 : m, 0.045, 4); } // prettier-ignore
    const b = K.along(1.6, 0.5); if (b) lBench(b);
    tailTubeRow(K);
  },
});
// a steel bench on the wall, with rings to be chained to
function lBench(s) {
  const p = s.put, C = TAILL; // prettier-ignore
  p(s.a, 0.42, 0.05, s.b, 0.48, 0.44, C.steel, TAILW);
  tailCut(s.a + 0.12, s.b - 0.12, 0.75, (u, v, i, n) => { p(u, 0, 0.1, u + 0.06, 0.42, 0.36, C.steel, TAILW); if (i === n - 1) p(v - 0.06, 0, 0.1, v, 0.42, 0.36, C.steel, TAILW); const m = (u + v) / 2; p(m - 0.045, 0.92, 0.036, m + 0.045, 1.0, 0.05, C.dark, SOFT), p(m - 0.035, 0.84, 0.05, m + 0.035, 0.93, 0.062, RIM, SOFT); }); // prettier-ignore
}
// the walk: the same bench left and right, the same line, a gate's rails in the floor. Your steps come back from the end
addTailRoom("l-walk", {
  hulls: ["lockup"], role: "way", slot: { w: [1.5, 24], d: [1.5, 24] }, w: [6, 12], d: [2.5, 3], h: 2.6, most: 8, straight: true, holds: ["body", "thing", "aside"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILL, long = K.w >= K.d, [a, b] = long ? [K.x0, K.x1] : [K.z0, K.z1], c = long ? (K.z0 + K.z1) / 2 : (K.x0 + K.x1) / 2, F = (u0, d0, u1, d1, h, q) => (long ? r.box(u0, 0, c + d0, u1, h, c + d1, q, { solid: false, rim: 0, wear: 1 }) : r.box(c + d0, 0, u0, c + d1, h, u1, q, { solid: false, rim: 0, wear: 1 })); // prettier-ignore
    for (const s of [-1, 1]) F(a + 0.2, s * 0.42 - 0.03, b - 0.2, s * 0.42 + 0.03, 0.002, C.line);
    for (let u = a + 0.8; u < b - 0.5; u += 1.2) F(u, -0.14, u + 0.24, -0.06, 0.003, C.pale), F(u + 0.3, 0.06, u + 0.54, 0.14, 0.003, C.pale);
    const what = rnd.int(0, 2), A = long ? "N" : "W", B = long ? "S" : "E"; // prettier-ignore
    for (const s of [A, B]) {
      if (what < 2) { const q = K.along(what ? 1.1 : 1.8, 0.5, { side: s }); if (q) what ? lBaskets(K, q) : lBench(q); } // prettier-ignore
      const p = K.wall[s]; tailCut(a, b, 2.4, (u, v, i) => { const m = (u + v) / 2; if (K.doors.some(d => d.side === s && Math.abs(d.at - m) < 1.1)) return; what === 2 || i % 2 ? tailNumber(p, i + 1 + (s === B ? 20 : 0), m, 1.66) : (p(m - 0.16, 1.9, 0.036, m + 0.16, 2.06, 0.16, C.dark, TAILS), p(m - 0.1, 1.93, 0.16, m + 0.1, 2.03, 0.2, BLACK, SOFT), p(m + 0.11, 1.95, 0.16, m + 0.13, 1.97, 0.168, [1, 0.1, 0.05], { glow: 0.6, solid: false })); }); // prettier-ignore
    }
    tailTubeRow(K);
  },
});
// wire baskets with a number each, and in each what somebody had in his pockets
function lBaskets(K, s) {
  const p = s.put, C = TAILL, rnd = K.rnd; let n = rnd.int(1, 40); // prettier-ignore
  for (const u of [s.a, s.b - 0.05]) p(u, 0, 0.07, u + 0.05, 2, 0.46, C.steel, TAILW);
  for (let v = 0.12; v < 1.9; v += 0.36) {
    p(s.a + 0.05, v, 0.07, s.b - 0.05, v + 0.02, 0.46, C.steel, TAILS);
    tailCut(s.a + 0.07, s.b - 0.07, 0.46, (a, b) => {
      n++; if (rnd() < 0.18) return; const o = { solid: false, rim: 0.7 }; // prettier-ignore
      for (let k = 0; k < 4; k++) p(a + 0.02, v + 0.05 + k * 0.05, 0.44, b - 0.02, v + 0.058 + k * 0.05, 0.448, C.bar, o);
      tailCut(a + 0.02, b - 0.02, 0.055, (x, y, i, l) => p(x, v + 0.02, 0.441, x + 0.007, v + 0.21, 0.447, C.bar, o));
      const m = (a + b) / 2; p(m - 0.06, v + 0.07, 0.448, m + 0.06, v + 0.16, 0.452, C.pale, SOFT), digits(p, n, m, v + 0.085, 0.452, 0.06, C.dark, p.dir);
      const c = rnd.pick(TAIL_COLS); if (rnd() < 0.75) p(a + 0.05, v + 0.02, 0.14, b - 0.06, v + 0.09 + 0.09 * rnd(), 0.38, tailDim(c, 1.1), TAILC); if (rnd() < 0.5) p(a + 0.1, v + 0.1, 0.2, a + 0.18, v + 0.24, 0.28, rnd.pick([TINNY, [0.4, 0.28, 0.16]]), SOFT); // prettier-ignore
    });
  }
}
// the cells: two rows that look at each other through bars. In the odd ones the bed is made
addTailRoom("l-cells", {
  hulls: ["lockup"], role: "hall", slot: { w: [7, 16], d: [7, 16] }, w: [9, 13], d: [7, 8.5], h: 2.7, most: 2, holds: ["body", "thing", "aside", "person"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, ax = K.w >= K.d ? 0 : 1, [a, b] = ax ? [K.z0, K.z1] : [K.x0, K.x1], [A, B] = ax ? ["W", "E"] : ["N", "S"], cw = (b - a) / Math.round((b - a) / 2.3), deep = 2.05; // prettier-ignore
    let n = rnd.int(0, 5) * 10, must = 0; // prettier-ignore
    // (a narrow one has a row on one side only)
    const one = (ax ? K.w : K.d) < 5.5 ? rnd.pick([A, B]) : null;
    for (const side of one ? [one] : [A, B]) {
      const p = K.wall[side], L = p.line + TAIL_OUT[side][ax ? 0 : 2] * deep, R = (u0, d0, u1, d1) => { const q = tailAt(p, u0, 0, d0), t = tailAt(p, u1, 0, d1); return [Math.min(q[0], t[0]), Math.min(q[2], t[2]), Math.max(q[0], t[0]), Math.max(q[2], t[2])]; }; // prettier-ignore
      let j = 0;
      for (let u = a; u < b - 0.5; u += cw, j++) {
        n++;
        const u1 = u + cw, m = (u + u1) / 2; // prettier-ignore
        if (K.doors.some(d => (d.side === side && d.at > u - 0.7 && d.at < u1 + 0.7) || (["N", "S"].includes(d.side) !== !ax && Math.abs((ax ? d.x : d.z) - p.line) < deep + 0.6 && Math.abs((ax ? d.z : d.x) - m) < cw * 0.5 + 0.9))) continue;
        // (what a tale lays down may lie in a cell: then that one is open, and has no bed)
        const rect = R(u + 0.05, 0.02, u1 - 0.05, deep), free = K.clear(...rect) || (++must < 6 && tailMust(K, () => (K.clear(...rect) ? { took: K.take(...rect) } : null)) && true); // prettier-ignore
        if (!free && !(K.clear(...R(u + 0.02, deep - 0.1, u1 - 0.02, deep + 0.12)) && K.clear(...R(u - 0.05, 0, u + 0.08, deep)) && K.clear(...R(u1 - 0.08, 0, u1 + 0.05, deep)))) continue;
        for (const q of free ? [R(u, 0, u1, deep + 0.1)] : [R(u, deep - 0.1, u1, deep + 0.12), R(u - 0.05, 0, u + 0.08, deep), R(u1 - 0.08, 0, u1 + 0.05, deep)]) K.take(...q);
        const open = !free || rnd() < 0.7, g = m + 0.12; // prettier-ignore
        // (open: the leaf is slid aside before the next cell's bars; shut: it fills the gap)
        const slid = g + 1.36 < b - 0.05; // prettier-ignore
        tailFence(r, ax, L, u + 0.02, u1 - 0.02, 2.6, { gaps: [[g - 0.45, g + 0.45]] });
        if (!open || slid) tailBarsAt(r, ax, L + (open ? 0.085 * Math.sign(TAIL_OUT[side][ax ? 0 : 2]) : 0), open ? g + 0.9 : g, 0.88);
        for (const e of [u, u1]) if (Math.abs(e - a) > 0.2 && Math.abs(e - b) > 0.2) p(e - 0.04, 0, 0.05, e + 0.04, 2.6, deep - 0.04, TAILL.pale, { wear: 0.6 });
        if (!free) { yield; continue; }
        // bed on one side, pan on the other, the days on the wall
        const made = j % 2, bc = rnd.pick([CLOTHS.moss, TAILL.blue, [0.36, 0.33, 0.3]]), s = 1; // prettier-ignore
        p(u + 0.09, 0.4, 0.06, u + 0.79, 0.46, 1.86, TAILL.steel, TAILW), p(u + 0.12, 0.46, 0.08, u + 0.76, 0.54, 1.82, [0.4, 0.42, 0.42], TAILC); void s;
        made ? p(u + 0.1, 0.54, 0.5, u + 0.78, 0.58, 1.8, bc, TAILC) : p(u + 0.18, 0.54, 0.9 + 0.4 * rnd(), u + 0.7, 0.66, 1.7, bc, { ...TAILC, turn: [0, 0.3 * rnd(), 0] }), p(u + 0.2, 0.54, 0.14, u + 0.7, 0.62, 0.44, [0.52, 0.53, 0.52], TAILC);
        p(u1 - 0.5, 0, 0.06, u1 - 0.14, 0.4, 0.5, TAILL.steel, TAILW), p(u1 - 0.44, 0.4, 0.12, u1 - 0.2, 0.404, 0.42, BLACK, SOFT);
        if (rnd() < 0.7) tailTally(p, m - 0.1, 1.7, rnd.int(8, 74), rnd);
        const w = tailAt(p, g, 2.3, deep); void w;
        yield;
      }
    }
    // the walk between them
    const mid = ax ? (K.x0 + K.x1) / 2 : (K.z0 + K.z1) / 2; ax ? r.box(mid - 0.04, 0, a + 0.4, mid + 0.04, 0.002, b - 0.4, TAILL.line, { solid: false, rim: 0, wear: 1 }) : r.box(a + 0.4, 0, mid - 0.04, b - 0.4, 0.002, mid + 0.04, TAILL.line, { solid: false, rim: 0, wear: 1 }); // prettier-ignore
    const t = K.spot(0.7, 0.7, { mid: true }); if (t) (modelAt(r, "chair", t.x, 0, t.z, "N"), rnd() < 0.5 && tailLitter(r, t.x, t.z, 0.8, 6, rnd)); // prettier-ignore
    tailTubeRow(K, { ax, power: 11, reach: 8 });
  },
});
// the booth: a glass box in the middle of a bare room. In it the board, one chair, and eyes on everything
addTailRoom("l-booth", {
  hulls: ["lockup"], role: "heart", slot: { w: [6.5, 14], d: [6.5, 14] }, w: [7, 9.5], d: [7, 9], h: 2.8, holds: ["person", "log", "thing", "aside"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILL, s = tailMust(K, () => K.along(3.2, 2.7)); // prettier-ignore
    if (s) {
      const p = s.put, m = (s.a + s.b) / 2, D = 2.6, S = rnd.pick([-1, 1]), g0 = m + S * 0.95 - 0.5, g1 = g0 + 1; // prettier-ignore
      // sill, glass, posts; the way in at one end of the front
      const wall = (u0, d0, u1, d1) => { p(u0, 0, d0, u1, 0.95, d1, C.dark, TAILW), p(u0, 0.95, d0 - 0.02, u1, 1.02, d1 + 0.02, C.line, TAILW), p(u0 + 0.02, 1.02, (d0 + d1) / 2 - 0.012, u1 - 0.02, 2.25, (d0 + d1) / 2 + 0.012, [0.3, 0.36, 0.42], { kind: "glass" }), p(u0, 2.25, d0, u1, K.h - 0.02, d1, C.dark, TAILW); }; // prettier-ignore
      S > 0 ? wall(s.a, D - 0.08, g0, D) : wall(g1, D - 0.08, s.b, D);
      for (const u of [s.a, s.b - 0.08]) (p(u, 0, 0.05, u + 0.08, 0.95, D - 0.08, C.dark, TAILW), p(u - 0.02, 0.95, 0.05, u + 0.1, 1.02, D - 0.08, C.line, TAILW), p(u + 0.03, 1.02, 0.1, u + 0.05, 2.25, D - 0.1, [0.3, 0.36, 0.42], { kind: "glass" }), p(u, 2.25, 0.05, u + 0.08, K.h - 0.02, D - 0.08, C.dark, TAILW));
      for (const u of [s.a - 0.02, s.b - 0.08, g0 - 0.05, g1 - 0.05]) p(u, 0, D - 0.09, u + 0.1, K.h - 0.02, D + 0.01, C.steel, TAILW); p(g0, 2.2, D - 0.08, g1, K.h - 0.02, D, C.dark, TAILW); // prettier-ignore
      tailBoard(K, p, m, 1.02);
      p(m - 1.1, 0.78, 0.05, m + 1.1, 0.84, 0.5, C.steel, TAILW); for (const u of [m - 1.08, m + 1.02]) p(u, 0, 0.08, u + 0.06, 0.78, 0.46, C.steel, TAILW); // prettier-ignore
      const c = tailAt(p, m - S * 0.75, 0, 1.25); modelAt(r, "chair", c[0], 0, c[2], s.side), modelAt(r, "mug", ...tailAt(p, m + 0.9, 0.84, 0.3), s.side, { solid: false }), modelAt(r, "radio", ...tailAt(p, m - 0.95, 0.84, 0.12), s.side, { scale: 0.7, solid: false });
      const q = tailAt(p, m, 2.4, 1.3); r.box(q[0] - 0.14, 2.42, q[2] - 0.14, q[0] + 0.14, 2.46, q[2] + 0.14, C.steel, SOFT), r.box(q[0] - 0.01, 2.46, q[2] - 0.01, q[0] + 0.01, K.h, q[2] + 0.01, BLACK, SOFT); const f = r.box(q[0] - 0.08, 2.4, q[2] - 0.08, q[0] + 0.08, 2.42, q[2] + 0.08, [1, 0.8, 0.5], { glow: 0.5, solid: false }); K.light(r.lamp(q[0], 2.35, q[2], { power: 9, reach: 5.5, c: [1, 0.68, 0.34], cone: 150, fill: 0.5, face: f }), { own: true }); // prettier-ignore
    }
    // outside it nothing: a line round it you did not cross, two benches that match
    const mx = (K.x0 + K.x1) / 2, mz = (K.z0 + K.z1) / 2; for (let i = 0; i < 2; i++) { const b = K.along(1.8, 0.5); if (b) lBench(b); } // prettier-ignore
    tailTube(K, mx, mz, 1.8, K.w >= K.d ? 0 : 1, { power: 9, reach: 8 }), tailLitter(r, mx, mz, 1.6, 9, rnd);
  },
});
// the cage: where they walked in a ring, one hour. The paint is gone where the feet went
addTailRoom("l-yard", {
  hulls: ["lockup"], role: "set", slot: { w: [5.5, 14], d: [5.5, 14] }, w: [8, 11], d: [7.5, 10], h: 2.8, holds: ["body", "aside", "person", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILL, mx = (K.x0 + K.x1) / 2, mz = (K.z0 + K.z1) / 2, w = K.w / 2 - 1.45, d = K.d / 2 - 1.45; // prettier-ignore
    // the cage stands in the middle, as big as it can, a way in on two sides that face each other
    const g = 0.6, turn = rnd() < 0.5, line = (x0, z0, x1, z1) => [x0 - 0.12, z0 - 0.12, x1 + 0.12, z1 + 0.12]; // prettier-ignore
    for (let k = 1; k > 0.6; k -= 0.08) {
      const e = w * k, f = d * k, four = [line(mx - e, mz - f, mx + e, mz - f), line(mx - e, mz + f, mx + e, mz + f), line(mx - e, mz - f, mx - e, mz + f), line(mx + e, mz - f, mx + e, mz + f)]; // prettier-ignore
      if (!four.every(q => K.clear(...q))) continue;
      four.forEach(q => K.take(...q)), K.take(mx - 0.4, mz - 0.4, mx + 0.4, mz + 0.4);
      for (const s of [-1, 1]) (tailFence(r, 0, mz + s * f, mx - e, mx + e, 2.5, { gaps: turn ? [[mx + s * e * 0.4 - g, mx + s * e * 0.4 + g]] : [] }), tailFence(r, 1, mx + s * e, mz - f, mz + f, 2.5, { gaps: turn ? [] : [[mz + s * f * 0.4 - g, mz + s * f * 0.4 + g]] }));
      tailCut(mx - e, mx + e, 0.9, (a, b, i) => i && r.box(a - 0.015, 2.5, mz - f, a + 0.015, 2.53, mz + f, C.bar, SOFT)), tailCut(mz - f, mz + f, 0.9, (a, b, i) => i && r.box(mx - e, 2.53, a - 0.015, mx + e, 2.56, a + 0.015, C.bar, SOFT));
      break;
    }
    // the ring worn into the deck: plates, each a bit off
    for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.283, x = mx + Math.cos(a) * w * 0.66, z = mz + Math.sin(a) * d * 0.66, k = 0.14 + 0.08 * rnd(); r.box(x - k * 1.4, 0, z - k, x + k * 1.4, 0.0015 + 0.0004 * (i % 4), z + k, tailDim([0.5, 0.52, 0.54], 0.7 + 0.4 * rnd()), { solid: false, rim: 0, wear: 1, turn: [0, -a - 1.57, 0] }); } // prettier-ignore
    r.box(mx - 0.32, 0, mz - 0.32, mx + 0.32, 0.4, mz + 0.32, C.steel, TAILW), r.box(mx - 0.05, 0.4, mz - 0.05, mx + 0.05, 2.5, mz + 0.05, C.steel, TAILW);
    for (const s of [-1, 1]) r.box(mx + s * 0.3 - 0.06, 2.02, mz - 0.06, mx + s * 0.3 + 0.06, 2.12, mz + 0.06, BLACK, SOFT), r.box(mx + Math.min(0, s * 0.3), 2.06, mz - 0.015, mx + Math.max(0, s * 0.3), 2.09, mz + 0.015, C.steel, SOFT);
    for (let i = 0; i < 2; i++) { const b = K.along(1.7, 0.5); if (b) lBench(b); } // prettier-ignore
    if (rnd() < 0.6) { const q = K.along(1.3, 0.3); if (q) tailBoard(K, q.put, (q.a + q.b) / 2, 1.0); } // prettier-ignore
    tailTwice(K, (s, at, ax) => { const [x, z] = at(0, (ax ? K.w : K.d) * 0.3); tailTube(K, x, z, 1.8, ax, { power: 11, reach: 8, shadow: s < 0 }); });
    tailTube(K, mx, mz + 0.6, 1.4, 0, { power: 13, reach: 9, fail: rnd() < 0.4 ? "stutter" : undefined, failing: 0.3 }); // prettier-ignore
  },
});
// where they ate: tables and stools that are one piece with the floor, in rows. Every bowl has a chain
addTailRoom("l-eat", {
  hulls: ["lockup"], role: "rest", slot: { w: [4, 10], d: [4, 10] }, most: 2, w: [7, 9], d: [5.5, 7], h: 2.7, holds: ["person", "log", "aside", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILL; // prettier-ignore
    for (let i = 0; i < 6; i++) {
      const q = (i ? f => f() : f => tailMust(K, f))(() => K.spot(1.75, 1.6, { mid: i < 2 })); if (!q) break; const { x, z } = q; // prettier-ignore
      r.box(x - 0.7, 0.72, z - 0.36, x + 0.7, 0.77, z + 0.36, C.pale, TAILW), r.box(x - 0.06, 0, z - 0.06, x + 0.06, 0.72, z + 0.06, C.steel, TAILW), r.box(x - 0.6, 0, z - 0.04, x + 0.6, 0.05, z + 0.04, C.steel, TAILS);
      for (const a of [-0.36, 0.36]) for (const b of [-0.6, 0.6]) { r.box(x + a - 0.17, 0.42, z + b - 0.15, x + a + 0.17, 0.46, z + b + 0.15, C.steel, TAILW), r.box(x + a - 0.025, 0.2, z + b * 0.92 - 0.025, x + a + 0.025, 0.42, z + b * 0.92 + 0.025, C.steel, SOFT), r.box(x + a - 0.025, 0.2, z + Math.min(0, b * 0.92), x + a + 0.025, 0.24, z + Math.max(0, b * 0.92), C.steel, SOFT); if (rnd() < 0.75) (r.box(x + a - 0.08, 0.77, z + b * 0.36 - 0.07, x + a + 0.08, 0.83, z + b * 0.36 + 0.07, rnd.pick([TINNY, [0.55, 0.56, 0.55]]), SOFT), r.box(x + a - 0.06, 0.83, z + b * 0.36 - 0.05, x + a + 0.06, 0.832, z + b * 0.36 + 0.05, BLACK, SOFT), r.box(x + a * 0.3, 0.77, z + b * 0.36 - 0.006, x + a, 0.782, z + b * 0.36 + 0.006, RIM, SOFT)); } // prettier-ignore
    }
    const s = K.along(2.4, 0.6); if (s) { const p = s.put, m = (s.a + s.b) / 2; p(s.a, 0, 0.05, s.b, 1.0, 0.55, C.dark, TAILW), p(s.a, 1.0, 0.05, s.b, 1.06, 0.62, C.steel, TAILW), p(m - 0.5, 1.12, 0.036, m + 0.5, 1.75, 0.06, C.steel, TAILS), p(m - 0.44, 1.16, 0.06, m + 0.44, 1.69, 0.066, BLACK, SOFT), p(m - 0.46, 1.45, 0.066, m + 0.46, 1.72, 0.09, C.steel, TAILS); tailCut(s.a + 0.1, m - 0.1, 0.2, (u, v) => p(u, 1.06, 0.2, v - 0.04, 1.06 + 0.1 + 0.2 * rnd(), 0.4, TINNY, SOFT)); } // prettier-ignore
    const w = K.along(0.8, 0.2); if (w) (tailTally(w.put, w.a, 1.7, 65, rnd)); // prettier-ignore
    tailTubeRow(K, { power: 10 });
  },
});
// where the guards slept: twelve lockers, six beds, folded by one hand. One blanket is on the floor
addTailRoom("l-watch", {
  hulls: ["lockup"], role: "rest", slot: { w: [4, 10], d: [4, 10] }, most: 2, w: [6.5, 8.5], d: [5.5, 7.5], h: 2.7, holds: ["person", "body", "log", "kit"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILL, bad = rnd.int(0, 3); // prettier-ignore
    for (let i = 0; i < 4; i++) { const s = K.along(1.05, 2.05); if (!s) break; const p = s.put; for (const y of [0.42, 1.42]) { p(s.a + 0.08, y - 0.05, 0.06, s.b - 0.08, y, 1.96, C.steel, TAILW), p(s.a + 0.11, y, 0.08, s.b - 0.11, y + 0.1, 1.92, [0.44, 0.46, 0.46], TAILC); if (i === bad && y < 1) { const q = tailAt(p, s.b - 0.1, 0, 2.05); void q; } else p(s.a + 0.1, y + 0.1, 0.6, s.b - 0.1, y + 0.13, 1.93, C.blue, TAILC), p(s.a + 0.1, y + 0.13, 0.6, s.b - 0.1, y + 0.145, 0.84, C.pale, TAILC), p(s.a + 0.2, y + 0.1, 0.12, s.b - 0.2, y + 0.19, 0.44, [0.55, 0.56, 0.55], TAILC); } for (const u of [s.a + 0.03, s.b - 0.09]) for (const d of [0.05, 1.92]) p(u, 0, d, u + 0.06, 1.85, d + 0.06, C.steel, TAILW); digits(p, i * 2 + 1, (s.a + s.b) / 2, 2.0, 0.036, 0.12, C.dark, p.dir); } // prettier-ignore
    for (let i = 0; i < 2; i++) { const s = K.along(1.9, 0.6); if (!s) break; const p = s.put; tailCut(s.a, s.b, 0.4, (u, v, j) => { const o = rnd() < 0.25; p(u + 0.005, 0, 0.05, v - 0.005, 1.85, o ? 0.12 : 0.48, C.blue, TAILW); if (o) (p(u + 0.005, 0, 0.12, u + 0.03, 1.85, 0.48, C.blue, TAILW), p(v - 0.03, 0, 0.12, v - 0.005, 1.85, 0.48, C.blue, TAILW), p(u + 0.03, 1.8, 0.12, v - 0.03, 1.85, 0.48, C.blue, TAILS), rnd() < 0.6 && p(u + 0.09, 0.9, 0.2, v - 0.09, 1.6, 0.34, C.dark, TAILC)); else (p(u + 0.03, 0.04, 0.48, v - 0.03, 1.81, 0.488, tailDim(C.blue, 1.25), TAILS), digits(p, j + 1 + i * 6, (u + v) / 2, 1.5, 0.488, 0.09, C.pale, p.dir), p(v - 0.09, 0.95, 0.488, v - 0.06, 1.05, 0.51, RIM, SOFT)); }); } // prettier-ignore
    const t = K.spot(1.5, 1.4); if (t) (tailTable(r, t.x, t.z, 1.1, 0.7, 0.75, C.steel), modelAt(r, "stool", t.x, 0, t.z + 0.45, "N"), [0, 1, 2].forEach(i => r.box(t.x - 0.35 + i * 0.2, 0.75, t.z - 0.1, t.x - 0.24 + i * 0.2, 0.755, t.z + 0.05, [0.6, 0.56, 0.46], { solid: false, turn: [0, rnd() - 0.5, 0] }))); // prettier-ignore
    const f = K.spot(0.9, 0.7); if (f) (r.box(f.x - 0.4, 0, f.z - 0.25, f.x + 0.35, 0.05, f.z + 0.25, C.blue, { ...TAILC, turn: [0, 0.4, 0] }), r.box(f.x - 0.2, 0.05, f.z - 0.2, f.x + 0.25, 0.1, f.z + 0.1, tailDim(C.blue, 1.3), { ...TAILC, turn: [0, 1, 0] })); // prettier-ignore
    tailTubeRow(K, { power: 7 });
    const w = K.along(0.5, 0.3); if (w) K.light(wallLamp(w.put, (w.a + w.b) / 2, 1.6, { size: 1, power: 4, reach: 5, c: [1, 0.66, 0.32], shadow: false }), { own: true }); // prettier-ignore
  },
});
// the arms room: behind a fence, a painted outline for every gun; the outlines hang there still
addTailRoom("l-arms", {
  hulls: ["lockup"], role: "side", slot: { w: [3, 9.5], d: [3, 9.5] }, most: 3, w: [5, 6.5], d: [4.5, 6], h: 2.6, holds: ["thing", "kit", "log", "cut"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILL; // prettier-ignore
    for (let i = 0; i < 3; i++) { const s = (i ? f => f() : f => tailMust(K, f))(() => K.along(1.9, 0.6)); if (!s) break; const p = s.put; p(s.a, 0.5, 0.036, s.b, 2.1, 0.06, C.dark, TAILS), p(s.a, 0.32, 0.05, s.b, 0.5, 0.42, C.steel, TAILW), p(s.a, 1.3, 0.06, s.b, 1.36, 0.16, C.steel, TAILS); for (const u of [s.a + 0.02, s.b - 0.08]) p(u, 0, 0.06, u + 0.06, 0.32, 0.4, C.steel, TAILW); // prettier-ignore
      tailCut(s.a + 0.08, s.b - 0.08, 0.25, (u, v) => { const m = (u + v) / 2, L = (a, b, c, d) => p(m + a, b, 0.06, m + c, d, 0.0615, C.pale, SOFT); L(-0.05, 0.62, -0.044, 1.95), L(0.044, 0.62, 0.05, 1.95), L(-0.044, 0.62, 0.044, 0.626), L(-0.044, 1.944, 0.044, 1.95), L(0.05, 1.05, 0.09, 1.056), L(0.05, 1.18, 0.09, 1.186), L(0.084, 1.056, 0.09, 1.18); if (rnd() < 0.14) (p(m - 0.03, 0.5, 0.17, m + 0.03, 0.95, 0.24, [0.3, 0.2, 0.12], TAILS), p(m - 0.022, 0.95, 0.17, m + 0.022, 1.35, 0.23, [0.16, 0.17, 0.19], TAILS), p(m - 0.012, 1.35, 0.19, m + 0.012, 1.85, 0.214, [0.2, 0.21, 0.23], SOFT)); }); } // prettier-ignore
    const t = K.spot(1.8, 1.0); if (t) { tailTable(r, t.x, t.z, 1.6, 0.75, 0.9, C.steel); for (let i = 0; i < 7; i++) r.box(t.x - 0.6 + i * 0.07, 0.9, t.z - 0.1, t.x - 0.57 + i * 0.07, 0.95, t.z - 0.07, [0.6, 0.44, 0.16], SOFT); r.box(t.x + 0.1, 0.9, t.z - 0.2, t.x + 0.6, 0.91, t.z + 0.15, [0.36, 0.34, 0.3], TAILC), modelAt(r, "tray", t.x + 0.45, 0.91, t.z, "N", { solid: false }); } // prettier-ignore
    for (let i = 0; i < 2; i++) { const c = K.spot(1, 0.6); if (c) (raidCrate(r, c.x, c.z, 0.9, 0.5, 0.45, C.blue, 0, rnd.int(1, 9))); } // prettier-ignore
    tailTubeRow(K, { power: 9 });
  },
});
// what was taken from them: baskets up to the roof, each with a number, and a book that is not there
addTailRoom("l-kept", {
  hulls: ["lockup"], role: "side", slot: { w: [3, 9.5], d: [3, 9.5] }, most: 3, w: [4.5, 6], d: [4.5, 6], h: 2.6, holds: ["thing", "log", "kit", "cut"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILL; // prettier-ignore
    for (let i = 0; i < 4; i++) { const s = (i ? f => f() : f => tailMust(K, f))(() => K.along(rnd.pick([1.9, 1.45]), 0.6)); if (s) lBaskets(K, s); } // prettier-ignore
    const t = K.spot(1.5, 1.1); if (t) { tailTable(r, t.x, t.z, 1.3, 0.75, 0.8, C.steel); r.box(t.x - 0.4, 0.8, t.z - 0.22, t.x + 0.3, 0.86, t.z + 0.2, [0.3, 0.32, 0.3], TAILC); for (let i = 0; i < 6; i++) r.box(t.x - 0.5 + rnd(), 0.86, t.z - 0.15 + 0.3 * rnd(), t.x - 0.45 + rnd() * 0.02 + 0.5 * rnd(), 0.88, t.z + 0.2, rnd.pick([TINNY, [0.55, 0.4, 0.15], [0.4, 0.14, 0.1]]), SOFT); } // prettier-ignore
    const f = K.spot(0.8, 0.6); if (f) tailLitter(r, f.x, f.z, 0.7, 12, rnd, TAIL_COLS);
    tailTubeRow(K, { power: 9 });
  },
});
// the quiet box: padded, one lamp behind a grid, a ring in the floor. The scratches start at the height of a hand
addTailRoom("l-still", {
  hulls: ["lockup"], role: "side", slot: { w: [3, 4.5], d: [3, 4.5] }, most: 1, w: [3, 4], d: [3, 4], h: 2.6, holds: ["thing", "body", "log"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = [0.4, 0.38, 0.33], mx = (K.x0 + K.x1) / 2, mz = (K.z0 + K.z1) / 2; // prettier-ignore
    for (const s of ["N", "S", "W", "E"]) { const p = K.wall[s], ns = s === "N" || s === "S", [a, b] = ns ? [K.x0 + 0.1, K.x1 - 0.1] : [K.z0 + 0.1, K.z1 - 0.1]; for (let v = 0.12; v < 1.9; v += 0.52) tailCut(a, b, 0.55, (u, w) => { if (K.doors.some(d => d.side === s && w > d.at - d.w / 2 - 0.2 && u < d.at + d.w / 2 + 0.2) || rnd() < 0.05) return; p(u + 0.01, v, 0.03, w - 0.01, v + 0.5, 0.085, tailDim(C, 0.85 + 0.25 * rnd()), TAILC), p(u + 0.06, v + 0.05, 0.085, w - 0.06, v + 0.45, 0.1, tailDim(C, 0.95 + 0.2 * rnd()), TAILC); if (rnd() < 0.16 && v > 0.5 && v < 1.4) for (let i = 0; i < 4; i++) p(u + 0.16 + i * 0.05, v + 0.12, 0.1, u + 0.17 + i * 0.05, v + 0.3 + 0.1 * rnd(), 0.102, [0.75, 0.72, 0.62], SOFT); }); } // prettier-ignore
    r.box(mx - 0.14, 0, mz - 0.14, mx + 0.14, 0.02, mz + 0.14, TAILL.steel, TAILS), r.box(mx - 0.06, 0.02, mz - 0.012, mx + 0.06, 0.12, mz + 0.012, RIM, SOFT), r.box(mx - 0.035, 0.02, mz - 0.013, mx + 0.035, 0.09, mz + 0.013, BLACK, SOFT);
    const b = K.along(0.7, 0.5); if (b) { const [x, z] = tailMid(b, 0.35); modelAt(r, "bucket", x, 0, z, b.side); } // prettier-ignore
    const face = r.box(mx - 0.16, K.h - 0.05, mz - 0.16, mx + 0.16, K.h - 0.02, mz + 0.16, [0.95, 0.98, 1], { glow: 0.5, solid: false }); for (let i = -2; i < 3; i++) r.box(mx - 0.2, K.h - 0.1, mz + i * 0.08 - 0.008, mx + 0.2, K.h - 0.08, mz + i * 0.08 + 0.008, BLACK, { solid: false }); K.light(r.lamp(mx, K.h - 0.14, mz, { power: 8, reach: 5, c: TAIL_HARD, pure: true, cone: 120, fill: 0.3, face })); // prettier-ignore
  },
});
// the bridge: two helms, side by side, two of every dial; they had to turn together. One seat is cut open
addTailRoom("l-helm", {
  hulls: ["lockup"], role: "goal", slot: { w: [5.5, 13], d: [5.5, 13] }, w: [7, 8.5], d: [6.5, 7.5], h: 2.8, holds: ["person", "log", "thing", "cut"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILL, s = tailMust(K, () => K.along(5, 2.3, { far: true })); // prettier-ignore
    if (s) {
      const p = s.put, m = (s.a + s.b) / 2; // prettier-ignore
      p(s.a, 0.95, 0.036, s.b, 2.2, 0.06, C.dark, TAILS); tailCut(s.a + 0.1, s.b - 0.1, 1.2, (u, v) => { p(u + 0.03, 1.02, 0.06, v - 0.03, 2.12, 0.064, [0.012, 0.018, 0.035], { solid: false, rim: 0, wet: 0.7 }); for (let i = 0; i < 7; i++) { const x = lerp(u + 0.08, v - 0.08, rnd()), y = 1.1 + 0.95 * rnd(); p(x, y, 0.064, x + 0.012, y + 0.012, 0.066, [0.7, 0.8, 1], { glow: 0.3, solid: false }); } }); // prettier-ignore
      for (const g of [-1, 1]) {
        const u = m + g * 1.25, B = (a, v0, d0, b, v1, d1, c, o) => p(u + Math.min(g * a, g * b), v0, d0, u + Math.max(g * a, g * b), v1, d1, c, o); // prettier-ignore
        B(-0.95, 0, 0.15, 0.95, 0.72, 0.75, C.dark, TAILW), B(-1, 0.72, 0.1, 1, 0.8, 0.9, C.steel, TAILW);
        for (let i = 0; i < 4; i++) (B(-0.8 + i * 0.4, 0.8, 0.12, -0.52 + i * 0.4, 1.0, 0.2, C.pale, TAILS), B(-0.76 + i * 0.4, 0.83, 0.2, -0.56 + i * 0.4, 0.97, 0.204, i === 1 ? [0.95, 0.5, 0.18] : [0.1, 0.13, 0.16], i === 1 ? { glow: 0.35, solid: false } : SOFT));
        for (let i = 0; i < 10; i++) B(-0.8 + i * 0.16, 0.8, 0.34, -0.76 + i * 0.16, 0.84 + 0.03 * (i % 2), 0.38, i % 3 ? C.line : C.pale, SOFT);
        // the half wheel and the chair
        B(-0.02, 0.8, 0.62, 0.02, 1.06, 0.66, C.steel, TAILS), B(-0.2, 1.04, 0.62, 0.2, 1.08, 0.66, C.dark, SOFT), B(-0.2, 0.98, 0.62, -0.17, 1.14, 0.66, C.dark, SOFT), B(0.17, 0.98, 0.62, 0.2, 1.14, 0.66, C.dark, SOFT);
        B(-0.05, 0, 1.42, 0.05, 0.4, 1.52, C.steel, TAILW), B(-0.28, 0.4, 1.2, 0.28, 0.5, 1.74, g > 0 ? C.blue : [0.36, 0.18, 0.13], TAILC), B(-0.27, 0.5, 1.68, 0.27, 1.2, 1.8, g > 0 ? C.blue : [0.36, 0.18, 0.13], TAILC); g < 0 && B(-0.1, 0.62, 1.676, 0.14, 0.95, 1.68, [0.62, 0.58, 0.44], { ...TAILC, turn: spin(p, 0.5) }); // prettier-ignore
        const [x, y, z] = tailAt(p, u, 1.25, 0.6); K.light(r.lamp(x, y, z, { power: 3.4, reach: 4.4, c: g > 0 ? [0.62, 0.82, 1] : [1, 0.55, 0.22], pure: g > 0, cone: 180, fill: 0.6, shadow: false }), { own: true }).bare = true;
      }
      if (K.plan.doors.some(d => d.kind === "gate")) { const q = K.along(1.35, 0.35); if (q) tailBoard(K, q.put, (q.a + q.b) / 2, 1.0); } // prettier-ignore
    }
    for (let i = 0; i < 2; i++) { const t = K.spot(1.3, 0.9); if (t) { tailTable(r, t.x, t.z, 1.1, 0.7, 0.86, C.steel), r.box(t.x - 0.42, 0.86, t.z - 0.26, t.x + 0.4, 0.863, t.z + 0.26, [0.5, 0.5, 0.42], SOFT); for (let j = 0; j < 5; j++) r.box(t.x - 0.3 + j * 0.13, 0.863, t.z - 0.2 + 0.3 * rnd(), t.x - 0.28 + j * 0.13, 0.875, t.z - 0.18 + 0.3 * rnd() * 0 + 0.31 * rnd(), i ? C.line : C.blue, SOFT); } } // prettier-ignore
    for (let i = 0; i < 3; i++) { const b = K.along(1.1, 0.6); if (b) tailCut(b.a, b.b, 0.55, (u, v) => { b.put(u + 0.01, 0, 0.05, v - 0.01, 1.5, 0.5, C.steel, TAILW); for (const y of [0.08, 0.55, 1.02]) (b.put(u + 0.04, y, 0.5, v - 0.04, y + 0.42, 0.508, C.pale, TAILS), b.put((u + v) / 2 - 0.07, y + 0.28, 0.508, (u + v) / 2 + 0.07, y + 0.31, 0.53, C.dark, SOFT)); }); } // prettier-ignore
    tailTubeRow(K, { power: 8 });
  },
});

// what stands in for more than one role: the same kind, asked for otherwise by the plan
addTailRoom("l-cells-side", { ...TAIL.rooms["l-cells"], role: "side", slot: { w: [3.5, 14], d: [3.5, 14] }, most: 4 });
addTailRoom("l-cells-rest", { ...TAIL.rooms["l-cells"], role: "rest", slot: { w: [5, 14], d: [5, 14] }, most: 2 });
addTailRoom("l-yard-heart", { ...TAIL.rooms["l-yard"], role: "heart", slot: { w: [6.5, 14], d: [6.5, 14] }, most: 1 });

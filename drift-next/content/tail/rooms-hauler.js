// ===== rooms of the hauler: everything here was made for cargo, and people lived in what was left over =====
// Its one thing: cargo on rails (tailRail). A crate hangs a hand over the deck; you push it, it runs until something stops it: cover that goes with you, a plug, and a hammer

// ---------- the rail ----------
// a rail under the roof along `ax` (0: x, 2: z) at `line`, from a to b, with crates hanging at the spots `at`. y: how high the rail is. o.size [along, across, high], o.kind "crate" | "cage" | "slab"
function tailRail(K, ax, line, a, b, at, o = {}) {
  const r = K.r,
    y = o.y || Math.min(K.h - 0.55, 3.6),
    H = TAILH,
    box = (u0, v0, d0, u1, v1, d1, c, q) => (ax ? r.box(line + d0, v0, u0, line + d1, v1, u1, c, q) : r.box(u0, v0, line + d0, u1, v1, line + d1, c, q)),
    R = { ax, line, a, b, y, cars: [] };
  // the rail itself: a web, two flanges, hangers to the roof, a stop at each end
  box(a, y, -0.035, b, y + 0.2, 0.035, H.iron, TAILS), box(a, y - 0.03, -0.1, b, y, 0.1, tailDim(H.yellow, 0.8), TAILS), box(a, y + 0.2, -0.1, b, y + 0.23, 0.1, H.iron, TAILS);
  tailCut(a + 0.2, b - 0.2, 2.4, (p, q, i, n) => (box(p - 0.04, y + 0.2, -0.04, p + 0.04, K.h, 0.04, H.rib, TAILS), i === n - 1 && box(q - 0.04, y + 0.2, -0.04, q + 0.04, K.h, 0.04, H.rib, TAILS)));
  for (const u of [a, b - 0.08]) box(u, y - 0.2, -0.13, u + 0.08, y + 0.02, 0.13, [0.5, 0.16, 0.1], TAILS);
  // two scuffed lines on the deck under it, where years of crates went by
  for (const d of [-0.62, 0.62]) box(a, 0, d - 0.03, b, 0.004, d + 0.03, tailDim(H.yellow, 0.7), { wear: 1, solid: false, rim: 0 });
  at.forEach((u, i) => {
    const [l, w, h] = o.size || [1.5, 1.25, 1.55],
      kind = Array.isArray(o.kind) ? o.kind[i % o.kind.length] : o.kind || "crate",
      m = new Mover("cargo", r, ax ? [line, 0, u] : [u, 0, line]),
      q = (u0, v0, d0, u1, v1, d1, c, p) => (ax ? m.box(d0, v0, u0, d1, v1, u1, c, p) : m.box(u0, v0, d0, u1, v1, d1, c, p)),
      c = o.c ? (Array.isArray(o.c[0]) ? o.c[i % o.c.length] : o.c) : K.rnd.pick([H.blue, H.sand, H.green, H.rust]),
      f = 0.16; // (so high over the deck)
    if (kind === "cage") {
      q(-l / 2, f, -w / 2, l / 2, f + 0.08, w / 2, H.iron, TAILW);
      for (const v of [0.6, h]) for (const d of [-w / 2, w / 2 - 0.05]) q(-l / 2, f + v - 0.05, d, l / 2, f + v, d + 0.05, H.iron, TAILW); // prettier-ignore
      tailCut(-l / 2, l / 2, 0.21, (p, t, j) => [-w / 2, w / 2 - 0.035].forEach(d => q(p, f, d, p + 0.035, f + h, d + 0.035, H.iron, TAILW)));
      tailCut(-w / 2, w / 2, 0.21, (p, t) => [-l / 2, l / 2 - 0.035].forEach(d => q(d, f, p, d + 0.035, f + h, p + 0.035, H.iron, TAILW)));
      for (let j = 0; j < 5; j++) q(-l * 0.4 + j * l * 0.16, f + 0.08, -w * 0.3 + 0.1 * (j % 3), -l * 0.4 + j * l * 0.16 + 0.22, f + 0.3 + 0.12 * (j % 2), w * 0.1 + 0.1 * (j % 3), [c, H.sand, H.rust][j % 3], TAILS);
    } else {
      q(-l / 2 + 0.03, f + 0.03, -w / 2 + 0.03, l / 2 - 0.03, f + h - 0.03, w / 2 - 0.03, c, TAILW);
      for (const s of [-l / 2, l / 2 - 0.1]) for (const d of [-w / 2, w / 2 - 0.1]) q(s, f, d, s + 0.1, f + h, d + 0.1, H.iron, TAILW); // prettier-ignore
      for (const v of [0, h - 0.1]) for (const d of [-w / 2, w / 2 - 0.09]) q(-l / 2 + 0.1, f + v, d, l / 2 - 0.1, f + v + 0.1, d + 0.09, H.iron, TAILS); // prettier-ignore
      for (const v of [0, h - 0.1]) for (const s of [-l / 2, l / 2 - 0.09]) q(s, f + v, -w / 2 + 0.1, s + 0.09, f + v + 0.1, w / 2 - 0.1, H.iron, TAILS); // prettier-ignore
      tailCut(-l / 2 + 0.1, l / 2 - 0.1, 0.36, (p, t, j) => j && [-1, 1].forEach(s => q(p - 0.03, f + 0.1, s * (w / 2 - 0.03) - 0.02, p + 0.03, f + h - 0.1, s * (w / 2 - 0.03) + 0.02, tailDim(c, 1.2), TAILS)));
      // where hands went: a bar at each end, worn bright
      for (const s of [-1, 1]) (q(s * (l / 2 + 0.05) - 0.015, f + 0.88, -0.32, s * (l / 2 + 0.05) + 0.015, f + 0.92, 0.32, 13, TAILS), [-0.3, 0.27].forEach(d => q(s * (l / 2 + 0.02) - 0.04, f + 0.87, d, s * (l / 2 + 0.02) + 0.04, f + 0.93, d + 0.03, 15, SOFT)));
    }
    // the hook, the chains, the trolley on the rail
    for (const s of [-1, 1]) for (const d of [-1, 1]) cable(ax ? { box: (...e) => m.box(...e) } : m, ax ? [d * w * 0.36, f + h - 0.02, s * l * 0.38] : [s * l * 0.38, f + h - 0.02, d * w * 0.36], [0, y - 0.32, 0], 0, [0.32, 0.29, 0.28], 0.016); // prettier-ignore
    q(-0.07, y - 0.4, -0.05, 0.07, y - 0.2, 0.05, H.yellow, TAILS), q(-0.2, y - 0.2, -0.13, 0.2, y - 0.05, 0.13, H.iron, TAILS);
    for (const s of [-0.13, 0.13]) for (const d of [-1, 1]) q(s - 0.05, y - 0.05, d * 0.07 - 0.02, s + 0.05, y + 0.06, d * 0.07 + 0.02, WORN, SOFT);
    Object.assign(m, { u, v: 0, half: l / 2, wide: w / 2, rail: R, sway: 0 });
    K.mover(m), R.cars.push(m);
    const axis = ax ? 2 : 0,
      side = () => Math.sign((ax ? BODY.z : BODY.x) - m.u) || 1,
      by = () => Math.abs((ax ? BODY.x : BODY.z) - line) < w / 2 + 0.25; // (you push from its end, not from its flank)
    K.use({
      at: () => { const p = [m.at[0], 1.05, m.at[2]]; p[axis] += side() * (l / 2); return p; }, // prettier-ignore
      near: 1.8,
      say: () => (by() && Math.abs(m.v) < 0.8 ? "Push" : ""),
      touch: () => { const s = side(), n = [0, 0, 0]; n[axis] = s; return { at: () => { const p = [m.at[0], f + 0.9, m.at[2]]; p[axis] += s * (l / 2 + 0.05); return p; }, n, form: "flat", hold: 0.45 }; }, // prettier-ignore
      go: () => { m.v = -side() * 2.7; m.pushed = true; sfx("roll" in SFX ? "roll" : "rattle", m.at, 0.8); tailLoud(m.at[0], m.at[2], 7); }, // prettier-ignore
    });
    tailRailSet(m);
  });
  for (const m of R.cars) (m.stop = tailStopper(K)), tailRailStop(m);
  K.tick(dt => tailRailTick(R, dt, K));
  return R;
}
// put a hanging crate where it is: it sways a finger's width as it stops
function tailRailSet(m) {
  const k = m.rail.ax ? 2 : 0;
  m.at[k] = m.u;
  m.at[1] = 0.012 * Math.abs(Math.sin(m.sway * 9)) * Math.min(1, m.sway);
}
// where it hangs, the others go round it
const tailRailStop = m => { const [a, b] = m.rail.ax ? [m.wide, m.half] : [m.half, m.wide]; m.stop.set([m.at[0] - a, 0, m.at[2] - b, m.at[0] + a, 1.6, m.at[2] + b]); }; // prettier-ignore
// crates that were pushed run on, knock on the next one, throw down who stands in the way, and break what is weak at the end
function tailRailTick(R, dt, K) {
  for (const m of R.cars) {
    if (m.sway > 0) ((m.sway = Math.max(0, m.sway - dt)), tailRailSet(m));
    if (!m.v) continue;
    const dir = Math.sign(m.v),
      was = m.u,
      hit = (hard, d) => {
        const speed = Math.abs(m.v);
        if (speed > 0.5) (sfx(speed > 1.6 ? "slam" : "clank", m.at, Math.min(1, speed / 3)), tailLoud(m.at[0], m.at[2], 5 + speed * 4)), (m.sway = 1);
        m.v = 0;
        if (hard && speed > 1.3 && m.pushed) tailRailBreak(R, m, dir, K);
      };
    m.v -= dir * Math.min(Math.abs(m.v), dt * 0.42);
    m.u += m.v * dt;
    // you, if you stand before it: it stops against you, softly
    const bu = R.ax ? BODY.z : BODY.x, bd = Math.abs((R.ax ? BODY.x : BODY.z) - R.line); // prettier-ignore
    if (bd < m.wide + 0.24 && (bu - m.u) * dir > 0 && Math.abs(bu - m.u) < m.half + 0.3) ((m.u = was), (m.v = 0), (m.sway = 0.5));
    for (const f of typeof FOES === "object" ? FOES.list : []) {
      if (f.dead || f.off || Math.abs(m.v) < 0.7) continue;
      const fu = R.ax ? f.p.z : f.p.x, fd = Math.abs((R.ax ? f.p.x : f.p.z) - R.line); // prettier-ignore
      if (fd > m.wide + 0.3 || (fu - m.u) * dir < 0 || Math.abs(fu - m.u) > m.half + 0.4) continue;
      vset(FA, R.ax ? 0 : dir, 0, R.ax ? dir : 0);
      if (typeof foeHit === "function" && f.hp !== undefined && Math.abs(m.v) > 1.5) f.hp = Math.max(1, f.hp - 2);
      foeFall(f, FA, 2.6, false);
      sfx("maul", m.at, 0.8), (m.v *= 0.6);
    }
    for (const n of R.cars) if (n !== m && (n.u - m.u) * dir > 0 && Math.abs(n.u - m.u) < n.half + m.half + 0.12) { m.u = n.u - dir * (n.half + m.half + 0.12); const v = m.v; hit(false); n.v = v * 0.8; n.pushed = true; } // prettier-ignore
    if (m.u < R.a + m.half + 0.1) ((m.u = R.a + m.half + 0.1), hit(true));
    if (m.u > R.b - m.half - 0.1) ((m.u = R.b - m.half - 0.1), hit(true));
    tailRailSet(m);
    if (!m.v) {
      tailRailStop(m);
      m.pushed = false;
    }
  }
}
// the end of the rail: a door that is jammed there gives way to the blow
function tailRailBreak(R, m, dir, K) {
  const x = R.ax ? R.line : dir < 0 ? R.a : R.b, z = R.ax ? (dir < 0 ? R.a : R.b) : R.line; // prettier-ignore
  for (const d of K.doors) {
    if (len2(d.x - x, d.z - z) > 1.9 || !d.door.lock || (d.door.lock.by !== "jam" && d.door.lock.other !== "force")) continue;
    if (typeof tailOpen === "function") tailOpen(d.door.id);
    sfx("blast", [d.x, 1, d.z], 0.8);
    for (let i = 0; i < 10; i++) fxSpark(d.x, 0.4 + i * 0.15, d.z, (Math.random() - 0.5) * 3, 2, (Math.random() - 0.5) * 3, 3, 0.5);
    tailEmit("hammer", { door: d.door.id });
  }
}
// the best line for a rail in this room: along its longer side, one that no door's way crosses at the end, or right at a jammed door. Returns { ax, line, a, b }
function tailRailLine(K, wide = 1.4) {
  const jam = K.doors.find(d => d.door.lock && (d.door.lock.by === "jam" || d.door.lock.other === "force")),
    ax = jam ? (jam.side === "N" || jam.side === "S" ? 2 : 0) : K.w >= K.d ? 0 : 2,
    [a, b, p, q] = ax ? [K.z0, K.z1, K.x0, K.x1] : [K.x0, K.x1, K.z0, K.z1];
  if (jam) return { ax, line: clamp(ax ? jam.x : jam.z, p + 1, q - 1), a: a + 0.35, b: b - 0.35 };
  return { ax, line: Math.round(lerp(p + wide, q - wide, K.rnd.pick([0.25, 0.5, 0.75])) * 2) / 2, a: a + 0.35, b: b - 0.35 };
}

// ---------- pieces ----------
// a shipping box as big as a room, its end doors open (o.open: you can go in) or shut. Along x (ax 0) or z, its corner at x, z; l long, w wide, h high
function tailContainer(K, x, z, l, w, h, ax, c, o = {}) {
  const r = K.r, t = 0.06, y = o.y || 0, // prettier-ignore
    b = (u0, v0, d0, u1, v1, d1, col, q = TAILW) => (ax ? r.box(x + d0, y + v0, z + u0, x + d1, y + v1, z + u1, col, q) : r.box(x + u0, y + v0, z + d0, x + u1, y + v1, z + d1, col, q)),
    F = TAILH.iron;
  b(0, 0, 0, l, 0.1, w, F), b(0, h - 0.06, 0, l, h, w, tailDim(c, 0.7));
  for (const d of [0, w - t]) (b(0, 0.1, d, l, h - 0.06, d + t, c), tailCut(0.12, l - 0.12, 0.3, (p, q) => b(p + 0.05, 0.16, d ? w : -0.03, q - 0.05, h - 0.12, d ? w + 0.03 : 0, tailDim(c, 1.15), TAILS))); // prettier-ignore
  b(0, 0.1, t, t, h - 0.06, w - t, c);
  for (const u of [-0.04, l - 0.08]) for (const d of [-0.05, w - 0.07]) b(u, 0, d, u + 0.12, h + 0.02, d + 0.12, F); // prettier-ignore
  if (o.open) {
    // one leaf stands wide, the other is gone or half shut
    b(l + 0.02, 0.1, -0.02 - 0, l + 0.02 + w * 0.48, h - 0.08, 0.04, tailDim(c, 0.9));
    b(0.12, 0.101, t, l - 0.1, 0.106, w - t, [0.22, 0.17, 0.14], { kind: "cloth", solid: false });
  } else {
    b(l - t, 0.1, t, l, h - 0.06, w - t, tailDim(c, 0.9));
    for (const d of [w * 0.25, w * 0.4, w * 0.6, w * 0.75]) b(l, 0.14, d - 0.018, l + 0.035, h - 0.1, d + 0.018, WORN, SOFT);
    b(l, 0.1, w / 2 - 0.012, l + 0.01, h - 0.06, w / 2 + 0.012, BLACK, SOFT);
    if (o.n !== undefined) digits((u0, v0, d0, u1, v1, d1, col, q) => b(l + d0, v0, w / 2 + u0, l + d1, v1, w / 2 + u1, col, q), o.n, 0, h * 0.62, 0.04, 0.3, [0.85, 0.72, 0.5], ax ? 1 : -1);
  }
}
// sacks in a heap, each a soft lump
function tailSacks(r, x, z, w, d, n, rnd, c = [0.44, 0.37, 0.27], y = 0) {
  for (let i = 0; i < n; i++) {
    const lay = Math.floor(i / Math.max(2, Math.ceil(n / 2))), a = x + (rnd() - 0.5) * (w - 0.5) * (1 - lay * 0.3), b = z + (rnd() - 0.5) * (d - 0.35) * (1 - lay * 0.3), k = tailDim(c, 0.75 + 0.5 * rnd()); // prettier-ignore
    r.box(a - 0.3, y + lay * 0.2, b - 0.19, a + 0.3, y + 0.21 + lay * 0.2, b + 0.19, k, { kind: "cloth", wear: 1, solid: !lay, turn: [0, rnd() * 3, 0] });
    r.box(a - 0.24, y + 0.21 + lay * 0.2, b - 0.13, a + 0.24, y + 0.25 + lay * 0.2, b + 0.13, k, { ...TAILC, turn: [0, rnd() * 3, 0] });
  }
}

// ---------- the rooms ----------
// the cargo lock: where everything came in and was weighed. A great scale in the floor, the needle still up
addTailRoom("h-scale", {
  hulls: ["hauler"], role: "entry", slot: { w: [4, 9], d: [4, 9] }, w: [5.5, 9], d: [5.5, 8], h: 3.4, holds: ["thing", "log", "aside", "kit"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, s = K.spot(2.5, 2.5), H = TAILH; // prettier-ignore
    if (s) {
      // (you walk over it: flat, a finger high)
      r.box(s.x - 1.25, 0, s.z - 1.25, s.x + 1.25, 0.035, s.z + 1.25, H.yellow, { kind: "hazard", wear: 1, solid: false }), r.box(s.x - 1.1, 0, s.z - 1.1, s.x + 1.1, 0.045, s.z + 1.1, H.iron, { kind: "deck", wear: 1, solid: false });
      const q = K.along(1.0, 0.5);
      if (q) { const u = (q.a + q.b) / 2; q.put(u - 0.42, 0, 0.05, u + 0.42, 1.2, 0.4, H.green, TAILW), q.put(u - 0.48, 1.2, 0.04, u + 0.48, 2.1, 0.34, H.iron, TAILW), q.put(u - 0.4, 1.28, 0.34, u + 0.4, 2.02, 0.35, [0.72, 0.66, 0.5], SOFT); for (let i = 0; i < 9; i++) q.put(u - 0.32 + i * 0.075, 1.84, 0.35, u - 0.31 + i * 0.075, 1.92, 0.353, BLACK, SOFT); q.put(u - 0.008, 1.38, 0.353, u + 0.008, 1.86, 0.362, [0.6, 0.12, 0.07], { solid: false, turn: spin(q.put, rnd.pick([0.6, -0.55, 0.9])) }), digits(q.put, rnd.int(210, 980), u, 1.31, 0.352, 0.13, [0.2, 0.12, 0.09], q.put.dir); } // prettier-ignore
      const hung = rnd() < 0.55;
      if (hung) { const L = tailRailLine(K); tailRail(K, L.ax, L.line, L.a, L.b, [lerp(L.a, L.b, 0.3 + 0.4 * rnd())]); } // prettier-ignore
      else raidCrate(r, s.x - 0.7, s.z - 0.6, 1.3, 1.2, 1.1, H.blue, 0.045, rnd.int(10, 99));
    }
    tailReserve(K);
    for (let i = 0; i < 2 + rnd.int(0, 2); i++) { const [w, d, h] = rnd.pick([[1.2, 1, 1], [1, 1, 1.4], [1.5, 1, 0.8]]), q = K.along(w + 0.1, d + 0.15); if (q) { const m = tailMid(q, d / 2 + 0.14), ns = q.side === "N" || q.side === "S"; raidCrate(r, m[0] - (ns ? w : d) / 2, m[1] - (ns ? d : w) / 2, ns ? w : d, ns ? d : w, h, rnd.pick([H.blue, H.sand, H.green, H.rust]), 0, rnd() < 0.4 ? rnd.int(10, 99) : undefined); } } // prettier-ignore
    const g = K.along(1.6, 0.45);
    if (g) { modelAt(r, "hooks", ...((m) => [m[0], 1.75, m[1]])(tailMid(g, 0.05)), g.side), modelAt(r, "boots", ...((m) => [m[0], 0, m[1]])(tailMid(g, 0.12)), g.side); } // prettier-ignore
    tailHang(K, K.x0 + K.w * 0.4, K.z0 + K.d * 0.5, 2.6, { size: 0.36, power: 15, reach: 9, fail: "dip", failing: 0.3 });
  },
});
// the spine: one long way from end to end, numbers of the bays on the ribs, a hand cart that was left where it stopped
addTailRoom("h-spine", {
  hulls: ["hauler"], role: "way", slot: { w: [1.5, 24], d: [1.5, 24] }, w: [10, 16], d: [3, 3.5], h: 3, most: 8, straight: true, holds: ["body", "aside", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, long = K.w > K.d, H = TAILH, l = long ? K.w : K.d, [n, s] = long ? [K.wall.N, K.wall.S] : [K.wall.W, K.wall.E], a = long ? K.x0 : K.z0, mid = long ? (K.z0 + K.z1) / 2 : (K.x0 + K.x1) / 2, at = u => (long ? [u, mid] : [mid, u]); // prettier-ignore
    // the belt overhead that carried small things to the bridge, and one that carried them back
    for (const d of [-0.42, 0.18]) { const q = [[a + 0.1, d], [a + l - 0.1, d + 0.24]]; long ? r.box(q[0][0], 2.52, mid + d, q[1][0], 2.56, mid + d + 0.26, [0.2, 0.17, 0.16], { kind: "rubber", solid: false }) : r.box(mid + d, 2.52, q[0][0], mid + d + 0.26, 2.56, q[1][0], [0.2, 0.17, 0.16], { kind: "rubber", solid: false }); } // prettier-ignore
    tailCut(a, a + l, 2.4, (p, q) => { const m = (p + q) / 2; long ? r.box(m - 0.05, 2.45, mid - 0.55, m + 0.05, 2.52, mid + 0.55, H.iron, TAILS) : r.box(mid - 0.55, 2.45, m - 0.05, mid + 0.55, 2.52, m + 0.05, H.iron, TAILS); for (const d of [-0.52, 0.48]) long ? r.box(m - 0.02, 2.52, mid + d, m + 0.02, K.h, mid + d + 0.04, H.iron, TAILS) : r.box(mid + d, 2.52, m - 0.02, mid + d + 0.04, K.h, m + 0.02, H.iron, TAILS); }); // prettier-ignore
    // bay numbers, painted large
    const first = rnd.int(1, 40);
    tailCut(a, a + l, 5, (p, q, i) => { const u = (p + q) / 2 + 0.6; for (const put of [n, s]) if (!K.doors.some(d => d.side === put.side && Math.abs(d.at - u) < 1.5)) (put(u - 0.42, 1.45, 0.05, u + 0.42, 2.05, 0.062, tailDim(H.yellow, 0.75), { wear: 1, solid: false }), digits(put, first + i, u, 1.53, 0.062, 0.44, [0.12, 0.09, 0.09], put.dir)); }); // prettier-ignore
    tailCut(a, a + l, 4.5, (p, q, i, c) => { const [x, z] = at((p + q) / 2); for (const e of [-0.2, 0.2]) r.box(x + (long ? e : 0) - 0.012, 2.46, z + (long ? 0 : e) - 0.012, x + (long ? e : 0) + 0.012, K.h, z + (long ? 0 : e) + 0.012, H.iron, TAILS); K.light(ceilingLamp(r, x, z, 2.5, { w: 0.6, d: 0.3, power: 9, reach: 8, fill: 0.3, c: K.pal.lamp, dead: c > 2 && i === c - 1 && rnd() < 0.7, fail: "stutter", failing: 0.2 + 0.3 * rnd(), shadow: i < 2 })); }); // prettier-ignore
    tailReserve(K);
    // what stands in it: the cart, a crate that never got there, sacks used as a wall
    const cart = K.spot(long ? 1.9 : 1, long ? 1 : 1.9);
    if (cart) { const [w, d] = long ? [1.8, 0.85] : [0.85, 1.8], x = cart.x - w / 2, z = cart.z - d / 2; r.box(x, 0.22, z, x + w, 0.3, z + d, H.iron, TAILW); for (const [u, v] of [[0.08, 0.06], [w - 0.2, 0.06], [0.08, d - 0.18], [w - 0.2, d - 0.18]]) r.box(x + u, 0, z + v, x + u + 0.13, 0.22, z + v + 0.13, BLACK, TAILS); const e = rnd() < 0.5 ? 0 : 1; long ? r.box(x + (e ? w : -0.04), 0.3, z + 0.05, x + (e ? w + 0.04 : 0), 1.0, z + d - 0.05, H.yellow, TAILS) : r.box(x + 0.05, 0.3, z + (e ? d : -0.04), x + w - 0.05, 1.0, z + (e ? d + 0.04 : 0), H.yellow, TAILS); rnd() < 0.6 ? raidCrate(r, cart.x - 0.4, cart.z - 0.4, 0.8, 0.8, 0.7, H.sand, 0.3) : (tailSacks(r, cart.x, cart.z, long ? 1.4 : 0.7, long ? 0.7 : 1.4, 4, rnd, undefined, 0.3)); } // prettier-ignore
    for (let i = 0; i < l / 5; i++) { const q = K.along(1.1, 0.8); if (q) { const m = tailMid(q, 0.5); rnd() < 0.5 ? raidCrate(r, m[0] - 0.45, m[1] - 0.35, 0.9, 0.7, 0.75 + 0.4 * rnd(), rnd.pick([H.blue, H.rust, H.green])) : tailSacks(r, m[0], m[1], 0.9, 0.6, 5, rnd); } } // prettier-ignore
    footDirt(r, ...at(a + 0.6), ...at(a + l - 0.6), 0, Math.round(l * 1.2));
  },
});
// the bend where the mains cross: pipes as thick as a man, warm once. You walk between them, and under
addTailRoom("h-mains", {
  hulls: ["hauler"], role: "way", slot: { w: [4.5, 9], d: [4.5, 9] }, w: [6, 8], d: [5, 6], h: 3, most: 1, holds: ["body", "kit"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, H = TAILH; // prettier-ignore
    for (let i = 0; i < 3; i++) {
      const long = i < 2, z = lerp(K.z0, K.z1, 0.2 + 0.3 * i) + 0.2, x = lerp(K.x0, K.x1, 0.3 + 0.35 * rnd()), k = 0.2 + 0.07 * i, y = K.h - 0.35 - i * 0.12; // prettier-ignore
      long ? pipe(r, [K.x0, y, z], [K.x1, y, z], k, i ? H.rust : [0.36, 0.34, 0.33], { joints: 1.7 }) : pipe(r, [x, y - 0.35, K.z0], [x, y - 0.35, K.z1], k, H.green, { joints: 1.5 });
    }
    // two that come down to the deck: cover, and one weeps steam
    for (let i = 0; i < 3; i++) {
      const s = K.spot(0.9, 0.9);
      if (!s) continue;
      pipe(r, [s.x, 0.25, s.z], [s.x, K.h - 0.2, s.z], 0.27, i ? H.rust : [0.36, 0.34, 0.33], { solid: true, joints: 0.9 }), r.box(s.x - 0.42, 0, s.z - 0.42, s.x + 0.42, 0.25, s.z + 0.42, H.iron, TAILW);
      const put = wallFace(r, "N", s.z + 0.26), w = [0.62, 0.2, 0.12]; for (let k = 0; k < 8; k++) put(s.x - 0.075, 1.24, 0.06, s.x + 0.075, 1.27, 0.09, w, { solid: false, turn: [0, 0, (k / 8) * 6.283], pivot: [s.x, 1.08, s.z + 0.33] }); put(s.x - 0.02, 1.06, 0, s.x + 0.02, 1.1, 0.1, WORN, SOFT), put(s.x - 0.18, 1.065, 0.062, s.x + 0.18, 1.095, 0.085, w, SOFT); // prettier-ignore
      if (i === 1) K.steam(s.x + 0.4, s.z + 0.4, 1.7);
    }
    tailReserve(K);
    const g = K.spot(1.6, 1.2); if (g) floorGrate(r, g.x - 0.8, g.z - 0.6, g.x + 0.8, g.z + 0.6); // prettier-ignore
    const q = K.along(0.7, 0.4); if (q) fuseBox(q.put, (q.a + q.b) / 2, 1.05, 2.5, { open: rnd() < 0.5 }); // prettier-ignore
    const w = K.along(0.5, 0.3); if (w) K.light(wallLamp(w.put, (w.a + w.b) / 2, 1.95, { size: 1.3, power: 7, reach: 7, c: [1, 0.36, 0.13] })); // prettier-ignore
    tailHang(K, K.x0 + K.w * 0.7, K.z0 + K.d * 0.35, 2.05, { size: 0.26, power: 8, reach: 7, fail: "start", failing: 0.4 });
    puddle(r, K.x0 + K.w * 0.6, K.z0 + K.d * 0.6, 1.4, 0.9);
  },
});
// a hold: containers in rows, a street between them, rails over it. One stands open and somebody lived in it
addTailRoom("h-hold", {
  hulls: ["hauler"], role: "hall", slot: { w: [10, 20], d: [10, 20] }, w: [14, 19], d: [12, 15], h: [6, 7], most: 2, holds: ["person", "body", "thing", "kit", "aside"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, H = TAILH, L = tailRailLine(K, 3), cols = rnd.mix([H.blue, H.sand, H.green, H.rust, H.red]); // prettier-ignore
    // keep the street under the rail free of all that stands
    const lane = L.ax ? [L.line - 1.1, K.z0, L.line + 1.1, K.z1] : [K.x0, L.line - 1.1, K.x1, L.line + 1.1];
    let lived = false, n = 0; // prettier-ignore
    const way = rnd() < 0.5 ? L.ax : 2 - L.ax, [cl, cw] = [4.6, 2.2], [w, d] = way ? [cw, cl] : [cl, cw]; // prettier-ignore
    for (const [x, z] of rnd.mix(Array.from({ length: 60 }, (_, i) => [K.x0 + 0.5 + (i % 10) * ((K.w - w - 1) / 9), K.z0 + 0.5 + Math.floor(i / 10) * ((K.d - d - 1) / 5)]))) {
      if (n > 5 || (x < lane[2] && x + w > lane[0] && z < lane[3] && z + d > lane[1])) continue;
      const open = !lived && rnd() < 0.4, e = open ? 1.3 : 0; // prettier-ignore
      if (!tailFree(K, x - 0.1, z - 0.1, x + w + (way ? 0.1 : e), z + d + (way ? e : 0.1))) continue;
      const c = cols[n % 5], h = 2.35; // prettier-ignore
      tailContainer(K, x, z, cl, cw, h, way, c, { open, n: rnd.int(100, 999) });
      if (open) {
        lived = true;
        // inside: a bed on pallets, a small light, a line of tins; walls you can look out between
        const P = (u, v) => (way ? [x + v, z + u] : [x + u, z + v]), [bx, bz] = P(1.1, 0.55); // prettier-ignore
        way ? modelAt(r, "bedroll", bx, 0.106, bz + 0.2, "N", { yaw: Math.PI / 2 }) : modelAt(r, "bedroll", bx, 0.106, bz, "N");
        const [lx, lz] = P(0.45, cw - 0.45); r.box(lx - 0.25, 0.106, lz - 0.2, lx + 0.25, 0.46, lz + 0.2, H.sand, TAILW), modelAt(r, "mug", lx + 0.12, 0.46, lz - 0.05, "N"); // prettier-ignore
        const face = r.box(lx - 0.12, 0.46, lz - 0.06, lx - 0.02, 0.62, lz + 0.04, [1, 0.6, 0.26], { glow: 0.3, solid: false }); K.light(r.lamp(lx + 0.05, 0.75, lz - 0.1, { power: 2.4, reach: 4, c: [1, 0.52, 0.2], cone: 178, dir: [way ? 0 : 0.6, -0.5, way ? 0.6 : 0], face, fill: 0.6, shadow: false }), { own: true }); // prettier-ignore
      } else if (rnd() < 0.45) tailContainer(K, x + (way ? 0 : 0.3), z + (way ? 0.3 : 0), cl, cw, h, way, cols[(n + 2) % 5], { y: h + 0.02, n: rnd.int(100, 999) });
      n++;
      yield;
    }
    tailRail(K, L.ax, L.line, L.a, L.b, rnd.mix([0.16, 0.36, 0.62, 0.84]).slice(0, rnd.int(2, 3)).map(t => lerp(L.a, L.b, t)), { kind: ["crate", "cage", "crate"], y: 3.9 });
    yield;
    tailReserve(K);
    // crates in heaps to hide behind, a net over one
    for (let i = 0; i < 4; i++) { const s = K.spot(1.7, 1.5); if (!s) break; raidCrate(r, s.x - 0.8, s.z - 0.7, 1.1, 1.0, 1.0, cols[i], 0), rnd() < 0.6 && raidCrate(r, s.x - 0.7, s.z - 0.6, 0.8, 0.75, 0.7, cols[(i + 1) % 5], 1.0), tailSacks(r, s.x + 0.45, s.z + 0.35, 0.8, 0.7, 3, rnd); } // prettier-ignore
    const la = L.ax ? [[L.line, lerp(K.z0, K.z1, 0.25)], [L.line, lerp(K.z0, K.z1, 0.75)]] : [[lerp(K.x0, K.x1, 0.25), L.line], [lerp(K.x0, K.x1, 0.75), L.line]]; // prettier-ignore
    la.forEach(([x, z], i) => tailHang(K, x + (L.ax ? 1.3 : 0), z + (L.ax ? 0 : 1.3), 4.7, { size: 0.42, power: i ? 24 : 38, reach: 15, fill: 0.4, fail: i ? "stutter" : undefined, failing: 0.4 }));
    const m = K.along(0.5, 0.3); if (m) K.light(wallLamp(m.put, (m.a + m.b) / 2, 2.2, { size: 1.5, power: 5, reach: 6, c: [1, 0.3, 0.1], shadow: false })); // prettier-ignore
  },
});
// the cold hold: hooks on rails, strips of hide that hang to the floor, frost. The one blue room of a red ship
addTailRoom("h-cold", {
  hulls: ["hauler"], role: "heart", slot: { w: [6.5, 14], d: [6.5, 14] }, w: [9, 12], d: [7, 9], h: 4, holds: ["body", "person", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, ICE = [0.5, 0.6, 0.68], L = tailRailLine(K, 1.6); // prettier-ignore
    // frost on the lower walls and round the pipes
    for (const s of ["N", "S", "W", "E"]) { const p = K.wall[s], [a, b] = s === "N" || s === "S" ? [K.x0, K.x1] : [K.z0, K.z1]; tailCut(a + 0.15, b - 0.15, 0.34, (u, v) => K.doors.some(d => d.side === s && v > d.at - 1 && u < d.at + 1) || p(u, 0.16, 0, v, 0.3 + 0.8 * rnd() ** 2, 0.062 + 0.01 * rnd(), tailDim(ICE, 0.65 + 0.4 * rnd()), { kind: "cloth", solid: false })); } // prettier-ignore
    tailRail(K, L.ax, L.line, L.a, L.b, [lerp(L.a, L.b, rnd.pick([0.2, 0.5, 0.8]))], { kind: rnd.pick(["cage", "crate"]), c: ICE, y: 3.1 });
    // rows of sides in cloth, hanging from bars: soft cover that ends at your knee, so feet show
    const rows = rnd.int(2, 3), cloth = [[0.55, 0.52, 0.48], [0.46, 0.46, 0.47], [0.5, 0.42, 0.38]]; // prettier-ignore
    for (let i = 0; i < rows; i++) {
      const s = L.ax ? K.spot(0.8, K.d * 0.5) : K.spot(K.w * 0.5, 0.8);
      if (!s) continue;
      const l = L.ax ? K.d * 0.5 : K.w * 0.5, B = (u0, v0, d0, u1, v1, d1, c, o) => (L.ax ? r.box(s.x + d0, v0, s.z + u0, s.x + d1, v1, s.z + u1, c, o) : r.box(s.x + u0, v0, s.z + d0, s.x + u1, v1, s.z + d1, c, o)); // prettier-ignore
      B(-l / 2, 2.62, -0.04, l / 2, 2.7, 0.04, TAILH.iron, TAILS);
      for (const u of [-l / 2 + 0.05, l / 2 - 0.13]) B(u, 2.7, -0.04, u + 0.08, K.h, 0.04, TAILH.iron, TAILS);
      tailCut(-l / 2 + 0.1, l / 2 - 0.1, 0.52, (p, q) => { const m = (p + q) / 2, k = rnd(); B(m - 0.012, 2.3, -0.012, m + 0.012, 2.62, 0.012, WORN, SOFT); if (k < 0.24) return void B(m - 0.05, 2.26, -0.012, m + 0.05, 2.3, 0.012, WORN, SOFT); const c = rnd.pick(cloth), y = 0.62 + 0.2 * rnd(); B(m - 0.17, y + 0.2, -0.2, m + 0.17, 2.12, 0.2, c, { kind: "cloth", wear: 1 }), B(m - 0.12, y, -0.14, m + 0.12, y + 0.2, 0.14, tailDim(c, 0.9), TAILC), B(m - 0.1, 2.12, -0.11, m + 0.1, 2.3, 0.11, tailDim(c, 0.8), TAILC), B(m - 0.175, 1.2, -0.205, m + 0.175, 1.23, 0.205, [0.3, 0.2, 0.14], TAILC); }); // prettier-ignore
    }
    tailReserve(K);
    K.light(tubeLamp(K.wall.N, (K.x0 + K.x1) / 2, 3.1, 1.6, { power: 12, reach: 10, c: [0.55, 0.8, 1], pure: true, fill: 0.4, fail: "stutter", failing: 0.3 }));
    K.light(tubeLamp(K.wall.S, K.x0 + K.w * 0.3, 3.1, 1.6, { power: 7, reach: 8, c: [0.45, 0.72, 1], pure: true, fill: 0.3 }));
    const b = K.along(2.1, 0.9); if (b) { b.put(b.a + 0.05, 0, 0.06, b.b - 0.05, 0.82, 0.78, [0.4, 0.45, 0.5], TAILW), b.put(b.a, 0.82, 0.05, b.b, 0.88, 0.85, WORN, TAILW); const m = tailMid(b, 0.45); } // prettier-ignore
    K.steam(K.x0 + K.w * 0.5, K.z0 + K.d * 0.5, 2.1);
  },
});
// the room where they slept in shifts: twelve bunks, three still made
addTailRoom("h-bunks", {
  hulls: ["hauler"], role: "rest", slot: { w: [5.5, 11], d: [4.5, 9] }, most: 2, w: [7, 8.5], d: [5, 6], h: 2.9, holds: ["person", "log", "aside", "thing", "body"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, made = rnd.mix([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 3), C = Object.values(CLOTHS); // prettier-ignore
    let n = 0;
    for (let i = 0; i < 6; i++) {
      const s = K.along(2.0, 0.95);
      if (!s) break;
      for (const y of [0, 1.05]) { const m = made.includes(n); tailCot(s.put, s.a + 0.05, { y, hung: !!y, c: C[(n * 3) % 7], made: m, bare: !m && rnd() < 0.35, empty: !m && rnd() < 0.5, frame: TAILH.iron }); n++; } // prettier-ignore
      for (const u of [s.a + 0.02, s.b - 0.1]) for (const d of [0.05, 0.76]) s.put(u, 0, d, u + 0.08, 2.05, d + 0.08, TAILH.iron, TAILW);
      s.put(s.b - 0.5, 0, 0.86, s.b - 0.46, 1.5, 0.9, TAILH.yellow, TAILS), s.put(s.b - 0.2, 0, 0.86, s.b - 0.16, 1.5, 0.9, TAILH.yellow, TAILS), [0.62, 0.9, 1.18].forEach(v => s.put(s.b - 0.46, v, 0.865, s.b - 0.2, v + 0.03, 0.89, TAILH.yellow, TAILS));
      paperSheet(s.put, s.a + 0.5, 0.95, 0.16, 0.22, n, { d: 0.056 });
    }
    tailReserve(K);
    // in the middle: a box for a table, a game nobody ended
    const t = K.spot(1.1, 1.1); if (t) { raidCrate(r, t.x - 0.4, t.z - 0.35, 0.8, 0.7, 0.62, TAILH.sand); for (let i = 0; i < 5; i++) r.box(t.x - 0.25 + i * 0.1, 0.612, t.z - 0.1 + 0.05 * (i % 2), t.x - 0.19 + i * 0.1, 0.618 + 0.01 * (i % 3), t.z + 0.0 + 0.05 * (i % 2), PAPER, SOFT); tailFallen(r, "stool", t.x + 0.75, t.z + 0.5, rnd() * 6); } // prettier-ignore
    tailHang(K, K.x0 + K.w / 2, K.z0 + K.d / 2, 2.15, { size: 0.26, power: 8, reach: 7, c: [1, 0.6, 0.28] });
    rnd() < 0.6 && washLine(r, K.x0 + 0.1, K.z0 + K.d * 0.6, K.x1 - 0.1, K.z0 + K.d * 0.6, 2.5, 5, rnd.int(1, 99));
  },
});
// the mess: one long table bolted down for twenty, set for nobody. The hatch to the galley, a tally of meals by the door
addTailRoom("h-mess", {
  hulls: ["hauler"], role: "rest", slot: { w: [5.5, 11], d: [4.5, 9] }, most: 2, w: [7, 9], d: [5, 6], h: 2.9, holds: ["aside", "log", "person", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, ax = K.w >= K.d ? 0 : 1, l = (ax ? K.d : K.w) * 0.55, s = ax ? K.spot(2.2, l) : K.spot(l, 2.2), H = TAILH; // prettier-ignore
    if (s) {
      const B = (u0, v0, d0, u1, v1, d1, c, o) => (ax ? r.box(s.x + d0, v0, s.z + u0, s.x + d1, v1, s.z + u1, c, o) : r.box(s.x + u0, v0, s.z + d0, s.x + u1, v1, s.z + d1, c, o)); // prettier-ignore
      B(-l / 2, 0.7, -0.42, l / 2, 0.76, 0.42, [0.42, 0.3, 0.2], TAILW), tailCut(-l / 2 + 0.2, l / 2 - 0.2, 1.4, p => B(p, 0, -0.1, p + 0.12, 0.7, 0.1, H.iron, TAILW));
      const down = rnd.int(0, 2); // (one bench thrown over, one stands)
      [-1, 1].forEach((q, i) => (down === i ? B(-l / 2, 0, q * 0.72 - 0.2, l / 2, 0.3, q * 0.72 - 0.15, [0.36, 0.25, 0.17], TAILW) : (B(-l / 2, 0.42, q * 0.72 - 0.15, l / 2, 0.47, q * 0.72 + 0.15, [0.36, 0.25, 0.17], TAILW), tailCut(-l / 2 + 0.2, l / 2 - 0.2, 1.2, p => B(p, 0, q * 0.72 - 0.1, p + 0.08, 0.42, q * 0.72 + 0.1, H.iron, TAILS)))));
      const full = rnd.pick([0.3, 0.6, 1]);
      tailCut(-l / 2 + 0.1, l / 2 - 0.1, 0.55, p => [-1, 1].forEach(q => { if (rnd() > full) return; const [x, z] = ax ? [s.x + q * 0.22, s.z + p + 0.2] : [s.x + p + 0.2, s.z + q * 0.22]; modelAt(r, "tray", x, 0.76, z, ax ? "W" : "N", { solid: false }), rnd() < 0.5 && modelAt(r, "mug", x + 0.17, 0.76, z + 0.03, "N", { solid: false }); })); // prettier-ignore
      tailHang(K, s.x, s.z, 1.95, { size: 0.32, power: 11, reach: 8 });
    }
    tailReserve(K);
    // the hatch: a counter with a rolled shutter half down, pots behind it
    const c = K.along(2.6, 0.8);
    if (c) { const p = c.put; p(c.a, 0, 0.05, c.b, 0.94, 0.55, H.green, TAILW), p(c.a - 0.03, 0.94, 0.05, c.b + 0.03, 1, 0.68, WORN, TAILW), p(c.a + 0.05, 1.0, 0.05, c.b - 0.05, 1.95, 0.06, BLACK, SOFT); for (let v = 1.55 + 0.2 * rnd(); v < 1.95; v += 0.08) p(c.a + 0.05, v, 0.07, c.b - 0.05, v + 0.07, 0.11, H.iron, TAILS); p(c.a - 0.05, 1.95, 0.05, c.b + 0.05, 2.12, 0.22, H.iron, TAILS); for (let i = 0; i < 4; i++) p(c.a + 0.3 + i * 0.5, 1, 0.2, c.a + 0.55 + i * 0.5, 1.12 + 0.12 * rnd(), 0.42, i % 2 ? TINNY : [0.3, 0.28, 0.28], TAILS); } // prettier-ignore
    const m = K.along(1.0, 0.25); if (m) { const u = (m.a + m.b) / 2; m.put(u - 0.45, 1.1, 0.055, u + 0.45, 1.8, 0.09, [0.14, 0.16, 0.15], TAILS); for (let i = 0; i < 24; i++) m.put(u - 0.38 + (i % 8) * 0.095 + (i % 5 === 4 ? 0 : 0), 1.62 - Math.floor(i / 8) * 0.18, 0.09, u - 0.37 + (i % 8) * 0.095, 1.73 - Math.floor(i / 8) * 0.18, 0.093, [0.6, 0.58, 0.5], SOFT); } // prettier-ignore
    tailStand(K, "potStove", 1, 0.45), tailStand(K, "bin", 0.5, 0.4);
  },
});
// the tally office: a glass box in the corner of a room, books to the ceiling, the safe. Somebody burnt a few pages
addTailRoom("h-tally", {
  hulls: ["hauler"], role: "side", slot: { w: [3, 9.5], d: [3, 9.5] }, most: 3, w: [5, 6.5], d: [4.5, 5.5], h: 2.9, holds: ["log", "thing", "body", "cut"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, H = TAILH, cols = [[0.4, 0.2, 0.13], [0.2, 0.27, 0.3], [0.42, 0.36, 0.25], [0.25, 0.3, 0.22]]; // prettier-ignore
    for (let i = 0; i < 2 + rnd.int(0, 1); i++) { const s = K.along(1.8, 0.5, { far: i === 0 }); if (s) goodsRack(s.put, s.a, s.b, rnd.int(1, 999), cols, { tall: rnd() < 0.7, cloth: true, from: 0.06, deep: 0.36, gap: 0.12 + 0.3 * rnd() }); } // prettier-ignore
    const d = K.along(1.7, 1.3);
    if (d) { const m = tailMid(d, 0.07), [x, z] = tailMid(d, 0.45); modelAt(r, "bench", m[0], 0, m[1], d.side, { w: 1.6 }), modelAt(r, "deskLamp", ...((q) => [q[0], 0.74, q[1]])(tailMid({ ...d, a: d.a - 0.9, b: d.b - 0.9 + 0.9 }, 0.15)), d.side); K.light(r.lamp(x, 1.3, z, { power: 5, reach: 5, c: [1, 0.66, 0.34], cone: 165 }), { own: true }).bare = true; const f = tailMid(d, 1.0); modelAt(r, "chair", ...[f[0], 0, f[1]], { N: "S", S: "N", W: "E", E: "W" }[d.side]); tailSheets(r, x, z, 0.28, 6, rnd, 0.74); } // prettier-ignore
    tailReserve(K);
    const s = K.along(0.9, 0.85); if (s) { s.put(s.a + 0.05, 0, 0.06, s.b - 0.05, 0.95, 0.72, [0.2, 0.22, 0.24], TAILW), s.put(s.a + 0.12, 0.08, 0.72, s.b - 0.12, 0.87, 0.77, [0.27, 0.29, 0.31], TAILS), disc((...q) => s.put(q[0] + (s.a + s.b) / 2, q[2] + 0.5, q[1], q[3] + (s.a + s.b) / 2, q[5] + 0.5, q[4], q[6], q[7]), 0, 0, 0.09, 0.77, 0.81, RIM, { solid: false }); } // prettier-ignore
    const p = K.spot(1.1, 1.1); if (p) { tailSheets(r, p.x, p.z, 0.6, 12, rnd), r.box(p.x - 0.3, 0.001, p.z - 0.3, p.x + 0.3, 0.02, p.z + 0.3, [0.04, 0.035, 0.035], { kind: "cloth", solid: false, turn: [0, 0.6, 0] }); } // prettier-ignore
    tailHang(K, K.x0 + K.w / 2, K.z0 + K.d / 2, 2.2, { size: 0.24, power: 5, reach: 6, fail: "stutter", failing: 0.5 });
  },
});
// the chain locker: a heap of chain as high as your chest, and a hole it comes out of
addTailRoom("h-chain", {
  hulls: ["hauler"], role: "side", slot: { w: [3, 9.5], d: [3, 9.5] }, most: 3, w: [4, 5.5], d: [4, 5], h: 3.4, holds: ["kit", "body", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, s = K.spot(2, 1.8), H = TAILH; // prettier-ignore
    if (s) {
      for (let i = 0; i < 130; i++) { const a = rnd() * 6.283, k = Math.sqrt(rnd()), y = (1 - k) * 0.75 * rnd() ** 0.4, x = s.x + Math.cos(a) * k * 0.95, z = s.z + Math.sin(a) * k * 0.82; r.box(x - 0.13, y, z - 0.055, x + 0.13, y + 0.05, z + 0.055, tailDim(H.rust, 0.7 + 0.6 * rnd()), { wear: 1, solid: false, turn: [rnd() - 0.5, rnd() * 6, rnd() - 0.5] }); } // prettier-ignore
      r.box(s.x - 0.6, 0, s.z - 0.5, s.x + 0.6, 0.45, s.z + 0.5, tailDim(H.rust, 0.5), TAILW);
      for (let v = 0.5, i = 0; v < K.h - 0.1; v += 0.15, i++) r.box(s.x - (i % 2 ? 0.075 : 0.025), v, s.z - (i % 2 ? 0.025 : 0.075), s.x + (i % 2 ? 0.075 : 0.025), v + 0.19, s.z + (i % 2 ? 0.025 : 0.075), H.rust, TAILS);
      r.box(s.x - 0.35, K.h - 0.12, s.z - 0.35, s.x + 0.35, K.h - 0.03, s.z + 0.35, H.iron, TAILS), r.box(s.x - 0.24, K.h - 0.125, s.z - 0.24, s.x + 0.24, K.h - 0.12, s.z + 0.24, BLACK, SOFT);
    }
    tailReserve(K);
    const g = K.along(1.6, 0.6); if (g) for (let i = 0; i < 4; i++) { const u = g.a + 0.2 + i * 0.4; g.put(u - 0.015, 1.3, 0.05, u + 0.015, 1.9, 0.09, WORN, SOFT), g.put(u - 0.08, 1.16, 0.05, u + 0.08, 1.3, 0.12, i % 2 ? H.yellow : H.iron, TAILS), g.put(u - 0.08, 1.05, 0.05, u - 0.04, 1.16, 0.12, WORN, SOFT); } // prettier-ignore
    tailStand(K, "scrapHeap", 1.4, 1.1) || tailStand(K, "toolTray", 0.7, 0.5);
    const w = K.along(0.5, 0.3); if (w) K.light(wallLamp(w.put, (w.a + w.b) / 2, 2.1, { size: 1.4, power: 16, reach: 8, fill: 0.4, c: [1, 0.5, 0.2], fail: "dip", failing: 0.3 })); // prettier-ignore
  },
});
// the pump room: the coolant pump in its cradle, white with frost, as tall as two men, and the pit it stands in
addTailRoom("h-pump", {
  hulls: ["hauler"], role: "set", slot: { w: [5.5, 14], d: [5.5, 14] }, w: [7, 9], d: [6.5, 8], h: 4, holds: ["thing", "log", "cut"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, H = TAILH, ICE = [0.56, 0.64, 0.7], s = K.spot(3, 2.6), S = { wear: 0.9 }; // prettier-ignore
    if (s) {
      const { x, z } = s;
      for (const [a, b, c, d] of [[-1.5, -1.3, 1.5, -1.16], [-1.5, 1.16, 1.5, 1.3], [-1.5, -1.16, -1.36, 1.16], [1.36, -1.16, 1.5, 1.16]]) r.box(x + a, 0, z + b, x + c, 0.12, z + d, H.yellow, { kind: "hazard", wear: 1, solid: false }); // prettier-ignore
      r.box(x - 1.0, 0, z - 0.8, x + 1.0, 0.35, z + 0.8, H.iron, S);
      // the body: a drum lying on its side in steps, bands, two necks, a wheel, pipes up
      for (const [k, w, c] of [[0.72, 0.42, [0.24, 0.36, 0.38]], [0.6, 0.6, [0.26, 0.39, 0.41]], [0.42, 0.72, [0.24, 0.36, 0.38]]]) r.box(x - 0.95, 1.1 - w, z - k, x + 0.75, 1.1 + w, z + k, c, S); // prettier-ignore
      for (const u of [-0.8, -0.1, 0.55]) for (const [k, w] of [[0.76, 0.45], [0.63, 0.64], [0.44, 0.76]]) r.box(x + u, 1.1 - w, z - k, x + u + 0.12, 1.1 + w, z + k, H.iron, TAILS); // prettier-ignore
      r.box(x + 0.75, 0.75, z - 0.35, x + 1.2, 1.45, z + 0.35, H.red, S), r.box(x + 1.2, 1.0, z - 0.1, x + 1.35, 1.2, z + 0.1, WORN, S);
      for (const [u, k] of [[-0.55, 0.2], [0.3, 0.14]]) pipe(r, [x + u, 1.75, z], [x + u, K.h, z], k, [0.36, 0.42, 0.45], { joints: 0.8, solid: true });
      for (let i = 0; i < 26; i++) { const u = rnd() * 1.7 - 0.95, q = rnd() < 0.5 ? -1 : 1, v = 0.4 + 1.1 * rnd(), k = 0.05 + 0.12 * rnd(); r.box(x + u - k, v, z + q * 0.6, x + u + k, v + k, z + q * (0.735 + 0.04 * rnd()), tailDim(ICE, 0.8 + 0.3 * rnd()), TAILC); } // prettier-ignore
      K.pump = [x, 1.1, z];
      K.steam(x, z + 1.2, 1.6);
    }
    tailReserve(K);
    const p = K.along(1.8, 0.45); if (p) { const u = (p.a + p.b) / 2; valvePipe(p.put, u - 0.55, 3), valvePipe(p.put, u, 3, { wheel: [0.6, 0.42, 0.14] }), p.put(u + 0.3, 1.1, 0.05, u + 0.85, 1.75, 0.14, H.iron, TAILS); for (let i = 0; i < 4; i++) p.put(u + 0.35 + (i % 2) * 0.24, 1.18 + (i >> 1) * 0.28, 0.14, u + 0.55 + (i % 2) * 0.24, 1.38 + (i >> 1) * 0.28, 0.15, [0.7, 0.66, 0.54], SOFT), p.put(u + 0.445 + (i % 2) * 0.24, 1.26 + (i >> 1) * 0.28, 0.15, u + 0.455 + (i % 2) * 0.24, 1.36 + (i >> 1) * 0.28, 0.155, [0.5, 0.1, 0.07], { solid: false, turn: spin(p.put, i - 1.4) }); } // prettier-ignore
    K.light(tubeLamp(K.wall.N, (K.x0 + K.x1) / 2, 3.2, 1.4, { power: 11, reach: 9, c: [0.6, 0.85, 1], pure: true, fill: 0.35 }));
    const w = K.along(0.5, 0.3, { not: ["N"] }); if (w) K.light(wallLamp(w.put, (w.a + w.b) / 2, 2.2, { size: 1.4, power: 8, reach: 8, c: [1, 0.42, 0.15] })); // prettier-ignore
    const q = K.along(1.6, 0.8); if (q) { modelAt(r, "bench", ...((m) => [m[0], 0, m[1]])(tailMid(q, 0.07)), q.side, { w: 1.5 }); } // prettier-ignore
  },
});
// the engine: two dead drums as big as houses with a walk between them, and a warm spot where somebody keeps a fire of one lamp
addTailRoom("h-engine", {
  hulls: ["hauler"], role: "goal", slot: { w: [9, 16], d: [8, 14] }, w: [11, 14], d: [9, 11], h: 5.5, holds: ["person", "thing", "log", "cut"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, H = TAILH, ax = K.w >= K.d ? 0 : 1, near = t => Math.min(...K.doors.map(d => Math.abs((ax ? d.inX : d.inZ) - lerp(ax ? K.x0 : K.z0, ax ? K.x1 : K.z1, t)))); // prettier-ignore
    let n = 0;
    for (const t of rnd.mix([0.28, 0.72, 0.5]).sort((a, b) => near(b) - near(a))) {
      const l = 4.4, c = ax ? [lerp(K.x0, K.x1, t), (K.z0 + K.z1) / 2 + (rnd() - 0.5) * 2] : [(K.x0 + K.x1) / 2 + (rnd() - 0.5) * 2, lerp(K.z0, K.z1, t)], R = 1.35, b = ax ? [c[0] - R, c[1] - l / 2, c[0] + R, c[1] + l / 2] : [c[0] - l / 2, c[1] - R, c[0] + l / 2, c[1] + R]; // prettier-ignore
      // (not right before a door: you must see the room when you come in, not a tank)
      if (n > 1 || (n && K.doors.some(d => len2(d.inX - clamp(d.inX, b[0], b[2]), d.inZ - clamp(d.inZ, b[1], b[3])) < 1.6)) || !tailFree(K, ...b)) continue;
      n++;
      const B = (u0, v0, d0, u1, v1, d1, col, o = TAILW) => (ax ? r.box(c[0] + d0, v0, c[1] + u0, c[0] + d1, v1, c[1] + u1, col, o) : r.box(c[0] + u0, v0, c[1] + d0, c[0] + u1, v1, c[1] + d1, col, o)), y = 1.75; // prettier-ignore
      for (const [k, w] of [[1.0, 0.62], [0.86, 0.86], [0.62, 1.0]]) (B(-l / 2, y - w * R, -k * R, l / 2, y + w * R, k * R, tailDim(H.rust, 0.8)), tailCut(-l / 2, l / 2, 0.75, (p, q, i) => i && B(p - 0.07, y - w * R - 0.05, -k * R - 0.05, p + 0.07, y + w * R + 0.05, k * R + 0.05, H.iron, TAILS))); // prettier-ignore
      for (const s of [-1, 1]) (B(s * (l / 2 - 0.5) - 0.3, 0, -R * 0.9, s * (l / 2 - 0.5) + 0.3, 0.55, R * 0.9, H.iron), B(s * l / 2 - (s < 0 ? 0.1 : 0), y - 0.5, -0.5, s * l / 2 + (s < 0 ? 0 : 0.1), y + 0.5, 0.5, H.yellow, TAILS), B(s * l / 2 - (s < 0 ? 0.16 : -0.1), y - 0.2, -0.2, s * l / 2 + (s < 0 ? -0.1 : 0.16), y + 0.2, 0.2, WORN, SOFT)); // prettier-ignore
      const g = ax ? [c[0], c[1]] : [c[0], c[1]]; pipe(r, [g[0], y + R, g[1]], [g[0], K.h, g[1]], 0.24, H.rust, { joints: 0.8 }); // prettier-ignore
      yield;
    }
    tailReserve(K);
    // the board: rows of dead gauges, one that still trembles
    const b = K.along(3, 0.8); if (b) { b.put(b.a, 0, 0.05, b.b, 0.86, 0.55, H.green, TAILW), b.put(b.a, 0.86, 0.05, b.b, 2.05, 0.3, H.iron, TAILW); for (let i = 0; i < 14; i++) { const u = b.a + 0.25 + (i % 7) * 0.41, v = 1.05 + (i > 6 ? 0.5 : 0); b.put(u - 0.14, v, 0.3, u + 0.14, v + 0.3, 0.316, i === 9 ? [1, 0.72, 0.4] : [0.42, 0.4, 0.35], i === 9 ? { glow: 0.2, solid: false } : SOFT).lampless = true, b.put(u - 0.006, v + 0.08, 0.316, u + 0.006, v + 0.24, 0.322, [0.5, 0.1, 0.06], { solid: false, turn: spin(b.put, i === 9 ? 0.4 : -1.1) }); } } // prettier-ignore
    yield;
    // where somebody lives: mattress, a hanging cloth, a recycler that breathes
    const s = K.along(2.6, 1.5, { far: true });
    if (s) { tailCot(s.put, s.a + 0.1, { c: CLOTHS.wine }), s.put(s.a + 2.1, 0, 0.06, s.a + 2.55, 0.75, 0.5, [0.24, 0.34, 0.34], TAILW), s.put(s.a + 2.15, 0.16, 0.5, s.a + 2.5, 0.5, 0.52, BLACK, SOFT); const f = s.put(s.a + 2.2, 0.58, 0.5, s.a + 2.45, 0.66, 0.515, [1, 0.62, 0.3], { glow: 0.3, solid: false }), [x, y, z] = tailAt(s.put, s.a + 1.9, 1.2, 0.8); K.light(r.lamp(x, y, z, { power: 7, reach: 6.5, c: [1, 0.55, 0.24], cone: 175, face: f, fill: 0.4 }), { own: true }); } // prettier-ignore
    tailHang(K, K.x0 + K.w * 0.5, K.z0 + K.d * 0.5, 4.2, { size: 0.4, power: 24, reach: 13, fail: "stutter", failing: 0.4 });
    const p = K.spot(1.2, 1.2); if (p) (floorGrate(r, p.x - 0.6, p.z - 0.6, p.x + 0.6, p.z + 0.6)); // prettier-ignore
  },
});
// the bridge: three seats before a wall of dead glass, the logs, the horn's cord; one seat turned round to face the door
addTailRoom("h-bridge", {
  hulls: ["hauler"], role: "goal", slot: { w: [5.5, 13], d: [5.5, 13] }, w: [8, 10], d: [5.5, 7], h: 3, holds: ["log", "person", "body", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, H = TAILH, s = K.along(K.w >= K.d ? 6 : 4, 1.7, { far: true }) || K.along(3.5, 1.7); // prettier-ignore
    if (s) {
      const p = s.put, l = s.b - s.a; // prettier-ignore
      p(s.a, 0, 0.05, s.b, 0.78, 0.8, [0.2, 0.19, 0.21], TAILW), p(s.a - 0.04, 0.78, 0.05, s.b + 0.04, 0.84, 0.95, H.iron, TAILW), p(s.a, 0.84, 0.05, s.b, 2.4, 0.12, [0.05, 0.06, 0.09], SOFT);
      // the glass: storm plates half down outside, so only a dark gleam; frames
      tailCut(s.a, s.b, 1.2, (a, b, i) => (p(a + 0.04, 0.98, 0.12, b - 0.04, 2.02, 0.13, [0.09, 0.12, 0.17], { kind: "glass", solid: false }), p(a - 0.04, 0.84, 0.05, a + 0.04, 2.4, 0.2, H.yellow, TAILS), i % 2 && p(a + 0.04, 1.5, 0.13, b - 0.04, 2.02, 0.15, H.iron, TAILS)));
      p(s.b - 0.04, 0.84, 0.05, s.b + 0.04, 2.4, 0.2, H.yellow, TAILS), p(s.a, 2.02, 0.05, s.b, 2.4, 0.22, H.iron, TAILS);
      for (let i = 0; i < l * 7; i++) { const u = s.a + 0.12 + rnd() * (l - 0.3), d = 0.35 + 0.45 * rnd(), k = rnd(); p(u, 0.84, d, u + 0.045, 0.86 + 0.05 * k, d + 0.045, k > 0.8 ? [0.55, 0.15, 0.1] : [0.5, 0.47, 0.42], SOFT); } // prettier-ignore
      const f = p(s.a + l * 0.6, 0.9, 0.3, s.a + l * 0.6 + 0.5, 1.25, 0.36, [1, 0.55, 0.2], { kind: "screen", wear: 0.7, solid: false }); void f; // prettier-ignore
      const [x, y, z] = tailAt(p, s.a + l * 0.6 + 0.25, 1.15, 0.62); K.light(r.lamp(x, y, z, { power: 5, reach: 6, c: [1, 0.55, 0.22], cone: 178, fill: 0.5 })).bare = true; // prettier-ignore
      const back = rnd.int(0, 2), face = { N: "S", S: "N", W: "E", E: "W" }; // prettier-ignore
      for (let i = 0; i < 3; i++) { const u = s.a + l * (0.2 + 0.3 * i), [cx, , cz] = tailAt(p, u, 0, 1.3), q = { bounds: r.bounds, box: (...a) => r.box(...a) }; r.box(cx - 0.09, 0, cz - 0.09, cx + 0.09, 0.4, cz + 0.09, 15, TAILW), modelAt(q, "chair", cx, 0.0, cz + 0, i === back ? s.side : face[s.side], { c: [0.4, 0.17, 0.12] }); } // prettier-ignore
    }
    tailReserve(K);
    const c = K.spot(1.6, 1.3); if (c) { tailTable(r, c.x, c.z, 1.4, 1, 0.9, [0.36, 0.25, 0.17]), tailSheets(r, c.x, c.z, 0.35, 5, rnd, 0.9); } // prettier-ignore
    const g = K.along(1.6, 0.5); if (g) goodsRack(g.put, g.a, g.b, rnd.int(1, 99), [[0.4, 0.2, 0.13], [0.2, 0.27, 0.3], [0.42, 0.36, 0.25]], { tall: true, cloth: true, from: 0.06 }); // prettier-ignore
    tailHang(K, K.x0 + K.w / 2, K.z0 + K.d / 2, 2.25, { size: 0.28, power: 8, reach: 8, c: [1, 0.44, 0.17], fail: "dip", failing: 0.4 });
  },
});

// what stands in for more than one role: the same kind, asked for otherwise by the plan
addTailRoom("h-pump-heart", { ...TAIL.rooms["h-pump"], role: "heart", slot: { w: [6, 14], d: [6, 14] }, most: 1 });
addTailRoom("h-pump-hall", { ...TAIL.rooms["h-pump"], role: "hall", slot: { w: [6, 16], d: [6, 16] }, most: 1 });

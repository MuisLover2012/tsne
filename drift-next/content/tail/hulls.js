// ===== hulls: the six kinds of dead ship. Each has a skin of its own (wall, floor, arch, gate), its own light, its ships' names and the one thing you do only there =====
// The rooms are in rooms-*.js, the tug in tug.js, what they look like from outside in js/54-tail-sights.js. What 52 calls: see the end of js/50-tail.js

// ---------- small parts for all of them. put(u0, v0, d0, u1, v1, d1, colour, o) as in the kit: along the wall, up, out of it ----------
const TAILW = { wear: 1 },
  TAILS = { wear: 1, solid: false },
  TAILC = { kind: "cloth", solid: false };
// a colour made darker or lighter
const tailDim = (c, k) => c.map(v => v * k);
// the dark core of a wall with its holes. Gives what is left to dress: [{ p, q, v0, v1, over, under }]
function tailCore(put, a, b, h, holes = [], c = DARK) {
  const out = [];
  let u = a;
  const full = (p, q) => q - p > 0.005 && (put(p, -0.1, -0.2, q, h, 0, c, { wear: 0.4, rim: 0.2 }), out.push({ p, q, v0: 0, v1: h }));
  for (const [p, q, top, foot] of [...holes].sort((m, n) => m[0] - n[0])) {
    full(u, p);
    if (h - top > 0.01) (put(p, top, -0.2, q, h, 0, c, { wear: 0.4, rim: 0.2 }), out.push({ p, q, v0: top, v1: h, over: true }));
    if (foot > 0.01) (put(p, -0.1, -0.2, q, foot, 0, c, { wear: 0.4, rim: 0.2 }), out.push({ p, q, v0: 0, v1: foot, under: true }));
    u = q;
  }
  full(u, b);
  return out;
}
// cut a stretch into n equal ones of about `len`: fn(p, q, i, n)
function tailCut(p, q, len, fn) {
  const n = Math.max(1, Math.round((q - p) / len));
  for (let i = 0; i < n; i++) fn(lerp(p, q, i / n), lerp(p, q, (i + 1) / n), i, n);
}
// a box laid with an arch's sides: u along the wall's line, d across it
const tailAcross = (r, ax, line) => (u0, v0, d0, u1, v1, d1, c, o) => (ax ? r.box(line + d0, v0, u0, line + d1, v1, u1, c, o) : r.box(u0, v0, line + d0, u1, v1, line + d1, c, o));
// where a free stretch of wall (K.along) has its middle, d out from the wall: [x, z]
function tailMid(s, d = 0) {
  const u = (s.a + s.b) / 2,
    l = s.put.line;
  return { N: [u, l + d], S: [u, l - d], W: [l + d, u], E: [l - d, u] }[s.side];
}
// the way a wall's face looks, and the yaw of somebody who stands with their back to it
const TAIL_OUT = { N: [0, 0, 1], S: [0, 0, -1], W: [1, 0, 0], E: [-1, 0, 0] },
  TAIL_YAW = { N: Math.PI / 2, S: -Math.PI / 2, W: 0, E: Math.PI };
// a point of a wall in the place: u along, v up, d out
const tailAt = (put, u, v, d) => (put.side === "N" || put.side === "S" ? [u, v, put.line + (put.side === "N" ? d : -d)] : [put.line + (put.side === "W" ? d : -d), v, u]);
// a model with its back to a free stretch of wall, `w` wide and `d` deep. Returns the stretch, or null when there is no room
function tailStand(K, name, w, d, o = {}) {
  const s = K.along(w, d + 0.08, o);
  if (!s) return null;
  const [x, z] = tailMid(s, (o.back ?? 0.07) + (BROUGHT[name] ? d / 2 : 0));
  modelAt(K.r, name, x, o.y || 0, z, s.side, o);
  return s;
}
// a model somewhere on the free floor
function tailLoose(K, name, w, d, o = {}) {
  const s = K.spot(w, d, o);
  if (!s) return null;
  modelAt(K.r, name, s.x, 0, s.z, o.side || K.rnd.pick(["N", "S", "W", "E"]), o);
  return s;
}
// what the tale, the kits and the asides need of this room's floor is set apart (each put gets its spot): call it after the room's one big thing, before all that only fills
function tailReserve(K) {
  const big = p => p.need || (p.what === "aside" ? (TAIL.asides[p.id] || {}).size : { kit: [1.5, 1.2], loot: [0.8, 0.6], cut: [1.3, 0.5] }[p.what]);
  const list = K.room.put.filter(p => !p.spot && big(p)).sort((p, q) => (q.what === "beat") - (p.what === "beat") || big(q)[0] * big(q)[1] - big(p)[0] * big(p)[1]);
  for (const p of list) {
    const [w, d] = big(p), free = p.floor || (TAIL.asides[p.id] || {}).floor, s = !free && K.along(w, d); // prettier-ignore
    if (s) K.place(p, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, TAIL_YAW[s.side]);
    else {
      const t = K.spot(w, d), u = t ? null : K.spot(d, w); // prettier-ignore
      if (t || u) K.place(p, (t || u).x, (t || u).z, t ? Math.PI / 2 : 0);
    }
  }
}
// a table top on four legs, standing free: its middle, its size, its height
function tailTable(r, x, z, w, d, h = 0.74, c = [0.4, 0.28, 0.19], o = {}) {
  const [a, b, e, f] = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
  r.box(a, h - 0.055, b, e, h, f, c, { wear: 1, ...o });
  r.box(a + 0.05, h - 0.13, b + 0.05, e - 0.05, h - 0.056, f - 0.05, tailDim(c, 0.6), TAILS);
  for (const u of [a + 0.046, e - 0.116]) for (const v of [b + 0.046, f - 0.116]) r.box(u, 0, v, u + 0.07, h - 0.056, v + 0.07, 15, TAILW);
}
// a cot against a wall, 1.9 along it: a frame, a mattress, a blanket thrown back or gone. y: its height, for bunks one over the other
function tailCot(put, a, o = {}) {
  const y = o.y || 0,
    l = o.l || 1.9,
    w = 0.78,
    c = o.c || CLOTHS.grey;
  put(a, y + 0.3, 0.05, a + l, y + 0.38, 0.05 + w, o.frame || [0.3, 0.3, 0.35], TAILW);
  if (!o.hung) for (const u of [a + 0.02, a + l - 0.08]) for (const d of [0.07, w - 0.02]) put(u, y, d, u + 0.06, y + 0.3, d + 0.06, 15, TAILW);
  if (o.bare) return void tailCut(a + 0.06, a + l - 0.06, 0.2, (p, q) => put(p, y + 0.38, 0.1, q - 0.09, y + 0.39, w, [0.34, 0.29, 0.25], TAILS));
  put(a + 0.04, y + 0.38, 0.08, a + l - 0.04, y + 0.48, w + 0.01, [0.42, 0.39, 0.35], TAILC);
  put(a + 0.08, y + 0.48, 0.16, a + 0.42, y + 0.55, w - 0.08, [0.52, 0.5, 0.45], TAILC);
  if (o.made) put(a + 0.5, y + 0.385, 0.075, a + l - 0.035, y + 0.505, w + 0.03, c, TAILC);
  else if (!o.empty) {
    put(a + l * 0.62, y + 0.4, 0.075, a + l - 0.035, y + 0.55, w + 0.04, c, TAILC);
    put(a + l * 0.5, y + 0.5, 0.2, a + l * 0.7, y + 0.6, w + 0.02, tailDim(c, 0.85), TAILC);
    put(a + l * 0.7, y + 0.1, w + 0.04, a + l * 0.93, y + 0.52, w + 0.055, c, TAILC);
  }
}
// leaves: a clump about (x, y, z), n of them, `s` how far they spread, c its greens. up: 1 they stand, -1 they hang
function tailLeaves(r, x, y, z, s, n, rnd, o = {}) {
  const G = o.c || [[0.17, 0.33, 0.13], [0.26, 0.42, 0.15], [0.12, 0.24, 0.13], [0.36, 0.44, 0.17]]; // prettier-ignore
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283,
      k = Math.sqrt(rnd()) * s,
      l = (o.leaf || 0.12) * (0.6 + 0.9 * rnd()),
      v = y + (o.up || 1) * rnd() * (o.high ?? s * 0.8),
      px = x + Math.cos(a) * k,
      pz = z + Math.sin(a) * k;
    r.box(px - l, v - 0.007, pz - l * 0.36, px + l, v + 0.007, pz + l * 0.36, rnd.pick(G), { kind: "cloth", solid: false, turn: [0, -a, (rnd() - 0.35) * 1.3], wear: 1 });
  }
}
// a stem or a root from a to b in a few thick knees
function tailStem(r, a, b, t, rnd, c = [0.2, 0.17, 0.1], bend = 0.25) {
  let p = a;
  const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.45));
  for (let i = 1; i <= n; i++) {
    const q = i === n ? b : a.map((v, k) => lerp(v, b[k], i / n) + (rnd() - 0.5) * bend * (k === 1 && Math.abs(b[1] - a[1]) < 0.05 ? 0 : 1)),
      d = q.map((v, k) => v - p[k]),
      l = Math.hypot(...d),
      m = q.map((v, k) => (v + p[k]) / 2),
      w = t * (1 - (0.45 * i) / n);
    r.box(m[0] - w, m[1] - w, m[2] - l / 2 - w * 0.5, m[0] + w, m[1] + w, m[2] + l / 2 + w * 0.5, c, { kind: "cloth", solid: false, turn: [-Math.asin(d[1] / l), Math.atan2(d[0], d[2]), 0] });
    p = q;
  }
}
// a lamp in a tin shade on a rod from the ceiling at h, its glass at y. s: its size
function tailPendant(r, x, z, y, h, o = {}) {
  const s = o.size || 0.3,
    c = o.c || [1, 0.66, 0.34];
  r.box(x - 0.012, y + s * 0.5, z - 0.012, x + 0.012, h, z + 0.012, BLACK, { kind: "rubber", solid: false });
  r.box(x - s * 0.35, y + s * 0.22, z - s * 0.35, x + s * 0.35, y + s * 0.6, z + s * 0.35, 15, SOFT);
  r.box(x - s, y, z - s, x + s, y + s * 0.24, z + s, o.shade || [0.36, 0.22, 0.15], TAILS);
  const face = r.box(x - s * 0.72, y - 0.014, z - s * 0.72, x + s * 0.72, y, z + s * 0.72, c.map(v => 0.45 + v * 0.55), { glow: o.glow || 0.4, solid: false });
  return r.lamp(x, y - 0.05, z, { power: 9, reach: 8, cone: 156, fill: 0.34, ...o, c, face });
}

// ---------- the hauler: rust and red lead, ribbed like the cargo it carried; everything too big for a person ----------
const TAILH = { red: [0.43, 0.2, 0.12], rust: [0.38, 0.25, 0.17], rib: [0.27, 0.24, 0.25], yellow: [0.66, 0.42, 0.13], blue: [0.19, 0.27, 0.34], sand: [0.46, 0.38, 0.27], green: [0.24, 0.32, 0.24], iron: [0.31, 0.29, 0.3] };
// its wall: corrugated plate between frames that go right up, two stringers in the high ones
function tailHaulerWall(r, side, line, a, b, h, holes = [], o = {}) {
  const put = wallFace(r, side, line),
    C = TAILH,
    seed = line * 1.7 + a + (alongKey[side] || 0),
    cut = side === "E" || side === "W" ? 0.13 : 0,
    top = h > 3.4 ? 2.62 : 1.3;
  for (const f of tailCore(put, a, b, h, holes, [0.17, 0.12, 0.11])) {
    const tall = f.v1 - f.v0;
    tailCut(f.p + (f.p === a ? cut : 0), f.q - (f.q === b ? cut : 0), 0.31, (p, q, i) => {
      if (q - p < 0.08) return;
      const k = hash(seed + p * 3.7),
        c = tailDim(k > 0.93 ? C.sand : C.red, 0.8 + 0.35 * hash(seed + Math.floor(p / 2.4) * 5));
      for (const [v0, v1] of tall > 2 ? [[Math.max(f.v0, 0.18), top - 0.06], [top + 0.08, h - 0.1]] : [[Math.max(f.v0, 0.02) + 0.04, f.v1 - 0.06]]) // prettier-ignore
        if (v1 - v0 > 0.06) put(p + 0.05, v0, 0, q - 0.05, v1, 0.055, v0 > top ? tailDim(c, 0.72) : c, { wear: 1, solid: false, rim: 0.45 });
      if (k < 0.1 && tall > 2) streaks(put, (p + q) / 2, top - 0.1, 0.3, 1.0, 0.054, [0.2, 0.12, 0.09]);
    });
    if (f.over || f.under) continue;
    put(f.p, 0, 0, f.q, 0.16, 0.1, C.iron, TAILS);
    if (tall > 2) put(f.p + (f.p === a ? cut : 0), top - 0.06, 0, f.q - (f.q === b ? cut : 0), top + 0.07, 0.1, C.rib, TAILS);
    if (h > 5.2) put(f.p + (f.p === a ? cut : 0), h * 0.72, 0, f.q - (f.q === b ? cut : 0), h * 0.72 + 0.12, 0.1, C.rib, TAILS);
    // the frames: a web and a flange, a gusset at the foot
    if (f.q - f.p > 1.3)
      tailCut(f.p, f.q, h > 4 ? 3.4 : 2.5, (p, q, i, n) => {
        if (i) (put(p - 0.05, 0, 0, p + 0.05, h, 0.17, C.rib, TAILW), put(p - 0.13, 0, 0.17, p + 0.13, h, 0.2, tailDim(C.rib, 1.25), TAILW), put(p - 0.2, 0, 0, p + 0.2, 0.34, 0.15, C.iron, TAILS));
      });
  }
  put(a + cut, h - 0.1, 0, b - cut, h, 0.13, C.rib, TAILS);
  return put;
}
// its deck: long plates in rows, and beams under the roof
function tailHaulerDeck(r, x0, z0, x1, z1, h, o = {}) {
  deckAndRoof(r, x0, z0, x1, z1, h, { plate: h > 4 ? 2.1 : 1.5, worn: 1, c: [0.27, 0.24, 0.24], roof: [0.15, 0.13, 0.15] });
  const long = x1 - x0 > z1 - z0,
    d = h > 4 ? 0.42 : 0.16;
  tailCut(long ? x0 : z0, long ? x1 : z1, h > 4 ? 3.4 : 2.5, (p, q, i) => {
    if (!i) return;
    if (long) (r.box(p - 0.06, h - d, z0, p + 0.06, h - 0.02, z1, TAILH.rib, TAILS), r.box(p - 0.16, h - d - 0.03, z0, p + 0.16, h - d, z1, tailDim(TAILH.rib, 1.25), TAILS));
    else (r.box(x0, h - d, p - 0.06, x1, h - 0.02, p + 0.06, TAILH.rib, TAILS), r.box(x0, h - d - 0.03, p - 0.16, x1, h - d, p + 0.16, tailDim(TAILH.rib, 1.25), TAILS));
  });
}
function tailHaulerArch(r, ax, line, a, b, top) {
  const box = tailAcross(r, ax, line);
  box(a, -0.3, -0.27, b, 0.004, 0.27, 15, { kind: "deck", wear: 1 });
  for (const s of [-1, 1]) {
    for (const [p, q] of [[a - 0.14, a + 0.05], [b - 0.05, b + 0.14]]) box(p, 0, s * 0.03, q, top + 0.1, s * 0.4, TAILH.iron, TAILW); // prettier-ignore
    box(a + 0.05, top - 0.12, s * 0.03, b - 0.05, top + 0.1, s * 0.4, TAILH.yellow, { kind: "hazard", wear: 1 });
  }
}

// ---------- the crank: a ship that made its power by hand. Oxblood below, old cream above, brass, and shafts that turn under every ceiling ----------
const TAILK = { ox: [0.33, 0.1, 0.09], cream: [0.56, 0.48, 0.33], brass: [0.66, 0.46, 0.18], iron: [0.17, 0.17, 0.19], wood: [0.36, 0.22, 0.12], belt: [0.2, 0.13, 0.09], green: [0.16, 0.27, 0.22] };
function tailCrankWall(r, side, line, a, b, h, holes = [], o = {}) {
  const put = wallFace(r, side, line),
    C = TAILK,
    seed = line * 2.3 + b + (alongKey[side] || 0),
    cut = side === "E" || side === "W" ? 0.1 : 0,
    mid = 1.28;
  for (const f of tailCore(put, a, b, h, holes, [0.1, 0.08, 0.08])) {
    const p0 = f.p + (f.p === a ? cut : 0),
      q0 = f.q - (f.q === b ? cut : 0);
    if (q0 - p0 < 0.1) continue;
    tailCut(p0, q0, 0.92, (p, q, i) => {
      const k = hash(seed + p * 4.1);
      if (!f.over && f.v1 > 0.5) {
        const v = Math.min(f.v1, mid) - 0.05;
        put(p + 0.012, 0.16, 0, q - 0.012, v, 0.05, tailDim(C.ox, 0.85 + 0.35 * k), { wear: 0.8 });
        // rivets all round, close together: this hull was hammered, not welded
        if (q - p > 0.3) for (const y of [0.22, v - 0.09]) tailCut(p + 0.05, q - 0.05, 0.145, (s, t) => put((s + t) / 2 - 0.014, y, 0.05, (s + t) / 2 + 0.014, y + 0.028, 0.061, [0.44, 0.18, 0.13], SOFT));
      }
      if (f.v1 > mid + 0.3 && !f.under) {
        const v0 = Math.max(mid + 0.09, f.v0 + 0.05);
        if (h - 0.5 - v0 > 0.1) put(p + 0.008, v0, 0, q - 0.008, h - 0.5, 0.034, tailDim(C.cream, 0.68 + 0.4 * k), { wear: 1, rim: 0.35 });
        if (k > 0.8 && h - 0.5 - v0 > 0.8) streaks(put, (p + q) / 2, h - 0.55, 0.4, 0.8, 0.033, [0.34, 0.25, 0.15]);
      }
    });
    if (!f.over) put(f.p, 0, 0, f.q, 0.15, 0.08, C.iron, TAILS);
    if (!f.over && !f.under) (put(p0, mid - 0.04, 0, q0, mid + 0.05, 0.075, C.brass, TAILS), put(p0, mid + 0.05, 0, q0, mid + 0.075, 0.05, C.iron, SOFT));
  }
  put(a + cut, h - 0.48, 0, b - cut, h - 0.42, 0.05, C.brass, TAILS);
  // the shaft under the ceiling on two sides, with its wheels and here and there a belt that hangs loose
  if ((side === "N" || side === "W") && b - a > 1.6) {
    const v = h - 0.24,
      d = 0.21,
      rod = (u0, u1, k, c) => (put(u0, v - k, d - k * 0.6, u1, v + k, d + k * 0.6, c, TAILS), put(u0 + 0.002, v - k * 0.6, d - k, u1 - 0.002, v + k * 0.6, d + k, c, TAILS));
    rod(a + 0.12, b - 0.12, 0.034, [0.5, 0.48, 0.47]);
    tailCut(a + 0.12, b - 0.12, 1.9, (p, q, i) => {
      const u = lerp(p, q, 0.3 + 0.4 * hash(seed + i));
      put(p + 0.1, v - 0.07, 0, p + 0.18, v + 0.07, d + 0.05, C.iron, TAILS);
      rod(u - 0.045, u + 0.045, 0.13 + 0.05 * hash(seed + i * 3), i % 2 ? C.brass : C.wood);
    });
  }
  return put;
}
function tailCrankDeck(r, x0, z0, x1, z1, h, o = {}) {
  deckAndRoof(r, x0, z0, x1, z1, h, { plate: 0.9, worn: 0.9, c: [0.25, 0.21, 0.18], roof: [0.2, 0.17, 0.14] });
  tailCut(x0, x1, 1.8, (p, q, i) => i && r.box(p - 0.05, h - 0.12, z0, p + 0.05, h - 0.03, z1, TAILK.wood, TAILS));
}
function tailCrankArch(r, ax, line, a, b, top) {
  const box = tailAcross(r, ax, line);
  box(a, -0.3, -0.27, b, 0.004, 0.27, 15, { kind: "deck", wear: 1 });
  for (const s of [-1, 1]) {
    for (const [p, q] of [[a - 0.1, a + 0.04], [b - 0.04, b + 0.1]]) (box(p, 0, s * 0.03, q, top, s * 0.35, TAILK.brass, TAILW), box(p - 0.03, 0, s * 0.03, q + 0.03, 0.3, s * 0.38, TAILK.iron, TAILS)); // prettier-ignore
    box(a - 0.12, top - 0.09, s * 0.031, b + 0.12, top + 0.06, s * 0.36, TAILK.iron, TAILW);
    box((a + b) / 2 - 0.12, top - 0.14, s * 0.032, (a + b) / 2 + 0.12, top + 0.12, s * 0.39, TAILK.brass, TAILS);
  }
}

// ---------- the choir: narrow, very high, pale; tall slits and ribs that meet over you, and pipes in ranks. Cold light from far above ----------
const TAILQ = { pale: [0.33, 0.38, 0.48], bone: [0.43, 0.45, 0.47], deep: [0.13, 0.17, 0.27], pipe: [0.55, 0.58, 0.64], tin: [0.42, 0.44, 0.52], gold: [0.62, 0.5, 0.28], cloth: [0.17, 0.22, 0.4] };
function tailChoirWall(r, side, line, a, b, h, holes = [], o = {}) {
  const put = wallFace(r, side, line),
    C = TAILQ,
    seed = line * 1.3 + a * 2 + (alongKey[side] || 0),
    cut = side === "E" || side === "W" ? 0.2 : 0;
  for (const f of tailCore(put, a, b, h, holes, [0.11, 0.14, 0.22])) {
    const p0 = f.p + (f.p === a ? cut : 0),
      q0 = f.q - (f.q === b ? cut : 0);
    if (q0 - p0 < 0.12) continue;
    if (f.over || f.under) {
      put(p0, f.v0 + 0.06, 0, q0, f.v1 - 0.04, 0.03, C.pale, { wear: 0.7, solid: false, rim: 0.3 });
      if (f.over && f.v1 - f.v0 > 1.2) tailRank(put, p0 + 0.1, q0 - 0.1, f.v0 + 0.3, Math.min(f.v1 - 0.2, f.v0 + 2.6), 0.03, seed);
      continue;
    }
    tailCut(p0, q0, 1.55, (p, q, i, n) => {
      const w = q - p,
        k = hash(seed + p * 2.9);
      // a slender pillar, its foot and its neck
      put(p, 0, 0, p + 0.11, h, 0.15, C.bone, { wear: 0.6, rim: 0.4 });
      put(q - 0.11, 0, 0, q, h, 0.15, C.bone, { wear: 0.6, rim: 0.4 });
      // the field between them, and steps that close it to a point at the top
      if (w < 0.5) return void put(p + 0.11, 0.2, 0, q - 0.11, h, 0.02, C.pale, { wear: 0.8, solid: false, rim: 0.2 });
      const top = Math.min(h - 0.35, h * 0.86);
      put(p + 0.11, 0.42, 0, q - 0.11, top, 0.016, tailDim(C.pale, 0.62 + 0.3 * k), { wear: 0.9, solid: false, rim: 0 });
      for (let s = 0; s < 3; s++) for (const [u, e] of [[p + 0.11, 1], [q - 0.11, -1]]) put(u, top - 0.12 * (3 - s), 0, u + e * (w - 0.22) * 0.075 * (s + 1), top - 0.12 * (2 - s) + 0.001, 0.1 - 0.003 * s, C.bone, { wear: 0.6, solid: false, rim: 0.35 }); // prettier-ignore
      put(p + 0.11, top, 0, q - 0.11, h, 0.1, C.bone, { wear: 0.6, solid: false, rim: 0.3 });
      if (h > 3.6 && k > 0.42 && w > 0.8) tailRank(put, p + 0.2, q - 0.2, 1.75, top - 0.95, 0.018, seed + i);
      else if (h > 3.6) (put((p + q) / 2 - 0.09, 1.7, 0.016, (p + q) / 2 + 0.09, top - 0.9, 0.022, [0.05, 0.07, 0.13], { solid: false, rim: 0 }), panelFrame(put, (p + q) / 2 - 0.13, 1.64, (p + q) / 2 + 0.13, top - 0.86, 0.04, 0.05, C.bone));
      put(p + 0.11, 0, 0, q - 0.11, 0.42, 0.13, C.tin, { wear: 0.8 });
      put(p + 0.11, 0.42, 0, q - 0.11, 0.46, 0.16, C.bone, { wear: 0.8, solid: false });
    });
    put(f.p, 0, 0, f.q, 0.1, 0.19, C.deep, TAILS);
  }
  return put;
}
// a rank of upright pipes between u0 and u1, longest in the middle, each with its mouth. d: the face they stand on
function tailRank(put, u0, u1, v0, v1, d, seed, o = {}) {
  const w = o.w || 0.11,
    n = Math.max(2, Math.floor((u1 - u0) / (w + 0.02))),
    s = (u1 - u0) / n;
  put(u0 - 0.02, v0 - 0.08, d, u1 + 0.02, v0, d + w + 0.05, TAILQ.deep, TAILS);
  for (let i = 0; i < n; i++) {
    const u = u0 + s * (i + 0.5),
      t = 1 - Math.abs((i + 0.5) / n - 0.5) * 2,
      v = lerp(v0, v1, 0.55 + 0.45 * t),
      c = hash(seed + i * 3.3) > 0.88 ? TAILQ.tin : TAILQ.pipe,
      k = w * 0.5;
    put(u - k, v0, d, u + k, v, d + w * 0.7, tailDim(c, 0.85), { wear: 0.6, solid: false, rim: 0.3 });
    put(u - k * 0.6, v0, d + w * 0.7, u + k * 0.6, v - 0.004, d + w, c, { wear: 0.4, solid: false, rim: 0.7 });
    put(u - k * 0.6, v0 + 0.14, d + w, u + k * 0.6, v0 + 0.19, d + w + 0.004, [0.04, 0.05, 0.09], { solid: false, rim: 0 });
  }
}
function tailChoirDeck(r, x0, z0, x1, z1, h, o = {}) {
  const long = x1 - x0 > z1 - z0,
    C = TAILQ;
  r.box(x0, -0.3, z0, x1, -0.012, z1, [0.09, 0.1, 0.15], { wear: 0.2 });
  r.box(x0, h, z0, x1, h + 0.25, z1, [0.06, 0.08, 0.15], { wear: 0.2 });
  // long smooth slabs that run the way you walk, a pale line down the middle
  const [a, b, c, d] = long ? [z0, z1, x0, x1] : [x0, x1, z0, z1],
    lay = (p, y0, q, pp, y1, qq, col, k) => (long ? r.box(q, y0, p, qq, y1, pp, col, k) : r.box(p, y0, q, pp, y1, qq, col, k));
  tailCut(a, b, 0.62, (p, q, i, n) =>
    tailCut(c + (i % 2 ? 0 : 0.01), d, 2.6, (s, t) => lay(p + 0.007, -0.05, s + 0.007, q - 0.007, 0, t - 0.007, tailDim(n % 2 && i === (n - 1) / 2 ? [0.36, 0.38, 0.42] : [0.2, 0.225, 0.3], 0.85 + 0.3 * hash(p * 3 + s)), { wear: 0.6, rim: 0.25 })),
  );
  // ribs across, stepping down to the pillars
  tailCut(c, d, 1.55, (p, q, i) => {
    for (const [e, y] of [[0, 0.1], [0.24, 0.2], [0.4, 0.34]]) { // prettier-ignore
      const m = (b - a) * e;
      if (!e) lay(a, h - y, p - 0.07, b, h, p + 0.07, C.bone, { wear: 0.6, solid: false, rim: 0.3 });
      else for (const [u, v] of [[a, a + m * 0.6], [b - m * 0.6, b]]) lay(u, h - y - 0.12 * (1 - e), p - 0.07 + e * 0.02, v, h - 0.1, p + 0.07 - e * 0.02, C.bone, { wear: 0.6, solid: false, rim: 0.3 }); // prettier-ignore
    }
  });
}
function tailChoirArch(r, ax, line, a, b, top) {
  const box = tailAcross(r, ax, line),
    C = TAILQ;
  box(a, -0.3, -0.27, b, 0.004, 0.27, C.deep, { wear: 0.8 });
  for (const s of [-1, 1]) {
    for (const [p, q] of [[a - 0.12, a + 0.03], [b - 0.03, b + 0.12]]) box(p, 0, s * 0.03, q, top + 0.05, s * 0.42, C.bone, { wear: 0.6 }); // prettier-ignore
    for (let i = 0; i < 3; i++) for (const [u, e] of [[a + 0.03, 1], [b - 0.03, -1]]) box(u, top - 0.24 + i * 0.09, s * 0.03, u + e * (b - a) * 0.13 * (i + 1), top - 0.15 + i * 0.09, s * (0.4 - 0.004 * i), C.bone, TAILS); // prettier-ignore
    box(a - 0.12, top + 0.02, s * 0.031, b + 0.12, top + 0.14, s * 0.44, C.gold, { wear: 1, solid: false });
  }
}

// ---------- the green: low, white enamel gone yellow, water under the gratings, and everything grown over ----------
const TAILG = { enamel: [0.52, 0.56, 0.47], stain: [0.33, 0.33, 0.2], moss: [0.16, 0.25, 0.1], earth: [0.15, 0.11, 0.08], pipe: [0.24, 0.38, 0.36], trough: [0.38, 0.42, 0.38], bloom: [0.72, 0.36, 0.5] };
function tailGreenWall(r, side, line, a, b, h, holes = [], o = {}) {
  const put = wallFace(r, side, line),
    C = TAILG,
    seed = line * 3.1 + a + (alongKey[side] || 0),
    rnd = tailRnd(Math.round(seed * 971) >>> 0),
    cut = side === "E" || side === "W" ? 0.05 : 0;
  for (const f of tailCore(put, a, b, h, holes, [0.07, 0.09, 0.06])) {
    const p0 = f.p + (f.p === a ? cut : 0),
      q0 = f.q - (f.q === b ? cut : 0);
    if (q0 - p0 < 0.1) continue;
    tailCut(p0, q0, 1.15, (p, q, i) => {
      const k = rnd(),
        c = [0, 1, 2].map(j => lerp(C.enamel[j], C.stain[j], k * 0.8));
      if (f.v1 - f.v0 > 1.5 && !f.over) {
        // rounded enamel panels, the lower edge eaten; now and then one is out and earth looks through
        if (k > 0.86 && q - p > 0.6) (hollow(put, p + 0.05, 0.3, q - 0.05, h - 0.3, seed + i), put(p + 0.05, 0.3, 0.003, q - 0.05, 0.75, 0.06, C.earth, { kind: "cloth", solid: false }));
        else (put(p + 0.02, 0.3, 0, q - 0.02, h - 0.24, 0.028, c, { wear: 1, rim: 0.3 }), put(p + 0.07, 0.36, 0.028, q - 0.07, h - 0.3, 0.042, c.map(v => v * 1.08), { wear: 1, solid: false, rim: 0.25 }));
        // the damp climbs: moss in ragged steps
        for (let j = 0, n = Math.ceil((q - p) / 0.13); j < n; j++) {
          const u = lerp(p, q, j / n),
            v = 0.2 + (0.75 * hash(seed + u * 2.3) ** 2 + 0.16 * rnd()) * (k + 0.35);
          put(u, 0, 0, lerp(p, q, (j + 1) / n), v, 0.05 + 0.02 * rnd(), tailDim(C.moss, 0.7 + 0.6 * rnd()), { kind: "cloth", solid: false });
        }
        if (k > 0.5) tailLeaves(r, ...tailAt(put, lerp(p, q, 0.5), 0.12, 0.1), 0.26, 7, rnd, { high: 0.35 });
        if (k < 0.45) tailVine(r, put, lerp(p, q, 0.2 + k), h - 0.12, 0.5 + 1.1 * rnd(), rnd);
      } else put(p0, f.v0 + 0.02, 0, q0, f.v1 - 0.02, 0.03, tailDim(C.enamel, 0.8), { wear: 1, solid: false, rim: 0.3 });
    });
  }
  // the water main under the ceiling
  if (side === "N" || side === "E") {
    const v = h - 0.13;
    put(a + 0.1, v - 0.055, 0.05, b - 0.1, v + 0.055, 0.12, C.pipe, TAILS);
    put(a + 0.1015, v - 0.032, 0.03, b - 0.1015, v + 0.032, 0.14, C.pipe, TAILS);
    tailCut(a + 0.2, b - 0.2, 1.3, p => put(p, v - 0.075, 0, p + 0.06, v + 0.075, 0.155, [0.4, 0.3, 0.16], TAILS));
  }
  return put;
}
// a vine down a wall from height v, l long, with leaves
function tailVine(r, put, u, v, l, rnd) {
  let q = u;
  const n = Math.ceil(l / 0.16);
  for (let i = 0; i < n; i++) {
    const w = q + (rnd() - 0.5) * 0.09,
      y = v - (i * l) / n;
    put(Math.min(q, w) - 0.009, y - l / n, 0.03, Math.max(q, w) + 0.009, y, 0.062, [0.17, 0.21, 0.09], TAILC);
    const [x, yy, z] = tailAt(put, w, y - 0.08, 0.1);
    tailLeaves(r, x, yy, z, 0.06, 2, rnd, { leaf: 0.07 + 0.03 * rnd(), high: 0.06 });
    q = w;
  }
}
function tailGreenDeck(r, x0, z0, x1, z1, h, o = {}) {
  r.box(x0, -0.3, z0, x1, -0.03, z1, [0.05, 0.07, 0.06], { wear: 0.3, wet: 1, rim: 0 });
  r.box(x0, h, z0, x1, h + 0.25, z1, [0.08, 0.1, 0.08], { wear: 0.2 });
  const s = 1.05;
  tailCut(x0, x1, s, (a, b) =>
    tailCut(z0, z1, s, (c, d) => {
      const k = hash(a * 2.7 + c * 6.1);
      // plates worn wet, and between them gratings you see the water through
      if (k < 0.3) (r.box(a + 0.01, -0.028, c + 0.01, b - 0.01, -0.02, d - 0.01, [0.05, 0.09, 0.08], { wet: 1, rim: 0 }), tailCut(a + 0.016, b - 0.01, 0.105, (p, q) => r.box(p, -0.05, c + 0.012, p + 0.045, 0, d - 0.012, [0.25, 0.27, 0.22], { wear: 1, rim: 0.4 })));
      else r.box(a + 0.01, -0.05, c + 0.01, b - 0.01, 0, d - 0.01, k > 0.75 ? [0.17, 0.2, 0.12] : tailDim([0.27, 0.29, 0.25], 0.85 + 0.3 * k), { kind: k > 0.75 ? "cloth" : "deck", wear: 1, wet: k > 0.6 ? 0.5 : 0.15 });
      r.box(a + 0.02, h - 0.035, c + 0.02, b - 0.02, h, d - 0.02, tailDim([0.3, 0.33, 0.26], 0.6 + 0.5 * hash(k * 9)), { wear: 1, solid: false });
    }),
  );
}
function tailGreenArch(r, ax, line, a, b, top) {
  const box = tailAcross(r, ax, line),
    rnd = tailRnd(Math.round((line + a) * 877) >>> 0);
  box(a, -0.3, -0.27, b, 0.004, 0.27, [0.2, 0.23, 0.15], { kind: "cloth", wear: 1 });
  for (const s of [-1, 1]) {
    for (const [p, q] of [[a - 0.09, a + 0.04], [b - 0.04, b + 0.09]]) box(p, 0, s * 0.03, q, top + 0.08, s * 0.34, TAILG.trough, TAILW); // prettier-ignore
    box(a + 0.04, top - 0.03, s * 0.03, b - 0.04, top + 0.08, s * 0.34, TAILG.trough, TAILW);
  }
  for (let i = 0; i < 9; i++) {
    const u = lerp(a + 0.05, b - 0.05, rnd()),
      l = 0.12 + 0.4 * rnd() * (Math.abs((u - a) / (b - a) - 0.5) * 2),
      p = ax ? [line + 0.3 * (i % 2 ? 1 : -1), top - l / 2, u] : [u, top - l / 2, line + 0.3 * (i % 2 ? 1 : -1)];
    box(u - 0.008, top - l, (i % 2 ? 1 : -1) * 0.3 - 0.008, u + 0.008, top, (i % 2 ? 1 : -1) * 0.3 + 0.008, [0.17, 0.22, 0.09], TAILC);
    tailLeaves(r, ...p, 0.05, 3, rnd, { leaf: 0.06, high: l / 2, up: -1 });
  }
}

// ---------- the lockup: pale paint, one orange line at the same height through the whole ship, everything twice, hard white light ----------
const TAILL = { pale: [0.5, 0.53, 0.56], dark: [0.12, 0.14, 0.18], line: [0.82, 0.36, 0.1], steel: [0.36, 0.39, 0.43], bar: [0.42, 0.44, 0.47], blue: [0.16, 0.22, 0.33], bench: [0.28, 0.3, 0.33] };
function tailLockupWall(r, side, line, a, b, h, holes = [], o = {}) {
  const put = wallFace(r, side, line),
    C = TAILL,
    cut = side === "E" || side === "W" ? 0.05 : 0;
  for (const f of tailCore(put, a, b, h, holes, C.dark)) {
    const p0 = f.p + (f.p === a ? cut : 0),
      q0 = f.q - (f.q === b ? cut : 0);
    if (q0 - p0 < 0.08) continue;
    if (f.under || f.over) {
      if (f.v1 - f.v0 > 0.2) put(p0, f.v0 + 0.04, 0, q0, f.v1 - 0.04, 0.036, C.pale, { wear: 0.35, rim: 0.4, solid: false });
      continue;
    }
    put(p0, 0, 0, q0, 0.42, 0.045, C.dark, { wear: 0.6 });
    tailCut(p0, q0, 2.0, (p, q) => {
      put(p + 0.008, 0.44, 0, q - 0.008, 1.42, 0.036, C.pale, { wear: 0.4, rim: 0.4 });
      put(p + 0.008, 1.53, 0, q - 0.008, h - 0.3, 0.036, tailDim(C.pale, 0.93), { wear: 0.35, rim: 0.4 });
    });
    put(p0, 1.42, 0, q0, 1.53, 0.028, C.line, { wear: 0.7, solid: false, rim: 0.2 });
    put(p0, h - 0.29, 0, q0, h - 0.18, 0.1, C.steel, TAILS);
  }
  return put;
}
function tailLockupDeck(r, x0, z0, x1, z1, h, o = {}) {
  deckAndRoof(r, x0, z0, x1, z1, h, { plate: 1, kind: "steel", worn: 0.45, c: [0.25, 0.27, 0.3], roof: [0.24, 0.26, 0.29] });
}
function tailLockupArch(r, ax, line, a, b, top) {
  const box = tailAcross(r, ax, line),
    C = TAILL;
  box(a, -0.3, -0.27, b, 0.004, 0.27, C.dark, { wear: 0.6 });
  for (const s of [-1, 1]) {
    for (const [p, q] of [[a - 0.16, a + 0.02], [b - 0.02, b + 0.16]]) (box(p, 0, s * 0.03, q, top + 0.16, s * 0.36, C.steel, { wear: 0.5 }), box(p + 0.05, 0.3, s * 0.36, q - 0.05, top - 0.1, s * 0.366, C.dark, SOFT)); // prettier-ignore
    box(a + 0.02, top - 0.02, s * 0.03, b - 0.02, top + 0.16, s * 0.36, C.steel, { wear: 0.5 });
    box(a + 0.02, top + 0.02, s * 0.36, b - 0.02, top + 0.09, s * 0.366, C.line, SOFT);
  }
}
// a leaf of bars: for its gates and its cells. d: a Mover, w wide, its zero in the middle of the hole on the floor
function tailBars(d, w, top, c = TAILL.bar) {
  const o = { wear: 0.8 };
  for (const y of [0.03, 1.02, top - 0.1]) d.box(-w / 2, y, -0.03, w / 2, y + 0.08, 0.03, TAILL.steel, o);
  for (const x of [-w / 2, w / 2 - 0.07]) d.box(x, 0.11, -0.03, x + 0.07, top - 0.1, 0.03, TAILL.steel, o);
  tailCut(-w / 2 + 0.07, w / 2 - 0.07, 0.135, (p, q, i) => i && d.box(p - 0.014, 0.11, -0.014, p + 0.014, top - 0.1, 0.014, c, o));
  d.box(w / 2 - 0.26, 0.9, 0.031, w / 2 - 0.02, 1.24, 0.075, TAILL.line, { wear: 1, solid: false });
  d.box(w / 2 - 0.26, 0.9, -0.075, w / 2 - 0.02, 1.24, -0.031, TAILL.line, { wear: 1, solid: false });
}

// ---------- the waystation: nothing here was made for its place. Shutters, awnings, cloth, paint over paint, and small coloured lamps ----------
const TAILM = { teal: [0.13, 0.35, 0.36], mustard: [0.58, 0.41, 0.14], plum: [0.32, 0.15, 0.27], rust: [0.47, 0.22, 0.12], bone: [0.52, 0.48, 0.4], dark: [0.12, 0.11, 0.15], wood: [0.33, 0.22, 0.15] };
const TAILM_ROW = [TAILM.teal, TAILM.rust, TAILM.bone, TAILM.plum, TAILM.mustard];
function tailLampWall(r, side, line, a, b, h, holes = [], o = {}) {
  const put = wallFace(r, side, line),
    C = TAILM,
    seed = line * 1.9 + a * 3 + (alongKey[side] || 0),
    cut = side === "E" || side === "W" ? 0.09 : 0;
  for (const f of tailCore(put, a, b, h, holes, C.dark)) {
    const p0 = f.p + (f.p === a ? cut : 0),
      q0 = f.q - (f.q === b ? cut : 0);
    if (q0 - p0 < 0.08) continue;
    if (f.over || f.under) {
      put(p0, f.v0 + 0.03, 0, q0, f.v1 - 0.03, 0.04, tailDim(TAILM_ROW[Math.floor(hash(seed) * 4.99)], 0.8), TAILS);
      continue;
    }
    tailCut(p0, q0, 1.7, (p, q, i) => {
      const k = hash(seed + p * 1.9),
        c = tailDim(TAILM_ROW[Math.floor(hash(seed + p * 5.3) * 4.99)], 0.75 + 0.3 * k),
        w = q - p;
      if (k < 0.34) {
        // boards nailed upright, no two as long
        tailCut(p + 0.03, q - 0.03, 0.22, (s, t, j) => put(s + 0.006, 0.1, 0, t - 0.006, h - 0.34 - 0.12 * hash(seed + s * 7), 0.03 + 0.012 * hash(s * 9), tailDim(C.wood, 0.75 + 0.6 * hash(s * 11 + seed)), TAILS));
        put(p + 0.03, 1.5, 0.045, q - 0.03, 1.6, 0.066, C.wood, TAILS);
      } else if (k < 0.62) {
        // a rolled shutter, painted long ago
        for (let v = 0.1; v < h - 0.4; v += 0.115) put(p + 0.08, v, 0, q - 0.08, v + 0.1, 0.04, tailDim(c, v < 1.1 ? 0.8 : 1), { wear: 1, solid: false, rim: 0.35 });
        for (const u of [p + 0.02, q - 0.08]) put(u, 0, 0, u + 0.06, h - 0.3, 0.07, C.bone, TAILS);
      } else {
        // two sheets of plate, the paint in two colours that met at hip height
        put(p + 0.02, 0.1, 0, q - 0.02, 1.02, 0.036, c, TAILS), put(p + 0.02, 1.04, 0, q - 0.02, h - 0.32, 0.03, tailDim(C.bone, 0.62 + 0.3 * k), TAILS);
        if (k > 0.84 && w > 0.9) HURT.patch(put, p + 0.1, 1.12, q - 0.1, h - 0.45, tailDim(C.bone, 0.8), seed + i);
        else handDirt(put, (p + q) / 2, 1.25, w * 0.5, 0.4, 0.031);
      }
    });
    put(f.p, 0, 0, f.q, 0.1, 0.05, [0.2, 0.18, 0.2], TAILS);
  }
  put(a + cut, h - 0.3, 0, b - cut, h - 0.2, 0.08, C.wood, TAILS);
  return put;
}
function tailLampDeck(r, x0, z0, x1, z1, h, o = {}) {
  deckAndRoof(r, x0, z0, x1, z1, h, { plate: 1.35, worn: 1, c: [0.29, 0.25, 0.25], roof: [0.17, 0.15, 0.19] });
  tailCut(x0, x1, 3, (p, q, i) => tailCut(z0, z1, 3, (s, t, j) => hash(p * 3 + s * 7) > 0.66 && floorPatch(r, p + 0.6, s + 0.5, p + 1.5, s + 1.3, [0.24 + 0.05 * hash(p), 0.21, 0.2 + 0.04 * hash(s)])));
}
function tailLampArch(r, ax, line, a, b, top) {
  const box = tailAcross(r, ax, line),
    c = TAILM_ROW[Math.floor(hash(line * 3 + a) * 4.99)];
  box(a, -0.3, -0.27, b, 0.004, 0.27, 15, { kind: "deck", wear: 1 });
  for (const s of [-1, 1]) {
    for (const [p, q] of [[a - 0.1, a + 0.03], [b - 0.03, b + 0.1]]) box(p, 0, s * 0.03, q, top + 0.03, s * 0.35, TAILM.wood, TAILW); // prettier-ignore
    box(a - 0.16, top - 0.06, s * 0.031, b + 0.16, top + 0.1, s * 0.37, TAILM.wood, TAILW);
    // a short curtain, cut in strips
    if (s > 0) tailCut(a + 0.05, b - 0.05, 0.17, (p, q, i) => box(p + 0.004, top - 0.2 - 0.16 * hash(p * 7), 0.33, q - 0.004, top - 0.05, 0.342, tailDim(c, 0.8 + 0.4 * hash(p * 5)), TAILC));
  }
}
// a string of little lamps between two points: they glow, they light nothing
function tailBulbs(r, a, b, sag, rnd, cols = [[1, 0.55, 0.2], [1, 0.3, 0.22], [0.3, 0.9, 0.8], [1, 0.8, 0.45]]) {
  cable(r, a, b, sag, BLACK, 0.007);
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]),
    n = Math.max(2, Math.round(l / 0.42));
  for (let i = 1; i < n; i++) {
    const t = i / n,
      x = lerp(a[0], b[0], t),
      z = lerp(a[2], b[2], t),
      y = lerp(a[1], b[1], t) - 4 * sag * t * (1 - t);
    r.box(x - 0.012, y - 0.04, z - 0.012, x + 0.012, y + 0.004, z + 0.012, BLACK, SOFT);
    const c = rnd.pick(cols),
      on = rnd() > 0.25;
    Object.assign(r.box(x - 0.026, y - 0.1, z - 0.026, x + 0.026, y - 0.04, z + 0.026, on ? c : tailDim(c, 0.25), on ? { glow: 0.25, solid: false } : { kind: "glass", solid: false }), { lampless: true });
  }
}

// ---------- the list ----------
addHull("hauler", {
  name: "Hauler",
  say: "A cargo ship. One long spine, holds on both sides.",
  names: ["Marro Tan", "Long Haul", "Patient Ox", "Tare Weight", "Second Load", "Broad Back", "Anna Freight", "Slow Money", "Last Pallet", "Under Tonnage"],
  shape: "spine",
  pal: { wall: TAILH.red, trim: TAILH.rib, paint: TAILH.yellow, dark: [0.17, 0.12, 0.11], lamp: [1, 0.56, 0.24], amb: [0.07, 0.052, 0.056] },
  h: [2.7, 3],
  amb: [0.085, 0.064, 0.07],
  haze: 0.005,
  leaf: [0.6, 0.36, 0.12],
  wall: tailHaulerWall,
  deck: tailHaulerDeck,
  arch: tailHaulerArch,
  rooms: [],
});
addHull("crank", {
  name: "Crank ship",
  say: "She made her power by hand. A ring of rooms round one great wheel.",
  names: ["Dray", "Six Hundred", "Good Shoulder", "Mill Hand", "Windlass", "Even Turn", "Treadle", "Old Effort", "Second Shift", "Blister"],
  shape: "ring",
  pal: { wall: TAILK.ox, trim: TAILK.brass, paint: TAILK.cream, dark: [0.1, 0.08, 0.08], lamp: [1, 0.78, 0.42], amb: [0.062, 0.05, 0.046] },
  h: [2.7, 3.1],
  amb: [0.075, 0.064, 0.064],
  haze: 0.004,
  leaf: [0.17, 0.27, 0.22],
  wall: tailCrankWall,
  deck: tailCrankDeck,
  arch: tailCrankArch,
  rooms: [],
});
addHull("choir", {
  name: "Choir ship",
  say: "Halls one after another, narrow and high. Every sound goes all the way through her.",
  names: ["Low Voice", "Held Note", "Evening Office", "Quiet Hour", "Third Part", "Breath Between", "Order of Sleep", "Plain Song", "Answering"],
  shape: "halls",
  pal: { wall: TAILQ.pale, trim: TAILQ.bone, paint: TAILQ.gold, dark: TAILQ.deep, lamp: [0.62, 0.78, 1], amb: [0.034, 0.045, 0.08] },
  h: [4.6, 6.4],
  amb: [0.034, 0.045, 0.08],
  haze: 0.007,
  leaf: [0.24, 0.29, 0.42],
  wall: tailChoirWall,
  deck: tailChoirDeck,
  arch: tailChoirArch,
  rooms: [],
});
addHull("green", {
  name: "Garden ship",
  say: "She fed people. Nobody has cut anything back for years.",
  names: ["Oma Reth", "Kitchen Ground", "Third Crop", "Ninety Mouths", "Seedbed", "Wet Season", "Good Earth", "Plenty", "Fallow"],
  shape: "winding",
  pal: { wall: TAILG.enamel, trim: TAILG.trough, paint: TAILG.bloom, dark: [0.07, 0.09, 0.06], lamp: [0.86, 1, 0.55], amb: [0.05, 0.07, 0.045] },
  h: [2.35, 2.5],
  amb: [0.05, 0.07, 0.045],
  haze: 0.009,
  leaf: [0.44, 0.48, 0.38],
  wall: tailGreenWall,
  deck: tailGreenDeck,
  arch: tailGreenArch,
  air: true,
  rooms: [],
});
addHull("lockup", {
  name: "Guard cutter",
  say: "A cutter with cells. Left and right of her are the same.",
  names: ["Straight Edge", "Due Process", "Fair Warning", "Count Twice", "Standing Order", "Clean Hands", "Good Conduct", "Held Pending", "Plain Duty"],
  shape: "mirror",
  pal: { wall: TAILL.pale, trim: TAILL.steel, paint: TAILL.line, dark: TAILL.dark, lamp: [0.86, 0.94, 1], amb: [0.05, 0.058, 0.07] },
  h: [2.6, 2.8],
  amb: [0.05, 0.058, 0.07],
  haze: 0.002,
  leaf: [0.3, 0.33, 0.38],
  wall: tailLockupWall,
  deck: tailLockupDeck,
  arch: tailLockupArch,
  gate: tailBars,
  rooms: [],
});
addHull("lamp", {
  name: "Waystation",
  say: "A small station with a market in its ring, and arms on both sides.",
  names: ["Lamp Nine", "Lamp Four", "Halfway Lamp", "Lamp Thirty", "Kettle Stop", "Lamp Two", "Dry Dock Fair", "Lamp Eleven"],
  shape: "hub",
  pal: { wall: TAILM.bone, trim: TAILM.wood, paint: TAILM.teal, dark: TAILM.dark, lamp: [1, 0.5, 0.26], amb: [0.07, 0.052, 0.075] },
  h: [2.8, 3.2],
  amb: [0.07, 0.052, 0.075],
  haze: 0.005,
  leaf: [0.13, 0.33, 0.34],
  wall: tailLampWall,
  deck: tailLampDeck,
  arch: tailLampArch,
  rooms: [],
});

// ---------- more small parts, used by several hulls ----------
// is this piece of floor free? Then it is taken, and yes
const tailFree = (K, x0, z0, x1, z1) => K.clear(x0, z0, x1, z1) && (K.take(x0, z0, x1, z1), true);
// what moves in play and stands in people's way: { W, box: [x0, z0, x1, z1] | null }
let TAIL_STOPS = [];
// the floor under something that moved is free again, or not, for whoever walks there by himself (as raidStop does)
function tailNav(x0, z0, x1, z1) {
  const N = typeof FOES === "object" && FOES.nav, W = TAIL.W; // prettier-ignore
  if (!N || !W || FIGHT.place !== PLACE) return;
  for (let j = Math.max(0, Math.floor((z0 - 0.5 - N.z) / NAV_S)); j <= Math.floor((z1 + 0.5 - N.z) / NAV_S) && j < N.h; j++)
    for (let i = Math.max(0, Math.floor((x0 - 0.5 - N.x) / NAV_S)); i <= Math.floor((x1 + 0.5 - N.x) / NAV_S) && i < N.w; i++) {
      const x = N.x + (i + 0.5) * NAV_S, z = N.z + (j + 0.5) * NAV_S; // prettier-ignore
      // (the line through a doorway is laid by hand in 52: there only what moves counts, and the hole itself is the door's)
      const d = W.plan.doors.find(d => Math.abs((d.ax ? x : z) - d.line) < 1 && Math.abs((d.ax ? z : x) - d.at) < 0.25);
      if (d && Math.abs((d.ax ? x : z) - d.line) < 0.4) continue;
      N.ok[j * N.w + i] = d ? +!TAIL_STOPS.some(s => s.W === W && s.box && x > s.box[0] - 0.2 && x < s.box[2] + 0.2 && z > s.box[1] - 0.2 && z < s.box[3] + 0.2) : standAt(x, z, 0.3) ? 1 : 0;
    }
}
// something that moves or goes away blocks the others too: stop.set([x0, y0, z0, x1, y1, z1]) or stop.set(null)
function tailStopper(K, box = null) {
  const s = new Float64Array(7), e = { W: K.W, box: null }, S = SOLID; // prettier-ignore
  let still = null, lists = [], want = box, dirty = true; // prettier-ignore
  TAIL_STOPS = TAIL_STOPS.filter(q => q.W === K.W || q.W === TAIL.W);
  TAIL_STOPS.push(e);
  K.tick(() => {
    if (TAIL.W !== K.W || (!dirty && still === S.still)) return;
    const was = e.box;
    if (still === S.still) for (const l of lists) l.splice(l.indexOf(s), 1);
    (lists = []), (still = S.still), (dirty = false), (e.box = want && want[1] < 1.7 ? [want[0], want[2], want[3], want[5]] : null);
    if (want) {
      s.set(want);
      for (let i = Math.floor(want[0] / S.cell); i <= Math.floor(want[3] / S.cell); i++)
        for (let j = Math.floor(want[2] / S.cell); j <= Math.floor(want[5] / S.cell); j++) { const k = i * 4096 + j; if (!still.has(k)) still.set(k, []); still.get(k).push(s), lists.push(still.get(k)); } // prettier-ignore
    }
    for (const q of [was, e.box]) if (q) tailNav(...q);
  });
  return { set: b => ((want = b), (dirty = true)) };
}
// a noise that people hear, as far as m metres (52 has tailNoise; without it: the game's own)
const tailLoud = (x, z, m) => (typeof tailNoise === "function" ? tailNoise(x, z, m) : typeof noiseMake === "function" && noiseMake(x, z, m, 0.7));
// a chair or a stool that fell over: turned on its side
const tailFallen = (r, name, x, z, yaw, o = {}) => {
  const m = new Boxes();
  modelAt(m, name, 0, 0, 0, "N", o);
  const c = Math.cos(yaw), s = Math.sin(yaw); // prettier-ignore
  for (const b of m.list) {
    // laid on its back: up becomes back
    const p = [b.a, b.b].map(q => [q[0], q[2], -q[1]]),
      lo = [0, 1, 2].map(i => Math.min(p[0][i], p[1][i])),
      hi = [0, 1, 2].map(i => Math.max(p[0][i], p[1][i]));
    r.box(x + lo[0], lo[1] + 0.003, z + lo[2], x + hi[0], hi[1] + 0.003, z + hi[2], b.c, { kind: b.kind, wear: b.wear, solid: false, turn: [0, yaw, 0], pivot: [x, 0, z] });
  }
};
// loose sheets on the floor or a table about (x, z)
function tailSheets(r, x, z, s, n, rnd, y = 0) {
  for (let i = 0; i < n; i++) {
    const a = x + (rnd() - 0.5) * s * 2, b = z + (rnd() - 0.5) * s * 2; // prettier-ignore
    r.box(a - 0.1, y + 0.002 + i * 0.0015, b - 0.14, a + 0.1, y + 0.0035 + i * 0.0015, b + 0.14, tailDim(PAPER, 0.6 + 0.4 * rnd()), { kind: "cloth", solid: false, rim: 0, turn: [0, rnd() * 3, 0] });
  }
}
// what fell out of a pack: a few small lumps
function tailLitter(r, x, z, s, n, rnd, cols = [[0.3, 0.27, 0.26], [0.4, 0.26, 0.17], [0.22, 0.27, 0.3]]) {
  for (let i = 0; i < n; i++) {
    const a = x + (rnd() - 0.5) * s * 2, b = z + (rnd() - 0.5) * s * 2, k = 0.03 + 0.07 * rnd(); // prettier-ignore
    r.box(a - k, 0, b - k * 0.6, a + k, k * (0.5 + rnd()), b + k * 0.6, rnd.pick(cols), { solid: false, wear: 1, turn: [0, rnd() * 3, 0] });
  }
}
// a double of a hull's room lamp: K.light round a pendant, `big` for holds
const tailHang = (K, x, z, y, o = {}) => K.light(tailPendant(K.r, x, z, y, K.h - 0.03, { c: K.pal.lamp, ...o }), o);
// the one big thing of a room must find its place: when what is kept for a tale stands in its way, that gives way first and finds another corner. fn: () => K.spot(...) or K.along(...)
function tailMust(K, fn) {
  let s = fn();
  if (s || !K.free) return s;
  const held = K.room.put.filter(p => p.held), was = held.map(p => [p, p.held, p.spot, p.back, p.front]), off = () => { for (const p of held) (p.held && K.free(p.held), (p.held = null), (p.spot = null), (p.back = null)); }; // prettier-ignore
  // (but no scene of a tale may be left without a place: another try, and at last the big thing stays away)
  for (let i = 0; i < 4 && held.length; i++) {
    off(), (s = fn());
    if (typeof tailHoldFloor === "function") tailHoldFloor(K);
    else tailReserve(K);
    if (s && held.every(p => p.spot || p.what !== "beat")) return s;
    if (s && s.took) K.free(s.took);
  }
  off();
  for (const [p, t, spot, back, front] of was) ((p.held = K.take(...t)), (p.spot = spot), (p.back = back), (p.front = front));
  return null;
}
// turn mover m by angle a round the line through its zero along axis ax (0 x, 1 y, 2 z)
function tailSpin(m, ax, a) {
  const c = Math.cos(a), s = Math.sin(a), p = m.at, M = (m.mat ||= new Float32Array(16)); // prettier-ignore
  if (ax === 0) M.set([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, p[0], p[1], p[2], 1]);
  else if (ax === 1) M.set([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, p[0], p[1], p[2], 1]);
  else M.set([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, p[0], p[1], p[2], 1]);
}
// a wheel round the axis ax (0 or 2) into boxes B, its middle at zero: a rim of n pieces R wide, w thick, spokes, a hub. o.teeth: a tooth on each piece; o.y, o.x, o.z: its middle when not zero
function tailWheel(B, ax, R, w, c, o = {}) {
  const n = o.n || Math.max(10, Math.round(R * 14)), t = o.t || R * 0.14, h = R * Math.tan(Math.PI / n) * 1.03, m = [o.x || 0, o.y || 0, o.z || 0]; // prettier-ignore
  const put = (r0, r1, v, d0, d1, a, col, q = TAILS) =>
    ax === 0
      ? B.box(m[0] + d0, m[1] + r0, m[2] - v, m[0] + d1, m[1] + r1, m[2] + v, col, { ...q, turn: [a, 0, 0], pivot: m })
      : B.box(m[0] - v, m[1] + r0, m[2] + d0, m[0] + v, m[1] + r1, m[2] + d1, col, { ...q, turn: [0, 0, a], pivot: m });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    put(R - t, R, h, -w / 2, w / 2, a, tailDim(c, 0.9 + 0.2 * (i % 2)));
    if (o.teeth) put(R - 0.005, R + t * 0.75, h * 0.5, -w * 0.45, w * 0.45, a, c);
  }
  const k = o.spokes ?? 4;
  for (let i = 0; i < k; i++) put(-R + t * 0.5, R - t * 0.5, R * 0.05 + 0.012, -w * 0.28 - i * 0.0012, w * 0.28 + i * 0.0012, (i / k) * Math.PI, o.spoke || c);
  put(-R * 0.17, R * 0.17, R * 0.17, -w * 0.62, w * 0.62, 0, o.hub || RIM), put(-R * 0.17, R * 0.17, R * 0.17, -w * 0.6, w * 0.6, Math.PI / 4, o.hub || RIM);
}
// something is said to turn, burn or run while section s of the ship has power: 0 to 1 (1 without the builder)
const tailLive = K => (K.W ? K.W.power[K.room.power] ?? 1 : 1);

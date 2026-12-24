// ===== rooms of the garden ship: low, wet, full. What was planted in rows has gone where it liked. You can breathe here =====
// Its one thing: what has grown (tailBush, tailThicket). Crouch in it and they look past you; it closes ways, and you tear or burn it open; and fire goes where the growth goes

// ---------- the growth ----------
const TAIL_GROWN = { W: null, list: [], hid: 0 };
Object.assign(SFX, {
  tailRustle: k => { for (let i = 0; i < 4; i++) k.nz(0.09, 1700, 700, 0.16, "bandpass", 0.8, 0.055 * i + 0.02 * Math.random(), 0.02); }, // prettier-ignore
  tailTear: k => (k.nz(0.3, 900, 300, 0.4, "bandpass", 0.9, 0, 0.05), k.nz(0.12, 1800, 600, 0.2, "bandpass", 1.2, 0.12), k.tone("triangle", 130, 70, 0.14, 0.2, 0.2)),
  tailFire: k => { k.nz(1.5, 500, 280, 0.3, "lowpass", 0.7, 0, 0.3); for (let i = 0; i < 6; i++) k.nz(0.03, 1500, 700, 0.3, "bandpass", 2, 0.1 + Math.random() * 1.2); }, // prettier-ignore
});
SFX_DARK.tailRustle = 1700;
Object.assign(TAIL.hulls.green, {
  built(W) {
    Object.assign(TAIL_GROWN, { W, hid: 0, list: TAIL_GROWN.list.filter(b => b.W === W) });
  },
  // (in it and low: next to nothing. behind it: little)
  notice(f, d) {
    let k = 1;
    for (const b of TAIL_GROWN.list) {
      if (b.gone || b.fire > 0) continue;
      const q = len2(BODY.x - b.x, BODY.z - b.z);
      if (q < b.r && d > 1.4) return BODY.low > 0.5 ? 0.06 : BODY.pace < 0.2 ? 0.3 : 0.6;
      const t = clamp(((b.x - f.p.x) * (BODY.x - f.p.x) + (b.z - f.p.z) * (BODY.z - f.p.z)) / Math.max(0.1, d * d), 0, 1);
      if (d > 1.4 && len2(lerp(f.p.x, BODY.x, t) - b.x, lerp(f.p.z, BODY.z, t) - b.z) < b.r * 0.8) k = Math.min(k, BODY.low > 0.5 ? 0.15 : 0.5);
    }
    return k;
  },
  tick(dt, W) {
    const G = TAIL_GROWN;
    for (const b of G.list) {
      if (b.W !== W || b.gone) continue;
      // you go through it: it moves, and it is heard a little
      const q = len2(BODY.x - b.x, BODY.z - b.z), v = len2(BODY.vx, BODY.vz); // prettier-ignore
      if (q < b.r && v > 0.3 && (b.hear = (b.hear || 0) - v * dt) < 0) ((b.hear = 0.9), (b.shake = 1), sfx("tailRustle", [b.x, 0.8, b.z], BODY.low > 0.5 ? 0.35 : 0.8), tailLoud(b.x, b.z, BODY.low > 0.5 ? 1.6 : 4));
      if (b.shake > 0) ((b.shake = Math.max(0, b.shake - dt * 1.4)), (b.m.at[0] = b.x + Math.sin(b.shake * 24) * 0.018 * b.shake));
      if (b.fire > 0) tailBurn(b, dt, W);
    }
  },
});
// a clump of growth that burns: it flares, hands the fire on to what stands near, hurts who stands in it, and is gone
function tailBurn(b, dt, W) {
  const was = b.fire;
  b.fire += dt;
  const k = Math.min(1, b.fire / 1.2) * clamp((9 - b.fire) / 2, 0, 1);
  if (!b.lamp || (b.beat = (b.beat || 0) - dt) < 0) ((b.beat = 1.2), sfx("tailFire", [b.x, 0.5, b.z], 0.4 + 0.5 * k));
  for (const f of b.flames) { f.hidden = k <= 0.05; const h = Math.floor((b.fire * 9 + f.n * 2.3) % 4) * 0.12; f.at[1] = b.y + h; f.at[0] = b.x + f.dx + Math.sin(b.fire * 13 + f.n) * 0.04; } // prettier-ignore
  if (b.lamp) b.lamp.on = k * (0.8 + 0.2 * Math.sin(b.fire * 17) * Math.sin(b.fire * 7));
  if (Math.random() < dt * 9 * k) fxSpark(b.x + (Math.random() - 0.5) * b.r, b.y + 0.6, b.z + (Math.random() - 0.5) * b.r, (Math.random() - 0.5) * 0.8, 1.6, (Math.random() - 0.5) * 0.8, 1, 0.9);
  if (Math.floor(was / 0.8) !== Math.floor(b.fire / 0.8) && k > 0.4) {
    if (len2(BODY.x - b.x, BODY.z - b.z) < b.r * 0.8) fightHurt(1, [b.x, 0.5, b.z]);
    for (const f of FOES.list) if (!f.dead && !f.off && len2(f.p.x - b.x, f.p.z - b.z) < b.r + 0.2) { vset(FA, f.p.x - b.x, 0, f.p.z - b.z); const l = len2(FA[0], FA[2]) || 1; FA[0] /= l; FA[2] /= l; if (f.hp !== undefined) f.hp = Math.max(1, f.hp - 1); foeFall(f, FA, 1.6, false); } // prettier-ignore
    for (const o of TAIL_GROWN.list) if (o.W === W && !o.gone && !(o.fire > 0) && b.fire > 2 && len2(o.x - b.x, o.z - b.z) < o.r + b.r + 0.9) tailLight(o);
    tailLoud(b.x, b.z, 7);
  }
  if (was < 4.5 && b.fire >= 4.5) ((b.m.hidden = true), STEAM.all.push({ at: [b.x, 0.1, b.z], r: b.r + 0.9, thick: 0, life: 14, seed: b.x, lit: [] }));
  if (b.fire > 9) tailGrownGone(b);
}
// set light to a clump
function tailLight(b) {
  if (b.gone || b.fire > 0) return;
  b.fire = 0.01;
  tailEmit("burn", { at: [b.x, b.y, b.z], id: b.id });
}
// it is away: the floor is free again
function tailGrownGone(b) {
  b.gone = true;
  b.fire = 0;
  b.m.hidden = true;
  b.m.list.forEach(q => (q.solid = false));
  b.m.hard = null;
  b.flames.forEach(f => (f.hidden = true));
  if (b.lamp) b.lamp.on = 0;
  if (b.stop) b.stop.set(null);
  if (b.W && b.W.run.done) b.W.run.done["grown:" + b.id] = 1;
}
// a clump at (x, z), r wide, `high` metres: stems, leaves big and small. o.dry: brown, it lights at a touch; o.solid: nobody goes through; o.bloom: a colour that shows
function tailBush(K, x, z, r, o = {}) {
  const rnd = K.rnd, y = o.y || 0, high = o.high || 1.35, dry = o.dry, m = new Mover("grown", K.r, [x, y, z]); // prettier-ignore
  const G = dry ? [[0.38, 0.3, 0.13], [0.3, 0.22, 0.1], [0.45, 0.37, 0.18], [0.25, 0.2, 0.12]] : o.c || [[0.15, 0.31, 0.12], [0.24, 0.41, 0.14], [0.1, 0.22, 0.12], [0.33, 0.43, 0.16]]; // prettier-ignore
  const n = Math.round((o.n || 62) * (r / 0.6));
  for (let i = 0; i < 7; i++) { const a = rnd() * 6.283, k = r * 0.5 * rnd(); m.box(Math.cos(a) * k - 0.012, 0, Math.sin(a) * k - 0.012, Math.cos(a) * k + 0.012, high * (0.6 + 0.4 * rnd()), Math.sin(a) * k + 0.012, dry ? [0.3, 0.22, 0.12] : [0.18, 0.24, 0.09], { ...TAILC, turn: [(rnd() - 0.5) * 0.5, 0, (rnd() - 0.5) * 0.5] }); } // prettier-ignore
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, t = rnd(), v = high * (0.08 + 0.92 * t), k = r * (0.45 + 0.55 * Math.sin(Math.min(1, t * 1.25 + 0.12) * 2.6)) * Math.sqrt(0.25 + 0.75 * rnd()), l = (o.leaf || 0.125) * (0.7 + 0.8 * rnd()); // prettier-ignore
    m.box(Math.cos(a) * k - l, v - 0.008, Math.sin(a) * k - l * 0.42, Math.cos(a) * k + l, v + 0.008, Math.sin(a) * k + l * 0.42, rnd.pick(G), { kind: "cloth", solid: false, turn: [0, -a, -0.25 - 0.9 * rnd()], wear: 1 });
    if (o.bloom && i % 5 === 0) { const b = o.bloom; m.box(Math.cos(a) * k - 0.04, v + 0.02, Math.sin(a) * k - 0.04, Math.cos(a) * k + 0.04, v + 0.07, Math.sin(a) * k + 0.04, tailDim(b, 0.8 + 0.4 * rnd()), { kind: "cloth", solid: false, turn: [rnd(), rnd(), rnd()] }); } // prettier-ignore
  }
  if (o.solid) m.box(-r * 0.8, 0, -r * 0.8, r * 0.8, high * 0.9, r * 0.8, [0.08, 0.13, 0.07], { kind: "cloth", rim: 0 });
  K.mover(m);
  const flames = Array.from({ length: 4 }, (_, i) => { const f = new Mover("flame", K.r, [x, y, z]); f.n = i; f.dx = (i / 3 - 0.5) * r * 1.2; const dz = (rnd() - 0.5) * r; for (const [w, a, b, c] of [[0.14, 0.05, 0.6, [1, 0.42, 0.1]], [0.08, 0.1, 0.95, [1, 0.62, 0.2]], [0.045, 0.15, 0.5, [1, 0.9, 0.6]]]) Object.assign(f.box(-w, a, dz - w, w, b, dz + w, c, { glow: 0.7, solid: false }), { lampless: true }); f.hidden = true; f.fx = true; return K.mover(f); }); // prettier-ignore
  const b = { W: K.W, id: K.room.id + ":" + TAIL_GROWN.list.length, x, y, z, r, m, flames, fire: 0, dry };
  // (its light, when it burns: one small lamp that is out till then; only for what is dry, the rest is lit by its neighbours)
  if (dry) (b.lamp = K.light(K.r.lamp(x, y + 0.9, z, { power: 13, reach: 6.5, c: [1, 0.46, 0.13], cone: 180, fill: 0.7, shadow: false, on: 0 }), { own: true })), (b.lamp.bare = true);
  if (K.W && K.W.run.done && K.W.run.done["grown:" + b.id]) queueMicrotask(() => tailGrownGone(b));
  if (o.solid) b.stop = tailStopper(K, [x - r * 0.8, 0, z - r * 0.8, x + r * 0.8, high * 0.9, z + r * 0.8]);
  TAIL_GROWN.list.push(b);
  if (dry && !o.solid) K.use({ at: [x, y + Math.min(1.15, high * 0.85), z], near: 2.1, tight: () => true, say: () => (b.gone || b.fire > 0 ? "" : "Set light to it"), touch: () => ({ at: () => [x + (BODY.x - x) * 0.4, y + 0.6, z + (BODY.z - z) * 0.4], n: [0, 1, 0], form: "press", hold: 0.5 }), go: () => (sfx("spark", [x, y + 0.6, z], 0.8), tailLight(b)) }); // prettier-ignore
  return b;
}
// a door that has grown shut: a mat of stems before it, from floor to lintel. Torn open in four pulls, or burnt. d: one of K.doors
function tailThicket(K, d) {
  const o = TAIL_OUT[d.side], x = d.x + o[0] * 0.42, z = d.z + o[2] * 0.42, b = tailBush(K, x, z, Math.max(0.62, d.w / 2 - 0.1), { solid: true, high: 2.1, n: 46, dry: K.rnd() < 0.5 }); // prettier-ignore
  // (the point your hand goes to is on the face of it that you stand before: its middle is inside, where no eye gets)
  let pulls = 0;
  const P = [0, 0, 0], face = v => { const e = ((BODY.x - x) * o[0] + (BODY.z - z) * o[2] < 0 ? -1 : 1) * (b.r * 0.8 + 0.02); return ((P[0] = x + o[0] * e), (P[1] = v), (P[2] = z + o[2] * e), P); }; // prettier-ignore
  const row = {
    at: () => face(1.2),
    near: 1.9,
    say: () => (b.gone || b.fire > 0 ? "" : pulls ? "Pull again" : "Tear it open"),
    touch: () => ({ at: () => [...face(1.15 + 0.12 * (pulls % 2))], n: [o[0], 0, o[2]], form: "hook", hold: 0.4 }),
    go: () => { b.shake = 1.6, sfx("tailTear", [x, 1.1, z], 0.9), tailLoud(x, z, 5); b.m.list.splice(0, Math.floor(b.m.list.length * 0.22)); b.m.dirty = true; if (++pulls > 3) tailGrownGone(b); }, // prettier-ignore
  };
  if (b.dry) Object.assign(row, { say2: () => (b.gone || b.fire > 0 ? "" : "Set light to it"), go2: () => (sfx("spark", [x, 1, z], 0.8), tailLight(b)) }), K.use(row);
  else K.use(row);
  return b;
}

// ---------- pieces ----------
// a tray of growing light, hung low on two wires. (x, z) its middle, l long, along ax
function tailGrow(K, x, z, l, ax, o = {}) {
  const r = K.r, y = o.y || K.h - 0.3, c = o.c || [0.84, 1, 0.55], B = (u0, v0, d0, u1, v1, d1, col, q) => (ax ? r.box(x + d0, v0, z + u0, x + d1, v1, z + u1, col, q) : r.box(x + u0, v0, z + d0, x + u1, v1, z + d1, col, q)); // prettier-ignore
  for (const u of [-l * 0.4, l * 0.4]) B(u - 0.006, y + 0.05, -0.006, u + 0.006, K.h, 0.006, BLACK, SOFT);
  B(-l / 2, y, -0.14, l / 2, y + 0.06, 0.14, TAILG.trough, TAILS);
  const face = B(-l / 2 + 0.06, y - 0.03, -0.045, l / 2 - 0.06, y, 0.045, c.map(v => 0.4 + v * 0.6), { glow: 0.45, solid: false });
  return K.light(r.lamp(x, y - 0.09, z, { power: 7, reach: 5.5, cone: 172, pure: true, fill: 0.3, ...o, c, face }), o);
}
// a raised bed: a trough on legs or on the floor, earth, and what grows in it in rows. (x, z) its middle, along ax. crop: 0 leaf, 1 tall, 2 fruit, 3 dead
function tailBed(K, x, z, l, w, ax, crop, o = {}) {
  const r = K.r, rnd = K.rnd, h = o.h || 0.72, B = (u0, v0, d0, u1, v1, d1, c, q = TAILW) => (ax ? r.box(x + d0, v0, z + u0, x + d1, v1, z + u1, c, q) : r.box(x + u0, v0, z + d0, x + u1, v1, z + d1, c, q)), C = TAILG; // prettier-ignore
  B(-l / 2, h - 0.34, -w / 2, l / 2, h - 0.05, w / 2, C.trough), B(-l / 2 + 0.05, h - 0.05, -w / 2 + 0.05, l / 2 - 0.05, h - 0.02, w / 2 - 0.05, C.earth, { kind: "cloth", solid: false });
  for (const d of [-w / 2 - 0.02, w / 2 - 0.03]) B(-l / 2 - 0.02, h - 0.09, d, l / 2 + 0.02, h, d + 0.05, C.enamel, TAILS);
  if (h > 0.5) tailCut(-l / 2 + 0.1, l / 2 - 0.1, 1.2, (p, q, i, n) => [p].concat(i === n - 1 ? [q - 0.08] : []).forEach(u => B(u, 0, -w / 2 + 0.06, u + 0.08, h - 0.34, w / 2 - 0.06, C.pipe, { wear: 1, solid: true })));
  const col = [[[0.2, 0.42, 0.14], [0.29, 0.5, 0.18]], [[0.16, 0.34, 0.12], [0.32, 0.42, 0.14]], [[0.14, 0.3, 0.11], [0.2, 0.38, 0.14]], [[0.36, 0.29, 0.14], [0.27, 0.21, 0.12]]][crop]; // prettier-ignore
  tailCut(-l / 2 + 0.12, l / 2 - 0.12, crop === 1 ? 0.2 : 0.27, (p, q) =>
    tailCut(-w / 2 + 0.1, w / 2 - 0.1, 0.27, (s, t) => {
      if (rnd() < (o.gaps ?? 0.12)) return;
      const u = (p + q) / 2 + (rnd() - 0.5) * 0.06, d = (s + t) / 2 + (rnd() - 0.5) * 0.06, g = crop === 1 ? 0.45 + 0.4 * rnd() : crop === 3 ? 0.14 + 0.2 * rnd() : 0.13 + 0.12 * rnd(); // prettier-ignore
      if (crop) B(u - 0.009, h - 0.03, d - 0.009, u + 0.009, h + g, d + 0.009, col[1], TAILC);
      for (let i = 0; i < (crop === 1 ? 5 : 3); i++) { const a = rnd() * 3.14, e = 0.07 + 0.05 * rnd(), v = h + g * (crop ? 0.3 + 0.7 * rnd() : 0.35 * i); B(u - e, v, d - e * 0.4, u + e, v + 0.012, d + e * 0.4, rnd.pick(col), { kind: "cloth", solid: false, turn: [(rnd() - 0.5) * 0.7, a, (rnd() - 0.5) * 0.9] }); } // prettier-ignore
      if (crop === 2 && rnd() < 0.6) { const v = h + g * rnd(); B(u + 0.02, v, d + 0.02, u + 0.075, v + 0.055, d + 0.075, rnd.pick([[0.72, 0.2, 0.1], [0.75, 0.45, 0.12]]), { kind: "cloth", solid: false }); } // prettier-ignore
    }),
  );
}
// roots over the floor, from one wall's foot into the room
function tailRoots(K, n) {
  for (let i = 0; i < n; i++) {
    const s = K.rnd.pick(["N", "S", "W", "E"]), p = K.wall[s], ns = s === "N" || s === "S", u = lerp((ns ? K.x0 : K.z0) + 0.4, (ns ? K.x1 : K.z1) - 0.4, K.rnd()); // prettier-ignore
    if (K.doors.some(d => d.side === s && Math.abs(d.at - u) < 1.1)) continue;
    let a = tailAt(p, u, 0.35, 0.05), l = 0.8 + 1.4 * K.rnd(); // prettier-ignore
    const lim = v => [clamp(v[0], K.x0 + 0.05, K.x1 - 0.05), v[1], clamp(v[2], K.z0 + 0.05, K.z1 - 0.05)], b = lim(tailAt(p, u + (K.rnd() - 0.5) * 0.5, 0.02, 0.45)), c = lim(tailAt(p, u + (K.rnd() - 0.5) * 2, 0.015, 0.45 + l)); // prettier-ignore
    tailStem(K.r, a, b, 0.045, K.rnd, [0.23, 0.18, 0.11], 0.06), tailStem(K.r, b, c, 0.04, K.rnd, [0.23, 0.18, 0.11], 0.2);
  }
}
// what has crept in everywhere: vines from the ceiling, roots, one or two clumps to hide in. Every room of this ship ends with it
function tailOvergrow(K, k = 1) {
  const rnd = K.rnd, r = K.r; // prettier-ignore
  for (let i = 0; i < (K.w * K.d) / 5 * k; i++) {
    const x = lerp(K.x0 + 0.2, K.x1 - 0.2, rnd()), z = lerp(K.z0 + 0.2, K.z1 - 0.2, rnd()), wall = Math.min(x - K.x0, K.x1 - x, z - K.z0, K.z1 - z) < 0.9, l = wall ? 0.5 + 0.9 * rnd() : 0.2 + 0.3 * rnd(); // prettier-ignore
    r.box(x - 0.008, K.h - l, z - 0.008, x + 0.008, K.h - 0.03, z + 0.008, [0.17, 0.22, 0.09], TAILC), tailLeaves(r, x, K.h - 0.08, z, 0.09, Math.round(3 + l * 6), rnd, { up: -1, high: l - 0.1, leaf: 0.075 });
  }
  tailRoots(K, Math.round(((K.w + K.d) / 4) * k));
  for (let i = 0; i < 2 * k; i++) { const R = rnd.pick([0.55, 0.7]), s = K.spot(R * 1.7, R * 1.7); if (s) tailBush(K, s.x, s.z, R, { dry: rnd() < 0.35, high: 1.1 + 0.5 * rnd(), bloom: rnd() < 0.3 ? TAILG.bloom : null }); } // prettier-ignore
  // (one door in some rooms has grown shut: never where there is only one, and never the way you came in by)
  const way = K.doors.filter(d => d.door.kind !== "crawl" && d.door.kind !== "hatch" && d.door.id !== "lock" && d.door.id !== "lift" && !d.door.lock && d.door.a === K.room.id && !d.door.main);
  if (way.length && K.doors.length > 1 && rnd() < 0.3) tailThicket(K, rnd.pick(way));
}
const TAIL_VIOLET = [0.86, 0.5, 1], TAIL_LEAFLIGHT = [0.84, 1, 0.55], TAIL_SUN = [1, 0.86, 0.5]; // prettier-ignore

// ---------- the rooms ----------
// the wet lock: strips of hide in the doorway, a trough for your boots, aprons, a hose that still drips
addTailRoom("g-wet", {
  hulls: ["green"], role: "entry", slot: { w: [4, 9], d: [4, 9] }, air: true, w: [5, 6.5], d: [5, 6.5], h: 2.45, holds: ["kit", "aside", "log"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILG; // prettier-ignore
    const t = K.along(2.2, 0.65); if (t) { const p = t.put; p(t.a, 0, 0.08, t.b, 0.1, 0.62, C.trough, TAILW), p(t.a, 0.1, 0.08, t.b, 0.3, 0.13, C.trough, TAILW), p(t.a, 0.1, 0.57, t.b, 0.3, 0.62, C.trough, TAILW), p(t.a, 0.1, 0.13, t.a + 0.05, 0.3, 0.57, C.trough, TAILW), p(t.b - 0.05, 0.1, 0.13, t.b, 0.3, 0.57, C.trough, TAILW), p(t.a + 0.05, 0.1, 0.13, t.b - 0.05, 0.2, 0.57, [0.05, 0.1, 0.08], { wet: 1, solid: false, rim: 0 }); for (let i = 0; i < 3; i++) { const u = t.a + 0.35 + i * 0.7; p(u - 0.03, 1.2, 0.05, u + 0.03, 1.26, 0.3, C.pipe, SOFT), p(u - 0.03, 1.05, 0.24, u + 0.03, 1.2, 0.3, C.pipe, SOFT); } } // prettier-ignore
    const a = K.along(2.2, 0.4); if (a) { const p = a.put; p(a.a, 1.7, 0.05, a.b, 1.76, 0.1, C.trough, TAILS); tailCut(a.a + 0.1, a.b - 0.1, 0.5, (u, v) => { const c = rnd.pick([[0.5, 0.52, 0.42], [0.24, 0.36, 0.3], [0.42, 0.33, 0.2]]); p(u + 0.22, 1.66, 0.1, u + 0.25, 1.7, 0.17, RIM, SOFT); if (rnd() < 0.75) (p(u + 0.03, 0.75, 0.09, u + 0.43, 1.5, 0.13, c, TAILC), p(u + 0.13, 1.5, 0.09, u + 0.33, 1.68, 0.12, c, TAILC)); if (rnd() < 0.6) for (const q of [0.08, 0.24]) (p(u + q, 0, 0.12, u + q + 0.11, 0.09, 0.4, [0.13, 0.16, 0.13], TAILC), p(u + q, 0.09, 0.12, u + q + 0.11, 0.38, 0.25, [0.15, 0.19, 0.15], TAILC)); }); } // prettier-ignore
    const h = K.along(0.9, 0.4); if (h) hoseCase(h.put, (h.a + h.b) / 2, 1.05);
    tailGrow(K, K.x0 + K.w * 0.5, K.z0 + K.d * 0.5, 1.4, rnd.int(0, 1), { power: 8, c: TAIL_SUN }), tailStand(K, "crateStack", 0.8, 0.8) || tailStand(K, "bucket", 0.4, 0.4);
    tailOvergrow(K, 0.7);
  },
});
// the green way: planters on both sides have met in the middle; you push through leaves, the floor is under water in places
addTailRoom("g-way", {
  hulls: ["green"], role: "way", slot: { w: [1.5, 24], d: [1.5, 24] }, air: true, w: [6, 11], d: [2.5, 3.5], h: 2.35, most: 8, straight: true, holds: ["body", "thing", "aside"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILG, long = K.w >= K.d, l = long ? K.w : K.d, a = long ? K.x0 : K.z0, mid = long ? (K.z0 + K.z1) / 2 : (K.x0 + K.x1) / 2, n = Math.max(1, Math.round(l / 4.2)); // prettier-ignore
    for (let i = 0; i < l / 1.7; i++) { const s = K.along(1.5, 0.5); if (!s) break; const p = s.put; p(s.a + 0.05, 0, 0.07, s.b - 0.05, 0.42, 0.46, C.trough, TAILW), p(s.a + 0.03, 0.42, 0.05, s.b - 0.03, 0.47, 0.48, C.enamel, TAILS), p(s.a + 0.09, 0.44, 0.1, s.b - 0.09, 0.475, 0.43, C.earth, TAILC); for (let j = 0; j < 4; j++) { const [x, y, z] = tailAt(p, lerp(s.a + 0.2, s.b - 0.2, j / 3), 0.47, 0.28), w = 0.3 + 0.9 * rnd(); tailLeaves(r, x, y, z, 0.28, Math.round(6 + 10 * w), rnd, { high: w, leaf: 0.11 }), rnd() < 0.4 && tailStem(r, [x, y, z], tailAt(p, lerp(s.a + 0.2, s.b - 0.2, j / 3) + 0.3 * (rnd() - 0.5), K.h - 0.06, 0.4 + 0.3 * rnd()), 0.02, rnd, [0.2, 0.22, 0.1], 0.12); } } // prettier-ignore
    for (let i = 0; i < n; i++) { const u = a + ((i + 0.5) * l) / n; tailGrow(K, long ? u : mid, long ? mid : u, 1.1, long ? 0 : 1, { power: i % 2 ? 4.5 : 7.5, c: rnd() < 0.3 ? TAIL_VIOLET : TAIL_LEAFLIGHT, fail: rnd() < 0.4 ? "stutter" : undefined, failing: 0.3, shadow: i < 2 }); } // prettier-ignore
    puddle(r, long ? a + l * 0.4 : mid, long ? mid : a + l * 0.4, 1.3, 0.9, [0.04, 0.07, 0.06]);
    tailOvergrow(K, 0.9);
  },
});
// the beds: rows and rows, hip high, the light hung low over them. You can go from end to end on your knees and nobody sees you
addTailRoom("g-beds", {
  hulls: ["green"], role: "hall", slot: { w: [7, 16], d: [7, 16] }, air: true, w: [11, 14], d: [9, 12], h: 2.5, most: 2, holds: ["body", "thing", "aside", "person"], // prettier-ignore
  *build(K) {
    const { rnd } = K, ax = K.w >= K.d ? 0 : 1, [a, b] = ax ? [K.z0, K.z1] : [K.x0, K.x1], [p0, p1] = ax ? [K.x0, K.x1] : [K.z0, K.z1], step = rnd.pick([1.95, 2.2]); // prettier-ignore
    let i = 0, lamps = 0; // prettier-ignore
    for (let d = p0 + 1.25; d < p1 - 0.7; d += step, i++) {
      const crop = rnd.weigh([[0, 3], [1, 3], [2, 3], [3, 1.4]]), len = rnd.pick([2.4, 3.2]); // prettier-ignore
      for (let u = a + 0.9 + (i % 2) * 0.5; u + len < b - 0.8; u += len + 1.05) {
        const m = u + len / 2; if (!tailFree(K, ...(ax ? [d - 0.5, u, d + 0.5, u + len] : [u, d - 0.5, u + len, d + 0.5]))) continue; // prettier-ignore
        tailBed(K, ax ? d : m, ax ? m : d, len, 0.95, ax, rnd() < 0.2 ? 3 : crop, { gaps: 0.1 + 0.3 * rnd() });
        if (lamps < 7 && rnd() < 0.6) { const L = tailGrow(K, ax ? d : m, ax ? m : d, len * 0.8, ax, { y: K.h - 0.55, power: 7, reach: 5, c: i % 3 === 1 ? TAIL_VIOLET : TAIL_LEAFLIGHT, shadow: lamps < 3, fail: rnd() < 0.25 ? "stutter" : undefined, failing: 0.4 }); lamps += L ? 1 : 0; } // prettier-ignore
        yield;
      }
    }
    if (!lamps) tailGrow(K, (K.x0 + K.x1) / 2, (K.z0 + K.z1) / 2, 2, ax, { power: 12, reach: 8 });
    const c = K.spot(1, 0.6); if (c) (modelAt(K.r, "bucket", c.x, 0, c.z - 0.15, "N"), modelAt(K.r, "bucket", c.x + 0.4, 0, c.z - 0.1, "N", { solid: false })); // prettier-ignore
    tailOvergrow(K, 0.8);
  },
});
// the tree: planted in a tub by somebody who liked the look of it. It has gone through the floor and lifted the roof
addTailRoom("g-tree", {
  hulls: ["green"], role: "heart", slot: { w: [6.5, 14], d: [6.5, 14] }, air: true, w: [8, 10], d: [8, 10], h: 4.6, holds: ["person", "thing", "aside", "body"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILG, BARK = [0.27, 0.2, 0.13], s = tailMust(K, () => K.spot(2, 2, { mid: true })); // prettier-ignore
    if (s) {
      const { x, z } = s, top = K.h; // prettier-ignore
      // the tub, burst; the trunk in lumps that lean, boughs to the corners, leaves in heavy clumps
      for (const [a, b, c, d] of [[-0.95, -0.95, 0.95, -0.85], [-0.95, 0.85, 0.3, 0.95], [-0.95, -0.85, -0.85, 0.85], [0.85, -0.85, 0.95, 0.2]]) r.box(x + a, 0, z + b, x + c, 0.42, z + d, C.trough, TAILW); // prettier-ignore
      r.box(x - 0.85, 0, z - 0.85, x + 0.85, 0.3, z + 0.85, C.earth, { kind: "cloth", wear: 1 });
      let cx = 0, cz = 0; for (let i = 0; i < 9; i++) { const k = 0.4 - 0.022 * i, v = 0.25 + (i * (top - 0.4)) / 9; for (const t of [0, 0.78]) r.box(x + cx - k, v, z + cz - k * 0.8, x + cx + k, v + (top - 0.4) / 9 + 0.06, z + cz + k * 0.8, tailDim(BARK, 0.8 + 0.4 * rnd()), { kind: "cloth", wear: 1, solid: i < 5 && !t, turn: [0, t + i * 0.2, 0] }); cx += (rnd() - 0.5) * 0.16; cz += (rnd() - 0.5) * 0.16; } // prettier-ignore
      yield;
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28 + rnd() * 0.5, l = 1.9 + 1.6 * rnd(), e = [clamp(x + Math.cos(a) * l, K.x0 + 0.4, K.x1 - 0.4), top - 0.35 - 0.7 * rnd(), clamp(z + Math.sin(a) * l, K.z0 + 0.4, K.z1 - 0.4)], v = 1.9 + 1.6 * rnd(); tailStem(r, [x + cx * (v / top), v, z + cz * (v / top)], e, 0.12, rnd, BARK, 0.25), tailLeaves(r, e[0], e[1] - 0.35, e[2], 1.05, 34, rnd, { high: 0.75, leaf: 0.17 }); } // prettier-ignore
      yield;
      // roots thick as legs over the floor (low enough to step over)
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.28 + rnd() * 0.4, l = 1.6 + 1.8 * rnd(), m = [x + Math.cos(a) * 0.9, 0.12, z + Math.sin(a) * 0.9]; tailStem(r, [x + Math.cos(a) * 0.35, 0.6, z + Math.sin(a) * 0.35], m, 0.13, rnd, BARK, 0.08), tailStem(r, m, [clamp(x + Math.cos(a + 0.2) * l, K.x0 + 0.1, K.x1 - 0.1), 0.03, clamp(z + Math.sin(a + 0.2) * l, K.z0 + 0.1, K.z1 - 0.1)], 0.1, rnd, BARK, 0.18); } // prettier-ignore
      // plates of the roof pushed up round it, and light that comes through
      const face = r.box(x + 1.3, K.h - 0.05, z - 0.8, x + 1.7, K.h - 0.03, z + 0.5, [1, 0.95, 0.75], { glow: 0.6, solid: false }); K.light(r.lamp(x + 1.5, K.h - 0.15, z - 0.1, { power: 30, reach: 9, c: TAIL_SUN, pure: true, cone: 120, fill: 0.34, face }), { own: true }); // prettier-ignore
      K.light(r.lamp(x - 1.6, K.h - 1.5, z + 1.5, { power: 6, reach: 6, c: TAIL_LEAFLIGHT, pure: true, cone: 180, fill: 0.5, shadow: false })).bare = true;
    }
    // a seat somebody made between two roots, things hung in the branches
    const b = K.spot(1.4, 0.8); if (b) (r.box(b.x - 0.6, 0.38, b.z - 0.2, b.x + 0.6, 0.44, b.z + 0.2, [0.4, 0.3, 0.18], TAILW), r.box(b.x - 0.5, 0, b.z - 0.16, b.x - 0.4, 0.38, b.z + 0.16, [0.3, 0.22, 0.14], TAILW), r.box(b.x + 0.4, 0, b.z - 0.16, b.x + 0.5, 0.38, b.z + 0.16, [0.3, 0.22, 0.14], TAILW)); // prettier-ignore
    if (s) for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, k = 1.2 + 1.4 * rnd(), x = clamp(s.x + Math.cos(a) * k, K.x0 + 0.3, K.x1 - 0.3), z = clamp(s.z + Math.sin(a) * k, K.z0 + 0.3, K.z1 - 0.3), v = 2.2 + 0.7 * rnd(); r.box(x - 0.003, v, z - 0.003, x + 0.003, K.h - 0.6, z + 0.003, [0.5, 0.45, 0.35], SOFT), r.box(x - 0.035, v - 0.1, z - 0.012, x + 0.035, v, z + 0.012, rnd.pick([RIM, TINNY, TAILG.bloom, [0.3, 0.42, 0.45]]), { solid: false, turn: [0, rnd() * 3, 0] }); } // prettier-ignore
    tailOvergrow(K, 0.7);
  },
});
// the tanks: walls of green water with something slow in them; the light comes through and moves on the ceiling
addTailRoom("g-tanks", {
  hulls: ["green"], role: "side", slot: { w: [3, 9.5], d: [3, 9.5] }, most: 3, air: true, w: [5, 6.5], d: [5, 6.5], h: 2.45, holds: ["thing", "kit", "log", "body"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILG, TINT = rnd.pick([[0.5, 1, 0.45], [0.35, 1, 0.75], [0.8, 0.95, 0.3]]); // prettier-ignore
    let lit = 0;
    for (let i = 0; i < 4; i++) {
      const s = (i ? x => x() : x => tailMust(K, x))(() => K.along(rnd.pick([1.5, 2.2]), 0.85)); if (!s) continue; const p = s.put, on = !i || rnd() < 0.6, m = (s.a + s.b) / 2; // prettier-ignore
      p(s.a, 0, 0.07, s.b, 0.5, 0.78, C.trough, TAILW), p(s.a, 1.72, 0.07, s.b, 1.84, 0.78, C.trough, TAILW);
      for (const u of [s.a, s.b - 0.06]) for (const d of [0.07, 0.72]) p(u, 0.5, d, u + 0.06, 1.72, d + 0.06, C.enamel, TAILW); // prettier-ignore
      p(s.a + 0.05, 0.5, 0.1, s.b - 0.05, 1.55 + 0.1 * rnd(), 0.72, on ? TINT.map(v => v * 0.16) : [0.05, 0.08, 0.05], { solid: true, rim: 0, wet: 0.6 });
      p(s.a + 0.04, 0.5, 0.735, s.b - 0.04, 1.72, 0.745, [0.2, 0.3, 0.24], { kind: "glass", solid: false });
      if (on) { const f = p(s.a + 0.12, 1.69, 0.3, s.b - 0.12, 1.715, 0.5, TINT, { glow: 0.5, solid: false }), [x, y, z] = tailAt(p, m, 1.15, 1.05); K.light(r.lamp(x, y, z, { power: lit ? 4 : 7, reach: 5.5, c: TINT, pure: true, cone: 180, dir: TAIL_OUT[s.side], fill: 0.6, face: f, shadow: false })), lit++; } // prettier-ignore
      // what hangs in the water: slow long blades, a few pale fish or none
      for (let j = 0; j < 9; j++) { const u = lerp(s.a + 0.15, s.b - 0.15, rnd()), h = 0.3 + 0.7 * rnd(); p(u - 0.018, 0.5, 0.722, u + 0.018, 0.5 + h, 0.728, on ? TINT.map(v => v * 0.42) : [0.09, 0.13, 0.08], { ...TAILC, turn: spin(p, (rnd() - 0.5) * 0.3) }); } // prettier-ignore
      if (on) for (let j = 0; j < 3; j++) { const f = new Mover("fish", r, tailAt(p, lerp(s.a + 0.3, s.b - 0.3, rnd()), 0.7 + 0.7 * rnd(), 0.73)), ns = s.side === "N" || s.side === "S"; ns ? f.box(-0.06, -0.018, -0.006, 0.06, 0.018, 0.006, [0.7, 0.66, 0.5], TAILC) : f.box(-0.006, -0.018, -0.06, 0.006, 0.018, 0.06, [0.7, 0.66, 0.5], TAILC); K.mover(f); let v = (0.05 + 0.08 * rnd()) * (rnd() < 0.5 ? 1 : -1); const k = ns ? 0 : 2; K.tick(dt => { f.at[k] += v * dt; if (f.at[k] < s.a + 0.15 || f.at[k] > s.b - 0.15) v = -v, (f.at[k] += v * dt * 2); }); } // prettier-ignore
    }
    if (!lit) tailGrow(K, K.x0 + K.w / 2, K.z0 + K.d / 2, 1, 0);
    const q = K.along(1.5, 0.75); if (q) (modelAt(r, "bench", ...((m) => [m[0], 0, m[1]])(tailMid(q, 0.07)), q.side, { w: 1.4 }), modelAt(r, "jugs", ...((m) => [m[0], 0.74, m[1]])(tailMid(q, 0.38)), q.side, { scale: 0.6, solid: false })); // prettier-ignore
    puddle(r, K.x0 + K.w / 2, K.z0 + K.d / 2, 1.4, 1, [0.04, 0.08, 0.06]), tailOvergrow(K, 0.6);
  },
});
// the seed room: dry, white, everything in its drawer; the only place on this ship where nothing grows. Some drawers are out
addTailRoom("g-seed", {
  hulls: ["green"], role: "side", slot: { w: [3, 9.5], d: [3, 9.5] }, most: 3, air: true, w: [4, 5.5], d: [4, 5.5], h: 2.4, holds: ["thing", "log", "kit", "cut"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILG, WH = [0.56, 0.58, 0.52]; // prettier-ignore
    for (let i = 0; i < 3; i++) {
      const s = (i ? x => x() : x => tailMust(K, x))(() => K.along(rnd.pick([1.6, 2]), 0.6)); if (!s) continue; const p = s.put, w = (s.b - s.a) / Math.round((s.b - s.a) / 0.2); // prettier-ignore
      p(s.a, 0, 0.07, s.b, 2.05, 0.42, tailDim(WH, 0.7), TAILW);
      for (let v = 0.1; v < 1.95; v += 0.16) for (let u = s.a + 0.01; u < s.b - 0.05; u += w) { const k = rnd(), d = k > 0.94 ? 0.62 : k > 0.9 ? 0.5 : 0.44; if (k < 0.04) { p(u + 0.01, v, 0.42, u + w - 0.01, v + 0.145, 0.422, BLACK, SOFT); continue; } p(u + 0.008, v, 0.42, u + w - 0.008, v + 0.147, d, tailDim(WH, 0.85 + 0.25 * k), { wear: 0.6, solid: false, rim: 0.5 }), p(u + w / 2 - 0.02, v + 0.06, d, u + w / 2 + 0.02, v + 0.08, d + 0.014, RIM, SOFT); } // prettier-ignore
    }
    const t = K.spot(1.4, 0.9); if (t) { tailTable(r, t.x, t.z, 1.2, 0.7, 0.8, WH); for (let i = 0; i < 9; i++) { const x = t.x - 0.45 + (i % 5) * 0.2, z = t.z - 0.15 + 0.25 * Math.floor(i / 5); r.box(x - 0.06, 0.8, z - 0.05, x + 0.06, 0.83, z + 0.05, C.trough, SOFT); for (let j = 0; j < 4; j++) r.box(x - 0.04 + j * 0.022, 0.83, z - 0.02 + 0.02 * (j % 2), x - 0.028 + j * 0.022, 0.837, z - 0.01 + 0.02 * (j % 2), [0.4, 0.26, 0.1], SOFT); } } // prettier-ignore
    tailLitter(r, K.x0 + K.w / 2, K.z0 + K.d / 2, 1, 14, rnd, [[0.4, 0.28, 0.12], [0.3, 0.2, 0.1]]);
    K.light(tubeLamp(K.wall.N, (K.x0 + K.x1) / 2, 2.2, 1.2, { c: [0.95, 1, 0.86], pure: true, power: 13, reach: 9, fill: 0.5 }));
    tailRoots(K, 1);
  },
});
// where it was dried: bundles hung head down from every bar, so low that you part them with your hands
addTailRoom("g-dry", {
  hulls: ["green"], role: "side", slot: { w: [3, 9.5], d: [3, 9.5] }, most: 3, air: true, w: [5, 7], d: [5, 6.5], h: 2.5, holds: ["body", "aside", "kit", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, ax = rnd() < 0.5, COL = [[0.42, 0.33, 0.14], [0.5, 0.4, 0.2], [0.36, 0.36, 0.16], [0.3, 0.26, 0.15], [0.34, 0.26, 0.33]]; // prettier-ignore
    const [a, b, p0, p1] = ax ? [K.x0, K.x1, K.z0, K.z1] : [K.z0, K.z1, K.x0, K.x1]; // prettier-ignore
    for (let d = p0 + 0.55; d < p1 - 0.3; d += 0.72) {
      const c = rnd.pick(COL), bar = (u0, v0, d0, u1, v1, d1, col, o) => (ax ? r.box(u0, v0, d0, u1, v1, d1, col, o) : r.box(d0, v0, u0, d1, v1, u1, col, o)); // prettier-ignore
      bar(a, K.h - 0.2, d - 0.015, b, K.h - 0.17, d + 0.015, [0.36, 0.26, 0.15], TAILS);
      for (let u = a + 0.3; u < b - 0.25; u += 0.34) {
        const door = K.doors.some(q => Math.abs((ax ? q.x : q.z) - u) < 0.9 && Math.abs((ax ? q.z : q.x) - d) < 1.4);
        if (rnd() < 0.22) continue;
        const l = door ? 0.25 : 0.45 + 0.4 * rnd(), k = tailDim(c, 0.75 + 0.5 * rnd()), t = K.h - 0.2; // prettier-ignore
        bar(u - 0.025, t - 0.12, d - 0.025, u + 0.025, t, d + 0.025, tailDim(k, 0.7), TAILC), bar(u - 0.035, t - 0.12, d - 0.035, u + 0.035, t - 0.09, d + 0.035, [0.55, 0.46, 0.3], TAILC);
        for (let i = 0; i < 5; i++) { const s = 0.018 + 0.008 * i, q = (rnd() - 0.5) * 0.45; bar(u - s, t - 0.12 - l * (0.45 + 0.13 * i), d - 0.012 - 0.006 * i, u + s, t - 0.12, d + 0.012 + 0.006 * i, tailDim(k, 0.6 + 0.16 * i), { kind: "cloth", solid: false, turn: [q * 0.6, i * 0.6, q] }); } // prettier-ignore
      }
    }
    const s = K.spot(1.7, 1.2); if (s) (tailTable(r, s.x, s.z, 1.5, 0.9, 0.78, [0.42, 0.32, 0.2]), tailLitter(r, s.x, s.z, 0.8, 18, rnd, COL), r.box(s.x - 0.4, 0.78, s.z - 0.2, s.x + 0.1, 0.9, s.z + 0.2, COL[0], TAILC), r.box(s.x + 0.25, 0.78, s.z - 0.06, s.x + 0.55, 0.795, s.z + 0.02, WORN, SOFT)); // prettier-ignore
    for (let i = 0; i < 2; i++) { const q = K.along(1.2, 0.8); if (q) tailSacks(r, ...tailMid(q, 0.45), 1.0, 0.6, 5, rnd, COL[1]); } // prettier-ignore
    const g = K.spot(0.9, 0.9); if (g) tailBush(K, g.x, g.z, 0.5, { dry: true, high: 1 });
    const w = K.along(0.5, 0.3); if (w) K.light(wallLamp(w.put, (w.a + w.b) / 2, 1.5, { size: 1.3, power: 7, reach: 7, c: [1, 0.72, 0.36], fill: 0.4 })); // prettier-ignore
    K.light(r.lamp(K.x0 + K.w / 2, 1.3, K.z0 + K.d / 2, { power: 3, reach: 5, c: [1, 0.7, 0.35], cone: 180, fill: 0.5, shadow: false })).bare = true;
  },
});
// the kitchen: three kettles you could bathe in, bowls stacked in towers. Ninety on the shelf by the door; the rest behind a cloth
addTailRoom("g-kettles", {
  hulls: ["green"], role: "rest", slot: { w: [4, 10], d: [4, 10] }, most: 2, air: true, w: [6.5, 8.5], d: [5.5, 7], h: 2.5, holds: ["log", "aside", "person", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILG, COP = [0.45, 0.27, 0.15], s = tailMust(K, () => K.along(3.9, 1.35)); // prettier-ignore
    if (s) for (let i = 0; i < 3; i++) {
      const u = s.a + 0.68 + i * 1.28, p = s.put, D = (...q) => p(q[0] + u, q[1], q[2] + 0.7, q[3] + u, q[4], q[5] + 0.7, q[6], q[7]); // prettier-ignore
      p(u - 0.5, 0, 0.2, u + 0.5, 0.34, 1.2, [0.2, 0.19, 0.18], TAILW), disc(D, 0, 0, 0.52, 0.34, 0.98, COP, { solid: true }), disc(D, 0, 0, 0.56, 0.98, 1.03, tailDim(COP, 1.4), { solid: false }), disc(D, 0, 0, 0.47, 1.028, 1.034, i === 1 ? [0.2, 0.26, 0.1] : BLACK, { solid: false, wet: 0.7 });
      p(u - 0.2, 0.06, 1.2, u + 0.2, 0.26, 1.21, BLACK, SOFT);
      if (i === 1) { const f = p(u - 0.15, 0.09, 1.21, u + 0.15, 0.17, 1.215, [1, 0.42, 0.12], { glow: 0.35, solid: false }), [x, y, z] = tailAt(p, u, 0.3, 1.6); K.light(r.lamp(x, y, z, { power: 3, reach: 4.4, c: [1, 0.45, 0.15], cone: 180, dir: TAIL_OUT[s.side], fill: 0.6, face: f, shadow: false }), { own: true }); } // prettier-ignore
      p(u + 0.1, 0.95, 0.7, u + 0.14, 1.75, 0.74, [0.4, 0.3, 0.18], { solid: false, turn: spin(p, 0.25) });
      pipe(r, tailAt(p, u, 1.95, 0.12), tailAt(p, u, 1.95, 0.7), 0.045, C.pipe), p(u - 0.04, 1.7, 0.66, u + 0.04, 1.95, 0.74, C.pipe, SOFT);
    }
    const towers = (q, n, c) => { const p = q.put; for (const v of [0.2, 0.75, 1.3]) p(q.a, v - 0.04, 0.07, q.b, v, 0.5, [0.38, 0.28, 0.17], TAILW); for (const u of [q.a, q.b - 0.06]) p(u, 0, 0.07, u + 0.06, 1.85, 0.52, [0.34, 0.25, 0.15], TAILW); let k = 0; for (const v of [0.2, 0.75, 1.3]) tailCut(q.a + 0.1, q.b - 0.1, 0.2, (a, b) => { const h = Math.min(8, n - k); if (h <= 0) return; k += h; for (let j = 0; j < h; j++) p(a + 0.015 + 0.004 * (j % 2), v + j * 0.045, 0.18 + 0.004 * (j % 3), a + 0.165, v + 0.03 + j * 0.045, 0.34, tailDim(c, 0.75 + 0.35 * rnd()), SOFT); }); }; // prettier-ignore
    const a = K.along(1.7, 0.6); if (a) towers(a, 90, [0.55, 0.56, 0.48]);
    const b = K.along(2.2, 0.6); if (b) (towers(b, 160, [0.5, 0.42, 0.3]), rnd() < 0.7 && tailCut(b.a, b.b - 0.7 * rnd(), 0.16, (u, v, i) => b.put(u, 0.15, 0.55 + 0.02 * (i % 2), v, 1.9, 0.575 + 0.02 * (i % 2), tailDim(CLOTHS.moss, i % 2 ? 1.2 : 0.9), TAILC))); // prettier-ignore
    const t = K.spot(2, 1); if (t) (tailTable(r, t.x, t.z, 1.8, 0.75, 0.86, [0.44, 0.34, 0.22]), r.box(t.x - 0.5, 0.86, t.z - 0.16, t.x + 0.05, 0.885, t.z + 0.16, [0.5, 0.4, 0.27], SOFT), tailLeaves(r, t.x - 0.2, 0.9, t.z, 0.18, 6, rnd, { high: 0.03, leaf: 0.07 }), modelAt(r, "tray", t.x + 0.5, 0.86, t.z, "N", { solid: false })); // prettier-ignore
    tailGrow(K, K.x0 + K.w / 2, K.z0 + K.d / 2, 1.4, K.w >= K.d ? 0 : 1, { c: TAIL_SUN, power: 9, reach: 7 }), tailOvergrow(K, 0.5);
  },
});
// where the ones slept who were not on the list: mats from wall to wall between the pots, small ones among them, hung cradles
addTailRoom("g-mats", {
  hulls: ["green"], role: "rest", slot: { w: [4, 10], d: [4, 10] }, most: 2, air: true, w: [6, 8], d: [6, 7.5], h: 2.4, holds: ["person", "body", "aside", "log"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, cl = Object.values(CLOTHS); // prettier-ignore
    for (let i = 0; i < 16; i++) {
      const small = rnd() < 0.3, l = small ? 1.05 : 1.75, w = small ? 0.5 : 0.62, x0 = lerp(K.x0 + 0.1, K.x1 - 0.1 - l, rnd()), z0 = K.z0 + 0.15 + i * ((K.d - 0.9) / 16), c = rnd.pick(cl); // prettier-ignore
      if (K.taken.some(t => x0 < t[2] && x0 + l > t[0] && z0 < t[3] && z0 + w > t[1]) || K.doors.some(d => len2(clamp(d.inX, x0, x0 + l) - d.inX, clamp(d.inZ, z0, z0 + w) - d.inZ) < 0.7)) continue;
      const y = 0.0015 * i; // (mats lie over each other's edges)
      r.box(x0, 0, z0, x0 + l, 0.045 + y, z0 + w, [0.42, 0.36, 0.2], TAILC), rnd() < 0.75 && r.box(x0 + l * 0.35, 0.045 + y, z0 + 0.02, x0 + l - 0.02, 0.085 + y, z0 + w - 0.02, tailDim(c, 0.8 + 0.3 * rnd()), TAILC), rnd() < 0.7 && r.box(x0 + 0.06, 0.045 + y, z0 + 0.1, x0 + 0.34, 0.12 + y, z0 + w - 0.1, tailDim(rnd.pick(cl), 1.1), TAILC);
    }
    for (let i = 0; i < 3; i++) { const s = K.spot(0.9, 0.7); if (!s) break; const m = new Mover("cradle", r, [s.x, K.h - 0.05, s.z]), c = rnd.pick(cl); for (const q of [-0.35, 0.35]) (m.box(q - 0.006, -1.2, -0.006, q + 0.006, 0, 0.006, [0.5, 0.42, 0.28], SOFT)); m.box(-0.38, -1.52, -0.2, 0.38, -1.48, 0.2, [0.4, 0.3, 0.18], TAILS); for (const q of [-0.2, 0.17]) m.box(-0.38, -1.48, q, 0.38, -1.24, q + 0.03, [0.4, 0.3, 0.18], TAILS); for (const q of [-0.38, 0.35]) m.box(q, -1.48, -0.17, q + 0.03, -1.2, 0.17, [0.4, 0.3, 0.18], TAILS); m.box(-0.34, -1.48, -0.16, 0.34, -1.38, 0.16, c, TAILC); K.mover(m); let t = rnd() * 6, k = 0.12; K.tick(dt => { t += dt * 1.9; const near = len2(BODY.x - s.x, BODY.z - s.z) < 0.8 && BODY.pace > 0.2; k += ((near ? 0.3 : 0.02) - k) * Math.min(1, dt * (near ? 3 : 0.3)); tailSpin(m, 0, Math.sin(t) * k); }); tailSpin(m, 0, 0); } // prettier-ignore
    for (let i = 0; i < 2; i++) { const s = K.along(1.4, 0.5); if (s) { const p = s.put; p(s.a, 0, 0.07, s.b, 0.36, 0.42, TAILG.trough, TAILW); for (let j = 0; j < 4; j++) tailLeaves(r, ...tailAt(p, lerp(s.a + 0.15, s.b - 0.15, j / 3), 0.36, 0.25), 0.22, 10, rnd, { high: 0.6 }); heightMarks(p, (s.a + s.b) / 2, 0.045, 6); } } // prettier-ignore
    washLine(r, K.x0 + 0.1, K.z0 + K.d * 0.3, K.x1 - 0.1, K.z0 + K.d * 0.3, 2.2, 7, rnd.int(1, 99), 0.12);
    tailGrow(K, K.x0 + K.w / 2, K.z0 + K.d / 2, 1.2, 1, { c: TAIL_LEAFLIGHT, power: 5.5, reach: 6.5, fail: "dip", failing: 0.4 });
    const w = K.along(0.5, 0.3); if (w) K.light(wallLamp(w.put, (w.a + w.b) / 2, 1.45, { size: 1, power: 3.4, reach: 5, c: [1, 0.62, 0.3], shadow: false }), { own: true }); // prettier-ignore
    tailOvergrow(K, 0.6);
  },
});
// the hatch: where the day's share was given out. A counter behind bars, a scale, lines painted on the floor, bowls still standing in them
addTailRoom("g-share", {
  hulls: ["green"], role: "goal", slot: { w: [5.5, 13], d: [5.5, 13] }, air: true, w: [8, 10], d: [7, 9], h: 2.5, holds: ["person", "log", "thing", "cut"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILG, s = tailMust(K, () => K.along(4.2, 1.5, { far: true })); // prettier-ignore
    if (s) {
      const p = s.put, m = (s.a + s.b) / 2; // prettier-ignore
      p(s.a, 0, 1.05, s.b, 0.98, 1.4, C.enamel, TAILW), p(s.a - 0.04, 0.98, 0.98, s.b + 0.04, 1.04, 1.48, [0.42, 0.32, 0.2], TAILW), p(s.a, 0.62, 1.4, s.b, 0.7, 1.41, C.bloom, TAILS);
      p(s.a, 2.0, 1.1, s.b, K.h, 1.3, C.enamel, TAILS); tailCut(s.a, s.b, 0.21, (u, v, i) => { if (Math.abs(u - m) < 0.5) return; p(u - 0.012, 1.04, 1.18, u + 0.012, 2.0, 1.204, C.trough, SOFT); }); for (const u of [s.a, s.b - 0.08]) p(u, 0.98, 1.1, u + 0.08, 2.0, 1.3, C.enamel, TAILW); // prettier-ignore
      // the scale, a heap of tokens, sacks behind
      p(m - 0.02, 1.04, 1.2, m + 0.02, 1.62, 1.24, RIM, TAILS), p(m - 0.34, 1.58, 1.205, m + 0.34, 1.61, 1.235, RIM, { solid: false, turn: spin(p, 0.14) }); for (const [u, v] of [[-0.3, 1.24], [0.3, 1.16]]) (p(m + u - 0.13, v, 1.1, m + u + 0.13, v + 0.025, 1.34, WORN, SOFT), p(m + u - 0.004, v + 0.02, 1.218, m + u + 0.004, 1.6, 1.222, BLACK, SOFT)); // prettier-ignore
      for (let i = 0; i < 12; i++) p(m + 0.6 + rnd() * 0.5, 1.04, 1.1 + rnd() * 0.25, m + 0.64 + rnd() * 0.5, 1.055, 1.14 + rnd() * 0.25, C.bloom, SOFT);
      const [x, z] = tailMid(s, 0.45); (s.side === "N" || s.side === "S") ? tailSacks(r, x, z, 3, 0.7, 8, rnd) : tailSacks(r, x, z, 0.7, 3, 8, rnd);
    }
    yield;
    // lines on the floor, bowls in them, one after the other, up to the counter: they stood here, and put them down
    const lines = rnd.int(3, 5), toward = s ? s.side : "N", ns = toward === "N" || toward === "S", rows = Math.floor((ns ? K.d : K.w) - 3); // prettier-ignore
    for (let i = 0; i < lines; i++) for (let j = 0; j < rows * 1.7; j++) { const u = lerp(ns ? K.x0 : K.z0, ns ? K.x1 : K.z1, (i + 1) / (lines + 1)), d = 2.1 + j * 0.58, p = K.wall[toward], [x, , z] = tailAt(p, u + (rnd() - 0.5) * 0.1, 0, d); if (x < K.x0 + 0.3 || x > K.x1 - 0.3 || z < K.z0 + 0.3 || z > K.z1 - 0.3) continue; j % 2 || r.box(x - 0.05, 0, z - 0.05, x + 0.05, 0.003, z + 0.05, C.bloom, { solid: false, rim: 0, wear: 1 }); if (rnd() < 0.25 || K.taken.some(t => x > t[0] - 0.1 && x < t[2] + 0.1 && z > t[1] - 0.1 && z < t[3] + 0.1)) continue; const q = x + 0.22; r.box(q - 0.075, 0, z - 0.075, q + 0.075, 0.05, z + 0.075, tailDim([0.55, 0.54, 0.45], 0.7 + 0.5 * rnd()), { solid: false, turn: [0, rnd() * 2, 0] }), r.box(q - 0.055, 0.05, z - 0.055, q + 0.055, 0.052, z + 0.055, rnd() < 0.2 ? [0.2, 0.25, 0.1] : BLACK, { solid: false, rim: 0 }); } // prettier-ignore
    yield;
    tailGrow(K, K.x0 + K.w * 0.35, K.z0 + K.d * 0.5, 1.6, 0, { c: TAIL_LEAFLIGHT, power: 8, reach: 7 }), tailGrow(K, K.x0 + K.w * 0.75, K.z0 + K.d * 0.4, 1.2, 1, { c: TAIL_VIOLET, power: 5, reach: 6, fail: "stutter", failing: 0.5 });
    if (s) { const [x, y, z] = tailAt(s.put, (s.a + s.b) / 2, 1.85, 1.75); tailPendant(r, x, z, 1.95, K.h, { size: 0.2, power: 6, reach: 5, c: [1, 0.72, 0.38], shade: C.trough }); void y; } // prettier-ignore
    tailOvergrow(K, 0.6);
  },
});
// the hives: old boxes in towers with a hum in them that you feel in your teeth. Under that hum nobody hears you
addTailRoom("g-hives", {
  hulls: ["green"], role: "set", slot: { w: [5.5, 14], d: [5.5, 14] }, air: true, w: [6, 8], d: [6, 7.5], h: 2.5, holds: ["thing", "aside", "body", "log"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, W = [[0.56, 0.5, 0.34], [0.4, 0.48, 0.44], [0.6, 0.4, 0.22], [0.5, 0.52, 0.5]], fx = []; // prettier-ignore
    for (let i = 0; i < 8; i++) {
      const s = K.spot(0.95, 0.85); if (!s) break; const n = rnd.int(2, 4), c = rnd.pick(W), { x, z } = s; // prettier-ignore
      for (const [a, b] of [[-0.32, -0.28], [0.24, -0.28], [-0.32, 0.2], [0.24, 0.2]]) r.box(x + a, 0, z + b, x + a + 0.08, 0.2, z + b + 0.08, [0.3, 0.22, 0.13], TAILW);
      for (let j = 0; j < n; j++) { const y = 0.2 + j * 0.4, q = (rnd() - 0.5) * 0.04, k = tailDim(c, 0.75 + 0.35 * rnd()); r.box(x - 0.34 + q, y, z - 0.3, x + 0.34 + q, y + 0.39, z + 0.3, k, TAILW), r.box(x - 0.1 + q, y + 0.26, z + 0.3, x + 0.1 + q, y + 0.3, z + 0.32, tailDim(k, 0.6), TAILS); } // prettier-ignore
      const t = 0.2 + n * 0.4; r.box(x - 0.39, t, z - 0.35, x + 0.39, t + 0.05, z + 0.35, [0.34, 0.33, 0.32], TAILS), r.box(x - 0.14, 0.22, z + 0.3, x + 0.14, 0.245, z + 0.32, BLACK, SOFT), r.box(x - 0.15, 0.2, z + 0.3, x + 0.15, 0.215, z + 0.4, tailDim(c, 0.7), TAILS);
      if (rnd() < 0.5) for (let j = 0; j < 4; j++) { const v = 0.4 + rnd() * (t - 0.6), u = x - 0.2 + 0.4 * rnd(); r.box(u - 0.02, v, z + 0.3, u + 0.02, v + 0.06 + 0.2 * rnd(), z + 0.318, [0.8, 0.5, 0.12], { solid: false, wet: 0.6 }); } // prettier-ignore
      for (let j = 0; j < 3; j++) { const m = new Mover("bee", r, [x, 0.8, z + 0.5]); m.box(-0.008, -0.006, -0.006, 0.008, 0.006, 0.006, [0.7, 0.48, 0.14], { solid: false, noShadow: true, rim: 0 }); m.fx = true; fx.push({ m, x, z: z + 0.45, y: 0.5 + rnd(), p: rnd() * 6, q: 0.9 + rnd() }); K.mover(m); } // prettier-ignore
    }
    let t = 0, hum = 0; K.tick(dt => { t += dt; for (const f of fx) ((f.m.at[0] = f.x + Math.sin(t * f.q * 2.1 + f.p) * 0.45), (f.m.at[1] = f.y + Math.sin(t * f.q * 3.3 + f.p * 2) * 0.25), (f.m.at[2] = f.z + Math.cos(t * f.q * 1.7 + f.p) * 0.35)); if (TAIL.at === K.room && (hum -= dt) < 0) ((hum = 0.9), sfx("hum", [K.x0 + K.w / 2, 0.8, K.z0 + K.d / 2], 0.7)); }); // prettier-ignore
    const q = K.along(1.6, 0.75); if (q) (modelAt(r, "bench", ...((m) => [m[0], 0, m[1]])(tailMid(q, 0.07)), q.side, { w: 1.5 }), [0, 1, 2, 3].forEach(i => { const [x, , z] = tailAt(q.put, q.a + 0.3 + i * 0.32, 0, 0.35); r.box(x - 0.05, 0.74, z - 0.05, x + 0.05, 0.9, z + 0.05, [0.7, 0.42, 0.1], { solid: false, wet: 0.5 }), r.box(x - 0.055, 0.9, z - 0.055, x + 0.055, 0.92, z + 0.055, TINNY, SOFT); })); // prettier-ignore
    tailGrow(K, K.x0 + K.w * 0.4, K.z0 + K.d * 0.5, 1.4, 0, { c: TAIL_SUN, power: 9, reach: 7 }), tailOvergrow(K, 0.7);
  },
});

// what stands in for more than one role: the same kind, asked for otherwise by the plan
addTailRoom("g-beds-heart", { ...TAIL.rooms["g-beds"], role: "heart", slot: { w: [6, 14], d: [6, 14] }, most: 1 });

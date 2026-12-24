// ===== rooms of the waystation: a market nobody planned. Stalls of other people's walls, shutters, awnings, small coloured lamps, and a feast that was laid and left =====
// Its one thing: shutters (tailShutter). Every stall can be opened or shut, with you inside it; and two arms of the station can be sealed behind a big one, and opened again (tailArms)

// ---------- shutters ----------
Object.assign(SFX, {
  tailRoll: k => { for (let i = 0; i < 12; i++) k.nz(0.045, 1500 - i * 40, 700, 0.26, "bandpass", 1.6, i * 0.052 + 0.01 * Math.random()); k.nz(0.6, 300, 180, 0.2, "lowpass", 0.8); }, // prettier-ignore
  tailRollEnd: k => (k.nz(0.2, 700, 220, 0.7, "lowpass", 0.8), k.tone("triangle", 118, 70, 0.3, 0.5), k.nz(0.3, 2100, 1200, 0.14, "bandpass", 2, 0.04)),
});
// a shutter that comes down out of its box: plates that hang in each other. put: the face it stands before (d0 out from it), from a to b, from v0 up to v1. o: c, open (0..1), n plates. s.want 0 shut, 1 open
function tailShutter(K, put, a, b, v0, v1, d0, o = {}) {
  const n = o.n || Math.max(2, Math.round((v1 - v0) / 0.45)), h = (v1 - v0) / n, c = o.c || TAILM.teal, rnd = K.rnd, ms = []; // prettier-ignore
  put(a - 0.04, v1, d0 - 0.03, b + 0.04, v1 + h + 0.05, d0 + 0.05 + n * 0.012, tailDim(c, 0.7), TAILW); // (the box it goes into)
  for (const u of [a - 0.05, b]) put(u, v0, d0 - 0.02, u + 0.05, v1, d0 + 0.03 + n * 0.012, TAILM.wood, TAILW);
  for (let i = 0; i < n; i++) {
    const m = new Mover("shutter", K.r, [0, 0, 0]), q = wallFace({ box: (...e) => m.box(...e) }, put.side, put.line), d = d0 + 0.006 + i * 0.012, k = 0.8 + 0.4 * rnd(); // prettier-ignore
    for (let j = 0; j < 4; j++) q(a + 0.005, v0 + (j * h) / 4 + 0.004, d - (j % 2) * 0.004, b - 0.005, v0 + ((j + 1) * h) / 4 - 0.002, d + 0.008, tailDim(c, k * (0.9 + 0.14 * (j % 2))), { wear: 1, rim: 0.4 });
    if (!i) q((a + b) / 2 - 0.12, v0 + 0.05, d + 0.008, (a + b) / 2 + 0.12, v0 + 0.08, d + 0.028, RIM, SOFT);
    m.i = i;
    ms.push(K.mover(m));
  }
  const at = tailAt(put, (a + b) / 2, (v0 + v1) / 2, d0), p0 = tailAt(put, a, v0, d0 - 0.05), p1 = tailAt(put, b, v1, d0 + 0.1), stop = tailStopper(K); // prettier-ignore
  const box = [Math.min(p0[0], p1[0]), v0, Math.min(p0[2], p1[2]), Math.max(p0[0], p1[0]), v1, Math.max(p0[2], p1[2])];
  const s = { a, b, v0, v1, at, open: o.open ?? 1, want: o.open ?? 1, v: 0, face: () => s.open * (v1 - v0) };
  const set = () => { for (const m of ms) m.at[1] = Math.max(m.i * h, s.open * (v1 - v0)); stop.set(s.open < 0.75 ? [box[0], v0 + s.open * (v1 - v0), box[2], box[3], v1, box[5]] : null); }; // prettier-ignore
  // (it does not come down on you)
  const busy = () => BODY.x > box[0] - 0.24 && BODY.x < box[3] + 0.24 && BODY.z > box[2] - 0.24 && BODY.z < box[5] + 0.24;
  s.go = want => { if (s.want === want) return; s.want = want; sfx("tailRoll", at, 0.9); tailLoud(at[0], at[2], o.loud || 6); }; // prettier-ignore
  K.tick(dt => {
    if (s.open === s.want) return;
    if (!s.want && v0 < 0.3 && busy()) return void (s.v = 0);
    s.v = Math.min(s.want ? 1.5 : 2.4, s.v + dt * (s.want ? 4 : 5));
    s.open = clamp(s.open + (s.want ? 1 : -1) * s.v * dt * (o.rate || 1), 0, 1);
    if (s.open === s.want) ((s.v = 0), sfx("tailRollEnd", at, s.want ? 0.35 : 0.8), o.done && o.done(s));
    set();
  });
  set();
  return s;
}
// which two arms of a deck have a big shutter: two doorways of the room with the most ways out
function tailArmsOf(plan) {
  if (plan.arms) return plan.arms;
  const of = q => plan.doors.filter(d => (d.a === q.id || d.b === q.id) && !d.lock && d.kind !== "crawl" && d.kind !== "hatch" && d.w < 2.6 && d.id !== "lock" && d.id !== "lift"), hub = [...plan.rooms].filter(q => q.h > 2.75 && q.role !== "way" && q.role !== "entry").sort((p, q) => of(q).length - of(p).length)[0]; // prettier-ignore
  const l = hub ? of(hub).sort((p, q) => (q.kind === "arch") - (p.kind === "arch")).slice(0, 2).map(d => d.id) : []; // prettier-ignore
  return (plan.arms = l.length > 1 ? { hub: hub.id, doors: l } : { hub: null, doors: [] });
}
// in the middle room: before each of the two arms a shutter as big as the doorway, a wheel on the wall beside it, and a lamp: green, you can pass; red, it is shut. From the other side, or anywhere, you can heave it up by hand
function tailArms(K) {
  const A = tailArmsOf(K.plan), done = K.run && K.run.done; // prettier-ignore
  if (A.hub !== K.room.id) return;
  A.doors.forEach((id, i) => {
    const d = K.doors.find(q => q.door.id === id); if (!d) return; // prettier-ignore
    const put = K.wall[d.side], w = d.w / 2 + 0.16, top = 2.2, o = TAIL_OUT[d.side], c = i ? TAILM.rust : TAILM.teal, ns = d.side === "N" || d.side === "S", lim = ns ? [K.x0, K.x1] : [K.z0, K.z1]; // prettier-ignore
    const S = tailShutter(K, put, d.at - w, d.at + w, 0.02, top, 0.42, { c, open: done && done["arm:" + id] ? 0 : 1, loud: 10, rate: 0.75, n: 5 }); // prettier-ignore
    // its frame stands out from the wall as far as the shutter
    for (const u of [d.at - w - 0.13, d.at + w + 0.05]) put(u, 0, 0.05, u + 0.08, top + 0.5, 0.5, TAILM.wood, TAILW);
    put(d.at - w - 0.05, top + 0.45, 0.05, d.at + w + 0.05, top + 0.5, 0.5, TAILM.wood, TAILW);
    const say = shut => { if (done) done["arm:" + id] = shut ? 1 : 0; tailEmit("arm", { door: d.door, i, shut: !!shut }); }, go = shut => (S.go(shut ? 0 : 1), say(shut)); // prettier-ignore
    const hu = [d.at + w + 0.5, d.at - w - 0.5].find(u => u > lim[0] + 0.35 && u < lim[1] - 0.35 && !K.doors.some(q => q !== d && q.side === d.side && Math.abs(q.at - u) < q.w / 2 + 0.4)); // prettier-ignore
    if (hu !== undefined) {
      const f0 = tailAt(put, hu - 0.35, 0, 0), f1 = tailAt(put, hu + 0.35, 0, 1.1); K.take(Math.min(f0[0], f1[0]), Math.min(f0[2], f1[2]), Math.max(f0[0], f1[0]), Math.max(f0[2], f1[2])); // (room to stand before the wheel)
      const e = tailAt(put, hu, 1.15, 0.2), wh = new Mover("armWheel", K.r, e); // prettier-ignore
      put(hu - 0.2, 0.86, 0.045, hu + 0.2, 1.44, 0.1, tailDim(c, 0.8), TAILW), put(hu - 0.04, 1.11, 0.1, hu + 0.04, 1.19, 0.18, RIM, SOFT);
      tailWheel(wh, ns ? 2 : 0, 0.17, 0.02, [0.62, 0.16, 0.1], { t: 0.035, spokes: 3, spoke: [0.5, 0.14, 0.1], hub: RIM, n: 12 }), K.mover(wh);
      const L = [[0.25, 1, 0.45], [1, 0.16, 0.08]].map(q => { const m = new Mover("armLamp", K.r, tailAt(put, hu, 1.38, 0.115)); Object.assign(m.box(-0.03, -0.03, -0.03, 0.03, 0.03, 0.03, q, { glow: 0.55, solid: false }), { lampless: true }); return K.mover(m); }); // prettier-ignore
      let a = 0; K.tick(dt => { a += (S.open * 5 - a) * Math.min(1, dt * 5); tailSpin(wh, ns ? 2 : 0, a); (L[0].hidden = S.want < 1), (L[1].hidden = S.want > 0); }); // prettier-ignore
      K.use({ at: e, near: 1.8, say: () => (S.want ? "Seal this arm" : "Open this arm"), touch: () => ({ at: tailAt(put, hu - 0.12, 1.24, 0.24), n: o, form: "hook", hold: 0.7 }), go: () => (sfx("tailTurn", e, 0.8), go(S.want === 1)) }); // prettier-ignore
    }
    const g = tailAt(put, d.at, 0.6, 0.42); K.use({ at: g, near: 1.7, say: () => (S.want || S.open > 0.1 ? "" : "Heave it up (loud)"), touch: () => { const s = Math.sign((BODY.x - g[0]) * o[0] + (BODY.z - g[2]) * o[2]) || 1; return { at: [g[0] + o[0] * 0.09 * s, 0.35, g[2] + o[2] * 0.09 * s], n: [o[0] * s, 0, o[2] * s], form: "hook", hold: 0.8 }; }, go: () => (tailLoud(g[0], g[2], 13), go(false)) }); // prettier-ignore
  });
}

// ---------- pieces ----------
const TAIL_LANTERN = [[1, 0.32, 0.18], [1, 0.62, 0.2], [0.22, 0.85, 0.75], [1, 0.42, 0.55], [0.55, 0.75, 1]]; // prettier-ignore
// a lamp made of what there was: a glass jar in a cage of tin, a tin lid, a coloured pane. (x, y, z) its middle. o.power: it lights the place too
function tailLantern(K, x, y, z, c, o = {}) {
  const r = K.r, s = o.size || 0.15, k = s * 0.72, T = [0.24, 0.2, 0.18], g = o.on === false ? { kind: "glass", solid: false } : { glow: 0.3, solid: false }, col = o.on === false ? tailDim(c, 0.3) : c.map(v => v * 0.9); // prettier-ignore
  r.box(x - 0.005, y + s * 1.2, z - 0.005, x + 0.005, K.h, z + 0.005, BLACK, SOFT);
  const f = r.box(x - k, y - s, z - k, x + k, y + s * 0.85, z + k, col, g);
  r.box(x - k * 1.3, y + s * 0.85, z - k * 1.3, x + k * 1.3, y + s * 1.05, z + k * 1.3, T, TAILS), r.box(x - k * 0.6, y + s * 1.05, z - k * 0.6, x + k * 0.6, y + s * 1.3, z + k * 0.6, T, SOFT), r.box(x - k * 1.12, y - s * 1.12, z - k * 1.12, x + k * 1.12, y - s, z + k * 1.12, T, TAILS);
  if (s > 0.1) for (const [u, w] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) r.box(x + u * k * 1.06 - 0.007, y - s, z + w * k * 1.06 - 0.007, x + u * k * 1.06 + 0.007, y + s * 0.85, z + w * k * 1.06 + 0.007, T, SOFT); // prettier-ignore
  return o.power ? K.light(r.lamp(x, y - s * 1.3, z, { power: o.power, reach: o.reach || 5.5, c, pure: true, cone: 176, fill: 0.5, shadow: false, ...o.lamp, face: f }), { own: true }) : (Object.assign(f, { lampless: true }), null);
}
// what a stall sells, on its boards and counter: 0 pots, 1 cloth in rolls, 2 lamps, 3 parts in boxes, 4 food in heaps, 5 things that were mended
function tailWares(p, a, b, v, d0, d1, kind, rnd) {
  const T = TAILM; let u = a; // prettier-ignore
  while (u < b - 0.12) {
    const w = [0.2, 0.17, 0.2, 0.3, 0.34, 0.26][kind] * (0.8 + 0.5 * rnd()), q = Math.min(b, u + w), m = (u + q) / 2, dm = (d0 + d1) / 2, c = rnd.pick([T.teal, T.rust, T.mustard, T.plum, T.bone]); // prettier-ignore
    if (rnd() < 0.8) {
      if (kind === 0) { const h = 0.12 + 0.14 * rnd(), s = (q - u) * 0.42; p(m - s, v, dm - s, m + s, v + h, dm + s, tailDim([0.5, 0.29, 0.18], 0.7 + 0.6 * rnd()), SOFT), p(m - s * 0.7, v + h, dm - s * 0.7, m + s * 0.7, v + h + 0.03, dm + s * 0.7, tailDim(c, 0.9), SOFT); } // prettier-ignore
      if (kind === 1) for (let j = 0; j < 1 + 3 * rnd(); j++) p(u + 0.01 + 0.004 * j, v + j * 0.085, d0 + 0.02, q - 0.01, v + 0.08 + j * 0.085, d1 - 0.03 - 0.03 * rnd(), tailDim(rnd.pick(TAILM_ROW), 0.8 + 0.5 * rnd()), TAILC);
      if (kind === 2) { const l = rnd.pick(TAIL_LANTERN); p(m - 0.06, v, dm - 0.06, m + 0.06, v + 0.04, dm + 0.06, T.dark, SOFT), Object.assign(p(m - 0.045, v + 0.04, dm - 0.045, m + 0.045, v + 0.15, dm + 0.045, rnd() < 0.5 ? l : tailDim(l, 0.25), rnd() < 0.5 ? { glow: 0.3, solid: false } : SOFT), { lampless: true }), p(m - 0.06, v + 0.15, dm - 0.06, m + 0.06, v + 0.18, dm + 0.06, T.dark, SOFT); } // prettier-ignore
      if (kind === 3) { p(u + 0.01, v, d0 + 0.02, q - 0.01, v + 0.12, d1 - 0.02, T.wood, SOFT); for (let j = 0; j < 4; j++) { const x = lerp(u + 0.03, q - 0.07, rnd()); p(x, v + 0.12, dm - 0.08 + 0.12 * rnd(), x + 0.05, v + 0.15 + 0.03 * rnd(), dm + 0.06, rnd.pick([RIM, TINNY, [0.5, 0.33, 0.15]]), SOFT); } } // prettier-ignore
      if (kind === 4) { p(u + 0.01, v, d0 + 0.02, q - 0.01, v + 0.05, d1 - 0.02, T.wood, SOFT); const f = rnd.pick([[0.62, 0.3, 0.12], [0.45, 0.5, 0.18], [0.6, 0.5, 0.25], [0.5, 0.18, 0.14]]); for (let j = 0; j < 9; j++) { const x = lerp(u + 0.05, q - 0.09, rnd()), z = lerp(d0 + 0.05, d1 - 0.1, rnd()), y = v + 0.05 + (j > 5 ? 0.05 : 0); p(x, y, z, x + 0.06, y + 0.055, z + 0.06, tailDim(f, 0.75 + 0.5 * rnd()), { kind: "cloth", solid: false }); } } // prettier-ignore
      if (kind === 5) { const h = 0.1 + 0.2 * rnd(); p(u + 0.03, v, d0 + 0.05, q - 0.03, v + h, d1 - 0.05, tailDim(c, 1.1), { wear: 1, solid: false }), p(m - 0.03, v + h * 0.4, d1 - 0.05, m + 0.03, v + h * 0.4 + 0.05, d1 - 0.044, rnd() < 0.3 ? [1, 0.5, 0.15] : BLACK, rnd() < 0.3 ? { glow: 0.3, solid: false, lampless: true } : SOFT); } // prettier-ignore
    }
    u = q;
  }
}
// a stall against a wall: sides of old plate, a counter you can duck behind, boards of wares, a striped awning, a shutter over the counter that you can pull down behind you. s: what K.along gave (2.9 by 2.35)
function tailStall(K, s, o = {}) {
  const p = s.put, rnd = K.rnd, T = TAILM, a = s.a + 0.12, b = s.b - 0.12, D = 1.55, c = o.c || rnd.pick(TAILM_ROW), kind = o.kind ?? rnd.int(0, 5), gap = rnd() < 0.5 ? 1 : -1, g0 = gap > 0 ? b - 0.72 : a + 0.06, g1 = g0 + 0.66, u0 = gap > 0 ? a + 0.06 : g1 + 0.06, u1 = gap > 0 ? g0 - 0.06 : b - 0.06, open = o.open ?? rnd() < 0.6; // prettier-ignore
  for (const u of [a, b - 0.06]) (p(u, 0, 0.06, u + 0.06, 2.24, D - 0.041, tailDim(rnd.pick(TAILM_ROW), 0.7), TAILW), p(u - 0.02, 0, D - 0.04, u + 0.08, 2.5, D + 0.06, T.wood, TAILW));
  p(gap > 0 ? g0 - 0.08 : g1, 0, D - 0.04, gap > 0 ? g0 : g1 + 0.08, 2.24, D + 0.06, T.wood, TAILW), p(a + 0.004, 2.18, 0.064, b - 0.004, 2.26, D - 0.045, tailDim(T.wood, 0.8), TAILW);
  p(u0, 0, D - 0.42, u1, 0.88, D - 0.02, tailDim(c, 0.75), TAILW), p(u0 - 0.04, 0.88, D - 0.46, u1 + 0.02, 0.94, D + 0.02, T.wood, TAILW);
  for (const v of [1.1, 1.55]) (p(a + 0.06, v, 0.07, b - 0.06, v + 0.03, 0.4, T.wood, TAILS), tailWares(p, a + 0.1, b - 0.1, v + 0.03, 0.09, 0.38, kind, rnd));
  p(a + 0.06, 0.45, 0.07, b - 0.06, 0.48, 0.36, T.wood, TAILS), tailWares(p, a + 0.1, b - 0.1, 0.48, 0.09, 0.34, rnd() < 0.5 ? 3 : kind, rnd);
  if (rnd() < 0.8) tailWares(p, u0 + 0.05, u1 - 0.05, 0.94, D - 0.42, D - 0.1, kind, rnd);
  // the awning: strips, each hung a bit lower at its lip
  const out = 0.62, tilt = spin2(p, 0.34); tailCut(a - 0.1, b + 0.1, 0.26, (u, v, i) => (p(u, 2.4, D + 0.05, v - 0.002, 2.415, D + 0.05 + out, i % 2 ? c : T.bone, { kind: "cloth", solid: false, turn: tilt, pivot: tailAt(p, u, 2.42, D + 0.05) }), p(u + 0.004, 2.06 + 0.03 * rnd(), D + out - 0.01, v - 0.006, 2.225, D + out, i % 2 ? tailDim(c, 0.9) : tailDim(T.bone, 0.9), TAILC))); // prettier-ignore
  const S = tailShutter(K, p, u0 + 0.05, u1 - 0.05, 0.95, 1.86, D - 0.36, { c: tailDim(c, 0.9), open: open ? 1 : 0, n: 3, loud: 4 }), at = tailAt(p, (u0 + u1) / 2, 1.2, D - 0.32); // prettier-ignore
  K.use({ at, near: 1.8, say: () => (S.want ? "Pull the shutter down" : "Push the shutter up"), touch: () => { const m = tailAt(p, (u0 + u1) / 2, clamp(0.98 + S.open * 0.9, 1, 1.8), D - 0.3), e = TAIL_OUT[p.side], q = Math.sign((BODY.x - m[0]) * e[0] + (BODY.z - m[2]) * e[2]) || 1; return { at: m, n: [e[0] * q, 0, e[2] * q], form: "hook", hold: 0.5 }; }, go: () => S.go(S.want ? 0 : 1) }); // prettier-ignore
  // a cloth in the way in, or none
  if (rnd() < 0.5) tailCut(g0, g1 - 0.24, 0.12, (u, v, i) => p(u + 0.003, 0.35, D - 0.02 + 0.012 * (i % 2), v - 0.003, 2.16, D - 0.012 + 0.012 * (i % 2), tailDim(c, i % 2 ? 1.1 : 0.8), TAILC));
  // its lamp: under the roof, over the counter
  if (o.lamp !== false && open) { const [x, , z] = tailAt(p, (u0 + u1) / 2, 0, D - 0.75), l = rnd.pick(TAIL_LANTERN); K.r.box(x - 0.05, 2.06, z - 0.05, x + 0.05, 2.18, z + 0.05, T.dark, SOFT); const f = K.r.box(x - 0.04, 2.0, z - 0.04, x + 0.04, 2.06, z + 0.04, l.map(v => 0.4 + 0.6 * v), { glow: 0.45, solid: false }); K.light(K.r.lamp(x, 1.95, z, { power: 5.5, reach: 4.6, c: l.map((v, i) => v * 0.6 + [1, 0.6, 0.3][i] * 0.4), pure: true, cone: 176, fill: 0.6, face: f, shadow: false }), { own: true }); } // prettier-ignore
  return S;
}
// a turn about the line of a wall: what leans forward from it, by a
const spin2 = (p, a) => (p.side === "N" ? [a, 0, 0] : p.side === "S" ? [-a, 0, 0] : p.side === "W" ? [0, 0, -a] : [0, 0, a]);
// strings of lamps from wall to wall, n of them, not two alike
function tailStrings(K, n, y = 2.55) {
  const { rnd } = K; for (let i = 0; i < n; i++) { const f = rnd(), g = rnd(), h = Math.min(K.h - 0.12, y + 0.4 * rnd()); (i % 2 === 0) === K.w > K.d ? tailBulbs(K.r, [K.x0 + 0.12, h, lerp(K.z0 + 0.4, K.z1 - 0.4, f)], [K.x1 - 0.12, h - 0.1, lerp(K.z0 + 0.4, K.z1 - 0.4, g)], 0.22 + 0.12 * rnd(), rnd) : tailBulbs(K.r, [lerp(K.x0 + 0.4, K.x1 - 0.4, f), h, K.z0 + 0.12], [lerp(K.x0 + 0.4, K.x1 - 0.4, g), h - 0.1, K.z1 - 0.12], 0.22 + 0.12 * rnd(), rnd); } // prettier-ignore
}

// ---------- the rooms ----------
// the landing: a desk where they weighed what you brought, hooks with tallies, a barrow, a string of lamps to lead you in
addTailRoom("m-landing", {
  hulls: ["lamp"], role: "entry", slot: { w: [4, 9], d: [4, 9] }, w: [4.5, 7], d: [4, 6.5], h: 2.9, holds: ["kit", "aside", "log"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, T = TAILM, c = rnd.pick(TAILM_ROW); // prettier-ignore
    const s = tailMust(K, () => K.along(2, 1.5)); if (s) { const p = s.put, m = (s.a + s.b) / 2; p(s.a + 0.1, 0, 0.75, s.b - 0.1, 0.95, 1.25, tailDim(c, 0.8), TAILW), p(s.a + 0.04, 0.95, 0.68, s.b - 0.04, 1.01, 1.32, T.wood, TAILW), p(m + 0.3, 1.01, 0.85, m + 0.66, 1.06, 1.17, RIM, SOFT), p(m + 0.45, 1.06, 0.98, m + 0.51, 1.32, 1.04, RIM, SOFT), p(m + 0.34, 1.32, 0.96, m + 0.62, 1.5, 1.0, T.bone, SOFT), p(m + 0.474, 1.35, 1.0, m + 0.48, 1.47, 1.004, [0.6, 0.12, 0.08], { solid: false, turn: spin(p, 0.5) }); for (let i = 0; i < 9; i++) { const u = s.a + 0.2 + i * 0.18; p(u, 1.7, 0.05, u + 0.02, 1.74, 0.12, RIM, SOFT); if (rnd() < 0.6) p(u - 0.02, 1.56, 0.1, u + 0.05, 1.69, 0.108, tailDim(rnd.pick(TAILM_ROW), 1.2), SOFT); } tailLantern(K, ...((q => [q[0], 2.05, q[2]])(tailAt(p, m - 0.4, 0, 1.0))), TAIL_LANTERN[1], { power: 8, reach: 7, size: 0.14, lamp: { shadow: true } }); } // prettier-ignore
    const b = K.spot(1.6, 1); if (b) { const { x, z } = b; r.box(x - 0.6, 0.3, z - 0.32, x + 0.5, 0.36, z + 0.32, T.wood, TAILW), r.box(x - 0.6, 0.36, z - 0.32, x + 0.5, 0.62, z - 0.28, T.wood, TAILW), r.box(x - 0.6, 0.36, z + 0.28, x + 0.5, 0.62, z + 0.32, T.wood, TAILW), r.box(x + 0.46, 0.36, z - 0.28, x + 0.5, 0.62, z + 0.28, T.wood, TAILW); disc((a, v, d, e, w, f, col, o) => r.box(x + 0.3 + a, v, z + d, x + 0.3 + e, w, z + f, col, o), 0, 0, 0.02, 0, 0.01, T.dark, { solid: false }); for (const q of [-0.4, 0.4]) { r.box(x + 0.14, 0.02, z + q - 0.03, x + 0.5, 0.34, z + q + 0.03, T.dark, TAILS), r.box(x + 0.22, -0.001, z + q - 0.031, x + 0.42, 0.36, z + q + 0.031, T.dark, SOFT); } for (const q of [-0.26, 0.22]) (r.box(x - 0.95, 0.32, z + q, x - 0.6, 0.36, z + q + 0.04, T.wood, SOFT), r.box(x - 0.55, 0, z + q, x - 0.49, 0.3, z + q + 0.04, T.wood, SOFT)); tailSacks(r, x - 0.05, z, 0.8, 0.4, 0, rnd); for (let i = 0; i < 3; i++) r.box(x - 0.5 + i * 0.3, 0.36, z - 0.2 + 0.1 * rnd(), x - 0.26 + i * 0.3, 0.52 + 0.14 * rnd(), z + 0.15, tailDim(rnd.pick(TAILM_ROW), 1.1), TAILC); } // prettier-ignore
    tailStand(K, "crateStack", 0.85, 0.85), tailStand(K, "bench", 1.5, 0.75), tailStrings(K, 3);
    tailLantern(K, (K.x0 + K.x1) / 2, 2.2, (K.z0 + K.z1) / 2, TAIL_LANTERN[0], { power: 6, reach: 6.5 });
  },
});
// a street of the ring: shop fronts on both sides, most of them shut, lanterns down the middle
addTailRoom("m-street", {
  hulls: ["lamp"], role: "way", slot: { w: [1.5, 24], d: [1.5, 24] }, w: [5, 9], d: [2.5, 3.5], h: 2.9, most: 8, straight: true, holds: ["body", "thing", "aside"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, T = TAILM, long = K.w >= K.d, [a, b] = long ? [K.x0, K.x1] : [K.z0, K.z1], mid = long ? (K.z0 + K.z1) / 2 : (K.x0 + K.x1) / 2; // prettier-ignore
    // fronts are only as deep as a hand: a sill with wares, a small roof
    for (const side of long ? ["N", "S"] : ["W", "E"]) for (let i = 0; i < 3; i++) { const s = K.along(1.5, 0.5, { side }); if (!s) break; const p = s.put, c = rnd.pick(TAILM_ROW), kind = rnd.int(0, 5); p(s.a + 0.05, 0, 0.05, s.b - 0.05, 0.82, 0.32, tailDim(c, 0.75), TAILW), p(s.a, 0.82, 0.05, s.b, 0.87, 0.42, T.wood, TAILW); if (rnd() < 0.7) tailWares(p, s.a + 0.05, s.b - 0.05, 0.87, 0.07, 0.36, kind, rnd); tailCut(s.a - 0.05, s.b + 0.05, 0.2, (u, v, j) => p(u, 2.12, 0.05, v - 0.002, 2.13, 0.56, j % 2 ? c : T.bone, { kind: "cloth", solid: false, turn: spin2(p, 0.4), pivot: tailAt(p, u, 2.14, 0.05) })); if (rnd() < 0.5) tailLantern(K, ...tailAt(p, s.b - 0.12, 1.75, 0.38), rnd.pick(TAIL_LANTERN), { size: 0.09, on: rnd() < 0.7 }); } // prettier-ignore
    const n = Math.max(1, Math.round((b - a) / 2.8)); for (let i = 0; i < n; i++) { const u = lerp(a, b, (i + 0.5) / n), off = 0.3 * (rnd() - 0.5), x = long ? u : mid + off, z = long ? mid + off : u; tailLantern(K, x, 2.25, z, rnd.pick(TAIL_LANTERN), { power: i % 2 ? 4 : 7, reach: 6, size: 0.13 + 0.05 * rnd(), lamp: { shadow: i === 0 } }); } // prettier-ignore
    tailStrings(K, 2, 2.6), tailLitter(r, long ? lerp(a, b, rnd()) : mid, long ? mid : lerp(a, b, rnd()), 1, 9, rnd, TAILM_ROW);
  },
});
// the market: stalls round an open middle, awnings, lamps on strings. Half of them are open
addTailRoom("m-market", {
  hulls: ["lamp"], role: "hall", slot: { w: [9, 17], d: [9, 17] }, w: [10, 14], d: [9, 13], h: 3.2, most: 2, holds: ["body", "thing", "aside", "person"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, T = TAILM; // prettier-ignore
    tailArms(K);
    for (let i = 0; i < 6; i++) { const s = (i > 1 ? f => f() : f => tailMust(K, f))(() => K.along(2.9, 2.35)); if (!s) break; tailStall(K, s, { open: i ? undefined : true, kind: i }); yield; } // prettier-ignore
    // the middle: a post with a big lantern crown, tables of odd things on trestles, a heap of baskets
    const m = K.spot(1.4, 1.4, { mid: true }); if (m) { const { x, z } = m; r.box(x - 0.45, 0, z - 0.45, x + 0.45, 0.4, z + 0.45, T.wood, TAILW), r.box(x - 0.06, 0.4, z - 0.06, x + 0.06, K.h, z + 0.06, T.dark, TAILW); for (let i = 0; i < 6; i++) { const a = i * 1.047, q = [x + Math.cos(a) * 0.55, z + Math.sin(a) * 0.55]; r.box(x, 2.5, z - 0.012, x + 0.55, 2.525, z + 0.012, T.dark, { solid: false, turn: [0, -a, 0], pivot: [x, 2.5, z] }), tailLantern(K, q[0], 2.2 - 0.12 * (i % 2), q[1], TAIL_LANTERN[i % 5], { size: 0.11 }); } K.light(r.lamp(x + 0.5, 1.95, z + 0.5, { power: 15, reach: 9, c: [1, 0.55, 0.26], cone: 180, fill: 0.5, shadow: false })).bare = true; K.light(r.lamp(x - 0.62, K.h - 0.3, z - 0.62, { power: 8, reach: 9, c: [1, 0.5, 0.3], cone: 150, fill: 0.3 })).bare = true; } // prettier-ignore
    for (let i = 0; i < 4; i++) { const s = K.spot(1.7, 1); if (!s) break; const c = rnd.pick(TAILM_ROW); r.box(s.x - 0.75, 0.74, s.z - 0.36, s.x + 0.75, 0.79, s.z + 0.36, T.wood, TAILW); for (const u of [-0.6, 0.54]) for (const d of [-0.3, 0.24]) r.box(s.x + u, 0, s.z + d, s.x + u + 0.06, 0.74, s.z + d + 0.06, T.wood, TAILW); r.box(s.x - 0.77, 0.79, s.z - 0.38, s.x + 0.77, 0.8, s.z + 0.38, c, TAILC), r.box(s.x - 0.77, 0.3 + 0.2 * rnd(), s.z + 0.38, s.x + 0.77, 0.8, s.z + 0.39, tailDim(c, 0.85), TAILC); tailWares((a, v, d, b, w, e, q, o) => r.box(s.x + a, v, s.z + d, s.x + b, w, s.z + e, q, o), -0.7, 0.7, 0.8, -0.34, 0.3, rnd.int(0, 5), rnd); if (i % 2) yield; } // prettier-ignore
    for (const [f, g] of [[0.22, 0.25], [0.78, 0.75], [0.25, 0.78], [0.75, 0.22]]) tailLantern(K, lerp(K.x0, K.x1, f), 2.35 + 0.2 * rnd(), lerp(K.z0, K.z1, g), rnd.pick(TAIL_LANTERN.slice(0, 4)), { power: 7, reach: 7, size: 0.15 }); // prettier-ignore
    tailStrings(K, 6, 2.6);
  },
});
// the feast: three long tables laid for sixty. The bowls are full, the chairs pushed back all to the same side
addTailRoom("m-feast", {
  hulls: ["lamp"], role: "heart", slot: { w: [6.5, 14], d: [6.5, 14] }, w: [8.5, 12], d: [7.5, 10], h: 3.1, holds: ["thing", "person", "aside", "log"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, T = TAILM, ax = K.w >= K.d ? 0 : 1, [a, b] = ax ? [K.z0, K.z1] : [K.x0, K.x1], [p0, p1] = ax ? [K.x0, K.x1] : [K.z0, K.z1], n = p1 - p0 > 8 ? 3 : 2, flee = rnd.pick([-1, 1]); // prettier-ignore
    tailArms(K);
    const B = (u0, v0, d0, u1, v1, d1, c, o = TAILW) => (ax ? r.box(d0, v0, u0, d1, v1, u1, c, o) : r.box(u0, v0, d0, u1, v1, d1, c, o));
    for (let i = 0; i < n; i++) {
      const d = lerp(p0, p1, (i + 0.5) / n), c = [T.rust, T.bone, T.teal][i]; let from = a + 1.3; // prettier-ignore
      // (as long as the floor lets it be, in pieces)
      for (let u = a + 1.3; u < b - 2.4; u += 1.5) {
        const rect = ax ? [d - 0.95, u, d + 0.95, u + 1.5] : [u, d - 0.95, u + 1.5, d + 0.95]; if (!tailFree(K, ...rect)) { from = u + 1.5; continue; } // prettier-ignore
        B(u, 0.72, d - 0.42, u + 1.5, 0.77, d + 0.42, T.wood); for (const q of [u + 0.1, u + 1.34]) B(q, 0, d - 0.36, q + 0.06, 0.72, d + 0.36, T.wood); // prettier-ignore
        B(u, 0.77, d - 0.3, u + 1.5, 0.775, d + 0.3, c, TAILC); if (rnd() < 0.9) for (const s of [-1, 1]) B(u + 0.002, 0.52 + 0.1 * rnd(), d + s * 0.42 - (s > 0 ? 0 : 0.006), u + 1.498, 0.772, d + s * 0.42 + (s > 0 ? 0.006 : 0), tailDim(c, 0.85), TAILC); // prettier-ignore
        for (const q of [u + 0.38, u + 1.12]) for (const s of [-1, 1]) { B(q - 0.09, 0.775, d + s * 0.24 - 0.09, q + 0.09, 0.84, d + s * 0.24 + 0.09, tailDim([0.55, 0.52, 0.44], 0.8 + 0.4 * rnd()), SOFT), B(q - 0.07, 0.84, d + s * 0.24 - 0.07, q + 0.07, 0.843, d + s * 0.24 + 0.07, rnd() < 0.7 ? [0.35, 0.2, 0.09] : BLACK, { solid: false, rim: 0 }), B(q + 0.15, 0.775, d + s * 0.26 - 0.03, q + 0.21, 0.86, d + s * 0.26 + 0.03, TINNY, SOFT); const off = s === flee ? 0.82 + 0.1 * rnd() : 0.62, x = ax ? d + s * off : q, z = ax ? q : d + s * off; if (s === flee && rnd() < 0.3) tailFallen(r, "stool", x, z, rnd() * 6); else modelAt(r, "stool", x, 0, z + 0.0, "N"); } // prettier-ignore
        if (rnd() < 0.6) { const q = u + 0.75; B(q - 0.16, 0.775, d - 0.1, q + 0.16, 0.8, d + 0.1, RIM, SOFT), B(q - 0.12, 0.8, d - 0.07, q + 0.12, 0.9, d + 0.07, rnd.pick([[0.5, 0.27, 0.12], [0.45, 0.42, 0.2], [0.55, 0.2, 0.12]]), TAILC); } // prettier-ignore
        yield;
      }
      void from;
      const L = [lerp(a, b, 0.32), lerp(a, b, 0.7)]; L.forEach((u, j) => tailLantern(K, ax ? d : u, 2.22, ax ? u : d, TAIL_LANTERN[(i + j * 2) % 4], { power: (i + j) % 2 ? 5 : 9, reach: 6.5, size: 0.17, lamp: { shadow: !j && i < 2 } })); // prettier-ignore
    }
    tailStrings(K, 5, 2.65);
    // paper chains over it, a high seat at one end
    for (let i = 0; i < 2; i++) { const s = K.along(2, 0.75); if (s) { const p = s.put; p(s.a, 0.8, 0.05, s.b, 0.85, 0.62, T.wood, TAILW); for (const u of [s.a + 0.05, s.b - 0.11]) p(u, 0, 0.1, u + 0.06, 0.8, 0.56, T.wood, TAILW); tailWares(p, s.a + 0.05, s.b - 0.05, 0.85, 0.1, 0.56, i ? 0 : 4, rnd); } } // prettier-ignore
  },
});
// the small stage: a cloth painted with a road that goes nowhere, three benches, a drum
addTailRoom("m-stage", {
  hulls: ["lamp"], role: "set", slot: { w: [5.5, 14], d: [5.5, 14] }, w: [7, 9], d: [7, 9], h: 3.1, holds: ["thing", "person", "body", "aside"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, T = TAILM, s = tailMust(K, () => K.along(4.4, 2.4, { far: true })), c = rnd.pick([T.rust, T.plum, T.teal]); // prettier-ignore
    tailArms(K);
    if (s) {
      const p = s.put, m = (s.a + s.b) / 2, D = 2.1; // prettier-ignore
      p(s.a, 0, 0.05, s.b, 0.34, D, T.wood, TAILW); tailCut(s.a, s.b, 0.28, (u, v, i) => p(u + 0.004, 0.34, 0.05, v - 0.004, 0.356, D + 0.03, tailDim(T.wood, 1 + 0.4 * rnd()), TAILW)); // prettier-ignore
      // the back cloth: evening in bands, a road in steps, small lit windows
      for (let i = 0; i < 9; i++) p(s.a + 0.3, 0.45 + i * 0.22, 0.06, s.b - 0.3, 0.67 + i * 0.22, 0.075, [lerp(0.42, 0.06, i / 8), lerp(0.18, 0.08, i / 8), lerp(0.14, 0.2, i / 8)], TAILC);
      for (let i = 0; i < 7; i++) p(m - 0.7 + i * 0.09, 0.45 + i * 0.12, 0.076, m + 0.7 - i * 0.09, 0.57 + i * 0.12, 0.08, [0.4, 0.33, 0.24], TAILC); for (let i = 0; i < 8; i++) { const u = m + (i % 2 ? 1 : -1) * (0.55 + rnd() * 0.9), h = 0.3 + 0.5 * rnd(); p(u - 0.15, 0.8, 0.077, u + 0.15, 0.8 + h, 0.082, [0.08, 0.07, 0.12], TAILC), p(u - 0.03, 0.7 + h * 0.9, 0.082, u + 0.03, 0.78 + h * 0.9, 0.085, [1, 0.6, 0.2], { glow: 0.25, solid: false, lampless: true }); } // prettier-ignore
      for (const u of [s.a, s.b - 0.1]) p(u, 0.356, D - 0.16, u + 0.1, 2.75, D - 0.06, T.wood, TAILW); p(s.a, 2.65, D - 0.16, s.b, 2.75, D - 0.06, T.wood, TAILW); // prettier-ignore
      for (const g of [-1, 1]) for (let i = 0; i < 6; i++) { const u = g < 0 ? s.a + 0.1 + i * 0.13 : s.b - 0.23 - i * 0.13; p(u, 0.4, D - 0.14 + 0.025 * (i % 2), u + 0.128, 2.65, D - 0.12 + 0.025 * (i % 2), tailDim(c, i % 2 ? 1.2 : 0.8), TAILC); } tailCut(s.a + 0.1, s.b - 0.1, 0.24, (u, v, i) => p(u, 2.32 + 0.05 * (i % 2), D - 0.1, v, 2.65, D - 0.085, tailDim(c, i % 2 ? 1.25 : 0.95), TAILC)); // prettier-ignore
      // foot lamps
      for (let i = 0; i < 5; i++) { const u = lerp(s.a + 0.9, s.b - 0.9, i / 4); p(u - 0.07, 0.356, D - 0.04, u + 0.07, 0.42, D + 0.02, T.dark, SOFT), p(u - 0.05, 0.37, D - 0.05, u + 0.05, 0.41, D - 0.04, [1, 0.66, 0.3], { glow: 0.5, solid: false, lampless: true }); } const [x, y, z] = tailAt(p, m, 0.62, D - 0.35); K.light(r.lamp(x, y, z, { power: 9, reach: 6, c: [1, 0.6, 0.28], cone: 180, fill: 0.7, shadow: false }), { own: true }).bare = true; // prettier-ignore
      const q = tailAt(p, m + rnd.pick([-0.8, 0.8]), 0.356, 1.0); disc((a, v, d, e, w, f, col, o) => r.box(q[0] + a, v, q[2] + d, q[0] + e, w, q[2] + f, col, o), 0, 0, 0.24, 0.356, 0.84, T.rust, { solid: true }), disc((a, v, d, e, w, f, col, o) => r.box(q[0] + a, v, q[2] + d, q[0] + e, w, q[2] + f, col, o), 0, 0, 0.25, 0.82, 0.86, T.bone, { solid: false });
    }
    for (let i = 0; i < 6; i++) { const b = K.spot(1.7, 0.7); if (!b) break; if (rnd() < 0.25) { r.box(b.x - 0.7, 0, b.z - 0.04, b.x + 0.7, 0.3, b.z, T.wood, TAILW), r.box(b.x - 0.6, 0.02, b.z, b.x - 0.54, 0.26, b.z + 0.38, T.wood, TAILS), r.box(b.x + 0.54, 0.02, b.z, b.x + 0.6, 0.26, b.z + 0.38, T.wood, TAILS); continue; } r.box(b.x - 0.75, 0.38, b.z - 0.15, b.x + 0.75, 0.43, b.z + 0.15, T.wood, TAILW); for (const u of [-0.65, 0.59]) r.box(b.x + u, 0, b.z - 0.12, b.x + u + 0.06, 0.38, b.z + 0.12, T.wood, TAILW); } // prettier-ignore
    tailStrings(K, 4), tailLantern(K, (K.x0 + K.x1) / 2, 2.3, (K.z0 + K.z1) / 2, TAIL_LANTERN[3], { power: 8, reach: 7, size: 0.18, lamp: { shadow: true } });
  },
});
// tea: low tables, cushions, forty cups on hooks. The kettles are still on
addTailRoom("m-tea", {
  hulls: ["lamp"], role: "rest", slot: { w: [4, 14.5], d: [4, 14.5] }, most: 2, w: [6, 8], d: [5.5, 7], h: 2.8, holds: ["person", "log", "aside", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, T = TAILM; // prettier-ignore
    tailArms(K);
    const s = tailMust(K, () => K.along(3, 1.6)); if (s) { const p = s.put, m = (s.a + s.b) / 2; p(s.a, 0, 0.95, s.b, 0.98, 1.4, tailDim(T.teal, 0.8), TAILW), p(s.a - 0.03, 0.98, 0.9, s.b + 0.03, 1.04, 1.46, T.wood, TAILW), p(s.a, 0, 0.05, s.b, 0.86, 0.5, T.wood, TAILW); for (let i = 0; i < 3; i++) { const u = lerp(s.a + 0.4, s.b - 0.4, i / 2), h = 0.2 + 0.06 * rnd(); p(u - 0.13, 0.9, 0.15, u + 0.13, 0.9 + h, 0.41, i === 1 ? [0.5, 0.3, 0.15] : RIM, SOFT), p(u - 0.02, 0.9 + h, 0.26, u + 0.02, 0.94 + h, 0.3, T.dark, SOFT), p(u - 0.15, 0.86, 0.13, u + 0.15, 0.9, 0.43, T.dark, SOFT); } for (let j = 0; j < 3; j++) { p(s.a, 1.42 + j * 0.24, 0.05, s.b, 1.45 + j * 0.24, 0.09, T.wood, TAILS); tailCut(s.a + 0.05, s.b - 0.05, 0.17, (u, v) => rnd() < 0.85 && p(u + 0.03, 1.31 + j * 0.24, 0.05, u + 0.12, 1.41 + j * 0.24, 0.14, tailDim(rnd.pick(TAILM_ROW), 1.3), SOFT)); } const q = tailAt(p, m, 0, 0.75); tailLantern(K, q[0], 2.1, q[2], TAIL_LANTERN[1], { power: 7, reach: 5.5, lamp: { shadow: true } }); STEAM.all.push({ at: tailAt(p, s.a + 0.4, 1.15, 0.28), r: 0.18, thick: 0.16, seed: 3, lit: [] }); } // prettier-ignore
    for (let i = 0; i < 5; i++) { const t = K.spot(1.6, 1.6); if (!t) break; const { x, z } = t, c = rnd.pick(TAILM_ROW); r.box(x - 0.38, 0.28, z - 0.38, x + 0.38, 0.33, z + 0.38, T.wood, TAILW), r.box(x - 0.3, 0, z - 0.3, x + 0.3, 0.28, z + 0.3, tailDim(T.wood, 0.7), TAILW); for (const [u, w] of [[-0.6, 0], [0.6, 0], [0, -0.6], [0, 0.6]]) if (rnd() < 0.85) (r.box(x + u - 0.19, 0, z + w - 0.19, x + u + 0.19, 0.1, z + w + 0.19, tailDim(rnd() < 0.5 ? c : rnd.pick(TAILM_ROW), 1.1), { ...TAILC, turn: [0, rnd() - 0.5, 0] }), rnd() < 0.7 && r.box(x + u * 0.42 - 0.04, 0.33, z + w * 0.42 - 0.04, x + u * 0.42 + 0.04, 0.4, z + w * 0.42 + 0.04, tailDim(T.bone, 1.1), SOFT)); if (i < 3) tailLantern(K, x, 1.98, z, rnd.pick(TAIL_LANTERN), { power: 3.4, reach: 4, size: 0.1 }); } // prettier-ignore
    tailStrings(K, 2, 2.5);
  },
});
// beds by the night: boxes in the wall, two high, each with a curtain, each curtain another cloth
addTailRoom("m-beds", {
  hulls: ["lamp"], role: "rest", slot: { w: [4, 14.5], d: [4, 14.5] }, most: 2, w: [6, 8], d: [5, 6.5], h: 2.8, holds: ["person", "body", "log", "kit"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, T = TAILM; // prettier-ignore
    tailArms(K);
    for (let i = 0; i < 4; i++) {
      const s = (i ? f => f() : f => tailMust(K, f))(() => K.along(2.1, 1.3)); if (!s) break; const p = s.put, c = rnd.pick(TAILM_ROW), D = 1.0; // prettier-ignore
      for (const u of [s.a, s.b - 0.05]) p(u, 0, 0.05, u + 0.05, 2.25, D, tailDim(c, 0.7), TAILW); p(s.a + 0.05, 2.2, 0.05, s.b - 0.05, 2.25, D, tailDim(c, 0.7), TAILW); // prettier-ignore
      for (const y of [0.3, 1.25]) { p(s.a + 0.05, y - 0.06, 0.05, s.b - 0.05, y, D, T.wood, TAILW), p(s.a + 0.08, y, 0.08, s.b - 0.08, y + 0.1, D - 0.06, tailDim(rnd.pick(Object.values(CLOTHS)), 0.9), TAILC), p(s.a + 0.12, y + 0.1, 0.2, s.a + 0.45, y + 0.19, 0.8, T.bone, TAILC), p(s.a + 0.05, y - 0.06, D, s.b - 0.05, y + 0.08, D + 0.03, T.wood, TAILW); const k = rnd(), cc = rnd.pick(TAILM_ROW), w = s.b - s.a - 0.14; p(s.a + 0.05, y + 0.83, D - 0.03, s.b - 0.05, y + 0.85, D - 0.01, RIM, SOFT); const to = k < 0.4 ? w : k < 0.8 ? w * 0.35 : w * 0.7, L = rnd() < 0.5; tailCut(0, to, 0.1, (e, f, j) => { const u = L ? s.a + 0.07 + e : s.b - 0.07 - f; p(u + 0.002, y + 0.02, D - 0.028 + 0.014 * (j % 2), u + f - e - 0.002, y + 0.83, D - 0.018 + 0.014 * (j % 2), tailDim(cc, j % 2 ? 1.15 : 0.85), TAILC); }); if (rnd() < 0.4) { const e = tailAt(p, L ? s.b - 0.3 : s.a + 0.3, y + 0.68, 0.5), l = rnd.pick(TAIL_LANTERN), f = r.box(e[0] - 0.04, e[1], e[2] - 0.04, e[0] + 0.04, e[1] + 0.08, e[2] + 0.04, l, { glow: 0.4, solid: false }); K.light(r.lamp(e[0], e[1] - 0.05, e[2], { power: 2, reach: 2, c: l, pure: true, cone: 180, fill: 0.6, shadow: false, face: f }), { own: true }); } } // prettier-ignore
      digits(p, i + 1, (s.a + s.b) / 2, 2.3, 0.05, 0.12, T.bone, p.dir);
      for (const v of [0.55, 0.85, 1.12]) p(s.b - 0.34, v, D + 0.03, s.b - 0.08, v + 0.03, D + 0.09, RIM, SOFT);
    }
    const t = K.spot(1.4, 1.4); if (t) (tailTable(r, t.x, t.z, 0.8, 0.8, 0.74, T.wood), modelAt(r, "chair", t.x - 0.55, 0, t.z - 0.45, "N", { yaw: 0.6 })); // prettier-ignore
    washLine(r, K.x0 + 0.1, K.z0 + K.d * 0.7, K.x1 - 0.1, K.z0 + K.d * 0.62, 2.35, 5, rnd.int(1, 99), 0.12), tailStrings(K, 2, 2.5);
    tailLantern(K, (K.x0 + K.x1) / 2, 2.15, (K.z0 + K.z1) / 2, TAIL_LANTERN[0], { power: 9, reach: 7, lamp: { shadow: true } });
  },
});
// the lamp maker's: a hundred lamps, and in the middle the one he had not finished
addTailRoom("m-maker", {
  hulls: ["lamp"], role: "side", slot: { w: [3, 14.5], d: [2.5, 14.5] }, most: 3, w: [4.5, 6], d: [4.5, 6], h: 2.8, holds: ["thing", "log", "kit", "cut"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, T = TAILM; // prettier-ignore
    const n = Math.round(K.w * K.d * 0.75); for (let i = 0; i < n; i++) { const x = lerp(K.x0 + 0.3, K.x1 - 0.3, rnd()), z = lerp(K.z0 + 0.3, K.z1 - 0.3, rnd()); tailLantern(K, x, 2.18 + 0.4 * rnd(), z, rnd.pick(TAIL_LANTERN), { size: 0.06 + 0.06 * rnd(), on: rnd() < 0.55 }); } // prettier-ignore
    const s = tailMust(K, () => K.along(2.4, 1.3)); if (s) { const p = s.put, m = (s.a + s.b) / 2; modelAt(r, "bench", ...((q) => [q[0], 0, q[1]])(tailMid(s, 0.07)), s.side, { w: 2 }), modelAt(r, "stool", ...tailAt(p, m, 0, 0.95), s.side); for (let i = 0; i < 5; i++) { const u = lerp(s.a + 0.35, s.b - 0.35, i / 4); if (i === 2) continue; p(u - 0.07, 0.74, 0.3, u + 0.07, 0.76 + 0.12 * rnd(), 0.42, rnd.pick(TAIL_LANTERN).map(v => v * 0.45), SOFT); } for (const [a, b] of [[-0.12, -0.11], [0.11, 0.12]]) for (const [c, d] of [[0.28, 0.29], [0.5, 0.51]]) p(m + a, 0.74, c, m + b, 1.04, d, RIM, SOFT); p(m - 0.12, 1.04, 0.28, m + 0.12, 1.06, 0.51, RIM, SOFT); p(s.a + 0.2, 1.3, 0.05, s.b - 0.2, 1.34, 0.22, T.wood, TAILS), tailWares(p, s.a + 0.25, s.b - 0.25, 1.34, 0.06, 0.2, 3, rnd); const f = p(m - 0.05, 0.76, 0.34, m + 0.05, 0.86, 0.44, [1, 0.62, 0.28], { glow: 0.5, solid: false }), q = tailAt(p, m, 1.2, 0.4); K.light(r.lamp(q[0], q[1], q[2], { power: 6, reach: 5.5, c: [1, 0.6, 0.28], cone: 180, fill: 0.6, face: f }), { own: true }); } // prettier-ignore
    for (let i = 0; i < 2; i++) { const g = K.along(1.5, 0.5); if (g) { const p = g.put; for (const v of [0.4, 0.95, 1.5]) (p(g.a, v, 0.05, g.b, v + 0.03, 0.4, T.wood, TAILW), tailWares(p, g.a + 0.06, g.b - 0.06, v + 0.03, 0.08, 0.38, i ? 3 : 2, rnd)); for (const u of [g.a, g.b - 0.05]) p(u, 0, 0.05, u + 0.05, 1.8, 0.41, T.wood, TAILW); } } // prettier-ignore
    K.light(r.lamp((K.x0 + K.x1) / 2, 2.0, (K.z0 + K.z1) / 2, { power: 6, reach: 5.5, c: [1, 0.5, 0.36], pure: true, cone: 180, fill: 0.7, shadow: false })).bare = true;
  },
});
// behind the stalls: bales to the roof with one lane between them, a cot, somebody's ladder
addTailRoom("m-bales", {
  hulls: ["lamp"], role: "side", slot: { w: [3, 14.5], d: [2.5, 14.5] }, most: 3, w: [5, 7], d: [4.5, 6.5], h: 2.8, holds: ["body", "thing", "kit", "cut"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, T = TAILM; // prettier-ignore
    const bale = (x, z, w, d, y, h) => { const c = tailDim(rnd.pick(TAILM_ROW), 0.7 + 0.5 * rnd()); r.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, c, { kind: "cloth", wear: 1 }); for (const q of [-0.28, 0.28]) r.box(x + q * w - 0.012, y - 0.001, z - d / 2 - 0.006, x + q * w + 0.012, y + h + 0.006, z + d / 2 + 0.006, [0.5, 0.42, 0.28], TAILC); }; // prettier-ignore
    for (let i = 0; i < 7; i++) { const s = K.spot(rnd.pick([1.1, 1.5]), 0.9, { edge: true }); if (!s) break; const w = s.x1 - s.x0 - 0.08, d = s.z1 - s.z0 - 0.08; let y = 0; for (let j = 0; j < 1 + 3 * rnd(); j++) { const h = 0.36 + 0.16 * rnd(); bale((s.x0 + s.x1) / 2 + 0.03 * (rnd() - 0.5), (s.z0 + s.z1) / 2 + 0.03 * (rnd() - 0.5), w, d, y, h), (y += h); } } // prettier-ignore
    const c = K.along(1.9, 0.8); if (c) tailCot(c.put, c.a + 0.05, { y: 0.4, l: 1.75, c: rnd.pick(TAILM_ROW) });
    tailStand(K, "crateStack", 0.85, 0.85), tailStand(K, "packCrate", 1, 1), tailStrings(K, 1, 2.5);
    tailLantern(K, (K.x0 + K.x1) / 2, 2.1, (K.z0 + K.z1) / 2, TAIL_LANTERN[1], { power: 7, reach: 6.5, size: 0.13, lamp: { shadow: true } });
  },
});
// the fry shop: a long pan, stools at the counter, hooks; everything is under a skin of old fat
addTailRoom("m-fry", {
  hulls: ["lamp"], role: "side", slot: { w: [3, 14.5], d: [2.5, 14.5] }, most: 3, w: [4.5, 6.5], d: [4.5, 6], h: 2.7, holds: ["body", "aside", "log", "kit"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, T = TAILM, s = tailMust(K, () => K.along(3, 2.1)); // prettier-ignore
    if (s) {
      const p = s.put, m = (s.a + s.b) / 2; // prettier-ignore
      p(s.a, 0, 0.05, s.b, 0.85, 0.65, RIM, TAILW), p(m - 0.9, 0.85, 0.12, m + 0.5, 0.9, 0.6, T.dark, TAILW); for (const [a, b, c, d] of [[-0.9, 0.12, 0.5, 0.14], [-0.9, 0.58, 0.5, 0.6]]) p(m + a, 0.9, b, m + c, 0.98, d, T.dark, SOFT); for (let i = 0; i < 14; i++) { const u = m - 0.85 + 1.25 * rnd(), d = 0.17 + 0.32 * rnd(); p(u, 0.9, d, u + 0.07, 0.94, d + 0.06, [0.4, 0.22, 0.09], TAILC); } // prettier-ignore
      p(m - 1, 1.75, 0.05, m + 0.6, 2.05, 0.75, tailDim(RIM, 0.7), TAILW), p(m - 0.4, 2.05, 0.15, m, K.h, 0.5, tailDim(RIM, 0.6), TAILW); for (let i = 0; i < 6; i++) { const u = m - 0.85 + i * 0.26; p(u, 1.6, 0.74, u + 0.012, 1.75, 0.75, RIM, SOFT); if (rnd() < 0.8) (p(u - 0.02, 1.28, 0.735, u + 0.03, 1.6, 0.75, RIM, SOFT), p(u - 0.05, 1.16, 0.73, u + 0.06, 1.28, 0.752, rnd.pick([RIM, TINNY]), SOFT)); } // prettier-ignore
      p(s.a, 0, 1.25, s.b, 0.98, 1.55, tailDim(T.mustard, 0.8), TAILW), p(s.a - 0.04, 0.98, 1.18, s.b + 0.04, 1.04, 1.66, T.wood, TAILW); tailWares(p, s.a + 0.1, s.b - 0.1, 1.04, 1.24, 1.5, 0, rnd); for (let i = 0; i < 4; i++) { const [x, , z] = tailAt(p, lerp(s.a + 0.35, s.b - 0.35, i / 3), 0, 1.9); K.clear(x - 0.15, z - 0.15, x + 0.15, z + 0.15) && modelAt(r, "stool", x, 0, z - (s.side === "S" ? 0 : 0), "N"); } // prettier-ignore
      const f = p(m - 0.7, 0.3, 0.65, m + 0.3, 0.36, 0.655, [1, 0.4, 0.1], { glow: 0.35, solid: false }), q = tailAt(p, m, 1.55, 0.9); K.light(r.lamp(q[0], q[1], q[2], { power: 8, reach: 6, c: [1, 0.55, 0.24], cone: 180, fill: 0.6, face: f }), { own: true }); STEAM.all.push({ at: tailAt(p, m - 0.2, 1.1, 0.4), r: 0.35, thick: 0.2, seed: 7, lit: [] });
    }
    for (let i = 0; i < 2; i++) { const t = K.spot(1.3, 1.2); if (t) (tailTable(r, t.x, t.z, 0.8, 0.8, 0.74, T.wood), tailStand(K, "stool", 0.4, 0.4)); } // prettier-ignore
    tailLantern(K, (K.x0 + K.x1) / 2, 2.05, (K.z0 + K.z1) / 2 + 0.6, TAIL_LANTERN[2], { power: 4, reach: 5, size: 0.12 }), tailStrings(K, 2, 2.4);
  },
});
// the ring master's room: a safe as tall as you, a ledger, a high window on the market, coins in rows of ten
addTailRoom("m-office", {
  hulls: ["lamp"], role: "goal", slot: { w: [5.5, 13], d: [5.5, 13] }, w: [6.5, 8.5], d: [6, 7.5], h: 3, holds: ["person", "log", "thing", "cut"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, T = TAILM; // prettier-ignore
    tailArms(K);
    const s = tailMust(K, () => K.along(2.6, 2.2, { far: true })); // prettier-ignore
    if (s) {
      const p = s.put, m = (s.a + s.b) / 2; // prettier-ignore
      for (let i = 0; i < 5; i++) p(s.a - 0.2 + i * 0.03, 0.4 + i * 0.4, 0.05, s.b + 0.2 - i * 0.03, 0.8 + i * 0.4, 0.07, tailDim(T.plum, 0.7 + 0.12 * i), TAILC); p(s.a - 0.25, 2.4, 0.05, s.b + 0.25, 2.46, 0.12, T.mustard, TAILS); // prettier-ignore
      p(s.a + 0.2, 0, 1.15, s.b - 0.2, 0.74, 1.24, T.wood, TAILW), p(s.a + 0.2, 0, 1.24, s.a + 0.28, 0.74, 1.85, T.wood, TAILW), p(s.b - 0.28, 0, 1.24, s.b - 0.2, 0.74, 1.85, T.wood, TAILW), p(s.a + 0.1, 0.74, 1.1, s.b - 0.1, 0.8, 1.95, [0.4, 0.24, 0.13], TAILW), p(m - 0.45, 0.8, 1.3, m + 0.4, 0.805, 1.8, [0.18, 0.28, 0.2], TAILC);
      p(m - 0.24, 0.805, 1.36, m - 0.005, 0.835, 1.68, [0.6, 0.55, 0.42], SOFT), p(m + 0.005, 0.805, 1.36, m + 0.24, 0.83, 1.68, [0.62, 0.57, 0.44], SOFT); for (let i = 0; i < 7; i++) (p(m - 0.21, 0.835, 1.4 + i * 0.036, m - 0.05 - 0.05 * rnd(), 0.836, 1.408 + i * 0.036, BLACK, SOFT), i < 4 && p(m + 0.04, 0.83, 1.4 + i * 0.036, m + 0.2 - 0.06 * rnd(), 0.831, 1.408 + i * 0.036, BLACK, SOFT)); // prettier-ignore
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) if (rnd() < 0.8) { const u = s.b - 0.75 + i * 0.055, h = 0.02 + 0.07 * rnd(); p(u, 0.8, 1.35 + j * 0.07, u + 0.04, 0.8 + h, 1.39 + j * 0.07, [0.62, 0.42, 0.14], SOFT); } // prettier-ignore
      modelAt(r, "deskLamp", ...tailAt(p, s.a + 0.42, 0.8, 1.3), s.side, { solid: false }); const l = tailAt(p, s.a + 0.5, 1.25, 1.55); K.light(r.lamp(l[0], l[1], l[2], { power: 6, reach: 5.5, c: [1, 0.62, 0.28], cone: 165, fill: 0.6 }), { own: true }).bare = true;
      const c = tailAt(p, m, 0, 0.72), B = (a, v, d, e, w, f, col) => p(m + a, v, 0.72 + d, m + e, w, 0.72 + f, col, TAILC); B(-0.3, 0.12, -0.25, 0.3, 0.46, 0.25, T.plum), B(-0.3, 0.46, -0.3, 0.3, 1.25, -0.18, T.plum), B(-0.36, 0.12, -0.25, -0.3, 0.66, 0.2, T.wood), B(0.3, 0.12, -0.25, 0.36, 0.66, 0.2, T.wood), B(-0.25, 0, -0.2, 0.25, 0.12, 0.2, T.dark); void c; // prettier-ignore
    }
    const f = K.along(1.1, 0.95); if (f) { const p = f.put, m = (f.a + f.b) / 2; p(m - 0.45, 0, 0.05, m + 0.45, 1.75, 0.72, [0.2, 0.23, 0.22], TAILW), p(m - 0.38, 0.1, 0.72, m + 0.38, 1.68, 0.76, [0.25, 0.29, 0.27], TAILW), p(m - 0.02, 0.88, 0.76, m + 0.02, 1.1, 0.84, RIM, SOFT), p(m - 0.12, 0.97, 0.82, m + 0.12, 1.01, 0.85, T.mustard, SOFT), p(m - 0.02, 0.87, 0.82, m + 0.02, 1.11, 0.85, T.mustard, SOFT); for (const v of [0.4, 1.4]) p(m + 0.38, v, 0.7, m + 0.44, v + 0.14, 0.78, RIM, SOFT); } // prettier-ignore
    for (let i = 0; i < 2; i++) { const g = K.along(1.8, 0.5); if (g) goodsRack(g.put, g.a, g.b, rnd.int(1, 99), TAILM_ROW, { from: 0.06 }); } // prettier-ignore
    const t = K.spot(1.3, 1.3); if (t) for (const [u, w] of [[-0.3, 0], [0.35, 0.1]]) modelAt(r, "chair", t.x + u, 0, t.z + w, "N", {});
    tailLantern(K, (K.x0 + K.x1) / 2, 2.35, (K.z0 + K.z1) / 2, TAIL_LANTERN[0], { power: 9, reach: 7.5, size: 0.2, lamp: { shadow: true } }), tailStrings(K, 2, 2.7);
  },
});

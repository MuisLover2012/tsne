// ===== bigship: the ship that took him. Old, enormous, patched; whole families live between her machines. Metres; the plan: =====
//   lock    x -3.5..5, z 45.5..49.5: your ship's own lock is north of it at x -1.95. Door "in" north to the ways, door "spine" east (barred from the other side)
//   ways    x 1..12, z 22..45: the outer service ways, cold and dark, steam. Door "cold" north; a crawlway (x 12..18, z 30..31.2) to the shrine
//   cold    x 1..15.5, z 3..21.5: the cold hold; coats by the door "deck"; a stair to the gallery at 3.0
//   deck    x 16..42, z 0..20, 7.4 high: where the people live. Gallery along the north and east; behind the school a crawlway (x 42..46.2) to the ring
//   shrine  x 18..42, z 20.5..44.5, 13 high: the hall of the dead reactor. Gallery on the east, from it the loft
//   ring    x 42.5..58, z 22..44.5: the guards' way round the holding room. Door "ring" from the shrine, door "gate" south to the spine
//   hold    x 47.4..53.6, z 28.9..35.6: the room with him, a door on its south side; loft over it (floor at 3.0): you lie on its grating and hear them
//   spine   x 5.5..99, z 45..54.5, 8 high: the way out along her windows, straight back to your ship (the fight and the run in it: js/76-bigrun.js)
// What happens there: js/44-boarding.js. Facts: NOTES-4.md, "Boarding"
const BIGC = { bone: [0.47, 0.41, 0.33], rust: [0.42, 0.24, 0.15], ochre: [0.55, 0.38, 0.17], wine: [0.36, 0.15, 0.14], ash: [0.33, 0.32, 0.34], ink: [0.15, 0.16, 0.2], teal: [0.18, 0.29, 0.3], wall: [0.35, 0.31, 0.3], ice: [0.4, 0.46, 0.5], core: [0.2, 0.19, 0.21], old: [0.33, 0.25, 0.21], red: [0.48, 0.17, 0.11] }; // prettier-ignore
const BIG_G = 3; // how high the gallery and the loft are
const BIG_CORE = [30, 32.6]; // the middle of the dead reactor

// the long hall: its end, its five frames (from your ship eastward), the gallery's height and pieces, the pane that breaks, how high the window plates hang
const BIG_HALL = { x1: 99, cuts: [12.8, 26.6, 40.4, 58.4, 78.4], gallery: 3.9, walks: [[13.2, 26.2], [27, 40], [40.8, 58], [58.8, 78], [78.8, 98.8]], pane: [66.45, 71.05], up: 5.85 }; // prettier-ignore
var BIGLOCK = [1.35, 0, 43]; // from your ship's lock (39b) to the place it takes here

// ---------- who lives here ----------
Object.assign(FOLK, {
  vada: { voice: "old", name: "Vada", look: { h: 1.79, fat: -0.6, broad: 1, fem: true, build: 0, skin: 2, hair: HAIR.white, style: "locs", chin: "strong", nose: "hooked", brow: "thin", gaunt: 0.7, old: true, top: "coat", long: true, suit: [0.38, 0.27, 0.13], patch: [0.4, 0.15, 0.13], under: [0.47, 0.42, 0.34], dark: DYE.ink, side: 1, wraps: true, keys: true, scarf: [0.4, 0.15, 0.13] } },
  oda: { voice: "deep", name: "Oda", look: { h: 1.66, fat: 0.5, broad: 1.02, fem: true, skin: 4, hair: HAIR.iron, style: "bun", chin: "round", nose: "broad", top: "apron", suit: DYE.rust, patch: DYE.sand, hide: [0.3, 0.24, 0.17], dark: DYE.mud, side: 1, pushed: true, tools: true } },
  pim: { voice: "child", name: "Pim", look: { h: 1.26, fat: -0.5, broad: 0.86, build: 0, skin: 3, hair: HAIR.dark, style: "curls", chin: "round", nose: "broad", top: "jersey", suit: [0.5, 0.34, 0.16], patch: DYE.teal, under: DYE.bone, dark: DYE.mud, side: -1, pushed: true, marks: ["freckles"] } },
  bigkid: { voice: "child", name: "Child", look: { h: 1.18, fat: -0.4, broad: 0.86, build: 0, fem: true, skin: 12, hair: HAIR.red, style: "bob", chin: "pointed", nose: "straight", top: "wrap", suit: DYE.teal, patch: DYE.rust, under: DYE.ash, dark: DYE.ink, side: 1 }, lines: ["Yun says the star is as big as a button from here.", "I drew it bigger."] },
  yun: { voice: "young", name: "Yun", look: { h: 1.72, fat: -0.5, broad: 0.92, build: 0, skin: 13, hair: HAIR.black, style: "topknot", chin: "long", nose: "straight", gaunt: 0.4, top: "vest", suit: DYE.moss, under: DYE.bone, patch: DYE.umber, dark: DYE.mud, side: -1, pushed: true, scarf: DYE.ash } },
  tove: { voice: "woman", name: "Tove", look: { h: 1.69, fat: -0.3, broad: 0.94, fem: true, skin: 2, hair: HAIR.black, style: "long", chin: "pointed", nose: "straight", brow: "thin", gaunt: 0.4, top: "wrap", suit: DYE.umber, patch: DYE.ash, under: DYE.sand, dark: DYE.ink, side: 1, wraps: true } },
  ferro: { voice: "tired", name: "Ferro", look: { h: 1.7, fat: -0.8, broad: 0.9, build: 0, skin: 4, hair: HAIR.white, style: "monk", chin: "long", nose: "hooked", gaunt: 0.8, old: true, stubble: 0.6, beard: "long", top: "overall", suit: DYE.slate, patch: DYE.rust, dark: DYE.mud, side: 1, tools: true, knees: true } },
  bigq1: { voice: "low", name: "In the queue", look: { h: 1.77, fat: -0.7, broad: 0.96, skin: 12, hair: HAIR.brown, style: "short", chin: "square", nose: "broken", gaunt: 0.6, stubble: 0.5, top: "jacket", suit: DYE.ink, under: DYE.umber, patch: DYE.sand, dark: DYE.mud, side: 1, glove: "open" }, lines: ["Half a bowl. Yesterday it was half a bowl too.", "They say there is a man in the red room who could change it.", "You go ahead. No, I mean it. ...No. I don't."] },
}); // prettier-ignore


// ---------- pieces ----------
// boxes in a ring round (x, z) at height y: n of them, w long, h high, d deep; o.from, o.to: only a part of it (radians)
function bigRing(r, x, y, z, R, n, w, h, d, c, o = {}) {
  const a0 = o.from ?? 0, a1 = o.to ?? 6.28319, p = { wear: 1, solid: false, ...o }; // prettier-ignore
  for (let i = 0; i < n; i++) {
    const a = a0 + ((i + 0.5) / n) * (a1 - a0), px = x + Math.cos(a) * R, pz = z + Math.sin(a) * R; // prettier-ignore
    r.box(px - w / 2, y, pz - d / 2, px + w / 2, y + h, pz + d / 2, typeof c === "function" ? c(i) : c, { ...p, turn: [o.tilt || 0, Math.PI / 2 - a, 0] });
  }
}
// a curved rib of the hull: from the floor at u0 up a wall and over, in straight pieces. ax 0: it bows along x (stands at z = at), 1: along z
function bigRib(r, ax, at, u0, dir, high, reach, c, o = {}) {
  const n = 7, t = o.thick || 0.42; // prettier-ignore
  const pt = k => { const a = (k / n) * Math.PI * 0.5; return [u0 + dir * reach * (1 - Math.cos(a)), 2.2 + (high - 2.2) * Math.sin(a)]; }; // prettier-ignore
  const box = (a, b, c0, d, e, f, col, p) => (ax ? r.box(c0, b, a, f, e, d, col, p) : r.box(a, b, c0, d, e, f, col, p));
  box(Math.min(u0, u0 + dir * t), 0, at - 0.2, Math.max(u0, u0 + dir * t), 2.3, at + 0.2, c, { wear: 1 });
  box(Math.min(u0, u0 + dir * (t + 0.12)), 0, at - 0.3, Math.max(u0, u0 + dir * (t + 0.12)), 0.35, at + 0.3, 15, { wear: 1 });
  for (let i = 0; i < n; i++) {
    const [p, q] = [pt(i), pt(i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2 + 0.06, mu = (p[0] + q[0]) / 2 + dir * t * 0.4, my = (p[1] + q[1]) / 2, a = Math.atan2(q[0] - p[0], q[1] - p[1]); // prettier-ignore
    const turn = ax ? [a, 0, 0] : [0, 0, -a], s = { wear: 1, solid: false, turn }; // prettier-ignore
    box(mu - t / 2, my - l, at - 0.17, mu + t / 2, my + l, at + 0.17, c, s);
    if (i % 2) box(mu - t / 2 - 0.04, my - 0.12, at - 0.22, mu + t / 2 + 0.04, my + 0.12, at + 0.22, 15, s);
  }
}
// the old light-line in that same rib: a dark channel up its inner face, and the pieces the light grows along, one after another (Hearth, 75).
// out: a list that gets { at, dir: the way it runs, turn, l: how long, n: which piece, rib }
function bigRibLine(r, movers, out, rib, ax, at, u0, dir, high, reach, o = {}) {
  const n = 7, t = o.thick || 0.42, w = 0.07, room = r; // prettier-ignore
  const pt = k => { const a = (k / n) * Math.PI * 0.5; return [u0 + dir * reach * (1 - Math.cos(a)), 2.2 + (high - 2.2) * Math.sin(a)]; }; // prettier-ignore
  const put = (u, y, l, a, k) => {
    const turn = ax ? [a, 0, 0] : [0, 0, -a], x = ax ? at : u, z = ax ? u : at, f = dir * t * 0.5; // prettier-ignore
    const bar = (m, x0, y0, z0, d, ww, y1, c, p) => (ax ? m.box(x0 - ww, y0, z0 + (dir > 0 ? 0 : -d), x0 + ww, y1, z0 + (dir > 0 ? d : 0), c, p) : m.box(x0 + (dir > 0 ? 0 : -d), y0, z0 - ww, x0 + (dir > 0 ? d : 0), y1, z0 + ww, c, p)); // prettier-ignore
    const fx = ax ? x : x + f, fz = ax ? z + f : z; // (its face, before it is turned about the middle of the piece)
    bar(r, fx, y - l + 0.03, fz, 0.03, w + 0.035, y + l - 0.03, [0.13, 0.12, 0.14], { wear: 0.4, solid: false, turn, pivot: [x, y, z] });
    const m = new Mover("rib" + rib + ":" + k, room, [x, y, z]);
    bar(m, ax ? 0 : f, 0, ax ? f : 0, 0.046, w, 2 * l, [1, 0.56, 0.2], { glow: 0.32, solid: false, lampless: true });
    Object.assign(m, { hidden: true, bundle: "hearth", mat: matMove(0, -9, 0) });
    const q = quatTurn(turn);
    movers.push(m), out.push({ m, q, at: [x, y, z], l, n: k, rib });
  };
  put(u0 + dir * t * 0.5, 1.33, 0.9, 0, 0);
  for (let i = 0; i < n; i++) {
    const [p, q] = [pt(i), pt(i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2 + 0.02; // prettier-ignore
    put((p[0] + q[0]) / 2 + dir * t * 0.4, (p[1] + q[1]) / 2, l, Math.atan2(q[0] - p[0], q[1] - p[1]), i + 1);
  }
}
// a hanging cloth, its top at y, l long, w wide along x (ax 0) or z (1), its foot ragged
function bigCloth(r, ax, x, y, z, w, l, c, seed = x + z) {
  const n = Math.max(2, Math.round(w / 0.28)), k = { kind: "cloth", solid: false, wear: 1 }; // prettier-ignore
  for (let i = 0; i < n; i++) {
    const a = -w / 2 + (w * i) / n, b = -w / 2 + (w * (i + 1)) / n, v = l * (0.86 + 0.16 * hash(seed + i * 2.3)), d = 0.02 * (hash(seed * 2 + i) - 0.5), col = c.map(q => q * (0.8 + 0.3 * hash(seed + i * 5.1))); // prettier-ignore
    ax ? r.box(x - 0.014 + d, y - v, z + a, x + 0.014 + d, y, z + b, col, k) : r.box(x + a, y - v, z - 0.014 + d, x + b, y, z + 0.014 + d, col, k);
  }
}
// a string of small lamps from a to b (they only glow; one real lamp may hang among them)
function bigString(r, a, b, sag, n, c = [1, 0.62, 0.28]) {
  cable(r, a, b, sag, BLACK, 0.008);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t) - 4 * sag * t * (1 - t), z = lerp(a[2], b[2], t); // prettier-ignore
    if (hash(i * 3.7 + a[0]) < 0.14) continue; // (some are dead)
    r.box(x - 0.028, y - 0.1, z - 0.028, x + 0.028, y - 0.02, z + 0.028, c, { glow: 0.12, solid: false, lampless: true });
  }
}
// little lamps on a step, a few at each place: oil tins with a flame
function bigFlames(r, x, y, z, n, seed, spread = 0.5) {
  for (let i = 0; i < n; i++) {
    const a = x + (hash(seed + i * 1.7) - 0.5) * spread * 2, b = z + (hash(seed * 1.3 + i * 2.9) - 0.5) * spread, h = 0.05 + 0.09 * hash(seed + i * 5); // prettier-ignore
    r.box(a - 0.032, y, b - 0.032, a + 0.032, y + h, b + 0.032, [BIGC.rust, BIGC.bone, BIGC.ash][i % 3], { wear: 1, solid: false });
    r.box(a - 0.012, y + h, b - 0.012, a + 0.012, y + h + 0.045, b + 0.012, [1, 0.7, 0.32], { glow: 0.16, solid: false, lampless: true });
  }
}
// a bunk shelf in a wall with a curtain half drawn: people sleep here in shifts
function bigBunk(r, x, z, y, c, seed) {
  r.box(x, y, z, x + 1.9, y + 0.06, z + 0.8, BIGC.old, { wear: 1 });
  r.box(x + 0.04, y + 0.06, z + 0.04, x + 1.86, y + 0.14, z + 0.76, c, { kind: "cloth", solid: false });
  r.box(x + 0.08, y + 0.14, z + 0.12, x + 0.42, y + 0.23, z + 0.66, BIGC.bone, { kind: "cloth", solid: false });
  if (hash(seed) > 0.4) r.box(x + 0.7, y + 0.14, z + 0.1, x + 1.8, y + 0.26, z + 0.7, c.map(v => v * 0.75), { kind: "cloth", solid: false, turn: [0, 0.08, 0] }); // prettier-ignore
}
// the walls of a tall hall: the kit's hull below, big old plates above
function bigWall(r, side, line, a, b, h, low, high, W, seed) {
  const put = hullWall(r, side, line, a, b, 2.75, low, W);
  raidHigh(put, a, b, 2.75, h, high, seed);
  return put;
}
// a stair up along z: n steps from z0, its foot at 0, its top at `top`. dir -1: it climbs to the north
function bigStair(r, x0, x1, z0, dir, top) {
  const n = Math.round(top / 0.25), h = top / n, d = 0.305; // prettier-ignore
  for (let i = 0; i < n; i++) {
    const y = h * (i + 1), a = z0 + dir * i * d, b = a + dir * d, lo = Math.min(a, b), hi = Math.max(a, b); // prettier-ignore
    r.box(x0, y - 0.07, lo, x1, y - (i === n - 1 ? 0.004 : 0), hi, [0.32, 0.28, 0.27], { kind: "deck", wear: 1 });
    r.box(x0 + 0.01, Math.max(0, y - h - 0.01), lo + 0.02, x1 - 0.01, y - 0.07, hi - 0.02, [0.19, 0.17, 0.18], { wear: 1 });
    for (const x of [x0 - 0.05, x1]) r.box(x, 0, lo, x + 0.05, y + 0.03, hi, [0.26, 0.22, 0.22], { wear: 1 });
    if (i % 3 === 1) for (const x of [x0 - 0.045, x1 + 0.005]) r.box(x, y, (lo + hi) / 2 - 0.02, x + 0.04, y + 0.95, (lo + hi) / 2 + 0.02, BIGC.bone, { wear: 1 }); // prettier-ignore
  }
}
// a crawlway: four thin walls round a tunnel of 1.22, along x or z
function bigCrawl(r, x0, z0, x1, z1, y = 0) {
  const c = [0.23, 0.2, 0.2], o = { wear: 1 }, T = 1.22, along = x1 - x0 > z1 - z0; // prettier-ignore
  r.box(x0, y - 0.3, z0, x1, y, z1, c, { kind: "deck", wear: 1 }), r.box(x0, y + T + 0.004, z0, x1, y + T + 0.2, z1, c, o);
  if (along) for (const z of [z0 - 0.2, z1]) r.box(x0, y - 0.1, z, x1, y + T + 0.1, z + 0.2, c, o);
  else for (const x of [x0 - 0.2, x1]) r.box(x, y - 0.1, z0, x + 0.2, y + T + 0.1, z1, c, o);
  const [a, b] = along ? [x0, x1] : [z0, z1];
  for (let u = a + 0.5; u < b - 0.2; u += 1.1) along ? [z0, z1 - 0.04].forEach(z => r.box(u, y, z, u + 0.08, y + T, z + 0.04, BIGC.rust, SOFT)) : [x0, x1 - 0.04].forEach(x => r.box(x, y, u, x + 0.04, y + T, u + 0.08, BIGC.rust, SOFT)); // prettier-ignore
}
// a grate you can set aside. ax 0: in a wall along x, 1: along z
function bigGrate(name, r, movers, x, z, ax, y = 0) {
  const g = new Mover(name, r, [x, y, z]), o = { wear: 1 }, b = (u0, v0, d0, u1, v1, d1, c) => (ax ? g.box(d0, v0, u0, d1, v1, u1, c, o) : g.box(u0, v0, d0, u1, v1, d1, c, o)); // prettier-ignore
  b(-0.62, 0, -0.03, 0.62, 0.08, 0.03, BIGC.old), b(-0.62, 1.14, -0.03, 0.62, 1.22, 0.03, BIGC.old), b(-0.62, 0.08, -0.03, -0.54, 1.14, 0.03, BIGC.old), b(0.54, 0.08, -0.03, 0.62, 1.14, 0.03, BIGC.old);
  for (let u = -0.45; u < 0.5; u += 0.15) b(u - 0.02, 0.08, -0.015, u + 0.02, 1.14, 0.015, WORN);
  movers.push(g);
  return g;
}
// one of her old machines: a drum on feet with pipes, l long along x, a red wheel, things put on it
function bigPump(r, x, z, l, R, seed) {
  const o = { wear: 1 }, y = R + 0.35; // prettier-ignore
  for (const [k, h] of [[1, 0.42], [0.92, 0.72], [0.71, 0.92], [0.42, 1.0]]) r.box(x - 0.03 * h, y - R * h, z - R * k, x + l + 0.03 * h, y + R * h, z + R * k, BIGC.teal.map(v => v * (0.9 + 0.1 * k)), { ...o, solid: k === 1 || k === 0.71 }); // prettier-ignore
  for (const u of [0.3, l / 2, l - 0.3]) (r.box(x + u - 0.08, y - R * 1.04, z - R * 1.02, x + u + 0.08, y + R * 0.44, z + R * 1.02, BIGC.rust, { ...o, solid: false }), r.box(x + u - 0.075, y - R * 0.74, z - R * 0.96, x + u + 0.075, y + R * 0.75, z + R * 0.96, BIGC.rust, { ...o, solid: false }), r.box(x + u - 0.07, y - R * 0.4, z - R * 0.75, x + u + 0.07, y + R * 1.05, z + R * 0.75, BIGC.rust, { ...o, solid: false })); // prettier-ignore
  for (const u of [0.5, l - 0.8]) r.box(x + u, 0, z - R * 0.8, x + u + 0.3, 0.6, z + R * 0.8, 15, o);
  for (const s of [-1, 1]) { const px = s < 0 ? x - 0.3 : x + l + 0.3; pipe(r, [px, 0, z], [px, 7, z], 0.13, BIGC.rust, { joints: 2.1 }), r.box(Math.min(px, s < 0 ? x : x + l), y - 0.12, z - 0.12, Math.max(px, s < 0 ? x : x + l), y + 0.12, z + 0.12, 15, o); } // prettier-ignore
  for (let i = 0; i < 4; i++) r.box(x + 0.5 + i * (l - 1) * 0.25, y + R * 1.0, z - 0.2, x + 0.8 + i * (l - 1) * 0.25, y + R + 0.1 + 0.18 * hash(seed + i), z + 0.18, [BIGC.ochre, BIGC.bone, BIGC.wine, BIGC.ash][i], { kind: "cloth", solid: false });
}

// ---------- the place ----------
addPlaceSteps("bigship", function* () {
  const C = BIGC, G = BIG_G, o = { wear: 1 }, soft = { wear: 1, solid: false }, movers = [], doors = {}, ticks = [], L = {}, // prettier-ignore
    room = (n, b, a, more = {}) => Object.assign(new Room(n, b, a), more),
    cold1 = [0.12, 0.14, 0.19], warm1 = [0.25, 0.2, 0.19],
    mine = room("mine", [-2.95, 43.6, -0.95, 45.25, -1, 2.6], [0.07, 0.075, 0.095]),
    lock = room("lock", [-3.8, 45.25, 5.25, 49.8, -1, 3], [0.07, 0.066, 0.08]),
    ways = room("ways", [0.7, 21.75, 12.25, 45.25, -1, 4.4], cold1, { haze: 0.006 }),
    duct = room("duct", [12.25, 29.7, 17.75, 31.5, -1, 2], [0.06, 0.05, 0.06]),
    cold = room("coldhold", [0.7, 2.7, 15.75, 21.75, -1, 6], [0.09, 0.105, 0.14], { haze: 0.005, cell: 5 }),
    deck = room("deck", [15.75, -0.3, 42.25, 20.25, -1, 7.8], [0.18, 0.142, 0.13], { haze: 0.0036, cell: 6 }),
    vent = room("vent", [42.25, 15.7, 46.5, 21.75, -1, 2], [0.06, 0.05, 0.06]),
    shrine = room("shrine", [17.75, 20.25, 42.25, 44.8, -1, 13.6], [0.16, 0.126, 0.14], { haze: 0.0034, cell: 7, tall: 13 }),
    loft = room("loft", [42.25, 28.6, 53.9, 36, 2.72, 4.8], [0.11, 0.095, 0.1]),
    hold = room("holding", [47.2, 28.7, 53.8, 35.85, -1, 2.72], [0.13, 0.1, 0.09]),
    ring = room("ring", [42.25, 21.75, 58.3, 44.75, -1, 3.2], warm1),
    spine = room("spine", [5.25, 44.75, BIG_HALL.x1 + 0.3, 80, -4, 12], [0.12, 0.118, 0.155], { haze: 0.0026, cell: 7, tall: 9 }),
    rooms = [shrine, mine, lock, ways, duct, cold, deck, vent, loft, hold, ring, spine]; // (the first: where the shots' lamps are kept)
  const link = (a, b) => (a.sees.push(b), b.sees.push(a));
  link(mine, lock), link(lock, ways), link(lock, spine), link(ways, duct), link(ways, cold), link(cold, deck), link(duct, shrine), link(deck, shrine), link(deck, vent), link(vent, ring), link(shrine, ring), link(shrine, loft), link(loft, hold), link(ring, hold), link(ring, spine);
  const G1 = [G - 0.05, G + 2.17]; // an opening on the gallery

  // ---- the airlock: your ship's own lock (39b) lies north of it at x -1.95; her door is a round old collar ----
  {
    const r = lock, h = 2.8, W = { c: C.old, worn: 0.35 }; // prettier-ignore
    deckAndRoof(r, -3.5, 45.5, 5, 49.5, h, { plate: 1.4, worn: 1, c: [0.3, 0.26, 0.25], hang: [[1, 47]] });
    const n = hullWall(r, "N", 45.5, -3.5, 5, h, [[-2.59, -1.31, 2.17], [2.36, 3.64, 2.17]], { ...W, top: 2.21, plain: [[-3.5, 1]] });
    const s = hullWall(r, "S", 49.5, -3.5, 5, h, [], W);
    hullWall(r, "E", 5, 45.5, 49.5, h, [[46.86, 48.14, 2.17]], { ...W, top: 2.21 }), hullWall(r, "W", -3.5, 45.5, 49.5, h, [], W);
    // the collar round your door: thick segments, dogs, a painted lip
    for (let i = 0; i < 18; i++) { const a = -0.62 + (i / 17) * 4.38, x = -1.95 + Math.cos(a) * 1.5, y = 1.2 + Math.sin(a) * 1.42; if (y < 0.16 || y > h - 0.12) continue; r.box(x - 0.17, y - 0.27, 45.5, x + 0.17, y + 0.27, 45.5 + (i % 3 ? 0.26 : 0.36), i % 3 ? C.ochre : 15, { ...soft, turn: [0, 0, a] }); } // prettier-ignore
    for (const u of [-3.1, -0.8]) (n(u - 0.09, 0.5, 0.06, u + 0.09, 1.9, 0.2, C.rust, soft), n(u - 0.05, 1.1, 0.2, u + 0.05, 1.35, 0.3, RIM, SOFT));
    if (typeof lockRoom === "function") lockRoom(mine, movers, ...BIGLOCK);
    else (deckAndRoof(mine, -2.6, 44, -1.3, 45.1, 2.05, { plate: 0.65 }), hullWall(mine, "N", 44, -2.6, -1.3, 2.05, [], { top: 1.9, mix: 0 }), hullWall(mine, "W", -2.6, 44, 45.1, 2.05, [], { top: 1.9, mix: 0 }), hullWall(mine, "E", -1.3, 44, 45.1, 2.05, [], { top: 1.9, mix: 0 }), mine.lamp(-1.95, 1.9, 44.5, { power: 1.6, reach: 3, c: [0.6, 0.82, 1] })); // prettier-ignore
    L.lock = raidHang(r, 2.7, 48.1, 2.35, h, { power: 8, reach: 7, c: [1, 0.55, 0.24], fail: "dip", failing: 0.35 });
    L.lock2 = wallLamp(s, -2.3, 2.15, { size: 1.6, power: 11, reach: 7, c: [1, 0.5, 0.2] }); // (the first light you see through the door)
    L.mine = wallLamp(n, -0.35, 1.75, { size: 1.2, power: 3, reach: 4.6, c: [0.6, 0.82, 1] });
    hazardStrip(r, -2.6, 45.75, -1.3, 45.95), puddle(r, 0.4, 48.4, 1.2, 0.7), footDirt(r, -1.8, 46.4, 4.4, 47.4, 0, 9);
    for (const u of [46.0, 48.6]) r.box(4.5, 0, u, 4.93, 0.55, u + 0.5, C.rust, o);
    raidCrate(r, -3.4, 48.6, 0.8, 0.8, 0.7, C.ash), raidCrate(r, 1.2, 48.7, 1.2, 0.7, 0.6, C.rust), washLine(r, -1.7, 48.6, 4.8, 48.9, 2.5, 11, 5, 0.1);
    pipeRun(r, [[-3.5, 2.55, 46.1], [5, 2.55, 46.1]], 0.1, C.teal, { joints: 2.2 });
    doors.mine = slideDoor([mine, r], movers, -1.95, 45.25, { name: "mine", c: [0.42, 0.44, 0.5], bare: 6, main: 1 });
    doors.in = slideDoor([ways, r], movers, 3, 45.25, { name: "in", c: [0.5, 0.33, 0.2], bare: 18 });
    doors.spine = slideDoorZ([r, spine], movers, 5.25, 47.5, { name: "spine", c: [0.3, 0.33, 0.35], bare: 14 });
  }
  yield;
  // ---- the outer ways: pipes, ribs, frost; two old machines that cut it into lanes ----
  {
    const r = ways, h = 3.9, W = { c: [0.31, 0.32, 0.36], worn: 0.42, mix: 0.4 }; // prettier-ignore
    { const F = { plate: 1.3, worn: 1, c: [0.24, 0.24, 0.27], gone: [[6, 30], [3, 40]], hang: [[9, 26]], roof: [0.13, 0.13, 0.17] }; deckAndRoof(r, 1, 22, 12, 42.6, h, F), deckAndRoof(r, 1, 44.2, 12, 45, h, F), r.box(1, h, 42.6, 12, h + 0.25, 44.2, [0.09, 0.1, 0.17], { wear: 0.2 }); for (let i = 0; i < 8; i++) r.box(1.03 + i * 1.375, h - 0.04, 42.63, 2.345 + i * 1.375, h, 44.17, F.roof, { wear: 0.9, solid: false }); } // prettier-ignore
    arriveTrench(r, movers, L), arriveNook(r, movers, L); // (bars over the low passage, and somebody's bed on the warm pipe: 74)
    yield;
    const n = hullWall(r, "N", 22, 1, 12, h, [[3.36, 4.64, 2.17]], { ...W, top: 2.21 }), s = hullWall(r, "S", 45, 1, 12, h, [[2.36, 3.64, 2.17]], { ...W, top: 2.21 }), // prettier-ignore
      w = hullWall(r, "W", 1, 22, 45, h, [], W), e = hullWall(r, "E", 12, 22, 45, h, [[30, 31.2, 1.22]], { ...W, plain: [[29, 32.4]] }); // prettier-ignore
    yield;
    for (const z of [25, 29, 33.4, 37.6, 41.8]) (wallRib(w, z, h, { dark: z !== 33.4 }), wallRib(e, z, h, { dark: true }), r.box(1, h - 0.3, z - 0.13, 12, h, z + 0.13, [0.2, 0.19, 0.23], soft));
    for (const [x, y, rr, c] of [[1.45, 3.25, 0.16, C.rust], [1.95, 3.4, 0.09, STEEL], [11.4, 3.2, 0.2, C.teal], [6.4, 3.45, 0.12, C.rust]]) pipe(r, [x, y, 22], [x, y, 45], rr, c, { joints: 2.6 }); // prettier-ignore
    // two heat exchangers nobody has mended
    for (const [x0, z0, x1, z1, hh] of [[5.2, 25.6, 8.4, 32.4, 2.5], [4.4, 36.4, 7.4, 41.6, 2.2]]) {
      r.box(x0, 0, z0, x1, 0.24, z1, 15, o), r.box(x0 + 0.1, 0.24, z0 + 0.1, x1 - 0.1, hh, z1 - 0.1, [0.27, 0.25, 0.27], o), r.box(x0 - 0.03, hh, z0 - 0.03, x1 + 0.03, hh + 0.12, z1 + 0.03, C.rust, o);
      for (let z = z0 + 0.4; z < z1 - 0.3; z += 0.42) for (const [a, b] of [[x0 + 0.02, x0 + 0.1], [x1 - 0.1, x1 - 0.02]]) r.box(a, 0.4, z, b, hh - 0.15, z + 0.16, [0.36, 0.31, 0.29], soft); // prettier-ignore
      for (const x of [x0 + 0.6, x1 - 0.7]) pipe(r, [x, hh, (z0 + z1) / 2], [x, h, (z0 + z1) / 2], 0.14, C.teal, { joints: 0.9 });
    }
    yield;
    for (const [x, z] of [[3, 35], [9.8, 34.6], [9.9, 24.4], [2.6, 27.6]]) floorGrate(r, x - 0.6, z - 0.5, x + 0.6, z + 0.5); // (steam comes up here) // prettier-ignore
    raidCrate(r, 9.4, 38.8, 1.2, 1.2, 1.05, C.ash), raidCrate(r, 10.4, 40.6, 1.1, 1.3, 1.9, C.rust), raidCrate(r, 1.5, 38.4, 1, 1, 1, C.teal), raidCrate(r, 9.6, 27.2, 1, 1.1, 1, C.ochre);
    L.w1 = tubeLamp(w, 42.8, 2.5, 1.2, { power: 9, reach: 9, c: [0.6, 0.8, 0.95], fail: "stutter", failing: 0.5 });
    L.w2 = raidHang(r, 9.6, 31.8, 2.5, h, { power: 16, reach: 9, c: [1, 0.52, 0.22] });
    L.w3 = wallLamp(n, 5.5, 2.3, { size: 1.4, power: 10, reach: 9, c: [1, 0.44, 0.17] });
    wallLamp(w, 34.8, 2.2, { size: 1.5, power: 9, reach: 8, c: [1, 0.42, 0.16], fail: "dip", failing: 0.4 });
    L.w4 = tubeLamp(e, 35.6, 2.6, 1.1, { power: 7, reach: 7, c: [0.55, 0.78, 0.95], fail: "start", failing: 0.5 });
    puddle(r, 3, 31.4, 1.4, 1), puddle(r, 9, 36.6, 1, 1.3), tapedCable(r, 3.2, 24, 3.2, 44), floorPatch(r, 8.8, 29.2, 10, 30.4), footDirt(r, 3, 44.6, 3, 34, 0, 9);
    // chalk lines at a child's height: somebody plays here
    for (let i = 0; i < 5; i++) w(39.8 + i * 0.16, 0.5 + 0.12 * hash(i), 0.046, 39.83 + i * 0.16, 0.86, 0.05, [0.72, 0.68, 0.6], SOFT);
    if (r.fx) movers.push(...r.fx);
    bigCrawl(duct, 11.95, 30, 18.05, 31.2);
    const f = duct.box(14.8, 1.17, 30.5, 15.1, 1.215, 30.7, [1, 0.5, 0.2], { glow: 0.12, solid: false });
    duct.lamp(14.95, 1.13, 30.6, { power: 2.6, reach: 5, c: [1, 0.45, 0.16], cone: 178, face: f, fill: 0.8, shadow: false });
    L.gDuct = bigGrate("gduct", r, movers, 11.97, 30.6, 1), L.gShrine = bigGrate("gshrine", shrine, movers, 18.03, 30.6, 1);
  }
  yield;
  // ---- the cold hold: what is left to eat hangs here ----
  {
    const r = cold, h = 5.6, W = { c: [0.33, 0.36, 0.4], worn: 0.3, mix: 0.25 }; // prettier-ignore
    deckAndRoof(r, 1, 3, 15.5, 21.5, h, { plate: 1.5, worn: 0.9, c: [0.28, 0.31, 0.35], roof: [0.14, 0.15, 0.2], gone: [[7, 12]] });
    yield;
    const n = bigWall(r, "N", 3, 1, 15.5, h, [], [], W, 5), s = bigWall(r, "S", 21.5, 1, 15.5, h, [[3.36, 4.64, 2.17]], [], { ...W, top: 2.21 }, 8); // prettier-ignore
    yield;
    const w = bigWall(r, "W", 1, 3, 21.5, h, [], [], W, 14), e = bigWall(r, "E", 15.5, 3, 21.5, h, [[15.36, 16.64, 2.17]], [[4.9, 6.2, ...G1]], { ...W, top: 2.21, plain: [[17, 21]] }, 21); // prettier-ignore
    yield;
    for (const z of [6, 10.5, 15, 19]) (bigRib(r, 0, z, 1, 1, h, 4.4, C.ice.map(v => v * 0.8)), r.box(1, h - 0.34, z - 0.12, 15.5, h, z + 0.12, [0.19, 0.2, 0.25], soft));
    // rails with hooks; sacks and shapes under frost, far too few of them
    for (const x of [4.6, 7.6, 10.6]) {
      r.box(x - 0.05, 3.5, 4, x + 0.05, 3.62, 20.5, 15, o);
      for (let z = 5, i = 0; z < 20; z += 1.05, i++) {
        const k = hash(x * 3 + i * 7.7);
        r.box(x - 0.012, 3.1, z - 0.012, x + 0.012, 3.5, z + 0.012, WORN, SOFT);
        if (k > 0.4) continue;
        const l = 0.9 + 0.7 * hash(i + x), c = k < 0.15 ? C.bone : [0.44, 0.47, 0.49]; // prettier-ignore
        for (const [a, b, q] of [[0.17, 0.1, 1], [0.12, 0.16, 0.94]]) r.box(x - a, 3.1 - l * q, z - b, x + a, 3.1 - 0.02 * q, z + b, c.map(v => v * (0.85 + 0.15 * q)), { kind: "cloth", solid: false, wear: 1 }); // prettier-ignore
        r.box(x - 0.13, 3.1 - l * 0.55, z - 0.17, x + 0.13, 3.1 - l * 0.5, z + 0.17, BIGC.rust, SOFT);
      }
    }
    yield;
    for (const [x, z, ww, d, hh, c, y] of [[1.6, 9.2, 1.5, 1.3, 1.1, C.ice], [1.7, 9.3, 1.1, 1.1, 0.8, C.ash, 1.1], [5.4, 14.2, 2.2, 1.2, 1.2, C.ice], [8.6, 7.6, 1.3, 2.2, 2.1, C.teal], [11.3, 13.6, 1.4, 1.4, 1.1, C.ash], [6.0, 18.2, 1.3, 1.2, 1.9, C.rust], [11.2, 18.6, 1.6, 1.2, 1.0, C.ice], [5.2, 4.2, 1.4, 1.2, 1.2, C.teal]]) raidCrate(r, x, z, ww, d, hh, c, y); // prettier-ignore
    // empty shelves, a tally of strokes
    for (const y of [0.5, 1.1, 1.7]) n(9.4, y, 0.05, 13, y + 0.05, 0.5, [0.32, 0.33, 0.37], o);
    for (const u of [9.4, 11.15, 12.94]) n(u, 0, 0.05, u + 0.06, 1.9, 0.5, 15, o);
    for (let i = 0; i < 3; i++) n(9.7 + i * 0.4, 1.15, 0.12, 9.95 + i * 0.4, 1.42, 0.38, [C.ochre, C.bone, C.ash][i], soft);
    for (let i = 0; i < 23; i++) s(6.2 + i * 0.11, 1.3, 0.046, 6.225 + i * 0.11, 1.62 + 0.05 * hash(i), 0.05, [0.75, 0.74, 0.7], SOFT);
    // the stair and its landing; the coats by the door
    bigStair(r, 13.75, 15.3, 12.9, -1, G);
    raidWalk(r, 13.5, 3.2, 15.5, 9.26, G, [[13.6, 3.4], [13.6, 9.1]]), raidRail(r, 13.55, 3.2, 13.55, 9.2, G), raidRail(r, 13.5, 3.25, 15.4, 3.25, G);
    e(17.1, 1.72, 0.045, 20.6, 1.8, 0.09, [0.36, 0.25, 0.17], soft);
    const coat = new Mover("coat", r, [15.5, 0, 18.6]);
    for (const [m, u, c] of [[r, 17.6, C.ink], [coat, 0, C.ochre], [r, 19.6, C.ash]]) {
      const b = (z0, y0, d0, z1, y1, d1, col) => m.box((m === r ? 15.5 : 0) - d0, y0, u + z0, (m === r ? 15.5 : 0) - d1, y1, u + z1, col, { kind: "cloth", solid: false }); // prettier-ignore
      b(-0.24, 0.5, 0.07, 0.24, 1.62, 0.17, c), b(-0.29, 0.8, 0.08, -0.18, 1.55, 0.2, c.map(v => v * 0.85)), b(0.18, 0.8, 0.08, 0.29, 1.55, 0.2, c.map(v => v * 0.85)), b(-0.13, 1.55, 0.08, 0.13, 1.75, 0.2, c.map(v => v * 0.8)); // prettier-ignore
      b(-0.17, 0.72, 0.171, 0.02, 0.95, 0.178, C.wine), b(0.04, 1.1, 0.171, 0.16, 1.3, 0.178, C.bone);
    }
    movers.push(coat), (L.coat = coat);
    L.c1 = tubeLamp(w, 7.5, 2.9, 1.6, { power: 9, reach: 9, c: [0.55, 0.8, 1], fail: "stutter", failing: 0.35 });
    L.c2 = raidHang(r, 9.4, 11.4, 3.7, h, { power: 13, reach: 9, c: [0.62, 0.84, 1] });
    L.c3 = wallLamp(e, 14.7, 2.4, { size: 1.5, power: 8, reach: 6.5, c: [1, 0.5, 0.2] });
    L.c4 = wallLamp(s, 5.6, 2.3, { size: 1.3, power: 5, reach: 5.5, c: [1, 0.45, 0.18] });
    puddle(r, 8, 16.4, 1.6, 1.2, [0.09, 0.12, 0.16]), puddle(r, 12.4, 10.6, 1.4, 1, [0.09, 0.12, 0.16]);
    doors.cold = slideDoor([r, ways], movers, 4, 21.75, { name: "cold", c: [0.36, 0.42, 0.46], bare: 15 });
    doors.deck = slideDoorZ([r, deck], movers, 15.75, 16, { name: "deck", c: [0.62, 0.36, 0.17], bare: 18 });
  }
  yield;
  // ---- the deck where they live ----
  const HD = 7.4;
  {
    const r = deck, h = HD, W = { c: C.wall, worn: 0.4, mix: 0.3, plate: 1.6 }; // prettier-ignore
    deckAndRoof(r, 16, 0, 42, 20, h, { plate: 1.5, worn: 1, c: [0.31, 0.27, 0.25], roof: [0.15, 0.13, 0.15], gone: [[22, 12], [37, 6]], hang: [[30, 14]] });
    yield;
    const n = bigWall(r, "N", 0, 16, 42, h, [], [], W, 31), s = bigWall(r, "S", 20, 16, 42, h, [[27.4, 31.6, 2.75]], [[27.4, 31.6, 2.7, 3.3], [40.25, 41.75, ...G1]], { ...W, plain: [[16, 27], [32, 42]] }, 37); // prettier-ignore
    yield;
    const w = bigWall(r, "W", 16, 0, 20, h, [[15.36, 16.64, 2.17]], [[4.9, 6.2, ...G1]], { ...W, top: 2.21 }, 43), e = bigWall(r, "E", 42, 0, 20, h, [[16, 17.2, 1.22]], [], { ...W, plain: [[14, 19]] }, 47); // prettier-ignore
    yield;
    // ribs like a chest, painted once; beams; pipes; and lines of washing right across
    for (const x of [19.5, 24.5, 34, 38.6]) (bigRib(r, 1, x, 20, -1, h, 5, C.bone), bigRib(r, 1, x, 0, 1, h, 5, C.bone));
    r.box(16, h - 0.45, 9.8, 42, h - 0.2, 10.2, [0.24, 0.2, 0.2], soft);
    for (const [z, y, rr, c] of [[2.6, 6.2, 0.2, C.rust], [3.2, 6.45, 0.11, STEEL], [17.2, 6.1, 0.17, C.teal]]) pipe(r, [16, y, z], [42, y, z], rr, c, { joints: 3 });
    yield;
    for (const [x0, z0, x1, z1, y, m, q] of [[19.5, 9.4, 24.5, 9.4, 3.9, 9, 3], [24.5, 12.6, 34, 12.6, 4.5, 15, 7], [24.4, 3.4, 24.4, 15.5, 4.2, 14, 11], [34, 3.2, 34, 16.4, 4.6, 15, 17], [16.2, 13.2, 24.4, 13.2, 3.4, 11, 23], [34, 8.4, 41.8, 8.4, 4, 11, 29]]) washLine(r, x0, z0, x1, z1, y, m, q, 0.09); // prettier-ignore
    for (const [a, b, q, m] of [[[19.6, 5, 16.6], [34, 5.3, 15.5], 0.14, 22], [[24.5, 5.4, 5], [38.6, 5.2, 9], 0.12, 20], [[31, 4.7, 19.7], [38.4, 4.6, 12.5], 0.1, 14]]) bigString(r, a, b, q, m); // prettier-ignore
    yield;
    // the gallery: sleeping places in rows behind it, a rail with cloths over it
    raidWalk(r, 16, 0.1, 41.9, 1.9, G, [[19.5, 1.8], [24.5, 1.8], [29.2, 1.8], [34, 1.8], [38.6, 1.8]]), raidWalk(r, 40.1, 1.9, 41.95, 20, G, [[40.2, 6.4], [40.2, 11], [40.2, 19]]);
    raidRail(r, 17.55, 1.85, 40.1, 1.85, G), raidRail(r, 40.15, 1.95, 40.15, 19.9, G);
    raidWalk(r, 16, 1.9, 17.6, 6.6, G, [[17.5, 6.5], [17.5, 3]]), raidRail(r, 17.55, 1.9, 17.55, 6.6, G), raidRail(r, 16.05, 6.55, 17.55, 6.55, G);
    for (const [x, c] of [[21, C.wine], [27, C.ochre], [31.5, C.teal], [36, C.bone]]) bigCloth(r, 0, x, G + 0.99, 1.92, 1.1, 0.8, c);
    for (const [z, c] of [[8, C.ochre], [14.6, C.wine]]) bigCloth(r, 1, 40.08, G + 0.99, z, 1.2, 0.85, c);
    yield;
    // under the gallery: berths in the wall, two high, with curtains
    for (let i = 0; i < 6; i++) { const x = 17 + i * 2.35 + (i > 2 ? 0.9 : 0); if (x > 36) break; for (const y of [0.42, 1.45]) (bigBunk(r, x, 0.06, y, [CLOTHS.rust, CLOTHS.moss, CLOTHS.sand, CLOTHS.grey][(i + (y > 1 ? 2 : 0)) % 4], i + y), hash(i * 3 + y) > 0.35 && bigCloth(r, 0, x + (hash(i + y) > 0.5 ? 0.5 : 1.35), y + 0.92, 0.95, 0.9, 0.8, [C.wine, C.ochre, C.ash, C.teal][(i * 3 + (y > 1 ? 1 : 0)) % 4])); for (const u of [-0.08, 1.92]) r.box(x + u, 0, 0.8, x + u + 0.06, 2.4, 0.88, C.bone, o); } // prettier-ignore
    yield;
    // two of her great pumps still run, warm to the touch: the children sleep against them
    bigPump(r, 19.4, 6.4, 4.2, 1.05, 3), bigPump(r, 28, 15.9 - 6.3, 3.4, 0.9, 9);
    // homes along the south wall, made of plate and cloth
    for (const [x, c, q] of [[17.2, C.ochre, 1], [20.6, C.wine, 4], [24, C.teal, 9]]) {
      for (const u of [0, 3.2]) r.box(x + u - 0.05, 0, 17, x + u + 0.05, 2.1, 19.95, C.old, o);
      r.box(x - 0.05, 2.06, 16.95, x + 3.25, 2.12, 17.05, C.bone, soft), bigCloth(r, 0, x + 0.62, 2.06, 17, 1.1, 1.9, c, q), bigCloth(r, 0, x + 2.75, 2.06, 17, 0.8, 1.86, c, q + 2);
      bigBunk(r, x + 0.6, 19.1, 0.42, [CLOTHS.sand, CLOTHS.rust, CLOTHS.moss][q % 3], q), r.box(x + 2.6, 0, 18.9, x + 3.1, 0.7, 19.6, C.rust, o), modelAt(r, "mug", x + 2.8, 0.7, 19.2, "N", { fixed: true, solid: false });
      heightMarks(wallFace(r, "E", x + 3.15), 17.9, 0.004);
    }
    yield;
    // the kitchen: one long table of plate, one pot, one ladle; the bowls are small
    r.box(26.4, 0, 5.2, 31.8, 0.86, 6.0, C.old, o), r.box(26.3, 0.86, 5.1, 31.9, 0.92, 6.1, [0.42, 0.32, 0.22], o);
    for (let x = 26.6; x < 31.6; x += 0.62) r.box(x, 0.1, 6.0, x + 0.46, 0.76, 6.03, C.rust, soft);
    { const put = (a, b, c, d, e2, f, col, p) => r.box(a, b, c, d, e2, f, col, p); disc(put, 28.2, 5.55, 0.3, 0.92, 1.42, [0.3, 0.29, 0.32], o), disc(put, 28.2, 5.55, 0.26, 1.42, 1.425, [0.36, 0.25, 0.13], soft); for (let i = 0; i < 7; i++) disc(put, 29.2 + i * 0.33, 5.5 + 0.1 * (i % 2), 0.09, 0.92, 0.97 + 0.02 * (i % 3), [C.bone, C.ochre, C.ash][i % 3], soft); } // prettier-ignore
    r.box(28.18, 1.2, 5.3, 28.21, 1.72, 5.33, WORN, { ...soft, turn: [0.4, 0, 0] });
    L.kitchen = raidHang(r, 28.8, 5.8, 2.5, h, { power: 17, reach: 8, c: [1, 0.6, 0.28] });
    for (const [x, z, c] of [[25.6, 7.8, C.ash], [32.4, 7.4, C.rust]]) raidCrate(r, x, z, 0.8, 0.8, 0.55, c);
    // the school: benches, a plate of slate, a star in chalk with a ring of small ships going to it
    r.box(41.55, 0.75, 11.6, 41.65, 2.35, 14.9, [0.11, 0.12, 0.13], { wear: 1, rim: 0.2 }), r.box(41.5, 0.66, 11.5, 41.7, 0.75, 15, C.bone, soft), r.box(41.5, 2.35, 11.5, 41.7, 2.42, 15, C.bone, soft);
    { const chalk = [0.78, 0.74, 0.64], at = [1.68, 13.9], p = (z, y, ww, hh, a = 0) => r.box(41.536, y - hh / 2, z - ww / 2, 41.55, y + hh / 2, z + ww / 2, chalk, { solid: false, rim: 0, turn: [a, 0, 0], kind: "cloth" }); // prettier-ignore
      for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; p(at[1] + Math.cos(a) * 0.24, at[0] + Math.sin(a) * 0.24, 0.11, 0.014, Math.PI / 2 - a + Math.PI), i % 2 && p(at[1] + Math.cos(a) * 0.4, at[0] + Math.sin(a) * 0.4, 0.014, 0.16, Math.PI / 2 - a + Math.PI); } // prettier-ignore
      for (let i = 0; i < 9; i++) p(13.1 - i * 0.15, 1.5 + 0.09 * Math.sin(i * 1.4), 0.07, 0.03, 0.2), i % 3 || p(13.1 - i * 0.15, 1.28 + 0.05 * hash(i), 0.02, 0.09); }
    for (const x of [36.6, 38.6]) for (const z of [11.6, 14.0]) (r.box(x, 0.36, z, x + 0.36, 0.42, z + 1.8, [0.4, 0.29, 0.19], o), r.box(x + 0.04, 0, z + 0.1, x + 0.32, 0.36, z + 0.18, C.rust, o), r.box(x + 0.04, 0, z + 1.62, x + 0.32, 0.36, z + 1.7, C.rust, o)); // prettier-ignore
    L.school = raidHang(r, 39.2, 13.3, 2.45, h, { power: 15, reach: 8, c: [1, 0.68, 0.36] });
    bigCloth(r, 1, 41.8, 2.0, 16.6, 1.5, 1.9, C.ochre, 7); // (it hangs before the way the children go)
    for (let i = 0; i < 6; i++) paperSheet(s, 33.4 + i * 0.6, 1.5 + 0.12 * (i % 2), 0.34, 0.42, 31 + i * 3);
    yield;
    // the water: one tap, a row of vessels waiting; a wall of small things for those who are gone
    valvePipe(s, 32.6, 5.9, { r: 0.07, c: C.teal });
    for (let i = 0; i < 6; i++) i % 3 === 1 ? raidCrate(r, 33.1 + i * 0.52, 18.5, 0.34, 0.34, 0.5, C.ash) : modelAt(r, "bucket", 33.3 + i * 0.52, 0, 18.7 + 0.12 * (i % 2), "N", { solid: true });
    r.box(35.6, 0, 3.0, 38.6, 0.72, 3.7, C.old, o), r.box(35.5, 0.72, 2.9, 38.7, 0.78, 3.8, [0.4, 0.3, 0.22], o); // a mending table
    for (let i = 0; i < 6; i++) r.box(35.7 + i * 0.46, 0.78, 3.1 + 0.2 * hash(i), 35.95 + i * 0.46, 0.83 + 0.1 * hash(i * 3), 3.45, [C.wine, C.ash, C.ochre, C.bone, C.teal][i % 5], { kind: "cloth", solid: false });
    L.mend = raidHang(r, 37, 3.6, 2.35, h, { power: 9, reach: 6, c: [1, 0.55, 0.24] });
    L.d1 = raidHang(r, 20.6, 11.4, 3.2, h, { power: 20, reach: 9.5, c: [1, 0.56, 0.24] }), (L.d2 = raidHang(r, 29.6, 16.2, 3.6, h, { power: 20, reach: 9.5, c: [1, 0.58, 0.26], fail: "dip", failing: 0.4 }));
    L.pump = raidHang(r, 26.6, 11.1, 3.1, h, { power: 13, reach: 7.5, c: [1, 0.54, 0.22] });
    L.d3 = wallLamp(w, 11.4, 2.4, { size: 1.6, power: 9, reach: 8, c: [1, 0.42, 0.16] }), (L.d4 = wallLamp(e, 6.5, 2.4, { size: 1.6, power: 8, reach: 7, c: [1, 0.44, 0.17] }));
    L.d5 = wallLamp(n, 23, G + 2.1, { size: 1.4, power: 7, reach: 7, c: [1, 0.46, 0.18] }), (L.d6 = wallLamp(n, 33, G + 2.1, { size: 1.4, power: 7, reach: 7, c: [1, 0.46, 0.18] }));
    puddle(r, 33, 18.2, 1.2, 0.8), floorPatch(r, 25, 10.6, 26.4, 12), floorPatch(r, 33.4, 9.6, 34.6, 10.6, [0.3, 0.3, 0.33]), footDirt(r, 17, 15.6, 28, 15.2, 0, 14), footDirt(r, 29.4, 13, 29.4, 19.6, 0, 9), tapedCable(r, 19.4, 8.2, 26, 8.2);
    raidArch(r, 0, 20.25, 27.4, 31.6, 2.72);
    for (const [x, c] of [[27.95, C.wine], [31.05, C.wine]]) bigCloth(r, 0, x, 2.6, 20.02, 0.9, 2.35, c, x);
    bigCrawl(vent, 41.95, 16, 46.2, 17.2), bigCrawl(vent, 45, 17.2, 46.2, 22.05), vent.box(46.2, -0.1, 15.9, 46.4, 1.3, 17.4, C.old, o);
    const f = vent.box(44, 1.17, 16.5, 44.2, 1.215, 16.7, [1, 0.6, 0.3], { glow: 0.12, solid: false });
    vent.lamp(44.1, 1.13, 16.6, { power: 2.4, reach: 5, c: [1, 0.5, 0.2], cone: 178, face: f, fill: 0.8, shadow: false });
    for (let i = 0; i < 6; i++) vent.box(43 + i * 0.3, 0.3 + 0.2 * hash(i), 16.001, 43.1 + i * 0.3, 0.42 + 0.3 * hash(i), 16.01, [0.76, 0.6, 0.35], SOFT); // children drew here
    L.gVent = bigGrate("gvent", ring, movers, 45.6, 22.03, 0);
  }
  yield;
  // ---- the shrine: a reactor nobody can wake ----
  const HS = 13;
  {
    const r = shrine, h = HS, W = { c: [0.32, 0.27, 0.27], worn: 0.3, mix: 0.2, plate: 1.8 }, [X, Z] = BIG_CORE; // prettier-ignore
    deckAndRoof(r, 18, 20.5, 42, 44.5, h, { plate: 1.7, worn: 1, c: [0.26, 0.22, 0.22], roof: [0.11, 0.1, 0.13] });
    yield;
    const n = bigWall(r, "N", 20.5, 18, 42, h, [[27.4, 31.6, 2.75]], [[27.4, 31.6, 2.7, 3.3], [40.25, 41.75, ...G1]], W, 51), s = bigWall(r, "S", 44.5, 18, 42, h, [], [], W, 57); // prettier-ignore
    yield;
    const w = bigWall(r, "W", 18, 20.5, 44.5, h, [[30, 31.2, 1.22]], [], W, 61), e = bigWall(r, "E", 42, 20.5, 44.5, h, [[37.86, 39.14, 2.17]], [[31.9, 33.1, G - 0.05, G + 1.22]], { ...W, top: 2.21 }, 67); // prettier-ignore
    yield;
    // the ribs lean in over it from every side
    for (const z of [23.4, 28, 36.6, 42]) (bigRib(r, 0, z, 18, 1, h, 8.4, C.bone, { thick: 0.55 }), bigRib(r, 0, z, 42, -1, h, 8.4, C.bone, { thick: 0.55 }));
    for (const x of [23.6, 36.4]) (bigRib(r, 1, x, 44.5, -1, h, 7, C.bone, { thick: 0.5 }), bigRib(r, 1, x, 20.5, 1, h, 7, C.bone, { thick: 0.5 }));
    // the light in them, and the lines under the floor plates that lead to them from the core
    L.lines = [];
    let rib = 0;
    for (const z of [23.4, 28, 36.6, 42]) for (const [x, d] of [[18, 1], [42, -1]]) (bigRibLine(r, movers, L.lines, rib++, 0, z, x, d, h, 8.4, { thick: 0.55 }), hearthFloor(r, movers, L.lines, rib - 1, x + d * 0.62, z, X, Z), yield);
    for (const x of [23.6, 36.4]) for (const [z, d] of [[20.5, 1], [44.5, -1]]) (bigRibLine(r, movers, L.lines, rib++, 1, x, z, d, h, 7, { thick: 0.5 }), hearthFloor(r, movers, L.lines, rib - 1, x, z + d * 0.62, X, Z), yield);
    yield;
    // the core: a drum of black plates on a stepped foot, waisted, its throat open to the dark; rings that once held a fire off its walls
    for (const [R, y0, y1, m] of [[4.3, 0, 0.22, 26], [3.7, 0.22, 0.46, 24], [3.15, 0.46, 0.8, 22]]) {
      bigRing(r, X, y0, Z, R - 0.35, m, (6.4 * R) / m, y1 - y0, 0.72, i => C.old.map(v => v * (0.85 + 0.3 * hash(i * 3 + R))), { solid: true, kind: "deck" });
      r.box(X - R * 0.6, y0, Z - R * 0.6, X + R * 0.6, y1 - 0.01, Z + R * 0.6, C.core, o);
    }
    for (const [R, y0, y1, m] of [[2.35, 0.8, 2.5, 18], [2.1, 2.5, 3.9, 18], [1.8, 3.9, 5.6, 16], [2.1, 5.6, 7.0, 18], [2.5, 7.0, 8.4, 20]]) {
      bigRing(r, X, y0 + 0.03, Z, R - 0.16, m, ((6.283 * R) / m) * 0.93, y1 - y0 - 0.06, 0.3, i => (hash(i * 7 + y0) < 0.12 ? C.rust : C.core).map(v => v * (0.8 + 0.4 * hash(i * 5 + y0))));
      bigRing(r, X, y1 - 0.1, Z, R + 0.02, 24, (6.4 * R) / 24, 0.2, 0.3, 15);
      r.box(X - R * 0.68, y0, Z - R * 0.68, X + R * 0.68, y1, Z + R * 0.68, BLACK, { wear: 0 });
    }
    yield;
    for (const [R, y, m, c] of [[3.9, 4.3, 34, C.ochre], [3.35, 5.7, 30, [0.4, 0.3, 0.22]], [4.7, 7.8, 40, C.ochre]]) {
      bigRing(r, X, y, Z, R, m, (6.45 * R) / m, 0.26, 0.2, i => c.map(v => v * (0.75 + 0.4 * hash(i * 2.3 + R))));
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + R, b = [X + Math.cos(a) * (R - 0.1), Z + Math.sin(a) * (R - 0.1)], q = [X + Math.cos(a) * 1.9, Z + Math.sin(a) * 1.9]; cable(r, [q[0], y + 1.1, q[1]], [b[0], y + 0.13, b[1]], 0, C.rust, 0.035); } // prettier-ignore
      for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + R * 2, x = X + Math.cos(a) * R, z = Z + Math.sin(a) * R; r.box(x - 0.014, y + 0.2, z - 0.014, x + 0.014, h, z + 0.014, BLACK, { kind: "rubber", solid: false }); } // prettier-ignore
    }
    // its throat: what is left of the light is a stain; when somebody wakes it, L.heart
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.26, x = X + Math.cos(a) * 2.38, z = Z + Math.sin(a) * 2.38; r.box(x - 0.16, 1.15, z - 0.03, x + 0.16, 2.15, z + 0.03, [0.16, 0.1, 0.07], { ...soft, turn: [0, Math.PI / 2 - a, 0] }); } // prettier-ignore
    const heart = new Mover("heart", r, [X, 0, Z]);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + 0.26, R = i % 2 ? 2.12 : 2.42; heart.box(Math.cos(a) * R - (i % 2 ? 0.05 : 0.13), i % 2 ? 2.7 : 1.2, Math.sin(a) * R - 0.03, Math.cos(a) * R + (i % 2 ? 0.05 : 0.13), i % 2 ? 6.6 : 2.1, Math.sin(a) * R + 0.03, [1, 0.72, 0.36], { glow: 0.5, solid: false, lampless: true, turn: [0, Math.PI / 2 - a, 0] }); } // prettier-ignore
    Object.assign(heart, { hidden: true }), movers.push(heart), (L.heart = heart);
    yield;
    // strips of cloth tied to it, one for each who froze; hundreds of small flames on its steps
    for (let i = 0; i < 74; i++) { const a = i * 2.39996, y = 2.3 + 2.1 * hash(i * 1.3), R = 3.94, l = 0.4 + 0.9 * hash(i * 3.1), x = X + Math.cos(a) * R, z = Z + Math.sin(a) * R; r.box(x - 0.05, 4.42 - l, z - 0.012, x + 0.05, 4.42, z + 0.012, [C.wine, C.ochre, C.bone, C.ash, C.teal][i % 5], { kind: "cloth", solid: false, wear: 1, turn: [0, Math.PI / 2 - a, 0] }); } // prettier-ignore
    for (let i = 0; i < 30; i++) { const a = i * 2.39996, R = [4.05, 3.45, 2.75][i % 3], y = [0.22, 0.46, 0.8][i % 3]; if (Math.abs(Math.atan2(Math.sin(a - HEARTH_A), Math.cos(a - HEARTH_A))) < 0.62) continue; bigFlames(r, X + Math.cos(a) * R, y, Z + Math.sin(a) * R, 4, i * 3.3, 0.24); } // prettier-ignore
    yield;
    // long cloths from the roof between the ribs; benches in half rings; a bowl for what people can spare
    for (const [x, z, l, c] of [[21, 25.6, 7, C.wine], [39, 25.6, 6, C.ochre], [21, 39.4, 6.4, C.ochre], [38.6, 40.6, 7, C.wine], [26, 42.4, 6, C.ash], [34, 42.4, 6.6, C.wine]]) (r.box(x - 0.9, h - 1.6, z - 0.03, x + 0.9, h - 1.52, z + 0.03, 15, SOFT), [-0.8, 0.8].forEach(u => r.box(x + u - 0.01, h - 1.52, z - 0.01, x + u + 0.01, h, z + 0.01, BLACK, SOFT)), bigCloth(r, 0, x, h - 1.55, z, 1.6, l, c)); // prettier-ignore
    for (const [x0, z, x1] of [[21.4, 25.2, 26.2], [32.6, 22.6, 37.8], [21.4, 27.2, 24.6]]) { r.box(x0, 0.38, z, x1, 0.45, z + 0.36, [0.38, 0.28, 0.2], o); for (let x = x0 + 0.2; x < x1; x += 1.4) r.box(x, 0, z + 0.05, x + 0.1, 0.38, z + 0.31, C.rust, o); } // prettier-ignore
    for (const [x, z, ww, d, hh, c] of [[21.4, 34.4, 1.2, 2.4, 1.1, C.old], [23.6, 40.4, 2.4, 1.1, 1.05, C.ash], [35.6, 39.8, 2.2, 1.1, 1.05, C.old], [37.4, 31.6, 1.1, 2.2, 1.1, C.ash], [19.4, 41.6, 1.4, 1.4, 1.9, C.rust]]) raidCrate(r, x, z, ww, d, hh, c); // (cut plates of the old shield, stacked) // prettier-ignore
    // where the case is set down: a stand before the core's old mouth, between two posts; the hall's own lamps for a crowd
    hearthStand(r, movers, L, X, Z);
    // the gallery's end, and the stair down from it
    raidWalk(r, 40.1, 20.5, 41.95, 34.2, G, [[40.2, 24.4], [40.2, 29.6], [40.2, 34]]), raidRail(r, 40.15, 20.6, 40.15, 34.1, G), bigStair(r, 40.35, 41.9, 37.86, -1, G);
    bigCloth(r, 1, 40.1, G + 0.99, 26, 1.4, 0.9, C.wine);
    yield;
    // light: it comes from below, from the flames; two cold shafts from high up
    for (const [a, p] of [[0.9, 19], [2.6, 15], [4.2, 19], [5.6, 15]]) { const x = X + Math.cos(a) * 4.7, z = Z + Math.sin(a) * 4.7; (L.hfeet ||= []).push(r.lamp(x, 0.75, z, { power: p, reach: 10, cone: 179, fill: 0.5, c: [1, 0.54, 0.22], dir: [0, 1, 0], shadow: a < 1 || (a > 4 && a < 5), bare: true, fail: "dip", failing: 0.25 })); } // prettier-ignore
    L.heartLamp = r.lamp(X + Math.cos(HEARTH_A) * 2.75, 2.9, Z + Math.sin(HEARTH_A) * 2.75, { power: 34, reach: 17, cone: 179, fill: 0.5, c: [1, 0.68, 0.34], dir: [Math.cos(HEARTH_A), 0.12, Math.sin(HEARTH_A)], shadow: false, bare: true, on: 0 });
    L.s1 = r.lamp(X - 5, h - 1.2, Z - 5, { power: 46, reach: 17, cone: 60, fill: 0.2, c: [0.55, 0.76, 1], dir: [0.42, -0.85, 0.3] }), (L.s2 = r.lamp(X + 6, h - 1.2, Z + 5, { power: 40, reach: 17, cone: 60, fill: 0.2, c: [0.55, 0.76, 1], dir: [-0.45, -0.85, -0.3], shadow: false }));
    L.s3 = wallLamp(e, 40.2, 2.4, { size: 1.6, power: 9, reach: 7, c: [1, 0.44, 0.17] }), (L.s4 = wallLamp(w, 38.6, 2.4, { size: 1.6, power: 8, reach: 7, c: [1, 0.44, 0.17] })), (L.s5 = wallLamp(e, 27.4, G + 2.1, { size: 1.4, power: 6, reach: 6, c: [1, 0.46, 0.18] }));
    footDirt(r, 29.4, 21, 29.4, 27.4, 0, 8), puddle(r, 20.4, 37.6, 1.4, 1), floorPatch(r, 33.8, 37.8, 35, 39);
    doors.ring = slideDoorZ([r, ring], movers, 42.25, 38.5, { name: "ring", c: [0.5, 0.18, 0.12], bare: 15 });
    hearthLampMake(r, movers, L);
    yield* hearthCrowdSteps(r, movers, L); // (the people of the hall: 75)
    yield* hearthDeckSteps(deck, movers, L); // (and of the deck)
  }
  yield;
  // ---- the ring round the holding room ----
  {
    const r = ring, h = 2.75, W = { c: [0.34, 0.28, 0.27], worn: 0.3, mix: 0.35 }; // prettier-ignore
    for (const [a, b, c, d] of [[42.5, 22, 47, 44.5], [54, 22, 58, 44.5], [47, 22, 54, 28.5], [47, 36.1, 54, 44.5]]) (deckAndRoof(r, a, b, c, d, h, { plate: 1.4, worn: 1, c: [0.29, 0.25, 0.25], gone: [[45, 34], [56, 30]] }), yield); // prettier-ignore
    const n = hullWall(r, "N", 22, 42.5, 58, h, [[45, 46.2, 1.22]], { ...W, plain: [[44, 47.4]] }), s = hullWall(r, "S", 44.5, 42.5, 58, h, [[49.36, 50.64, 2.17]], { ...W, top: 2.21 }); // prettier-ignore
    yield;
    const w = hullWall(r, "W", 42.5, 22, 44.5, h, [[37.86, 39.14, 2.17]], { ...W, top: 2.21 }), e = hullWall(r, "E", 58, 22, 44.5, h, [], W); // prettier-ignore
    yield;
    // the holding room's outside: older than all of it, double plates
    const Q = { c: [0.4, 0.24, 0.17], worn: 0.15, mix: 0, core: 0.24, plain: [[0, 99]] }; // prettier-ignore
    const is = hullWall(r, "N", 36.1, 47, 54, h, [[49.86, 51.14, 2.17]], { ...Q, top: 2.21 }), ie = hullWall(r, "W", 54, 28.5, 36.1, h, [], Q), iw = hullWall(r, "E", 47, 28.5, 36.1, h, [], Q), inn = hullWall(r, "S", 28.5, 47, 54, h, [], Q); // prettier-ignore
    yield;
    for (const z of [25, 31, 41.6]) (wallRib(w, z, h, { dark: z < 30 }), wallRib(e, z, h, { dark: z > 30 }));
    pipe(r, [43.2, 2.45, 22], [43.2, 2.45, 44.5], 0.12, C.rust, { joints: 2.4 }), pipe(r, [57.4, 2.4, 22], [57.4, 2.4, 44.5], 0.14, C.teal, { joints: 2.8 }), pipe(r, [42.5, 2.5, 22.6], [58, 2.5, 22.6], 0.1, STEEL, { joints: 2.2 });
    for (const [x, z, ww, d, hh, c] of [[43, 27.6, 1.1, 1.5, 1.05, C.ash], [55.2, 24.6, 1.6, 1.1, 1.05, C.rust], [56.6, 33.2, 1.1, 1.6, 1.1, C.teal], [44.6, 41.4, 1.8, 1.1, 1.05, C.rust], [53.4, 39.4, 1.5, 1.2, 1.05, C.ash], [49.2, 24.4, 1.7, 1.1, 1.05, C.old]]) raidCrate(r, x, z, ww, d, hh, c); // prettier-ignore
    // where the guards sit: a table, cups, a board game cut in the plate, children's drawings
    r.box(55, 0.7, 39.8, 56.4, 0.76, 41, C.old, o), r.box(55.6, 0, 40.3, 55.8, 0.7, 40.5, C.rust, o), modelAt(r, "stool", 54.6, 0, 40.4, "E"), modelAt(r, "stool", 56.9, 0, 40.4, "W"), modelAt(r, "mug", 55.3, 0.76, 40.1, "N", { fixed: true, solid: false }), modelAt(r, "bottle", 56.1, 0.76, 40.7, "N", { fixed: true, solid: false });
    for (let i = 0; i < 5; i++) paperSheet(e, 39.2 + i * 0.5, 1.5 + 0.1 * (i % 2), 0.32, 0.4, 61 + i * 5);
    L.r1 = wallLamp(is, 48.9, 1.95, { size: 1.5, power: 14, reach: 8, c: [1, 0.46, 0.18] }), (L.r2 = wallLamp(is, 52.1, 1.95, { size: 1.5, power: 14, reach: 8, c: [1, 0.46, 0.18] }));
    L.r3 = ceilingLamp(r, 44.8, 33, h, { w: 0.9, d: 0.34, power: 15, reach: 8, c: [1, 0.6, 0.32], fail: "stutter", failing: 0.4 }), (L.r4 = shopLamp(r, 55.7, 40.4, 1.85, h, { c: [1, 0.66, 0.34], power: 9, reach: 6.5 }));
    L.r5 = ceilingLamp(r, 51, 24.4, h, { w: 0.9, d: 0.34, power: 13, reach: 8, c: [1, 0.55, 0.27] }), (L.r6 = wallLamp(e, 29.6, 2, { size: 1.3, power: 11, reach: 8, c: [1, 0.46, 0.2] }));
    fuseBox(w, 35.6, 1.2, 2.7, { open: true }), puddle(r, 44, 24.4, 1, 0.8), hazardStrip(r, 49.4, 44.1, 50.6, 44.35), footDirt(r, 43, 38.6, 52, 38.6, 0, 9);
    doors.gate = slideDoor([r, spine], movers, 50, 44.75, { name: "gate", c: [0.36, 0.38, 0.42], bare: 14 });
    doors.hold = slideDoor([hold, r], movers, 50.5, 35.85, { name: "hold", c: [0.55, 0.2, 0.13], bare: 12 });
  }
  yield;
  // ---- the room with him; over it the loft with a grating ----
  {
    const r = hold, h = 2.72, W = { c: [0.4, 0.31, 0.26], worn: 0.12, mix: 0.1 }; // prettier-ignore
    for (const [a, b, c, d] of [[47.4, 28.9, 53.6, 35.6]]) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = lerp(a, c, i / 4), z = lerp(b, d, j / 4); r.box(x + 0.012, -0.05, z + 0.012, lerp(a, c, (i + 1) / 4) - 0.012, 0, lerp(b, d, (j + 1) / 4) - 0.012, [0.31, 0.26, 0.24].map(v => v * (0.9 + 0.2 * hash(i * 3 + j))), { kind: "deck", wear: 1 }); } // prettier-ignore
    r.box(47.4, -0.3, 28.9, 53.6, -0.012, 35.6, 0, { wear: 0.2 });
    const n = hullWall(r, "N", 28.9, 47.4, 53.6, h, [], { ...W, plain: [[47, 54]] }), s = hullWall(r, "S", 35.6, 47.4, 53.6, h, [[49.86, 51.14, 2.17]], { ...W, top: 2.21 }), w = hullWall(r, "W", 47.4, 28.9, 35.6, h, [], W), e = hullWall(r, "E", 53.6, 28.9, 35.6, h, [], W); // prettier-ignore
    yield;
    // its roof is the loft's floor: plates, and a grating in the middle (x 49..52, z 31..33.6)
    const f = [0.27, 0.23, 0.22];
    for (const [a, b, c, d] of [[47.2, 28.7, 49, 35.8], [52, 28.7, 53.8, 35.8], [49, 28.7, 52, 31], [49, 33.6, 52, 35.8]]) r.box(a, h, b, c, G, d, f, { kind: "deck", wear: 1 }); // prettier-ignore
    const keep = new Mover("lid", r, [50.5, G - 0.05, 32.3]); // (what bears you, while the grating is on)
    for (let z = -1.26; z < 1.3; z += 0.24) keep.box(-1.5, -0.045, z, 1.5, 0.043, z + 0.045, WORN, { wear: 1 }); // (the bars run the way you come, so you look along them and down)
    for (const x of [-1.47, 0, 1.47]) keep.box(x - 0.03, -0.055, -1.3, x + 0.03, 0.02, 1.3, C.rust, soft);
    movers.push(keep), (L.lid = keep);
    // a table with the package on it, his chair, a second one, water, a bed for him: they do not treat him badly
    r.box(48.1, 0.72, 29.3, 49.9, 0.78, 30.3, [0.42, 0.31, 0.21], o);
    for (const x of [48.16, 49.76]) for (const z of [29.36, 30.16]) r.box(x, 0, z, x + 0.08, 0.72, z + 0.08, C.rust, o);
    modelAt(r, "chair", 50.6, 0, 30.5, "N"), modelAt(r, "stool", 52.2, 0, 34.7, "S"), bigBunk(r, 51.5, 28.98, 0.42, CLOTHS.sand, 3);
    modelAt(r, "bottle", 49.7, 0.78, 29.5, "N", { fixed: true, solid: false }), modelAt(r, "mug", 49.5, 0.78, 29.55, "N", { fixed: true, solid: false });
    // a small shelf with a picture of a ship, whole; a row of names in strokes
    n(50.2, 1.5, 0.045, 51.1, 1.54, 0.2, C.old, soft), bigFlames({ box: (a, b, c, d, e2, f2, col, q) => r.box(a, b, c, d, e2, f2, col, q) }, 50.65, 1.54, 29.05, 3, 5, 0.3);
    for (let i = 0; i < 3; i++) paperSheet(w, 31.4 + i * 0.5, 1.55, 0.34, 0.44, 71 + i * 4);
    L.him = raidHang(r, 51.8, 32.3, 1.95, h, { power: 15, reach: 6.5, c: [1, 0.66, 0.36], cone: 150 });
    L.him2 = wallLamp(e, 33.4, 1.9, { size: 1.3, power: 5, reach: 5, c: [1, 0.42, 0.16] });
    // the package: a case of dark plate as big as two hands; a line in it that glows when somebody speaks
    const pack = new Mover("pack", r, [48.8, 0.78, 29.85]);
    pack.box(-0.17, 0, -0.11, 0.17, 0.19, 0.11, [0.14, 0.14, 0.17], o), pack.box(-0.18, 0.02, -0.12, -0.13, 0.17, 0.12, C.ochre, soft), pack.box(0.13, 0.02, -0.12, 0.18, 0.17, 0.12, C.ochre, soft);
    pack.box(-0.12, 0.1, 0.11, 0.12, 0.112, 0.114, [0.55, 0.9, 1], { glow: 0.3, solid: false, lampless: true }), pack.box(-0.06, 0.19, -0.02, 0.06, 0.22, 0.02, WORN, soft);
    movers.push(pack), (L.pack = pack);
    L.packLamp = r.lamp(48.8, 0.98, 30.15, { power: 2.6, reach: 3.6, cone: 178, c: [0.5, 0.85, 1], shadow: false, bare: true, dir: [0, 0.2, 1] });
    // the loft: low, dusty; a crawlway from the gallery
    const q = loft;
    q.box(42, G - 0.2, 31.9, 47.2, G + 0.012, 33.1, f, { kind: "deck", wear: 1 }), q.box(42, G + 1.23, 31.69, 47.2, G + 1.4, 33.31, f, o);
    for (const z of [31.7, 33.1]) q.box(42.02, G - 0.19, z, 47.18, G + 1.3, z + 0.2, f, o);
    q.box(47.1, G + 1.55, 28.6, 53.9, G + 1.75, 35.9, f, o), q.box(47, G - 0.05, 28.5, 47.2, G + 1.6, 31.9, f, o), q.box(47, G - 0.05, 33.1, 47.2, G + 1.6, 36, f, o), q.box(47, G + 1.22, 31.9, 47.2, G + 1.6, 33.1, f, o), q.box(53.8, G - 0.05, 28.5, 54, G + 1.6, 36, f, o), q.box(47, G - 0.05, 28.5, 54, G + 1.6, 28.7, f, o), q.box(47, G - 0.05, 35.8, 54, G + 1.6, 36, f, o); // prettier-ignore
    for (const x of [48.4, 50.5, 52.6]) q.box(x - 0.08, G + 1.4, 28.7, x + 0.08, G + 1.55, 35.8, C.rust, soft);
    pipe(q, [47.6, G + 0.16, 28.7], [47.6, G + 0.16, 35.8], 0.12, C.teal, { joints: 1.7 });
    q.box(52.5, G, 29, 53.4, G + 0.4, 29.8, C.wine, { kind: "cloth" }), modelAt(q, "mug", 52.4, G, 30.3, "N", { fixed: true, solid: false }); // (a child's den)
    bigFlames(q, 53.1, G, 30.4, 3, 8, 0.2);
    q.lamp(52.9, G + 0.4, 30.6, { power: 0.7, reach: 3, cone: 179, c: [1, 0.55, 0.24], shadow: false, bare: true, dir: [0, 1, 0] });
  }
  yield;
  // ---- the spine: her longest hall, windows on the dark; your ship is a small light at its west end, her old launch lies dead at the east one ----
  const HP = 8;
  {
    const r = spine, h = HP, E = BIG_HALL.x1, W = { c: [0.31, 0.3, 0.34], worn: 0.35, mix: 0.25, plate: 1.7 }; // prettier-ignore
    for (const [a, b] of [[5.5, 38], [38, 70], [70, E]]) (deckAndRoof(r, a, 45, b, 54.5, h, { plate: 1.8, worn: 1, c: [0.27, 0.26, 0.29], roof: [0.11, 0.11, 0.15] }), yield); // prettier-ignore
    for (const [a, b, d] of [[5.5, 33, []], [33, 66, [[49.36, 50.64, 2.17]]], [66, E, []]]) (bigWall(r, "N", 45, a, b, h, d, [], { ...W, top: 2.21 }, 71 + a), yield); // prettier-ignore
    const n = wallFace(r, "N", 45);
    const w = bigWall(r, "W", 5.5, 45, 54.5, h, [[46.86, 48.14, 2.17]], [], { ...W, top: 2.21 }, 73), e = bigWall(r, "E", E, 45, 54.5, h, [], [], W, 79); // prettier-ignore
    yield;
    // the windows: tall, between the ribs, a low sill; some are plated over
    const S = wallFace(r, "S", 54.5), X = Array.from({ length: 18 }, (_, i) => 5.5 + i * 5.5);
    L.shuts = [];
    for (let i = 0; i + 1 < X.length; i++) {
      const [a, b] = [X[i] + 0.45, X[i + 1] - 0.45], blind = i === 2 || i === 8 || i === 13; // prettier-ignore
      S(X[i], 0, -0.3, X[i + 1], 0.75, 0, DARK, o), S(X[i], 5.9, -0.3, X[i + 1], h, 0, DARK, o);
      PANELS.plate(S, a - 0.2, 0.1, b + 0.2, 0.7, [0.32, 0.3, 0.32]), S(a - 0.1, 0.75, -0.3, b + 0.1, 0.83, 0.16, C.bone, o), S(a - 0.1, 5.82, -0.3, b + 0.1, 5.9, 0.12, C.bone, o);
      if (blind) (S(a, 0.8, -0.2, b, 5.9, -0.05, C.old, o), [1.6, 3.2, 4.8].forEach(v => S(a, v, -0.05, b, v + 0.16, 0.02, C.rust, soft)));
      else ([(a * 2 + b) / 3, (a + b * 2) / 3].forEach(u => S(u - 0.05, 0.8, -0.22, u + 0.05, 5.9, -0.08, 15, soft)), S(a, 3.1, -0.22, b, 3.2, -0.08, 15, soft));
      for (const u of i ? [X[i + 1]] : [X[0], X[1]]) S(u - 0.45, 0, -0.33, u + 0.45, h + 0.01, 0.045, [0.24, 0.22, 0.25], { wear: 1 });
      if (!blind) {
        // over every window hangs the plate that shuts it when the hall loses its air
        const m = new Mover("shut" + i, r, [0, BIG_HALL.up, 0]);
        m.box(a - 0.06, 0, 54.74, b + 0.06, 5.0, 54.82, [0.24, 0.22, 0.25], soft);
        for (let v = 0.5; v < 4.9; v += 1.1) m.box(a, v, 54.68, b, v + 0.14, 54.74, C.rust, soft);
        m.box(a - 0.06, 0, 54.67, b + 0.06, 0.16, 54.83, C.ochre, { wear: 1, kind: "hazard", solid: false });
        Object.assign(m, { hidden: true, k: 0, go: 0, i, mid: (a + b) / 2 }), movers.push(m), L.shuts.push(m);
      }
      if (i % 5 === 4) yield;
    }
    yield;
    for (const x of X.slice(1, -1)) (bigRib(r, 1, x, 54.5, -1, h, 4.4, C.bone, { thick: 0.5 }), bigRib(r, 1, x, 45, 1, h, 4.4, C.bone, { thick: 0.4 }));
    yield;
    // out there: the fleet as a web of lights
    r.box(-6, -14, 79.6, E + 13, 24, 79.8, [0.012, 0.014, 0.024], { solid: false, rim: 0, wear: 0, noShadow: true });
    for (let i = 0; i < 380; i++) { const x = -4 + (E + 15) * hash(i * 1.71), y = -11 + 32 * hash(i * 2.93), k = hash(i * 5.7), s = 0.05 + 0.13 * k * k; r.box(x - s, y - s, 79.4, x + s, y + s, 79.5, k > 0.75 ? [1, 0.72, 0.4] : [0.65, 0.78, 1], { glow: 0.12 + 0.5 * k, solid: false, lampless: true, noShadow: true }); } // prettier-ignore
    for (const [x, y, l, m] of [[14, 6, 9, 14], [34, 11, 14, 24], [52, 3, 8, 12], [44, -3, 6, 8], [66, 8, 12, 20], [86, 2, 9, 14], [79, -4, 6, 9]]) { r.box(x, y, 78.6, x + l, y + l * 0.09, 79, [0.11, 0.12, 0.17], { solid: false, noShadow: true }); for (let i = 0; i < m; i++) r.box(x + (l * (i + hash(i))) / m, y + l * 0.03, 78.5, x + (l * (i + hash(i))) / m + 0.22, y + l * 0.055, 78.6, [1, 0.62, 0.28], { glow: 0.5, solid: false, lampless: true, noShadow: true }); } // prettier-ignore
    yield;
    // her old launching rail along the floor; drums, plates and sledges to go between
    for (const z of [49.2, 50.6]) for (const [a, b] of [[6.5, 38], [38, 70], [70, E - 4]]) r.box(a, 0, z, b, 0.05, z + 0.14, [0.4, 0.33, 0.27], soft); // prettier-ignore
    for (let x = 7; x < E - 4; x += 1.5) r.box(x, 0, 49.1, x + 0.24, 0.03, 50.84, [0.21, 0.19, 0.2], soft);
    for (const [x, z, ww, d, hh, c] of [[46.4, 51.8, 1.6, 1.2, 1.05, C.rust], [42.6, 46.6, 1.2, 1.6, 1.1, C.ash], [36.6, 52, 2, 1.1, 1.05, C.teal], [33.4, 47.2, 1.1, 1.8, 1.05, C.old], [30.2, 51.2, 1.1, 1.6, 1.1, C.ash], [24.2, 47, 2.2, 1.1, 1.05, C.rust], [20.4, 51.6, 1.6, 1.3, 1.1, C.teal], [15.6, 46.8, 1.2, 1.7, 1.05, C.ash], [55.4, 51.4, 1.6, 1.4, 1.1, C.ash], [53.6, 46, 1.3, 1.3, 1.05, C.rust],
      [62.2, 46.8, 1.5, 1.3, 1.1, C.teal], [65.2, 51.7, 1.3, 1.3, 1.05, C.ash], [73.2, 51.6, 1.6, 1.2, 1.1, C.rust], [75, 46.9, 1.2, 1.7, 1.05, C.old], [82.4, 51.6, 1.4, 1.5, 1.05, C.ash], [86.6, 46.7, 1.7, 1.2, 1.1, C.rust]]) raidCrate(r, x, z, ww, d, hh, c); // prettier-ignore
    yield;
    // five frames across it with a plate in each that can come down
    L.cuts = [];
    for (const [i, x] of BIG_HALL.cuts.entries()) {
      for (const [z0, z1] of [[45, 46], [53.5, 54.5]]) r.box(x - 0.3, 0, z0, x + 0.3, h, z1, C.old, o); // prettier-ignore
      r.box(x - 0.34, 3.6, 46, x + 0.34, h, 53.5, C.old, o), r.box(x - 0.36, 3.42, 46, x + 0.36, 3.62, 53.5, C.ochre, { wear: 1, kind: "hazard", solid: false });
      hazardStrip(r, x - 0.5, 46.1, x - 0.3, 53.4), hazardStrip(r, x + 0.3, 46.1, x + 0.5, 53.4);
      const m = new Mover("cut" + i, r, [x, 3.5, 49.75]);
      m.box(-0.12, 0, -3.72, 0.12, 3.44, 3.72, [0.36, 0.25, 0.19], o);
      for (let v = 0.3; v < 3.3; v += 0.55) m.box(-0.16, v, -3.7, 0.16, v + 0.13, 3.7, C.old, soft);
      m.box(-0.165, 0, -3.71, 0.165, 0.14, 3.71, C.ochre, { wear: 1, kind: "hazard", solid: false });
      Object.assign(m, { k: 0, go: 0, x }), movers.push(m), L.cuts.push(m);
      yield;
    }
    // the gallery along the north wall: her people come out on it to see. Frames cut it into pieces
    const G = BIG_HALL.gallery;
    for (const [a, b] of BIG_HALL.walks) {
      r.box(a, G - 0.1, 45.02, b, G, 46.42, [0.3, 0.26, 0.26], { kind: "deck", wear: 1, solid: false }), r.box(a, G - 0.24, 46.3, b, G - 0.1, 46.42, C.rust, soft);
      for (const y of [0.55, 1.05]) r.box(a, G + y, 46.35, b, G + y + 0.04, 46.39, C.bone, soft);
      for (let x = a + 0.05; x < b; x += 1.53) (r.box(x, G, 46.34, x + 0.05, G + 1.07, 46.4, C.old, soft), r.box(x, G - 0.75, 45, x + 0.08, G - 0.1, 45.1, C.old, soft), r.box(x, G - 0.46, 44.97, x + 0.08, G - 0.38, 46.4, C.old, { ...soft, turn: [0.42, 0, 0] })); // prettier-ignore
      // things hung over the rail to dry
      for (let i = 0; i < (b - a) / 6; i++) { const x = a + 2 + (b - a - 4) * hash(a + i * 3.3); bigCloth(r, 0, x, G + 1.1, 46.37, 0.9 + 0.7 * hash(i + a), 0.75, [C.ochre, C.wine, C.ash, C.bone][(i + (a | 0)) % 4], a + i); } // prettier-ignore
      yield;
    }
    // the great steam main under it, with a wheel, in the first part of the fight
    pipe(r, [41, 2.9, 45.5], [58, 2.9, 45.5], 0.19, C.rust, { joints: 2.2 }), r.box(43.7, 2.62, 45.24, 44.5, 3.18, 45.78, 15, { ...soft });
    // the pane of the one window that will not hold: whole, then with cracks that grow, then gone
    const [pa, pb] = BIG_HALL.pane;
    L.pane = new Mover("pane", r, [0, 0, 0]);
    L.pane.box(pa, 0.83, 54.6, pb, 5.84, 54.615, [0.2, 0.26, 0.33], { kind: "glass", wear: 0.2, solid: false }), movers.push(L.pane);
    L.cracks = [0, 1, 2].map(q => {
      const m = new Mover("crack" + q, r, [0, 0, 0]), at = [[69.6, 1.9], [67.9, 3.6], [68.8, 2.4]][q], R = [1.1, 1.7, 2.9][q]; // prettier-ignore
      for (let i = 0; i < 9 + q * 3; i++) {
        let a = ((i + hash(q * 7 + i)) / (9 + q * 3)) * 6.283, x = at[0], y = at[1]; // prettier-ignore
        for (let k = 0; k < 4; k++) {
          const l = R * 0.28 * (0.6 + 0.7 * hash(i * 3 + k + q)), X1 = x + Math.cos(a) * l, Y1 = y + Math.sin(a) * l; // prettier-ignore
          if (X1 < pa || X1 > pb || Y1 < 0.85 || Y1 > 5.8) break;
          const mx = (x + X1) / 2, my = (y + Y1) / 2; // prettier-ignore
          m.box(mx - l / 2, my - 0.011, 54.58, mx + l / 2, my + 0.011, 54.595, [0.75, 0.85, 0.95], { glow: 0.05, solid: false, lampless: true, noShadow: true, turn: [0, 0, a] });
          (x = X1), (y = Y1), (a += (hash(i + k * 5 + q) - 0.5) * 0.9);
        }
      }
      return (m.hidden = true), movers.push(m), m;
    });
    yield;
    // the stern end: a dead launch on the rail before a door nobody has opened in living memory; the wheel of the hall's plates
    {
      const x = E - 8.6, k = [0.4, 0.37, 0.34]; // prettier-ignore
      for (const z of [48.7, 50.9]) r.box(x + 0.4, 0, z, x + 5.6, 0.34, z + 0.3, C.old, o);
      r.box(x, 0.34, 48.5, x + 6, 1.9, 51.4, k, o), r.box(x - 1.3, 0.6, 48.9, x, 1.6, 51, k.map(v => v * 0.85), o), r.box(x - 1.32, 1.05, 49.05, x - 1.29, 1.5, 50.85, [0.04, 0.05, 0.07], soft); // prettier-ignore
      r.box(x + 0.5, 1.9, 48.8, x + 5.2, 2.5, 51.1, [0.42, 0.25, 0.16], o), r.box(x + 1, 2.5, 49.4, x + 4, 2.72, 50.5, k, o); // prettier-ignore
      for (const q of [48.1, 51.4]) r.box(x + 2.2, 0.8, q, x + 5.4, 1.35, q + 0.4, C.rust, o);
      for (let i = 0; i < 5; i++) r.box(x + 0.6 + i * 1.1, 0.4, 48.46, x + 0.72 + i * 1.1, 1.86, 48.5, 15, soft);
      bigFlames(r, x - 0.6, 1.6, 50, 5, 3, 0.4), bigFlames(r, x + 3, 2.72, 50, 6, 9, 0.8);
      bigCloth(r, 1, x + 0.1, 2.0, 50, 1.6, 0.9, C.wine, 4);
      e(46.4, 0, 0, 53.2, 6.6, 0.1, [0.2, 0.17, 0.17], o), e(49.7, 0, 0.1, 49.9, 6.6, 0.16, 15, soft), e(46.4, 6.4, 0.08, 53.2, 6.7, 0.2, C.ochre, { ...soft, kind: "hazard" });
      for (const v of [1.4, 3.1, 4.8]) e(46.6, v, 0.1, 53, v + 0.18, 0.18, C.rust, soft);
      L.wheel = new Mover("hallwheel", r, [89.6, 1.25, 45.42]);
      for (let i = 0; i < 8; i++) L.wheel.box(-0.05 + 0.36, -0.17, -0.03, 0.05 + 0.36, 0.17, 0.03, [0.6, 0.2, 0.09], { ...soft, turn: [0, 0, (i / 8) * 6.2832], pivot: [0, 0, 0] });
      for (let i = 0; i < 2; i++) L.wheel.box(-0.36, -0.025, -0.02, 0.36, 0.025, 0.02, C.old, { ...soft, turn: [0, 0, i * 1.5708] });
      movers.push(L.wheel), r.box(89.55, 1.2, 45.02, 89.65, 1.3, 45.42, 15, soft), r.box(89.2, 0.7, 45.02, 90, 1.8, 45.12, C.old, o), pipe(r, [89.6, 1.8, 45.1], [89.6, 3.7, 45.1], 0.06, C.rust);
    }
    yield;
    L.p = [52, 45.6, 35.6, 22, 9, 64, 74, 84, 92].map((x, i) => raidHang(r, x, 49.9, 4.6, h, { power: 27, reach: 11, c: i % 2 ? [1, 0.6, 0.28] : [1, 0.54, 0.24], shadow: i !== 0, ...(i === 2 ? { fail: "dip", failing: 0.4 } : {}) }));
    for (const x of [30, 14.6, 57.4, 68.8, 85]) r.lamp(x, 5.2, 56, { power: 20, reach: 12, cone: 110, c: [0.5, 0.68, 1], dir: [0, -0.62, -0.78], shadow: false, fill: 0.1, bare: true }); // (star and lane light)
    L.red = [47.2, 31, 17.6, 63, 82, 93.4].map(x => wallLamp(n, x, 3.2, { size: 2.4, power: 24, reach: 12, c: [1, 0.2, 0.07], glow: 0.05, shadow: false, on: 0 }));
    // the lamps her people bring: one real one to every stretch of the gallery
    L.folk = BIG_HALL.walks.map(([a, b]) => r.lamp((a + b) / 2, G + 1.25, 46.75, { power: 15, reach: 12, cone: 170, c: [1, 0.62, 0.28], dir: [0, -0.5, 0.86], shadow: false, bare: true, on: 0, fill: 0.3 }));
    L.home = wallLamp(w, 48.9, 2.1, { size: 1.6, power: 6, reach: 6, c: [0.6, 0.84, 1] });
    puddle(r, 28, 53, 1.8, 0.9), puddle(r, 18, 48, 1.4, 1), puddle(r, 80, 48.6, 2, 1.1), tapedCable(r, 8, 46, 26, 46), footDirt(r, 48, 49.9, 10, 49.9, 0.05, 18), footDirt(r, 52, 49.9, 88, 49.9, 0.05, 16);
    for (const b of ways.list) if (b.a[2] === 45 && b.b[2] > 45.1 && b.b[0] > 5.6) b.b[2] = 45.004; // (the back of the ways' wall stood in this hall)
    if (typeof runDress === "function") yield* runDress(r, movers, L); // (loose things for the wind, people on the gallery and in two rows: 76)
  }
  yield;
  yield* arriveWell(deck, rooms, movers, L); // (thirty more decks over the hole in the deck's roof: 74)
  if (ways.fx) for (const m of ways.fx) movers.includes(m) || movers.push(m);
  const P = {
    name: "The big ship",
    rooms, movers, doors, L,
    uses: [],
    spawn: [-1.95, 44.5, Math.PI / 2],
    spots: {},
    nav: [-4, 2, BIG_HALL.x1 + 0.4, 55],
    shout: 9,
    ground: (x, z) => hearthGround(x, z), // (only the core's steps in the hall are not flat)
    steams: [{ at: [3, 0.1, 35], r: 1.7 }, { at: [9.8, 0.1, 34.6], r: 1.6 }, { at: [9.9, 0.1, 24.4], r: 1.6 }, { at: [2.6, 0.1, 27.6], r: 1.5 }],
    guns: ["tack"],
    foes: [],
    rounds: () => BIG_FOES.filter(d => d.way).map(d => { const foe = () => BIG.foes.find(f => f.post === d); return { get p() { return foe() && foe().p; }, route: d.way, off: () => foe().dead || foe().awake }; }),
    notice: (f, d) => bigNotice(f, d),
    again: () => bigAgain(),
    ready: () => bigReady(),
    tick: dt => (ticks.forEach(f => f(dt)), bigTick(dt)),
  }; // prettier-ignore
  fightReady(P);
  return P;
});

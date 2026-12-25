// ===== raid: the Tally Hold, under the docks, where the lane guards keep what they took from people. Metres; the plan: =====
//   lift    x -3.5..-0.5, z 14..17: the same cab stands on the quay (raidHut); door "hut" to the quay, door "hold" to the intake
//   intake  x 0..9, z 10.4..20.4: a guard, the coats, the speaking box, the grate of the crawlway (x 1.4..2.6)
//   crawl   x 1.4..2.6, z 7.4..10.4, a branch east (z 8.3..9.5) that ends under the catwalk in the hold
//   store   x 0..9, z 0..7.4: racks, the key board, your crate; steel door "store" to the cells
//   hold    x 9.5..27, z 6..20.4, 6.4 high: crates, steam mains, a catwalk at 2.8 along the west, north and east
//   cells   x 9.5..20.5, z 0..5.5: the prisoner, the shift leader's table. Over it, at 2.8, the booth (x 10..17, z 1.2..5.5)
//   bay     x 27.5..32.5: behind the loading door; bunk: x 21..25, z 20.9..23.6. Both are where more of them come from
// What came of it is in the ledger: raid.key, raid.crate, raid.hurt, raid.seen, raid.alarm, raid.prisoner, raid.booth, raid.leader, raid.steam, raid.way
const RAIDC = { rust: [0.42, 0.25, 0.17], blue: [0.2, 0.27, 0.36], teal: [0.2, 0.31, 0.32], sand: [0.44, 0.38, 0.29], plate: [0.33, 0.31, 0.32], rib: [0.29, 0.28, 0.34], paint: [0.7, 0.42, 0.16], wall: [0.35, 0.33, 0.37], old: [0.34, 0.27, 0.25] }; // prettier-ignore
const RAID_G = 2.8; // how high the catwalk and the booth are
const RAID_UP = [0, 0, 4]; // from the hold's metres to the docks'
// the shift leader: the bar's blows with more in them, and one that flings a wheel of shots from far off
SHAPES.wheel = { shots: [...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => ({ a: i * 0.19, t: 0, v: 5.4, h: "you" })), ...[-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map(i => ({ a: i * 0.19, t: 0.5, v: 5.4, h: "you" }))] }; // prettier-ignore
SHAPES.rails = { shots: [0, 1, 2].flatMap(k => Array.from({ length: 13 }, (_, i) => ({ a: (i - 6) * 0.1, t: k * 0.62, v: 5.2, h: k % 2 ? 1.38 : 0.3 }))) };
BLOWS.quake = { ...BLOWS.slam, wind: 1.05, hit: 1.18, end: 2.6, n: 21, gap: 0.3, keys: BLOWS.slam.keys.map(([t, ...k], i) => [[0, 0.55, 1.05, 1.18, 1.75, 2.15, 2.6][i], ...k]) }; // prettier-ignore
BLOWS.wheel = { ...BLOWS.sweep, wind: 0.95, hit: 1.1, end: 2.7, cast: SHAPES.wheel, keys: BLOWS.sweep.keys.map(([t, ...k], i) => [[0, 0.6, 0.96, 1.07, 1.16, 1.5, 2.1, 2.7][i], ...k]) }; // prettier-ignore
BLOWS.rails = { ...BLOWS.back, wind: 0.95, hit: 1.1, end: 3.3, cast: SHAPES.rails, keys: BLOWS.back.keys.map(([t, ...k], i) => [[0, 0.6, 0.95, 1.08, 1.17, 1.8, 3.3][i], ...k]) }; // prettier-ignore
FOE_KINDS.leader = {
  hp: 26, poise: 7, pace: 1.7, rush: 2.5, reach: 2.2, tool: "bar", plate: 0.45, rest: [0.5, 0.95], blows: ["sweep", "quake", "back"], casts: ["wheel", "rails"],
  looks: [{ h: 1.97, fat: 0.45, broad: 1.18, build: 2, skin: 3, hair: [0.3, 0.28, 0.27], style: "buzz", chin: "square", nose: "broken", wide: 1.1, beard: "full", old: true, top: "coat", long: false, suit: [0.36, 0.2, 0.13], under: [0.2, 0.19, 0.2], patch: [0.46, 0.33, 0.17], dark: [0.14, 0.14, 0.17], side: 1, strap: true, knees: true, glove: "full", keys: true, cells: 4, scarf: [0.2, 0.19, 0.22] }],
}; // prettier-ignore
Object.assign(FOLK, {
  orrin: { voice: "tired", name: "Orrin", look: { h: 1.72, fat: 0.3, broad: 0.94, skin: 3, hair: [0.45, 0.42, 0.4], style: "monk", chin: "round", nose: "broad", old: true, stubble: 0.5, top: "vest", suit: DYE.umber, under: DYE.ash, patch: DYE.mud, dark: DYE.ink, side: 1, pushed: true, keys: true } },
  ansa: { voice: "woman", name: "Ansa", look: { h: 1.67, fat: -0.5, broad: 0.92, fem: true, skin: 13, hair: [0.5, 0.24, 0.14], style: "short", chin: "pointed", nose: "straight", gaunt: 0.4, top: "jersey", suit: DYE.teal, under: DYE.bone, patch: DYE.umber, dark: DYE.mud, side: -1, wraps: true, pushed: true } },
  hutman: { voice: "deep", name: "Guard", look: { h: 1.82, fat: 0.2, broad: 1.08, build: 2, skin: 4, hair: [0.13, 0.1, 0.1], style: "short", chin: "square", nose: "broken", top: "vest", suit: DYE.ink, under: DYE.rust, patch: DYE.umber, dark: DYE.ink, side: 1, strap: true, knees: true, glove: "open", stubble: 0.5 }, lines: ["Nobody goes down. Not after last night.", "Somebody will pay for that night. Keep walking."] },
}); // prettier-ignore

// ---------- pieces ----------
// a room as seen from height y: what is built in it stands y higher
const raidUp = (r, y) => ({ bounds: r.bounds, name: r.name, box: (a, b, c, d, e, f, col, o) => r.box(a, b + y, c, d, e + y, f, col, o && o.pivot ? { ...o, pivot: [o.pivot[0], o.pivot[1] + y, o.pivot[2]] } : o), lamp: (x, h, z, o) => r.lamp(x, h + y, z, o) }); // prettier-ignore
// a cargo crate: a body set in a frame, ribs on its sides, a number or a strap
function raidCrate(r, x, z, w, d, h, c, y = 0, n) {
  const from = r.list.length;
  const F = [0.31, 0.29, 0.31], o = { wear: 1 }, s = { wear: 1, solid: false }; // prettier-ignore
  r.box(x + 0.04, y + 0.03, z + 0.04, x + w - 0.04, y + h - 0.02, z + d - 0.04, c, { wear: 0.8 });
  for (const [a, b] of [[0, 0], [w - 0.09, 0], [0, d - 0.09], [w - 0.09, d - 0.09]]) r.box(x + a, y, z + b, x + a + 0.09, y + h, z + b + 0.09, F, o); // prettier-ignore
  for (const v of [0, h - 0.09]) {
    for (const b of [0, d - 0.08]) r.box(x + 0.09, y + v, z + b, x + w - 0.09, y + v + 0.09, z + b + 0.08, F, o);
    for (const a of [0, w - 0.08]) r.box(x + a, y + v, z + 0.09, x + a + 0.08, y + v + 0.09, z + d - 0.09, F, o);
  }
  const m = Math.max(2, Math.round(w / 0.42)), k = Math.max(2, Math.round(d / 0.42)); // prettier-ignore
  for (let i = 1; i < m; i++) for (const b of [0.02, d - 0.05]) r.box(x + (w * i) / m - 0.03, y + 0.09, z + b, x + (w * i) / m + 0.03, y + h - 0.09, z + b + 0.03, c.map(v => v * 1.15), s); // prettier-ignore
  for (let i = 1; i < k; i++) for (const a of [0.02, w - 0.05]) r.box(x + a, y + 0.09, z + (d * i) / k - 0.03, x + a + 0.03, y + h - 0.09, z + (d * i) / k + 0.03, c.map(v => v * 1.15), s); // prettier-ignore
  r.box(x + 0.09, y + h - 0.03, z + 0.09, x + w - 0.09, y + h - 0.006, z + d - 0.09, c.map(v => v * 0.8), o);
  // years of knocks: bare steel at the edges, a patch welded on, rust that ran down
  const q = hash(x * 3.7 + z * 1.9 + y);
  for (const [side, line, a, len] of [["N", z + d - 0.0385, x, w], ["S", z + 0.0385, x, w], ["W", x + w - 0.0385, z, d], ["E", x + 0.0385, z, d]]) { // prettier-ignore
    const put = wallFace(r, side, line), k = hash(q * 7 + line); // prettier-ignore
    if (k < 0.55) put(a + len * (0.2 + 0.3 * k), y + h * 0.22, 0, a + len * (0.2 + 0.3 * k) + Math.min(0.5, len * 0.35), y + h * 0.22 + Math.min(0.42, h * 0.35), 0.03 + 0.002 * k, [0.33, 0.27, 0.24], s);
    streaks(put, a + len * (0.3 + 0.45 * k), y + h - 0.1, len * 0.4, h * 0.6, 0.018, [0.25, 0.16, 0.11]);
  }
  if (n !== undefined) {
    const put = wallFace(r, "N", z + d - 0.02);
    put(x + w / 2 - 0.22, y + h * 0.5 - 0.15, 0, x + w / 2 + 0.22, y + h * 0.5 + 0.17, 0.035, RAIDC.plate, s);
    digits(put, n, x + w / 2, y + h * 0.5 - 0.1, 0.035, 0.22, [0.95, 0.62, 0.26]);
  }
  breakable(r, from, [x, y, z, x + w, y + h, z + d], c);
}
// a work lamp on a rod from a roof at h
function raidHang(r, x, z, y, h, o = {}) {
  r.box(x - 0.012, y + 0.2, z - 0.012, x + 0.012, h - 0.02, z + 0.012, BLACK, { kind: "rubber", solid: false });
  r.box(x - 0.1, y + 0.1, z - 0.1, x + 0.1, y + 0.24, z + 0.1, 15, SOFT);
  for (const [w, a, b] of [[0.32, 0.03, 0.1], [0.44, 0, 0.04]]) r.box(x - w, y + a, z - w, x + w, y + b, z + w, RAIDC.rust, { wear: 1, solid: false }); // prettier-ignore
  const face = r.box(x - 0.24, y - 0.015, z - 0.24, x + 0.24, y, z + 0.24, [1, 0.86, 0.66], { glow: 0.4, solid: false });
  return r.lamp(x, y - 0.05, z, { power: 28, reach: 12, cone: 156, fill: 0.36, face, c: [1, 0.64, 0.33], ...o });
}
// a wall from height v0 to v1, dark core and big plates, holes [[a, b, foot, top]] left open
function raidHigh(put, a, b, v0, v1, holes = [], seed = 1) {
  const cuts = [a, ...holes.flatMap(h => [h[0], h[1]]), b].sort((p, q) => p - q);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const p = cuts[i], q = cuts[i + 1], h = holes.find(g => p >= g[0] - 1e-6 && q <= g[1] + 1e-6); // prettier-ignore
    if (q - p < 0.01) continue;
    if (!h) put(p, v0, -0.2, q, v1, 0, DARK, { wear: 0.4 });
    else {
      if (h[2] > v0 + 0.01) put(p, v0, -0.2, q, h[2], 0, DARK, { wear: 0.4 });
      if (h[3] < v1 - 0.01) put(p, h[3], -0.2, q, v1, 0, DARK, { wear: 0.4 });
    }
  }
  const n = Math.max(1, Math.round((b - a) / 2.1)), m = Math.max(1, Math.round((v1 - v0) / 1.6)); // prettier-ignore
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const p = lerp(a, b, i / n) + 0.05, q = lerp(a, b, (i + 1) / n) - 0.05, u = lerp(v0, v1, j / m) + 0.05, v = lerp(v0, v1, (j + 1) / m) - 0.05, k = hash(seed + i * 3.1 + j * 7.7); // prettier-ignore
      if (holes.some(h => p < h[1] + 0.2 && q > h[0] - 0.2 && u < h[3] + 0.2 && v > h[2] - 0.2)) continue;
      (k < 0.14 && v < 5.5 ? HURT.gone : k < 0.3 ? HURT.patch : PANELS[k < 0.75 ? "plate" : "pressed"])(put, p, u, q, v, j ? [0.24, 0.24, 0.31] : [0.3, 0.29, 0.34], i + seed);
      if (k > 0.5) streaks(put, p + 0.5, v - 0.1, 0.5, 1.1);
    }
}
// an open way through two walls that stand back to back: a painted frame. ax 0: the walls run along x, at z; 2: along z, at x
function raidArch(r, ax, line, a, b, top, half = 0.27) {
  const box = (u0, v0, d0, u1, v1, d1, c, o) => (ax ? r.box(line + d0, v0, u0, line + d1, v1, u1, c, o) : r.box(u0, v0, line + d0, u1, v1, line + d1, c, o));
  for (const [p, q] of [[a - 0.02, a + 0.12], [b - 0.12, b + 0.02]]) box(p, 0, -half - 0.05, q, top, half + 0.05, 14, { wear: 1 }); // prettier-ignore
  box(a - 0.028, top - 0.14, -half - 0.06, b + 0.028, top + 0.02, half + 0.06, RAIDC.paint, { wear: 1, kind: "hazard" });
  box(a, -0.3, -half, b, 0.004, half, 15, { kind: "deck", wear: 1 });
}
// a rail along a catwalk: posts, a painted bar, a knee bar. From (x0, z0) to (x1, z1), its foot at y
function raidRail(r, x0, z0, x1, z1, y) {
  const l = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)), n = Math.max(1, Math.round(l / 1.6)); // prettier-ignore
  for (let i = 0; i <= n; i++) r.box(lerp(x0, x1, i / n) - 0.035, y - 0.1, lerp(z0, z1, i / n) - 0.035, lerp(x0, x1, i / n) + 0.035, y + 0.98, lerp(z0, z1, i / n) + 0.035, [0.36, 0.33, 0.34], { wear: 1 }); // prettier-ignore
  for (const [h, t, c] of [[0.96, 0.04, [0.56, 0.35, 0.15]], [0.48, 0.025, [0.36, 0.33, 0.34]]]) r.box(Math.min(x0, x1) - t, y + h, Math.min(z0, z1) - t, Math.max(x0, x1) + t, y + h + 0.06, Math.max(z0, z1) + t, c, { wear: 1 }); // prettier-ignore
}
// a stretch of catwalk, its top at y: a grating on two beams, legs down to the deck
function raidWalk(r, x0, z0, x1, z1, y, legs = []) {
  const o = { wear: 1 }, long = x1 - x0 > z1 - z0; // prettier-ignore
  r.box(x0, y - 0.06, z0, x1, y, z1, [0.31, 0.28, 0.29], { kind: "deck", wear: 1 });
  if (long) for (const z of [z0 + 0.03, z1 - 0.13]) r.box(x0, y - 0.24, z, x1, y - 0.06, z + 0.1, [0.32, 0.29, 0.32], o);
  else for (const x of [x0 + 0.03, x1 - 0.13]) r.box(x, y - 0.24, z0, x + 0.1, y - 0.06, z1, [0.32, 0.29, 0.32], o);
  for (const [x, z] of legs) (r.box(x - 0.08, 0, z - 0.08, x + 0.08, y - 0.07, z + 0.08, RAIDC.rib, o), r.box(x - 0.17, 0, z - 0.17, x + 0.17, 0.06, z + 0.17, 15, o));
}
// a shelf of confiscated things you cannot walk through, its back at z (side N: goods to the south)
function raidRack(r, side, line, a, b, seed) {
  const put = wallFace(r, side, line);
  put(a, 0, 0, b, 1.98, 0.03, [0.2, 0.2, 0.25], { wear: 1 });
  put(a + 0.06, 0.03, 0.04, b - 0.06, 0.1, 0.38, [0.2, 0.17, 0.16], { wear: 1, solid: false });
  put(a + 0.05, 0.16, 0.06, b - 0.05, 0.55, 0.36, hash(seed) > 0.5 ? RAIDC.old : RAIDC.blue, { wear: 1 });
  put(a + 0.05, 1.135, 0.06, b - 0.05, 1.3, 0.083, RAIDC.old, { wear: 1, noShadow: true, solid: true });
  goodsRack(put, a, b, seed, [[0.44, 0.27, 0.17], [0.27, 0.33, 0.36], [0.46, 0.4, 0.3], [0.3, 0.29, 0.34], [0.37, 0.22, 0.2]], { from: 0.03 }); // prettier-ignore
}
// the cab of the lift, the same in both places: dz further on in the docks. bay: the room outside there; intake: the one in the hold
function raidLift(r, movers, doors, dz, bay, intake) {
  const q = { bounds: r.bounds, name: "tally", box: (a, b, c, d, e, f, col, o) => r.box(a, b, c + dz, d, e || (bay ? 0.008 : 0), f + dz, col, o && o.pivot ? { ...o, pivot: [o.pivot[0], o.pivot[1], o.pivot[2] + dz] } : o), lamp: (x, y, z, o) => r.lamp(x, y, z + dz, o) }, // prettier-ignore
    c = { c: RAIDC.old, worn: 0.35 }, h = 2.5; // prettier-ignore
  deckAndRoof(q, -3.5, 14, -0.5, 17, h, { plate: 1.5, worn: 0.8, c: [0.28, 0.26, 0.28] });
  hullWall(q, "N", 14, -3.5, -0.5, h, [[-2.64, -1.36, 2.17]], { ...c, top: 2.21 });
  const s = hullWall(q, "S", 17, -3.5, -0.5, h, [], { ...c, plain: [[-3, -1]] });
  hullWall(q, "W", -3.5, 14, 17, h, [], { ...c, hurt: [[15.5, 1, "patch"]] });
  hullWall(q, "E", -0.5, 14, 17, h, [[14.86, 16.14, 2.17]], { ...c, top: 2.21 });
  ceilingLamp(q, -2, 15.5, h, { w: 0.9, d: 0.4, power: 6.5, reach: 6, fill: 0.36, c: [1, 0.62, 0.32], fail: "dip", failing: 0.35 });
  s(-3.3, 0.98, 0.075, -0.7, 1.02, 0.115, 13, { solid: false, wear: 1 });
  for (const x of [-3.2, -2, -0.8]) s(x - 0.02, 0.96, 0, x + 0.02, 1.0, 0.09, 15, SOFT);
  hazardStrip(q, -2.5, 14.04, -1.5, 14.3);
  const N = [r], E = [r]; // prettier-ignore
  doors.hut = slideDoor(bay ? [bay, r] : N, movers, -2, 13.75 + dz, { name: "hut", c: [0.74, 0.34, 0.16], bare: 15, main: 1 });
  doors.hold = slideDoorZ(intake ? [r, intake] : E, movers, -0.25, 15.5 + dz, { name: "hold", c: [0.33, 0.34, 0.37], bare: 14 });
}
// the hut round it on the quay, against the south wall (content/docks.js calls this)
const RAID_HUT = [-3.9, 17.7, 0.1, 21.4, -0.5, 2.9];
function raidHut(bay, room, movers, doors) {
  const o = { wear: 1 }, C = RAIDC; // prettier-ignore
  raidLift(room, movers, doors, 4, bay, null);
  const n = wallFace(bay, "S", 17.8), w = wallFace(bay, "E", -3.7), e = wallFace(bay, "W", -0.0); // prettier-ignore
  n(-3.96, 0, 0, -2.66, 2.8, 0.1, C.old, o), n(-1.34, 0, 0, 0.26, 2.8, 0.1, C.old, o), n(-2.66, 2.33, 0, -1.34, 2.8, 0.1, C.old, o);
  w(17.8, 0, 0, 21.9, 2.8, 0.26, C.old, o), e(17.8, 0, 0, 21.9, 2.8, 0.26, C.old, o);
  bay.box(-4.2, 2.78, 17.45, 0.5, 2.96, 21.95, C.plate, o);
  n(-4.1, 2.5, 0.1, 0.4, 2.7, 0.18, C.paint, { kind: "hazard", wear: 1, solid: false });
  for (const u of [-3.8, -2.95, -1.05, 0.1]) n(u - 0.06, 0, 0.1, u + 0.06, 2.5, 0.16, C.rib, { ...o, solid: false });
  wallLamp(n, -0.72, 2.1, { size: 1.5, power: 9, reach: 6, c: [1, 0.44, 0.16], fail: "stutter", failing: 0.4 });
  streaks(n, -3.3, 2.4, 0.6, 1.4, 0.1);
  bay.box(-2.6, 0, 16.9, -1.4, 0.006, 17.5, C.paint, { kind: "hazard", wear: 1, solid: false });
}

// ---------- the place ----------
addPlaceSteps("raid", function* () {
  const C = RAIDC, G = RAID_G, o = { wear: 1 }, soft = { wear: 1, solid: false }, movers = [], doors = {}, ticks = [], L = {}, // prettier-ignore
    room = (n, b, a = [0.082, 0.07, 0.092]) => new Room(n, b, a),
    hold = room("hold", [9.25, 5.75, 27.25, 20.65, -1, 7], [0.088, 0.078, 0.1]),
    intake = room("intake", [-0.25, 10.15, 9.25, 20.65, -1, 3.6]),
    crawl = room("crawl", [1, 7.65, 9.25, 10.15, -1, 2], [0.07, 0.056, 0.072]),
    store = room("store", [-0.25, -0.3, 9.25, 7.65, -1, 3.4]),
    cells = room("cells", [9.25, -0.3, 20.75, 5.75, -1, 2.6]),
    booth = room("booth", [9.25, 0.9, 17.4, 5.75, 2.6, 5.6]),
    bay = room("load", [27.25, 8, 32.8, 19, -1, 4], [0.045, 0.045, 0.068]),
    bunk = room("bunk", [20.7, 20.65, 25.3, 23.9, -1, 3]),
    lift = room("tally", [-3.8, 13.7, -0.25, 17.3, -0.5, 2.9]),
    rooms = [hold, lift, intake, crawl, store, cells, booth, bay, bunk];
  Object.assign(hold, { haze: 0.0034, cell: 5 });
  const link = (a, b) => (a.sees.push(b), b.sees.push(a));
  for (const r of [intake, crawl, cells, booth, bay, bunk]) link(hold, r);
  link(lift, intake), link(intake, crawl), link(crawl, store), link(store, cells);

  // ---- the lift ----
  raidLift(lift, movers, doors, 0, null, intake);
  yield;
  // ---- the intake: a low dirty hall where things are taken in ----
  {
    const h = 3.1, r = intake, W = { c: C.wall, worn: 0.34, mix: 0.35 }; // prettier-ignore
    deckAndRoof(r, 0, 10.4, 9, 20.4, h, { worn: 0.9, plate: 1.3, gone: [[5.2, 12]], hang: [[2.2, 18.6]] });
    yield;
    const w = hullWall(r, "W", 0, 10.4, 20.4, h, [[14.86, 16.14, 2.17]], { ...W, plain: [[16.4, 18.6]] }),
      n = hullWall(r, "N", 10.4, 0, 9, h, [[1.4, 2.6, 1.22]], { ...W, plain: [[0, 1.4], [2.6, 4]] });
    yield;
    const s = hullWall(r, "S", 20.4, 0, 9, h, [], { ...W, plain: [[1.4, 4.6]], hurt: [[6.4, 1, "gone"]] });
    hullWall(r, "E", 9, 10.4, 20.4, h, [[12.6, 14.6, 2.5]], { ...W, top: 2.55 });
    yield;
    for (const x of [3, 6]) roofBeam(r, x, 10.4, 20.4, h);
    wallRib(n, 5.2, h, { dark: true }), wallRib(s, 5.2, h, { dark: true });
    pipeRun(r, [[0, 2.72, 11.1], [9, 2.72, 11.1]], 0.12, C.rust, { joints: 2.1 });
    pipeRun(r, [[0, 2.8, 11.5], [9, 2.8, 11.5]], 0.07, STEEL, { joints: 2.7 });
    // the counter across the middle, his lamp over it, crates taken today
    r.box(5.0, 0, 16.6, 5.55, 1.0, 19.2, C.old, o), r.box(4.92, 1.0, 16.5, 5.65, 1.06, 19.3, [0.4, 0.3, 0.22], o);
    for (let z = 16.8; z < 19; z += 0.6) r.box(4.97, 0.12, z, 5.0, 0.88, z + 0.42, C.plate, soft);
    modelAt(r, "tray", 5.3, 1.06, 17.1, "W"), modelAt(r, "mug", 5.3, 1.06, 18.7, "W"), modelAt(r, "cells", 5.32, 1.06, 17.9, "W", { solid: false });
    L.desk = raidHang(r, 5.4, 17.8, 2.15, h, { power: 13, reach: 7.5, cone: 150 });
    L.gate = wallLamp(w, 14.4, 2.35, { size: 1.3, power: 6, reach: 5.6, c: [1, 0.42, 0.16] });
    L.arch = ceilingLamp(r, 7.7, 13.2, h, { w: 1, d: 0.36, power: 9, reach: 7, fail: "stutter", failing: 0.45, c: [1, 0.66, 0.34] });
    raidCrate(r, 2.6, 12.9, 1.3, 1.0, 1.05, C.teal);
    raidCrate(r, 3.95, 12.5, 1.1, 1.2, 1.35, C.rust);
    raidCrate(r, 0.35, 18.7, 1.1, 1.2, 1.0, C.sand);
    raidCrate(r, 0.4, 18.75, 0.8, 0.8, 0.7, C.blue, 1.0);
    raidCrate(r, 6.4, 19.0, 1.5, 1.1, 1.0, C.blue), raidCrate(r, 7.7, 17.4, 1.0, 1.0, 0.9, C.sand);
    modelAt(r, "packCrate", 3.3, 1.05, 13.25, "N", { solid: false });
    floorPatch(r, 2.9, 15.6, 4.0, 16.7), puddle(r, 1.6, 11.6, 1.2, 0.8), tapedCable(r, 0.3, 17.6, 4.9, 17.6);
    // the speaking box by the door, and the rail with their coats
    w(16.78, 1.12, 0.045, 17.12, 1.66, 0.13, [0.32, 0.34, 0.38], soft);
    for (let i = 0; i < 5; i++) w(16.83, 1.42 + i * 0.04, 0.13, 17.07, 1.44 + i * 0.04, 0.138, BLACK, SOFT);
    w(16.92, 1.2, 0.13, 16.99, 1.27, 0.15, [1, 0.5, 0.2], { glow: 0.08, solid: false, lampless: true });
    w(16.94, 1.66, 0.045, 16.97, 2.2, 0.08, 15, SOFT);
    s(1.5, 1.72, 0.045, 4.5, 1.8, 0.09, [0.36, 0.25, 0.17], soft);
    for (let i = 0; i < 5; i++) s(1.75 + i * 0.6, 1.66, 0.09, 1.79 + i * 0.6, 1.72, 0.17, RIM, SOFT);
    const coat = new Mover("coat", r, [2.97, 0, 20.4]);
    for (const [m, u, c] of [[r, 2.35, [0.2, 0.19, 0.22]], [coat, 0, [0.3, 0.19, 0.13]], [r, 4.17, [0.23, 0.22, 0.22]]]) { // prettier-ignore
      const z = m === r ? 20.4 : 0, b = (x0, y0, d0, x1, y1, d1, col) => m.box(u + x0, y0, z - d0, u + x1, y1, z - d1, col, { kind: "cloth", solid: false }); // prettier-ignore
      b(-0.2, 0.72, 0.07, 0.2, 1.62, 0.17, c), b(-0.23, 0.95, 0.08, -0.16, 1.55, 0.19, c), b(0.16, 0.9, 0.08, 0.23, 1.55, 0.19, c), b(-0.1, 1.6, 0.08, 0.1, 1.7, 0.18, c);
      b(-0.205, 1.18, 0.06, 0.205, 1.25, 0.178, C.paint), b(-0.012, 0.74, 0.17, 0.012, 1.58, 0.176, c.map(v => v * 0.55));
    }
    movers.push(coat), (L.coat = coat);
    // the grate of the crawlway
    const g = new Mover("grate", r, [2, 0, 10.4]);
    for (const [a, b, c, d] of [[-0.62, 0.02, 0.62, 0.1], [-0.62, 1.12, 0.62, 1.2], [-0.62, 0.1, -0.54, 1.12], [0.54, 0.1, 0.62, 1.12]]) g.box(a, b, 0.0, c, d, 0.05, C.plate, o); // prettier-ignore
    for (let x = -0.45; x < 0.5; x += 0.15) g.box(x - 0.02, 0.1, 0.012, x + 0.02, 1.12, 0.04, WORN, o);
    movers.push(g), (L.grate = g);
  }
  yield;
  // ---- the crawlway: 1.22 high, a branch to the east ----
  {
    const r = crawl, c = [0.23, 0.22, 0.25], T = 1.22; // prettier-ignore
    for (const [x0, z0, x1, z1] of [[1.4, 7.35, 2.6, 10.45], [2.6, 8.3, 9.55, 9.5]]) (r.box(x0, -0.3, z0, x1, 0, z1, c, { kind: "deck", wear: 1 }), r.box(x0, T + 0.004, z0, x1, T + 0.2, z1, c, o)); // prettier-ignore
    r.box(1.2, -0.1, 7.6, 1.4, T + 0.1, 10.2, c, o), r.box(2.6, -0.1, 9.5, 9.3, T + 0.1, 9.7, c, o), r.box(2.6, -0.1, 8.1, 9.3, T + 0.1, 8.3, c, o);
    r.box(2.6, -0.1, 7.6, 2.8, T + 0.1, 8.1, c, o), r.box(2.6, -0.1, 9.7, 2.8, T + 0.1, 10.2, c, o);
    for (let x = 3.2; x < 9; x += 1.2) for (const z of [8.3, 9.46]) r.box(x, 0, z, x + 0.08, T, z + 0.04, C.rib, soft); // prettier-ignore
    for (const z of [8, 9.8]) for (const x of [1.4, 2.56]) r.box(x, 0, z, x + 0.04, T, z + 0.08, C.rib, soft);
    pipe(r, [2.6, 1.1, 8.38], [9.5, 1.1, 8.38], 0.05, C.rust, { joints: 1.4 });
    const f = r.box(5.4, 1.17, 8.8, 5.7, 1.215, 9.0, [1, 0.5, 0.2], { glow: 0.12, solid: false });
    r.lamp(5.55, 1.13, 8.9, { power: 3.2, reach: 5, c: [1, 0.45, 0.16], cone: 178, face: f, fill: 0.8, shadow: false });
    // the grille at its north end, and the one under the catwalk
    for (const [n, x, z, ax] of [["grille1", 2, 7.4, 0], ["grille2", 9.5, 8.9, 1]]) { // prettier-ignore
      const g = new Mover(n, r, [x, 0, z]), b = (u0, v0, d0, u1, v1, d1, col) => (ax ? g.box(d0, v0, u0, d1, v1, u1, col, o) : g.box(u0, v0, d0, u1, v1, d1, col, o)); // prettier-ignore
      b(-0.6, 0, -0.03, 0.6, 0.08, 0.03, C.plate), b(-0.6, 1.14, -0.03, 0.6, 1.22, 0.03, C.plate);
      for (let u = -0.58; u < 0.6; u += 0.165) b(u - 0.02, 0.08, -0.015, u + 0.02, 1.14, 0.015, WORN);
      movers.push(g), (L[n] = g);
    }
  }
  yield;
  // ---- the store: racks in rows, one cold lamp, one warm ----
  {
    const h = 3.0, r = store, W = { c: [0.31, 0.31, 0.36], worn: 0.28, mix: 0.3 }; // prettier-ignore
    deckAndRoof(r, 0, 0, 9, 7.4, h, { worn: 0.8, plate: 1.25, gone: [[7.4, 5]] });
    yield;
    const n = hullWall(r, "N", 0, 0, 9, h, [], { ...W, plain: [[2, 9]] }), w = hullWall(r, "W", 0, 0, 7.4, h, [], W); // prettier-ignore
    hullWall(r, "S", 7.4, 0, 9, h, [[1.4, 2.6, 1.22]], W);
    hullWall(r, "E", 9, 0, 7.4, h, [[1.0, 2.2, 1.22], [3.56, 4.84, 2.17]], { ...W, top: 2.21 });
    yield;
    raidRack(r, "N", 2.35, 1.5, 5.6, 3), raidRack(r, "S", 2.32, 1.5, 5.6, 8), raidRack(r, "N", 4.95, 2.9, 7.2, 5), raidRack(r, "S", 4.92, 2.9, 7.2, 12);
    yield;
    goodsRack(w, 3.2, 6.2, 9, [C.rust, C.teal, C.sand, C.blue]);
    // the key board: rows of hooks, most empty; a tag with a 4 on one
    n(6.6, 1.05, 0.045, 8.2, 1.95, 0.08, [0.3, 0.21, 0.15], soft), panelFrame(n, 6.55, 1.0, 8.25, 2.0, 0.05, 0.1, C.plate);
    for (let i = 0; i < 24; i++) { const u = 6.78 + (i % 8) * 0.18, v = 1.78 - Math.floor(i / 8) * 0.27; n(u - 0.01, v, 0.08, u + 0.01, v + 0.02, 0.115, RIM, SOFT); if (hash(i * 3.3) > 0.55 && i !== 12) (n(u - 0.03, v - 0.1, 0.085, u + 0.03, v - 0.01, 0.1, [C.paint, STEEL, C.teal][i % 3], SOFT), n(u - 0.008, v - 0.17, 0.085, u + 0.008, v - 0.1, 0.097, WORN, SOFT)); } // prettier-ignore
    const key = new Mover("key", r, [7.5, 1.51, 0.1]);
    key.box(-0.045, -0.12, -0.01, 0.045, 0.0, 0.006, [0.78, 0.5, 0.18], soft), key.box(-0.01, -0.2, -0.008, 0.01, -0.12, 0.004, [0.6, 0.58, 0.56], soft), key.box(0.01, -0.19, -0.008, 0.028, -0.17, 0.004, [0.6, 0.58, 0.56], soft);
    digits((a, b, c, d, e, f, col, q) => key.box(a, b, c, d, e, f, col, q), 4, 0, -0.1, 0.006, 0.075, [0.12, 0.09, 0.08]);
    movers.push(key), (L.key = key);
    raidCrate(r, 0.5, 0.35, 0.85, 0.75, 0.62, C.teal, 0, 31), raidCrate(r, 0.35, 1.45, 0.9, 0.9, 0.9, C.rust), raidCrate(r, 7.6, 6.1, 1.0, 1.0, 1.1, C.sand), raidCrate(r, 3.0, 6.3, 1.1, 0.8, 0.8, C.blue);
    L.store = shopLamp(r, 7.4, 1.5, 2.3, h, { c: [1, 0.7, 0.4], power: 11, reach: 7 });
    L.cold = tubeLamp(w, 2, 2.4, 1.1, { power: 6, reach: 6, c: [0.55, 0.8, 0.95], fail: "stutter", failing: 0.6 });
    L.storeS = ceilingLamp(r, 6, 6.2, h, { w: 0.7, d: 0.3, power: 6, reach: 6, c: [1, 0.55, 0.26] });
    // something in the gap between the two crates breathes light (js/45-ties.js: the Echo lies there)
    L.echo = r.lamp(1.42, 0.34, 1.12, { c: [0.4, 0.82, 1], power: 1.5, reach: 2.4, cone: 360, fill: 0.5, lampless: true });
    puddle(r, 4.6, 6.6, 1.2, 0.6), dampStain(r, 4.6, 6.3, 1.4, 1, h - 0.04);
  }
  doors.store = slideDoorZ([store, cells], movers, 9.25, 4.2, { name: "store", c: [0.4, 0.38, 0.4], bare: 16 });
  // the loose plate between the store and the cell
  {
    const g = new Mover("plate", store, [9.25, 0, 1.6]);
    g.box(-0.22, 0.0, -0.6, 0.0, 1.2, 0.6, [0.36, 0.25, 0.18], o);
    for (const [y, z] of [[0.08, -0.52], [0.08, 0.46], [1.06, -0.52], [1.06, 0.46]]) g.box(-0.24, y, z, -0.22, y + 0.06, z + 0.06, RIM, SOFT);
    movers.push(g), (L.plate = g);
    store.box(9, -0.3, 1.0, 9.5, 0, 2.2, C.plate, { kind: "deck", wear: 1 });
  }
  yield;
  // ---- the cells: low, along the north wall two cages; the leader's table ----
  {
    const h = 2.45, r = cells, W = { c: [0.33, 0.3, 0.33], worn: 0.32, mix: 0.3 }; // prettier-ignore
    deckAndRoof(r, 9.505, 0, 20.495, 5.485, h, { worn: 0.95, plate: 1.4, hang: [[14, 4]] });
    yield;
    const n = hullWall(r, "N", 0, 9.5, 20.5, h, [], { ...W, plain: [[17, 20.5]] }), s = hullWall(r, "S", 5.5, 9.5, 20.5, h, [[18.2, 20.2, 2.3]], { ...W, top: 2.33 }); // prettier-ignore
    hullWall(r, "W", 9.5, 0, 5.5, h, [[1.0, 2.2, 1.22], [3.56, 4.84, 2.17]], { ...W, top: 2.21 }), hullWall(r, "E", 20.5, 0, 5.5, h, [], W);
    ceilingLamp(r, 11.4, 1.5, h, { w: 0.34, d: 0.34, power: 5, reach: 4.2, c: [1, 0.62, 0.3] }); // over the prisoner
    yield;
    // cage bars along z 2.9 with a gate each, a wall of plate between them
    const bars = (x0, x1, z) => { r.box(x0, 0, z - 0.05, x1, 0.08, z + 0.05, C.rib, o), r.box(x0, h - 0.14, z - 0.05, x1, h, z + 0.05, C.rib, o), r.box(x0, 1.1, z - 0.03, x1, 1.16, z + 0.03, C.rib, o); for (let x = x0 + 0.06; x < x1; x += 0.13) r.box(x - 0.014, 0.08, z - 0.014, x + 0.014, h - 0.14, z + 0.014, WORN, o); }; // prettier-ignore
    bars(9.5, 11.2, 2.9), bars(12.1, 14.9, 2.9), bars(15.8, 16.7, 2.9), r.box(11.2, 2.05, 2.86, 12.1, h, 2.94, C.rib, o), r.box(14.9, 2.05, 2.86, 15.8, h, 2.94, C.rib, o);
    r.box(13.0, 0, 0, 13.1, h, 2.935, C.old, o), r.box(16.7, 0, 0, 16.8, h, 2.935, C.old, o);
    for (const [k, x, open] of [["cell", 11.65, 0], ["cage", 15.35, 1]]) { // prettier-ignore
      const d = new Mover(k, r, [x, 0, 2.98]);
      for (const [a, b, c, e] of [[-0.46, 0.02, 0.46, 0.1], [-0.46, 1.96, 0.46, 2.04], [-0.46, 0.1, -0.4, 1.96], [0.4, 0.1, 0.46, 1.96], [-0.4, 1.0, 0.4, 1.06]]) d.box(a, b, -0.03, c, e, 0.03, [0.5, 0.29, 0.15], o); // prettier-ignore
      for (let q = -0.3; q < 0.35; q += 0.15) d.box(q - 0.013, 0.1, -0.013, q + 0.013, 1.96, 0.013, WORN, o);
      d.box(0.28, 0.98, 0.03, 0.44, 1.16, 0.07, STEEL, o);
      Object.assign(d, { shut: x, open, want: open, locked: !open, wide: 0.86, n: 0 }), (d.tick = dt => doorTick(d, dt)), d.tick(0);
      movers.push(d), (doors[k] = d);
    }
    for (const x of [9.7, 14]) (r.box(x, 0.38, 0.1, x + 1.75, 0.44, 0.75, [0.33, 0.24, 0.17], o), r.box(x + 0.05, 0, 0.14, x + 0.12, 0.38, 0.7, C.rib, o), r.box(x + 1.62, 0, 0.14, x + 1.7, 0.38, 0.7, C.rib, o), r.box(x + 0.06, 0.44, 0.14, x + 1.6, 0.5, 0.72, x < 11 ? CLOTHS.rust : CLOTHS.grey, { kind: "cloth", solid: false })); // prettier-ignore
    modelAt(r, "bucket", 12.7, 0, 0.3, "N"), modelAt(r, "bucket", 16.3, 0, 0.35, "N");
    // the table with the tally on it
    r.box(17.4, 0.72, 0.5, 19.6, 0.78, 1.5, [0.36, 0.25, 0.17], o);
    for (const x of [17.46, 19.46]) for (const z of [0.56, 1.36]) r.box(x, 0, z, x + 0.08, 0.72, z + 0.08, C.rib, o);
    modelAt(r, "tray", 17.8, 0.78, 0.8, "N", { solid: false }), modelAt(r, "bottle", 19.3, 0.78, 0.8, "N", { solid: false }), modelAt(r, "cells", 18.9, 0.78, 0.7, "N", { solid: false });
    for (let i = 0; i < 4; i++) r.box(18.15 + i * 0.14, 0.78, 0.75 + 0.05 * hash(i), 18.26 + i * 0.14, 0.786 + i * 0.004, 1.02, PAPER, { kind: "cloth", solid: false });
    const ring = new Mover("ring", r, [18.5, 0.79, 1.25]);
    ring.box(-0.05, 0, -0.05, 0.05, 0.01, -0.03, RIM, SOFT), ring.box(-0.05, 0, 0.03, 0.05, 0.01, 0.05, RIM, SOFT), ring.box(-0.05, 0, -0.03, -0.03, 0.01, 0.03, RIM, SOFT), ring.box(0.03, 0, -0.03, 0.05, 0.01, 0.03, RIM, SOFT), ring.box(0.05, 0, -0.012, 0.17, 0.008, 0.006, WORN, SOFT), ring.box(0.04, 0.002, 0.02, 0.15, 0.01, 0.036, WORN, SOFT);
    movers.push(ring), (L.ring = ring);
    for (let i = 0; i < 3; i++) paperSheet(n, 17.9 + i * 0.5, 1.6 + 0.06 * (i % 2), 0.34, 0.44, 5 + i * 3);
    L.table = shopLamp(r, 18.5, 1.0, 1.85, h, { c: [1, 0.68, 0.36], power: 10, reach: 7 });
    L.cell = ceilingLamp(r, 11.3, 4.2, h, { w: 0.8, d: 0.3, power: 8, reach: 6.5, c: [1, 0.55, 0.25], fail: "start", failing: 0.4 });
    ceilingLamp(r, 15.6, 4.3, h, { w: 0.8, d: 0.3, dead: true });
    L.cage = wallLamp(s, 13.4, 1.95, { size: 1.3, power: 7, reach: 6, c: [1, 0.4, 0.15] });
  }
  yield;
  // ---- the hold ----
  const H = 6.4;
  {
    const r = hold;
    deckAndRoof(r, 9.5, 6, 27, 20.4, H, { worn: 0.9, plate: 1.4, gone: [[17, 13], [22, 9]], hang: [[13, 16]] });
    yield;
    const W = { c: C.wall, worn: 0.36, mix: 0.3, plate: 1.6 },
      n = hullWall(r, "N", 6, 9.5, 27, 2.75, [[18.2, 20.2, 2.3]], { ...W, top: 2.33 }),
      s = hullWall(r, "S", 20.4, 9.5, 27, 2.75, [[22.36, 23.64, 2.17]], { ...W, top: 2.21, plain: [[12.6, 14.6], [22, 26]] });
    yield;
    const w = hullWall(r, "W", 9.5, 6, 20.4, 2.75, [[8.3, 9.5, 1.22], [12.6, 14.6, 2.5]], { ...W, top: 2.55 }),
      e = hullWall(r, "E", 27, 6, 11.4, 2.75, [], W);
    yield;
    hullWall(r, "E", 27, 15.6, 20.4, 2.75, [], W);
    raidHigh(n, 9.5, 27, 2.75, H, [[10.86, 12.14, G - 0.05, G + 2.17], [12.9, 16.5, G + 0.95, G + 2.05]], 3);
    raidHigh(s, 9.5, 27, 2.75, H, [], 11);
    yield;
    raidHigh(w, 6, 20.4, 2.75, H, [], 23), raidHigh(e, 6, 20.4, 2.75, H, [[11.4, 15.6, 2.7, 3.02]], 31);
    for (let x = 12.4; x < 27; x += 4.6) (wallRib(s, x, H, { dark: hash(x) < 0.4 }), roofBeam(r, x, 6, 20.4, H));
    r.box(9.5, H - 0.44, 13.1, 27, H - 0.23, 13.3, [0.21, 0.22, 0.3], soft), r.box(9.5, H - 0.48, 13.02, 27, H - 0.44, 13.38, C.rib, soft);
    for (const [x, a] of [[12.5, 0.9], [17.1, 0.6], [21.7, 1]]) wireLoop(r, x, H - 0.24, 13.4, 20.3, a, BLACK); // prettier-ignore
    yield;
    // the way in from the intake, the cells, the loading door's frame
    raidArch(intake, 2, 9.25, 12.6, 14.6, 2.5), raidArch(cells, 0, 5.75, 18.2, 20.2, 2.3);
    for (const z of [11.4, 15.6]) r.box(26.86, 0, z - 0.16, 27.193, 3.06, z + 0.16, C.paint, { wear: 1, kind: "hazard" });
    r.box(26.87, 2.96, 11.2, 27.187, 3.24, 15.8, C.plate, o);
    r.box(27, -0.3, 11.4, 27.5, 0.003, 15.6, C.plate, { kind: "deck", wear: 1 });
    const leaf = new Mover("loadleaf", r, [27.25, 0, 13.5]);
    leaf.box(-0.045, 0.01, -2.1, 0.045, 3.0, 2.1, C.rust, o);
    for (let i = 0; i < 7; i++) leaf.box(-0.052, 0.1 + i * 0.42, -2.08, 0.052, 0.17 + i * 0.42, 2.08, C.plate, soft);
    leaf.box(-0.053, 0.01, -2.09, 0.053, 0.1, 2.09, C.paint, { wear: 1, kind: "hazard", solid: false });
    Object.assign(leaf, { up: 0, go: 0 }), movers.push(leaf), (L.leaf = leaf);
    // catwalk: west, north, east; the stair in the south-west
    raidWalk(r, 9.6, 6.1, 11.1, 16.2, G, [[11, 11.8], [11, 16.1]]), raidWalk(r, 11.1, 6.1, 26.9, 7.6, G, [[14.6, 7.5], [17.8, 7.5], [21, 7.5]]), raidWalk(r, 25.4, 7.6, 26.9, 10.8, G, [[25.5, 7.7], [25.5, 10.7], [26.8, 10.7]]);
    raidRail(r, 11.05, 7.6, 11.05, 16.15, G), raidRail(r, 11.1, 7.55, 25.4, 7.55, G), raidRail(r, 25.45, 7.6, 25.45, 9.7, G);
    for (let i = 0; i < 11; i++) { const y = (G / 11) * (i + 1), z = 19.55 - i * 0.305; r.box(9.75, y - 0.07, z - 0.33, 10.95, y - (i === 10 ? 0.004 : 0), z, [0.3, 0.28, 0.31], { wear: 1, kind: "deck" }), r.box(9.755, y - G / 11, z - 0.02, 10.945, y - 0.07, z - 0.004, [0.2, 0.19, 0.22], o); } // prettier-ignore
    for (const x of [9.72, 10.93]) for (let i = 0; i < 11; i++) { const y = (G / 11) * (i + 1), z = 19.55 - i * 0.305; r.box(x, 0, z - 0.305, x + 0.05, y - 0.02, z, [0.24, 0.23, 0.27], o); if (x > 10) i % 3 === 0 && r.box(x + 0.005, y - 0.05, z - 0.2, x + 0.045, y + 0.92, z - 0.16, C.rib, o); } // prettier-ignore
    { const a = Math.atan2(G, 3.355), l = Math.hypot(G, 3.355) / 2, m = [10.955, G / 2 + 1.02, 17.9]; r.box(m[0] - 0.03, m[1] - 0.03, m[2] - l, m[0] + 0.03, m[1] + 0.03, m[2] + l, [0.56, 0.35, 0.15], { ...soft, turn: [a, 0, 0] }); } // (it leans with the steps) // prettier-ignore
    yield;
    // the cargo: low ones to hide behind and leap on, tall ones that cut the hall into ways
    for (const [x, z, w, d, h, c, y, n] of [
      [12.9, 11.6, 1.2, 2.4, 1.05, C.teal], [15.6, 9.4, 2.4, 1.2, 2.3, C.rust], [18.1, 9.6, 1.1, 1.0, 1.0, C.sand],
      [16.6, 14.0, 2.5, 1.3, 1.1, C.blue], [17.3, 14.1, 1.1, 1.1, 0.95, C.old, 1.1], [20.9, 11.2, 1.3, 2.4, 2.3, C.teal, 0, 8], [12.6, 15.6, 1.2, 1.2, 1.0, C.sand],
      [21.4, 16.7, 2.4, 1.1, 1.05, C.rust], [24.6, 17.6, 1.6, 1.6, 2.2, C.blue], [24.0, 8.5, 1.0, 1.4, 1.0, C.sand], [17.2, 18.3, 1.3, 1.3, 1.0, C.rust], [18.6, 18.6, 1.0, 1.0, 1.9, C.teal],
    ]) raidCrate(r, x, z, w, d, h, c, y, n); // prettier-ignore
    for (const [x, z] of [[15.1, 16.6], [23.5, 13.2]]) pressureColumn(r, x, z, H, C.wall); // prettier-ignore
    yield;
    // a hook on a chain from the rail; the steam mains low along the south wall, the wheel that feeds them
    for (let y = 3.5, i = 0; y < H - 0.5; y += 0.14, i++) r.box(19.4 - 0.03 + 0.012 * (i % 2), y, 13.2 - 0.012, 19.4 + 0.03 - 0.012 * (i % 2), y + 0.15, 13.2 + 0.012, C.rib, soft);
    r.box(19.24, 3.25, 13.1, 19.56, 3.55, 13.3, C.paint, soft), r.box(19.36, 2.87, 13.165, 19.436, 3.25, 13.235, WORN, soft), r.box(19.2, 2.78, 13.16, 19.44, 2.87, 13.24, WORN, soft), r.box(19.2, 2.86, 13.16, 19.27, 3.0, 13.24, WORN, soft);
    pipeRun(r, [[9.5, 3.4, 20.0], [27, 3.4, 20.0]], 0.2, C.rust, { joints: 2.3 }), pipeRun(r, [[9.5, 3.95, 20.15], [27, 3.95, 20.15]], 0.11, STEEL, { joints: 3 });
    pipeRun(r, [[11.6, 5.4, 6], [11.6, 5.4, 20.4]], 0.14, C.teal, { joints: 2.4 });
    valvePipe(s, 13.6, 3.3, { r: 0.07, c: C.rust });
    s(13.96, 1.35, 0.045, 14.3, 1.69, 0.12, C.plate, soft), s(14.0, 1.39, 0.12, 14.26, 1.65, 0.126, PAPER, soft);
    const needle = new Mover("needle", r, [14.13, 1.52, 20.27]);
    needle.box(-0.008, -0.01, -0.004, 0.008, 0.1, 0.004, [0.6, 0.16, 0.1], SOFT), Object.assign(needle, { mat: matMove(14.13, 1.52, 20.27) }), movers.push(needle), (L.needle = needle);
    for (const [x, z] of [[14.6, 13.6], [20, 15.6], [23.4, 11.6], [12.2, 18.8], [22.6, 8.9], [15.6, 17.5]]) (floorGrate(r, x - 0.6, z - 0.4, x + 0.6, z + 0.4), pipe(r, [x - 0.8, 0.07, z + 0.52], [x + 0.8, 0.07, z + 0.52], 0.07, C.rust, {})); // prettier-ignore
    puddle(r, 19.6, 17.2, 1.6, 1.0), puddle(r, 14.8, 11.3, 1.0, 0.8), floorPatch(r, 23, 14.2, 24.2, 15.6), floorPatch(r, 11.6, 10.0, 12.5, 11.2, [0.3, 0.29, 0.33]), tapedCable(r, 15, 19.9, 25, 19.9);
    hazardStrip(r, 24.6, 11.5, 24.8, 15.5), hazardStrip(r, 11.4, 12.7, 11.55, 14.5);
    yield;
    // lamps. A switch box under the catwalk puts out the two in the west
    L.a = raidHang(r, 14.2, 12.4, 3.9, H, { power: 30 }), (L.b = raidHang(r, 19.8, 16.4, 3.9, H, { power: 30 })), (L.c = raidHang(r, 23.6, 11.9, 4.1, H, { power: 26, fail: "stutter", failing: 0.4 }));
    L.d = wallLamp(s, 11.6, 2.45, { size: 1.6, power: 10, reach: 7.5, c: [1, 0.4, 0.16] }), (L.e = wallLamp(s, 25.4, 2.45, { size: 1.6, power: 12, reach: 8.5, c: [1, 0.42, 0.17] }));
    L.f = wallLamp(n, 21.4, 2.1, { size: 1.4, power: 8, reach: 6.5, c: [1, 0.5, 0.2] }), (L.g = wallLamp(n, 24.6, G + 2.2, { size: 1.5, power: 11, reach: 8, c: [1, 0.5, 0.2] })), (L.h = wallLamp(w, 11, G + 2.2, { size: 1.5, power: 11, reach: 8, c: [1, 0.46, 0.18] }));
    fuseBox(n, 16.9, 1.2, 2.7, { open: true }), hoseCase(e, 17.2, 1.1);
    // the alarm: two lamps that turn from dark to hot
    L.red = [[12.2, w, 5.3], [18, e, 4.9]].map(([u, p, v]) => wallLamp(p, u, v, { size: 2.2, power: 26, reach: 13, c: [1, 0.2, 0.07], glow: 0.05, shadow: false, on: 0 }));
    // two boxes with bandage and glue: they mend you once each
    for (const [p, u, v] of [[s, 16.2, 1.15], [wallFace(intake, "S", 20.4), 8.2, 1.2]]) (p(u - 0.24, v, 0.045, u + 0.24, v + 0.36, 0.2, [0.62, 0.57, 0.48], soft), p(u - 0.05, v + 0.07, 0.2, u + 0.05, v + 0.29, 0.206, [0.72, 0.24, 0.12], SOFT), p(u - 0.13, v + 0.14, 0.2, u + 0.13, v + 0.22, 0.207, [0.72, 0.24, 0.12], SOFT)); // prettier-ignore
  }
  yield;
  // ---- the booth over the cells: windows on the hold, a desk of levers ----
  {
    const r = raidUp(booth, G), h = 2.45, W = { c: [0.37, 0.31, 0.27], worn: 0.2, mix: 0.25 }; // prettier-ignore
    deckAndRoof(r, 10, 1.2, 17, 5.49, h, { worn: 0.8, plate: 1.2, c: [0.3, 0.26, 0.25] });
    yield;
    const n = hullWall(r, "N", 1.2, 10, 17, h, [], W), s = hullWall(r, "S", 5.5, 10, 17, h, [[10.86, 12.14, 2.17], [12.9, 16.5, 2.05, 0.95]], { ...W, top: 2.21 }); // prettier-ignore
    hullWall(r, "W", 10, 1.2, 5.5, h, [], W), hullWall(r, "E", 17, 1.2, 5.5, h, [], W);
    for (const x of [12.91, 14.1, 15.3, 16.43]) r.box(x, 0.94, 5.46, x + 0.06, 2.06, 6.04, C.rib, o);
    r.box(12.8, 0.87, 5.44, 16.6, 0.957, 6.1, C.plate, soft), r.box(12.8, 2.043, 5.44, 16.6, 2.13, 6.1, C.plate, soft);
    // desk with levers and small lights under the windows
    r.box(12.9, 0, 4.72, 16.5, 0.8, 5.4, C.old, o), r.box(12.85, 0.8, 4.66, 16.55, 0.86, 5.42, [0.4, 0.3, 0.22], o);
    r.box(13.3, 0.86, 5.0, 15.6, 0.98, 5.38, C.plate, o);
    for (let i = 0; i < 14; i++) r.box(13.42 + i * 0.15, 0.98, 5.26, 13.48 + i * 0.15, 0.992, 5.32, hash(i * 5) > 0.45 ? [1, 0.55, 0.2] : [0.3, 0.55, 0.55], { glow: 0.06, lampless: true, solid: false });
    for (const [k, x] of [["lev1", 13.7], ["lev2", 14.5], ["lev3", 15.3]]) { const m = new Mover(k, booth, [x, G + 0.98, 5.12]); m.box(-0.012, -0.02, -0.012, 0.012, 0.16, 0.012, WORN, SOFT), m.box(-0.03, 0.15, -0.025, 0.03, 0.2, 0.025, k === "lev1" ? [0.7, 0.26, 0.12] : C.paint, SOFT), movers.push(m), (L[k] = m); } // prettier-ignore
    modelAt(r, "mug", 16.2, 0.855, 5.1, "N", { solid: false }), modelAt(r, "radio", 13.12, 0.85, 5.2, "S", { solid: false }), modelAt(r, "stool", 14.1, 0, 3.9, "S");
    r.box(10.2, 0, 1.3, 11.8, 0.42, 2.0, [0.3, 0.24, 0.2], o), r.box(10.24, 0.42, 1.34, 11.76, 0.52, 1.96, CLOTHS.moss, { kind: "cloth", solid: false });
    goodsRack(n, 13, 15.6, 14, [PAPER, C.sand, C.old], { tall: true });
    for (let i = 0; i < 4; i++) paperSheet(n, 12.1 + (i % 2) * 0.42, 1.3 + Math.floor(i / 2) * 0.5, 0.32, 0.42, 21 + i);
    L.booth = shopLamp(r, 14.4, 3.6, 1.85, h, { c: [1, 0.7, 0.4], power: 10, reach: 7 });
    doors.booth = slideDoor([raidUp(booth, G), raidUp(hold, G)], movers, 11.5, 5.75, { name: "booth", c: [0.72, 0.35, 0.17], bare: 12 });
    doors.booth.at[1] = G;
    doors.booth.room = hold;
  }
  yield;
  // ---- the bay behind the loading door, and the bunk room ----
  {
    const r = bay, W = { c: C.wall, worn: 0.3, plate: 1.7 }; // prettier-ignore
    deckAndRoof(r, 27.5, 8.5, 32.5, 18.5, 3.6, { plate: 1.6 });
    hullWall(r, "N", 8.5, 27.5, 32.5, 3.6, [], W), hullWall(r, "S", 18.5, 27.5, 32.5, 3.6, [], W), hullWall(r, "E", 32.5, 8.5, 18.5, 3.6, [], W);
    yield;
    hullWall(r, "W", 27.5, 8.5, 18.5, 3.6, [[11.4, 15.6, 3.0]], { ...W, top: 3.05 });
    raidCrate(r, 30.6, 9, 1.6, 1.6, 2.0, C.blue), raidCrate(r, 30.8, 16.6, 1.4, 1.5, 1.2, C.rust), raidCrate(r, 28, 17, 1.2, 1.2, 1.0, C.teal);
    L.bay = ceilingLamp(r, 30, 13.5, 3.6, { w: 1.4, d: 0.5, power: 12, reach: 8, c: [1, 0.58, 0.26] });
    const q = bunk;
    deckAndRoof(q, 21, 20.9, 25, 23.6, 2.5, { plate: 1.3 });
    hullWall(q, "N", 20.9, 21, 25, 2.5, [[22.36, 23.64, 2.17]], { ...W, top: 2.21 }), hullWall(q, "S", 23.6, 21, 25, 2.5, [], W), hullWall(q, "W", 21, 20.9, 23.6, 2.5, [], W), hullWall(q, "E", 25, 20.9, 23.6, 2.5, [], W);
    for (const y of [0.4, 1.35]) (q.box(21.05, y, 22.8, 22.9, y + 0.07, 23.55, C.rib, o), q.box(21.1, y + 0.07, 22.84, 22.85, y + 0.16, 23.5, CLOTHS.grey, { kind: "cloth", solid: false }));
    for (const x of [21.05, 22.82]) q.box(x, 0, 22.8, x + 0.08, 1.8, 22.88, C.rib, o);
    L.bunk = ceilingLamp(q, 23, 22, 2.5, { w: 0.7, d: 0.3, power: 5, reach: 5, c: [1, 0.6, 0.28] });
  }
  doors.bunk = slideDoor([hold, bunk], movers, 23, 20.65, { name: "bunk", c: [0.72, 0.35, 0.17], bare: 13 });
  if (hold.fx) movers.push(...hold.fx);
  yield;
  const P = {
    name: "The Tally Hold",
    rooms,
    movers,
    doors,
    lift,
    L,
    uses: [],
    spawn: [-2.6, 15.6, 0],
    spots: { intake: [3, 15.5], hold: [13, 14.8], cells: [17, 4.2], store: [8, 3], arch: [8.4, 13.6] },
    nav: [0, 0, 33, 24],
    shout: 8,
    ground: (x, z) => 0,
    steams: [{ at: [12.2, 0.1, 18.8], r: 1.5 }, { at: [22.6, 0.1, 8.9], r: 1.5 }], // prettier-ignore
    guns: ["tack"],
    foes: [],
    // where each of them walks, for who once wore the coat (36-who); not once they are after you
    rounds: () => RAID_FOES.filter(d => d.way).map(d => { const foe = () => RAID.foes.find(f => f.post === d); return { get p() { return foe() && foe().p; }, route: d.way, off: () => foe().dead || foe().awake }; }), // prettier-ignore
    notice: (f, d) => raidNotice(f, d),
    again: () => raidAgain(),
    coming: () => RAID.alarm > 0 && RAID.stage < 4,
    ready: () => raidReady(),
    tick: dt => (ticks.forEach(f => f(dt)), raidTick(dt)),
  };
  fightReady(P);
  return P;
});

// ---------- what happens there ----------
const RAID = {};
const raidWho = id => PEOPLE.find(p => p.id === id);
const RAID_FOES = [
  { id: "intake", kind: "gunner", x: 6.6, z: 15.4, yaw: 0, way: [[6.6, 15.4, 0], [8.2, 13.6, 0], [6.3, 17.8, Math.PI]] },
  { id: "round", kind: "gunner", x: 15, z: 13, yaw: 0, way: [[15, 13, 0], [20.1, 13.2, 0], [23, 15.8, Math.PI / 2], [18.4, 16.4, Math.PI]] },
  { id: "heavy", kind: "hauler", x: 23.2, z: 10.6, yaw: 0.4, way: [[23.2, 10.6, 0.4], [25.7, 14, 0], [20.4, 18.6, Math.PI]] },
  { id: "store", kind: "watchman", x: 7.3, z: 1.4, yaw: -Math.PI / 2, way: [[7.3, 1.4, -Math.PI / 2], [6.6, 3.6, Math.PI], [1.2, 2.6, Math.PI, 9]] },
  { id: "leader", kind: "leader", name: "Shift leader", x: 18.2, z: 2.2, yaw: -Math.PI / 2, way: [[18.2, 2.2, -Math.PI / 2], [13.9, 4.2, Math.PI], [19.4, 4.6, Math.PI / 2]] },
  { id: "bay1", kind: "breacher", x: 30, z: 12.6, yaw: Math.PI, later: 1 },
  { id: "bay2", kind: "sprayer", x: 30, z: 14.6, yaw: Math.PI, later: 1 },
  { id: "bunk1", kind: "hauler", x: 23.6, z: 21.9, yaw: -Math.PI / 2, later: 1 },
]; // prettier-ignore
// the doors you came through: [box, where you stand again, height of your feet]
const RAID_BACK = [
  [[-3.5, 14, -0.5, 17], [-2.4, 15.5, 0], 0],
  [[0, 14, 2, 17], [0.7, 15.5, 0], 0],
  [[9.6, 12.4, 11.6, 14.8], [10.4, 13.6, 0], 0],
  [[1.4, 6, 2.6, 7.6], [2, 8.6, -Math.PI / 2], 0],
  [[17.6, 3.6, 20.4, 5.6], [19.2, 5.2, -Math.PI / 2], 0],
  [[10, 1.2, 12.5, 5.5], [11.5, 4.7, -Math.PI / 2], RAID_G],
]; // prettier-ignore
const RAID_VOICE = { name: "Booth", where: "over the speakers", at: [17, 3.6, 8], voice: "tired", id: "orrin" };
const raidSettled = () => !!RAID.booth;
const raidCells = n => ((QUEST.cells = Math.max(0, (QUEST.cells || 0) + n)), (QUEST.showCells = 4));
const raidIn = b => BODY.x > b[0] && BODY.z > b[1] && BODY.x < b[2] && BODY.z < b[3];
// a thing to use; more: near, secs (how long your hands are busy with it), loud (how far that is heard), touch
function raidUse(at, say, go, more = {}) {
  const u = {
    near: 1.8,
    ...more,
    at,
    say: () => (RAID.busy ? "" : val(say)),
    go: () => {
      const secs = val(more.secs) || 0;
      if (!secs) return go();
      RAID.busy = { t: 0, secs, x: BODY.x, z: BODY.z, go, loud: val(more.loud) || 0, at: val(at) };
      sfx("rattle", RAID.busy.at, 0.6);
    },
  };
  PLACE.uses.push(u);
  return u;
}
const raidFace = (at, n, form) => ({ touch: { at, n, form: form || "flat", hold: 0.25 } });
// the still stand-in for a shut door, so that neither eyes nor shots go through it. on: is it there
function raidStop(x0, y0, z0, x1, y1, z1) {
  const S = SOLID, s = new Float64Array([x0, y0, z0, x1, y1, z1, 0]); // prettier-ignore
  for (let i = Math.floor(x0 / S.cell); i <= Math.floor(x1 / S.cell); i++)
    for (let j = Math.floor(z0 / S.cell); j <= Math.floor(z1 / S.cell); j++) {
      const k = i * 4096 + j;
      S.still.has(k) ? S.still.get(k).push(s) : S.still.set(k, [s]);
    }
  let was = true;
  return on => {
    if (on === was) return;
    was = on;
    s[1] = on ? y0 : 900;
    s[4] = on ? y1 : 901;
    // (and their ways through the place: the floor there is free, or not)
    const N = FOES.nav;
    if (!N || FIGHT.place !== PLACE) return;
    for (let j = Math.max(0, Math.floor((z0 - 0.5 - N.z) / NAV_S)); j <= Math.floor((z1 + 0.5 - N.z) / NAV_S); j++)
      for (let i = Math.max(0, Math.floor((x0 - 0.5 - N.x) / NAV_S)); i <= Math.floor((x1 + 0.5 - N.x) / NAV_S); i++) if (i < N.w && j < N.h) N.ok[j * N.w + i] = standAt(N.x + (i + 0.5) * NAV_S, N.z + (j + 0.5) * NAV_S, 0.3) ? 1 : 0; // prettier-ignore
  };
}
// a lift door: like lockUses (17), but whoever walks with you stays behind
function raidLock(d, other, id, room, move, go) {
  doorUse(other);
  doorUse(d);
  d.leads = true;
  const u = PLACE.uses[PLACE.uses.length - 1], say0 = u.say, inside = () => roomAt(BODY.x, BODY.y + 1, BODY.z) === room; // prettier-ignore
  LOCK.on = false;
  u.say = () => (LOCK.on ? "" : id === "raid" ? "Go down" : "Go up");
  u.say2 = null;
  u.go = () => {
    if (LOCK.on || !inside() || !say0()) return;
    LOCK.on = true;
    doorSet(other, false);
    sfx("lift", d.at, 1);
    const then = go && go();
    worldDrop(); // (what was made of it before does not know yet what you did)
    worldNear(id, true);
    worldWhen(
      t => !inside() || (t > 2.4 && other.open === 0 && other.want === 0 && worldReady(id)),
      () => {
        LOCK.on = false;
        if (!inside()) return;
        sfx("liftStop", d.at, 1);
        worldJoin(id, { move, then: () => (doorSet(PLACE.doors[d.name], true), then && then()) });
      },
    );
  };
}
// the quay's side of it: content/docks.js calls this when the docks open
function raidDocks() {
  raidLock(PLACE.doors.hold, PLACE.doors.hut, "raid", PLACE.tally, RAID_UP.map(v => -v), () => {
    const m = MATE.p;
    if (!MATE.on) return;
    mateTo([[-2, Math.min(m.pos[2], 17)], [-4.4, 16.4]], -Math.PI / 2); // (he waits on the quay, and never in the door: it would not shut)
    say(m, "I'll wait here.", 1.6);
  });
  if (fact("raid.shut")) ((PLACE.doors.hut.locked = true), (PLACE.doors.hut.want = 0));
}
// the way back up: what you did becomes true
function raidLeave() {
  const R = RAID,
    hurt = FOES.list.filter(f => f.dead && !f.off && !f.yield).length,
    out = R.cellOpen || R.ansa === "gone";
  factSet("raid.hurt", R.hurt0 + hurt);
  if (R.seen) factSet("raid.seen", true);
  if (R.alarm) factSet("raid.alarm", true);
  factSet("raid.prisoner", out ? "freed" : R.met ? "left" : fact("raid.prisoner") || "unseen");
  if (R.booth) factSet("raid.booth", R.booth);
  if (fact("raid.key")) factSet("raid.way", R.alarm || hurt > 3 ? "loud" : R.booth || R.coat ? "clever" : "quiet");
  if (fact("raid.key") && (R.alarm || hurt)) factSet("raid.shut", true);
  const said = !fact("raid.key") ? "You come up with empty hands. It is still down there." : R.alarm ? "The key is yours. Below, somebody is still shouting." : hurt ? "The key is yours. They will find who you left there." : "The key is yours, and nobody knows it yet.";
  return () => {
    const m = withMan();
    if (m && WITH.on) withPut(m, -4.9, 16.4, 0);
    hudLine("");
    hudTell(said, 6);
  };
}

// what the place needs once, when you come in
function raidReady() {
  const P = PLACE, L = P.L, D = P.doors, R = RAID; // prettier-ignore
  for (const k in R) delete R[k];
  Object.assign(R, { t: 0, alarm: 0, stage: 0, heat: 0, coat: false, pass: false, booth: "", foes: [], shots: 0, tries: 0, press: 0, fix: [0, 0], greet: 0, watch: 0, made: false, ansa: "", stops: {} }); // prettier-ignore
  R.hurt0 = fact("raid.hurt") || 0;
  QUEST.cells ??= 8;
  P.uses.length = 0;
  raidLock(D.hut, D.hold, "docks", P.lift, RAID_UP, raidLeave);
  const G = RAID_G, T = isFrom("tinker"), H = isFrom("hauler"), Q = isFrom("thief"); // prettier-ignore
  R.stops = {
    load: raidStop(27.2, 0, 11.4, 27.3, 3, 15.6),
    hold: raidStop(-0.28, 0, 15, -0.22, 2.05, 16),
    store: raidStop(9.22, 0, 3.7, 9.28, 2.05, 4.7),
    bunk: raidStop(22.5, 0, 20.62, 23.5, 2.05, 20.68),
    grate: raidStop(1.4, 0, 10.4, 2.6, 1.2, 10.45),
    grille1: raidStop(1.4, 0, 7.38, 2.6, 1.2, 7.42),
    grille2: raidStop(9.48, 0, 8.3, 9.52, 1.2, 9.5),
    plate: raidStop(9.05, 0, 1, 9.25, 1.2, 2.2),
  };
  // doors
  D.bunk.locked = true;
  doorUse(D.bunk), doorUse(D.booth);
  const b = P.uses[P.uses.length - 1], at0 = b.at; // prettier-ignore
  b.at = () => { const p = at0(); p[1] = G + 1.2; return p; }; // prettier-ignore
  D.store.locked = true;
  doorUse(D.store);
  const s = P.uses[P.uses.length - 1], say0 = s.say, go0 = s.go, touch0 = s.touch; // prettier-ignore
  Object.assign(s, {
    say2: null,
    say: () => (R.busy ? "" : !D.store.locked ? say0() : R.keys ? "Unlock it with his ring" : T ? "Short the lock" : H ? "Heave it off its catch" : "Try the door"),
    touch: () => touch0(),
    go: () => {
      if (!D.store.locked) return go0();
      if (R.keys) return raidOpenStore();
      if (T || H) return void ((R.busy = { t: 0, secs: T ? 2.2 : 1.6, x: BODY.x, z: BODY.z, at: [9.25, 1.1, 4.2], loud: T ? 2 : 11, go: raidOpenStore }), sfx("rattle", D.store.at, 0.7));
      go0();
      hudTell("Steel, and the lock is worked from the booth. Or by whoever carries the ring.", 4);
    },
  });
  // the crawlway's grates and the loose plate, each set aside against the wall
  const aside = (m, to, stop) => () => ((m.at[0] = to[0]), (m.at[2] = to[2]), (m.aside = true), R.stops[stop](false), sfx("toolFall", m.at, 0.5));
  const slow = () => (Q || T ? 0.7 : 2.2);
  raidUse([2, 0.75, 10.45], () => (L.grate.aside ? "" : "Take the grate off"), aside(L.grate, [3.4, 0, 10.47], "grate"), { secs: slow, loud: 2.6 });
  raidUse([2, 0.7, 7.4], () => (L.grille1.aside ? "" : "Push the grille out"), aside(L.grille1, [0.72, 0, 7.27], "grille1"), { secs: 0.8, loud: 2 });
  raidUse([9.5, 0.7, 8.9], () => (L.grille2.aside ? "" : "Push the grille out"), aside(L.grille2, [9.63, 0, 10.2], "grille2"), { secs: 0.8, loud: 2 });
  raidUse([9.1, 0.7, 1.6], () => (L.plate.aside ? "" : "Take the loose plate off"), aside(L.plate, [8.93, 0, 2.86], "plate"), { secs: slow, loud: 3 });
  // the speaking box
  raidUse([0.12, 1.4, 16.95], () => (R.box || R.booth || R.alarm ? "" : "Speak into the box"), () => ((R.box = true), talkOpen({ name: "The box", at: [0.12, 1.45, 16.95], voice: "tired", id: "orrin" }, raidBoothTalk(true))), raidFace([0.13, 1.235, 16.955], [1, 0, 0], "press")); // prettier-ignore
  // the coat, the gun on the counter, the bandage boxes
  raidUse([2.97, 1.3, 20.2], () => (R.coat ? "" : "Put on a guard's coat"), () => ((R.coat = true), (L.coat.hidden = true), sfx("cloth", null, 1), hudTell("In this coat they look past you. Walk, don't run, and don't be seen handling a body.", 6))); // prettier-ignore
  raidUse(() => [5.3, 1.12, 16.95], () => (GUN.have && !GUN.have.includes("gate") ? "Take the Gate they took from somebody" : ""), () => (GUN.have.push("gate"), gunTake("gate"), hudTell(GUNS.gate.say, 6))); // prettier-ignore
  [[16.2, 1.33, 20.2], [8.2, 1.38, 20.2]].forEach((at, i) => raidUse(at, () => (R.fix[i] || FIGHT.hp >= FIGHT.max ? "" : "Bind yourself up"), () => ((R.fix[i] = 1), (FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 3)), sfx("cloth", null, 1)), { secs: 0.9 })); // prettier-ignore
  // lamps you can put out
  raidUse([5.4, 1.7, 17.8], () => (L.desk.on ? "Put out the lamp" : ""), () => raidDark([L.desk], [5.4, 1, 17.8]), { near: 1.6 });
  raidUse([7.4, 1.9, 1.5], () => (L.store.on ? "Put out the lamp" : ""), () => raidDark([L.store], [7.4, 1, 1.5]), { near: 1.4 });
  raidUse([16.9, 1.45, 6.1], () => (L.a.on || L.b.on ? "Pull the fuses" : "Push the fuses back"), () => (L.a.on || L.b.on ? raidDark([L.a, L.b, L.d], [16.9, 1.4, 7]) : ([L.a, L.b, L.d].forEach(l => l.shot || (l.on = 1)), sfx("lightsOn", null, 0.6))), raidFace([16.9, 1.5, 6.16], [0, 0, 1])); // prettier-ignore
  // the steam
  raidUse([13.6, 1.1, 20.2], () => (R.press ? "" : T ? "Jam the wheel open" : "Turn the wheel all the way"), () => ((R.press = 0.001), sfx("cloud", [13.6, 1, 20], 0.7), hudTell("The needle climbs. Don't stand on the grates.", 4)), { ...raidFace([13.6, 1.1, 20.13], [0, 0, -1], "hook"), secs: 1 }); // prettier-ignore
  // the ring of keys, the cell
  raidUse([18.5, 0.82, 1.25], () => (R.keys ? "" : "Take the ring of keys"), () => ((R.keys = true), (L.ring.hidden = true), sfx("pickup", null, 1)), { near: 1.9 });
  raidUse([11.95, 1.1, 3.05], () => (R.cellOpen || BODY.z < 2.9 ? "" : R.keys ? "Unlock the cell" : Q ? "Work the lock" : T ? "Short the lock" : H ? "Bend the gate off its rail" : "Try the gate"), () => { // prettier-ignore
    if (!R.keys && !Q && !T && !H) return void (sfx("locked", D.cell.at), (D.cell.shake = 0.4), hudTell("Locked. There must be a ring of keys.", 3));
    R.busy = { t: 0, secs: R.keys ? 0.5 : 2, x: BODY.x, z: BODY.z, at: [11.95, 1.1, 3], loud: R.keys ? 1.5 : H ? 10 : 2.4, go: () => ((R.cellOpen = true), (D.cell.locked = false), doorSet(D.cell, true)) };
  });
  raidUse(() => { const a = raidWho("ansa"); return a ? [a.pos[0], 1.45, a.pos[2]] : [0, -9, 0]; }, () => (R.ansa === "gone" || (raidWho("ansa") || {}).path ? "" : "Talk"), () => ((R.met = true), talkOpen(raidWho("ansa"), raidAnsaTalk())), { near: 2.2 }); // prettier-ignore
  // Orrin, and his levers
  raidUse(() => { const a = raidWho("orrin"); return a ? [a.pos[0], G + 1.45, a.pos[2]] : [0, -9, 0]; }, () => "Talk", () => talkOpen(raidWho("orrin"), raidBoothTalk(false)), { near: 2 }); // prettier-ignore
  const pull = (m, go) => () => ((m.down = !m.down), sfx("switch", m.at, 0.8), raidSettled() || raidShout(), go());
  raidUse([13.7, G + 1.1, 5.12], () => (D.store.locked ? "Pull the lever of the store" : ""), pull(L.lev1, () => raidOpenStore()));
  raidUse([14.5, G + 1.1, 5.12], () => "Pull the lever of the lamps", pull(L.lev2, () => (L.a.on || L.b.on ? raidDark([L.a, L.b, L.c, L.d, L.e], [15, 1, 9]) : [L.a, L.b, L.c, L.d, L.e].forEach(l => l.shot || (l.on = 1))))); // prettier-ignore
  raidUse([15.3, G + 1.1, 5.12], () => (R.press ? "" : "Pull the lever of the steam"), pull(L.lev3, () => (R.press = 0.4)));
  // what you came for
  if (fact("raid.key")) L.key.hidden = true;
  raidUse([7.5, 1.42, 0.12], () => (fact("raid.key") ? "" : "Take the key with the 4"), () => { // prettier-ignore
    L.key.hidden = true;
    factSet("raid.key", true);
    sfx("pickup", null, 1);
    hudTell("The key of the ship at berth 4. Nobody else has one.", 5);
    hudLine("Back to the lift with it");
    if (R.cellOpen && R.ansa === "wait") raidAnsaGo();
  });
  raidUse([0.92, 0.55, 0.9], () => (fact("raid.crate") ? "" : "Open the crate with your number"), () => (factSet("raid.crate", true), raidCells(6), sfx("locker", null, 0.8), hudTell("31. Your berth. They took it the week you were ill: a jersey, a spoon, six cells.", 6)), { secs: 1, loud: 2.4 }); // prettier-ignore
  // a body on the floor
  const fallen = v3();
  raidUse(() => { const f = raidBody(); return f ? vset(fallen, f.rag.a[6], f.rag.a[7] + 0.1, f.rag.a[8]) : [0, -9, 0]; }, () => (R.drag || !raidBody() || FOES.list.some(f => !f.dead && f.awake) ? "" : "Drag"), () => { // prettier-ignore
    R.drag = raidBody();
    handTouch(-1, { at: () => R.hand, n: [0, 1, 0], form: "hook" }, 0.3);
    sfx("grab", null, 0.7);
  }, { near: 2.1 }); // prettier-ignore
  R.hand = v3();
  raidUse(() => vset(R.front ||= v3(), USE_CAM.eye[0] + Math.cos(BODY.yaw) * Math.cos(BODY.pitch) * 0.3, USE_CAM.eye[1] + Math.sin(BODY.pitch) * 0.3, USE_CAM.eye[2] + Math.sin(BODY.yaw) * Math.cos(BODY.pitch) * 0.3), () => (R.drag ? "Let go" : ""), raidDrop); // prettier-ignore
  hudLine(fact("raid.key") ? "Nothing more to do here" : "Find the key of berth 4 in the store");
}
// the nearest one lying within reach, that is at rest
function raidBody() {
  let best = null, d = 1.7; // prettier-ignore
  for (const f of FOES.list) if (f.dead && !f.off && f.rag && f.rag.t > 0.7 && f !== RAID.drag) { const l = len2(f.rag.a[6] - BODY.x, f.rag.a[8] - BODY.z); if (l < d) ((d = l), (best = f)); } // prettier-ignore
  return best;
}
function raidDrop() {
  RAID.drag = null;
  handFree(-1);
}
function raidOpenStore() {
  const d = PLACE.doors.store;
  d.locked = false;
  doorSet(d, true);
}
// lamps go out; who stands near goes to see why
function raidDark(list, at) {
  for (const l of list) l.on = 0;
  sfx("lightsOut", at, 0.5);
  let best = null, d = 9; // prettier-ignore
  for (const f of FOES.list) { const l = len2(f.p.x - at[0], f.p.z - at[2]); if (!f.dead && !f.awake && f.state !== "held" && l < d) ((d = l), (best = f)); } // prettier-ignore
  if (best) foeHears(best, at[0], at[2], 0.8);
}
// how well they know you for a stranger: 1 as anywhere, 0 not at all
function raidNotice(f, d) {
  const R = RAID;
  if (R.alarm || R.drag || GRAB.f || FIGHT.t - (R.shotAt ?? -9) < 5) return 1;
  const boss = f.kind === "leader", store = raidIn([0, 0, 9, 7.4]), odd = BODY.low > 0.5 || BODY.pace > 1.4; // prettier-ignore
  let k = 1;
  if (R.coat) k = odd ? 0.55 : boss ? (R.bossOk ? 0 : d < 3 ? 0.4 : 0.12) : d < 1.3 ? 0.12 : 0;
  if (R.pass && !store) k = Math.min(k, boss && !R.bossOk ? 0.15 : 0);
  return R.booth === "paid" ? k * 0.8 : k;
}
// Orrin has seen you, or was not asked: every speaker shouts
function raidShout() {
  if (RAID.alarm) return;
  RAID.alarm = 0.001;
  RAID.wait = 0;
  RAID.stage = 0;
  RAID.pass = false;
  say(RAID_VOICE, "Somebody in the hold! Everyone up!", 3);
  sfx("raidHorn", null, 0.8);
}

// ---------- the talks ----------
// Orrin counts everything that comes in. box: through the speaking box by the lift, else face to face
function raidBoothTalk(box) {
  const R = RAID, price = isFrom("thief") ? 4 : 6, has = () => (QUEST.cells || 0) >= price; // prettier-ignore
  const done = (how, more) => () => { R.booth = how; factSet("raid.booth", how); if (how !== "paid") R.pass = true; if (more) more(); }; // prettier-ignore
  if (R.booth && !box)
    return { start: "again", nodes: { again: { say: [{ paid: "I am looking at my cup. See? Only my cup.", afraid: "I did what you said. Please don't stand behind me.", friend: "Quick, now. They change over soon.", order: "All in order up here. I wrote it down." }[R.booth]], next: null } } };
  const own = [
    ["Late relief. The old count: four short, one over.", "guard", null, { need: () => isFrom("guard"), tag: "Guard" }],
    ["I carry for the quay. One crate down here has the wrong number.", "hauler", null, { need: () => isFrom("hauler"), tag: "Hauler" }],
    ["Half of what lies here was my family's. Open up.", "fallen", null, { need: () => isFrom("fallen"), tag: "Fallen house" }],
    ["Your mains are knocking. I can hear it from here.", "tinker", null, { need: () => isFrom("tinker"), tag: "Tinker" }],
    ["The drift is long, brother. Who keeps you warm?", "choir", null, { need: () => isFrom("choir"), tag: "Choir" }],
  ];
  const nodes = {
    start: {
      say: box ? ["Tally Hold. Nobody is on my list tonight. Who is that?"] : ["You are not on the list. Don't. Please. I only write the numbers."],
      opts: [
        ...own,
        ["What does it cost, you looking at something else?", "price"],
        ["I'm here about the steam.", "steam"],
        ...(box ? [] : [["Hands on the desk. Open the store.", "hard"], ["You have a woman in a cage down there. Do you write that down too?", "ansa", null, { need: () => R.met }]]),
        [box ? "Nobody. Wrong door." : "Forget you saw me.", box ? "wrong" : "forget"],
      ],
    },
    guard: { say: ["That count. I haven't heard it since the old shift.", "Go through. I tell them you're coming. Not the store, that's his."], run: done("order"), next: null },
    hauler: { say: ["A wrong number? Again? He'll have my ears.", "Go and look. I say you're from the quay."], run: done("friend"), next: null },
    fallen: { say: ["I... yes. Of course. Nobody told me one of you would come down.", "They'll let you by. I will write that you were civil."], run: done("order"), next: null },
    tinker: { say: ["I told them! I told them it knocks!", "Go, before it goes. I tell them to keep out of your way."], run: done("friend"), next: null },
    choir: { say: ["Nobody down here says that. My mother said that.", "Walk softly. They will not trouble you, I'll see to it."], run: done("friend"), next: null },
    price: { say: [`${price} cells. Then I look at my cup, and the store's lock slips.`, "Nobody shouts. But they still have eyes, and him downstairs I can't sell you."], opts: [[`Pay ${price} cells.`, "paid", null, { need: has }], ["Too much.", box ? "wrong" : "forget"]] },
    paid: { say: ["Good. It's a very nice cup."], run: done("paid", () => (raidCells(-price), raidOpenStore())), next: null },
    steam: R.steam || R.press
      ? { say: ["At last! It's all over the hold, I can't see a thing!", "The wheel by the south wall. Go, go, I tell them to let you by."], run: done("friend"), next: null }
      : { say: ["What about the steam? The steam is fine."], opts: [["Not for long.", box ? "wrong" : "forget"], ["Then what does it cost, you looking away?", "price"]] },
    wrong: { say: ["Hm. Stay out of my door, then."], run: () => { const f = R.foes[0]; if (f && !f.dead) foeHears(f, 1, 16.5, 0.8); }, next: null }, // prettier-ignore
    hard: { say: ["Yes. Yes. There. It's open.", "I won't touch the horn. Look, my hands."], run: done("afraid", () => ((R.pass = false), raidOpenStore())), next: null },
    ansa: { say: ["I write: one, female, no goods. Every morning.", "Take the ring from his table. I'll be slow tonight. I'll be very slow."], run: done("friend", raidOpenStore), next: null },
    forget: { say: ["I can't forget. It's all I do here."], run: () => (R.horn = 5), next: null },
  };
  return { start: "start", nodes };
}
function raidAnsaTalk() {
  const R = RAID,
    open = R.cellOpen,
    back = [
      ["Who are you?", "who"],
      ["Where do they keep what they took?", "where"],
      ["The drift carries you too.", "choir", null, { need: () => isFrom("choir"), tag: "Choir" }],
      ["I wore their coat once. What do I need to know?", "guard", null, { need: () => isFrom("guard"), tag: "Guard" }],
      ...(open ? [["The lift is up the hall. Go now.", "go"], ["Wait until I'm done. Then run.", "wait"]] : [["I'll get you out.", "out"]]),
      ["Stay quiet.", null],
    ];
  return {
    start: "start",
    nodes: {
      start: { say: [open ? "It's open. It's really open." : R.told ? "You're back." : "You're not one of them. They never look at people."], run: () => (R.told = true), opts: back },
      who: { say: ["Ansa. I carried a crate for a man, and now they want the man.", "I don't know his name. They don't believe that."], opts: back },
      where: { say: ["Behind the steel door. The booth works its lock, and the old man in the booth takes cells.", "There's a loose plate behind my bunk, too. I hear them breathe through it."], opts: back },
      out: { say: ["His ring lies on the table when he walks. He walks to the steel door, stands, and comes back."], opts: back },
      choir: { say: ["Then sing it quietly.", "When he lifts that bar over his head, jump. It runs along the floor."], opts: back },
      guard: { say: ["Then you know the horn. If it blows, they come by the big door first, then from the bunks.", "And he comes last."], opts: back },
      go: { say: ["I owe you one. I pay those."], run: () => (R.go = true), next: null },
      wait: { say: ["I'll listen for you."], run: () => (R.ansa = "wait"), next: null },
    },
  };
}
// she runs for the lift; who sees her looks at her and not at you
function raidAnsaGo() {
  const a = raidWho("ansa");
  if (!a || RAID.ansa === "run" || RAID.ansa === "gone") return;
  RAID.ansa = "run";
  delete SCENES.actors.ansa;
  for (const i of [0, 1]) armRest(a, i, 0.4);
  personLook(a, null);
  personWalk(a, [[11.6, 2.2], [11.65, 3.9], [17.6, 4.7], [19.2, 5.2], [19.2, 7.4], [15, 8.5], [11.9, 9.2], [12, 13.2], [8.4, 13.7], [6.2, 14.6], [1, 15.5]], 1.9, Math.PI); // prettier-ignore
}
// the shift leader sees a coat he does not know
function raidLeaderTalk(f) {
  const R = RAID,
    ok = () => ((R.bossOk = true), (f.seen = 0), factSet("raid.leader", "talked")),
    no = () => (foeWake(f, true), say(f.p, "I count you out.", 2));
  return {
    start: "start",
    nodes: {
      start: {
        say: ["You. I count eight on my shift. You make nine."],
        opts: [
          ["Four short, one over. I'm the one over.", "guard", null, { need: () => isFrom("guard"), tag: "Guard" }],
          ["Orrin sent me down. Ask the booth.", "orrin", null, { need: () => R.pass || R.booth === "friend" || R.booth === "order" }],
          ["The mains are about to go. Do you want to count that?", "steam", null, { need: () => R.steam || R.press || isFrom("tinker") }],
          ["Six cells says you can't count.", "pay", null, { need: () => (QUEST.cells || 0) >= 6 }],
          ["Then count again.", "bad"],
        ],
      },
      guard: { say: ["Hah. An old one. Stay off my table, then, and out of my store."], run: ok, next: null },
      orrin: { say: ["Orrin. Orrin would send his mother down.", "Go on. Do something useful."], run: ok, next: null },
      steam: { say: ["What? Then don't stand there! Get to the wheel!"], run: ok, next: null },
      pay: { say: ["Eight, then. I never was good at it."], run: () => (raidCells(-6), ok()), next: null },
      bad: { say: ["I will."], run: no, next: null },
    },
  };
}

// ---------- the clock of it ----------
// their bodies are made a little a frame while you stand in the lift
function* raidMake() {
  const n = {};
  for (const d of RAID_FOES) {
    const i = (n[d.kind] = (n[d.kind] ?? -1) + 1),
      p = yield* personSteps(foeWho(d, i));
    const f = foeMake(d, i, p);
    f.post = d;
    if (d.later) foeAway(f);
    RAID.foes.push(f);
    yield;
  }
}
// what is to be put back if you fall
function raidSnap(z) {
  const R = RAID;
  R.snap = { z, coat: R.coat, pass: R.pass };
}
// up again at the last door you came through: who has fallen stays down, the others are whole and at their posts
function raidAgain() {
  const R = RAID, S = R.snap, [, at, y] = RAID_BACK[S.z]; // prettier-ignore
  R.tries++;
  raidDrop();
  if (GRAB.f) grabEnd();
  for (const s of FOES.shots) s.on = false;
  R.foes.forEach((f, i) => {
    if (f.dead && !f.off) return;
    if (f.post.later) return foeAway(f);
    foeBack(f, f.post.x, f.post.z, f.post.yaw);
    Object.assign(f, { awake: false, wary: false, state: "idle", hp: f.K.hp, wayN: 0, stay: 1.5, lx: f.post.x, lz: f.post.z, asked: false });
    f.p.look_ = null;
  });
  Object.assign(R, { alarm: 0, stage: 0, heat: 0, horn: 0, seen: R.seen, coat: S.coat, pass: S.pass, fix: [0, 0], busy: null, watch: 0, wait: 0 });
  PLACE.L.coat.hidden = R.coat;
  PLACE.L.leaf.go = 0;
  doorSet(PLACE.doors.bunk, false);
  Object.assign(FIGHT, { hp: FIGHT.max, breath: FIGHT.most, down: 0, mercy: 1, hurt: 0 });
  for (const id in GUNS) GUN.load[id] = GUNS[id].load;
  GUN.state = "ready";
  KEYS.Mouse0 = GUN.firing = false;
  bodyPlace(at[0], at[1], at[2], y);
  vset(MOVE.ok, at[0], y, at[1]), vset(MOVE.ok2, at[0], y, at[1]);
  if (R.tries === 2) hudTell("The coats by the lift, the grate in the north wall, the speaking box: there is more than one way in.", 7);
}
function raidTick(dt) {
  const R = RAID, P = PLACE, L = P.L, D = P.doors, F = FOES.list; // prettier-ignore
  R.t += dt;
  // doors that eyes and shots do not go through
  R.stops.hold(D.hold.open < 0.5), R.stops.store(D.store.open < 0.5), R.stops.bunk(D.bunk.open < 0.5), R.stops.load(L.leaf.up < 0.6);
  if (FIGHT.place !== P) return;
  if (!R.made) {
    R.work ||= raidMake();
    const t0 = performance.now();
    do if (R.work.next().done) ((R.made = true), raidSnap(0), (R.zone = 0));
    while (!R.made && performance.now() - t0 < 2.2);
    return;
  }
  // your hands are busy
  if (R.busy) {
    const b = R.busy;
    if (len2(BODY.x - b.x, BODY.z - b.z) > 0.8 || FIGHT.down) R.busy = null;
    else {
      const k = Math.floor((b.t += dt) / 0.7);
      if (k !== b.k && b.loud) ((b.k = k), sfx("rattle", b.at, 0.35), noiseMake(b.at[0], b.at[2], b.loud, 0.4));
      if (b.t >= b.secs) ((R.busy = null), b.go());
    }
  }
  if (FIGHT.stats.shots !== R.shots) ((R.shots = FIGHT.stats.shots), (R.shotAt = FIGHT.t), raidLampShot());
  // who is after you
  let up = 0, near = false; // prettier-ignore
  for (const f of F) if (!f.dead && f.awake) (up++, (near ||= f.see));
  if (up) R.seen = true;
  if (near && !R.alarm && !raidSettled() && (R.heat += dt) > 4.5) raidShout(); // (out of their sight in time: no horn)
  if (R.horn && (R.horn -= dt) <= 0) ((R.horn = 0), raidSettled() || raidShout());
  if (R.alarm) raidAlarm(dt, up);
  const red = R.alarm ? 0.45 + 0.4 * Math.sin(R.alarm * 3.2) : 0;
  for (const l of L.red) l.on += (red - l.on) * Math.min(1, dt * 5);
  // the last door you came through, while nobody is after you
  if (!up && !R.alarm && !FIGHT.down && BODY.ground) {
    const z = RAID_BACK.findIndex(q => raidIn(q[0]) && Math.abs(BODY.y - q[2]) < 0.4);
    if (z >= 0 && z !== R.zone) ((R.zone = z), raidSnap(z));
  }
  raidWatch(dt, up);
  // the loading door, the levers, the needle, the steam
  const g = L.leaf;
  if (g.up !== g.go) ((g.up += clamp(g.go - g.up, -dt * 0.6, dt * 0.5)), (g.at[1] = g.up * 2.9));
  for (const m of [L.lev1, L.lev2, L.lev3]) { const a = m.down ? 0.7 : -0.5; if (m.a !== a) ((m.a = a), (m.mat = matMove(...m.at)), (m.mat[5] = Math.cos(a)), (m.mat[6] = Math.sin(a)), (m.mat[9] = -Math.sin(a)), (m.mat[10] = Math.cos(a))); } // prettier-ignore
  if (R.press && R.press < 1) {
    R.press = Math.min(1, R.press + dt / (isFrom("tinker") ? 4 : 7));
    const a = 2 - R.press * 4 + Math.sin(R.t * 40) * 0.05 * R.press, M = L.needle.mat; // prettier-ignore
    (M[0] = Math.cos(a)), (M[1] = Math.sin(a)), (M[4] = -Math.sin(a)), (M[5] = Math.cos(a));
    if (Math.floor(R.press * 6) !== R.pk) ((R.pk = Math.floor(R.press * 6)), sfx("rattle", [13.6, 2, 20], 0.3 + R.press * 0.7));
    if (R.press >= 1) raidBurst();
  }
  // Ansa
  const a = raidWho("ansa");
  if (R.go && !TALK.on) ((R.go = false), raidAnsaGo());
  if (a && R.ansa === "run") {
    if (len2(a.pos[0] - 1, a.pos[2] - 15.5) < 0.8) ((R.ansa = "gone"), (a.hidden = true), factSet("raid.prisoner", "freed"), a.at && (a.at[0] = -90));
    else if ((R.herT = (R.herT || 0) - dt) < 0) {
      R.herT = 0.8;
      for (const f of F) if (!f.dead && !f.awake && f.state !== "held" && !(R.pass && R.coat) && len2(f.p.x - a.pos[0], f.p.z - a.pos[2]) < 6.5) foeHears(f, a.pos[0], a.pos[2], 0.42); // prettier-ignore
    }
  }
  // a body you drag: its shoulders hang from your hand
  if (R.drag) {
    const f = R.drag, A = f.rag.a, B = f.rag.b, x = BODY.x + Math.cos(BODY.yaw) * 0.62, z = BODY.z + Math.sin(BODY.yaw) * 0.62; // prettier-ignore
    if (up || FIGHT.down || MOVE.kind) return raidDrop();
    f.rag.t = Math.min(f.rag.t, 2);
    f.rag.still = 0;
    f.found = false;
    for (const n of [2, 3]) for (const [j, w] of [[0, x], [1, 0.42], [2, z]]) { const d = clamp(w - A[n * 3 + j], -0.07, 0.07); A[n * 3 + j] += d * 0.7; B[n * 3 + j] += d * 0.62; } // prettier-ignore
    vset(R.hand, (A[6] + A[9]) / 2, (A[7] + A[10]) / 2 + 0.08, (A[8] + A[11]) / 2);
    const far = len2(A[6] - BODY.x, A[8] - BODY.z);
    if (far > 1.7) return raidDrop();
    const v = len2(BODY.vx, BODY.vz), most = 1.05; // prettier-ignore
    if (v > most) ((BODY.vx *= most / v), (BODY.vz *= most / v));
    if (v > 0.3 && (R.scrape = (R.scrape || 0) - dt) < 0) ((R.scrape = 0.7), sfx("cloth", R.hand, 0.6), noiseMake(R.hand[0], R.hand[2], 2.2, 0.15));
  }
}
// what a shot does to a lamp in its way
function raidLampShot() {
  for (const k in PLACE.L) {
    const l = PLACE.L[k];
    if (!l || !l.power || l.shot || !l.on) continue;
    const x = l.at[0] - EYEP[0], y = l.at[1] + 0.08 - EYEP[1], z = l.at[2] - EYEP[2], t = x * AIMD[0] + y * AIMD[1] + z * AIMD[2]; // prettier-ignore
    if (t < 0.3 || t > 30 || len3(x - AIMD[0] * t, y - AIMD[1] * t, z - AIMD[2] * t) > 0.3 || stillRay(EYEP, AIMD, t) < t - 0.6) continue;
    l.shot = true;
    l.on = 0;
    for (let i = 0; i < 8; i++) fxSpark(l.at[0], l.at[1], l.at[2], (Math.random() - 0.5) * 2, 1, (Math.random() - 0.5) * 2, 2.4, 0.5);
    sfx("spark", l.at, 1);
  }
}
// calm things: a word in passing, the leader's question, Orrin's eyes on the hold
function raidWatch(dt, up) {
  const R = RAID, open = R.pass || R.coat; // prettier-ignore
  R.greet = Math.max(0, R.greet - dt);
  if (!up && !R.alarm && open && !TALK.on && !FIGHT.down)
    for (const f of FOES.list) {
      if (f.dead || f.state === "held" || !f.line) continue;
      const d = len2(f.p.x - BODY.x, f.p.z - BODY.z), front = Math.abs(turnTo(f.p.yaw, Math.atan2(BODY.z - f.p.z, BODY.x - f.p.x))) < 1.2; // prettier-ignore
      if (f.kind === "leader") {
        if (d < 3.6 && front && !R.bossOk && !R.bossAsked && Math.abs(BODY.y) < 0.4) ((R.bossAsked = true), (f.ways = 0), (f.stay = 6), talkOpen(f.p, raidLeaderTalk(f)));
      } else if (d < 2.6 && front && !R.greet) {
        R.greet = 14;
        say(f.p, R.pass ? ["He said you'd come.", "Go on, then.", "Mind the grates."][R.gn = ((R.gn ?? -1) + 1) % 3] : ["Cold tonight.", "Is it over yet?", "Seen the leader?"][R.gn = ((R.gn ?? -1) + 1) % 3], 1.8);
      }
    }
  // from his window he sees who stands in the light of the hold for long
  const o = raidWho("orrin");
  if (!o || raidSettled() || R.alarm || open || up) return;
  const lit = SNEAK.light * lerp(1, 0.4, BODY.low), out = raidIn([9.6, 8.2, 27, 20.4]); // prettier-ignore
  if (out && lit > 0.42 && BODY.y < 2) {
    R.watch += dt * lit;
    if (R.watch > 5 && !R.warned) {
      R.warned = true;
      say(RAID_VOICE, "Who is that by the crates? Somebody look.", 3);
      let best = null, d = 99; // prettier-ignore
      for (const f of FOES.list) { const l = len2(f.p.x - BODY.x, f.p.z - BODY.z); if (!f.dead && !f.off && f.kind !== "leader" && f.state !== "held" && l < d) ((d = l), (best = f)); } // prettier-ignore
      if (best) foeHears(best, BODY.x, BODY.z, 0.8);
    } else if (R.watch > 13) raidShout();
  } else R.watch = Math.max(0, R.watch - dt * 0.4);
}
// the horn has blown: they come by the big door, then from the bunks, then he comes himself
function raidAlarm(dt, up) {
  const R = RAID, L = PLACE.L, by = id => R.foes.find(f => f.post.id === id); // prettier-ignore
  R.alarm += dt;
  if (FIGHT.down) return;
  if ((R.hornT = (R.hornT ?? 3) - dt) < 0) ((R.hornT = 5.5), R.stage < 4 && sfx("raidHorn", null, 0.35));
  R.wait += dt;
  const send = ids => ids.forEach(id => { const f = by(id); if (!f || !f.off) return; foeBack(f, f.post.x, f.post.z, f.post.yaw); f.hp = f.K.hp; f.lx = SQ.x; f.lz = SQ.z; if (FOES.t - SQ.seenT > 3) (Object.assign(f, { awake: false, state: "search", seen: 0.3, tries: 2, stay: 1 }), navWay(f, f.lx, f.lz)); }); // prettier-ignore
  const next = (n, words) => ((R.stage = n), (R.wait = 0), words && say(RAID_VOICE, words, 2.6), (FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 1)));
  if (R.stage === 0 && R.wait > 3.5) (next(1, "Big door! Open the big door!"), (L.leaf.go = 1), sfx("lift", L.leaf.at, 1));
  else if (R.stage === 1 && R.wait > 1.2) (next(2), send(R.tries > 1 ? ["bay1"] : ["bay1", "bay2"]));
  else if (R.stage === 2 && ((R.wait > 5 && up <= 1) || R.wait > 40)) (next(3, "Bunks! Get out of your bunks!"), doorSet(PLACE.doors.bunk, true), send(["bunk1"]));
  else if (R.stage === 3 && ((R.wait > 5 && up <= 1) || R.wait > 45)) {
    next(4);
    const f = by("leader");
    if (!f.dead && !f.awake) (say(f.p, "Enough. I count this one myself.", 3), foeWake(f, false));
  } else if (R.stage >= 4 && !up && R.wait > 14) {
    // nobody is left who looks for you
    R.alarm = R.heat = R.wait = 0;
    R.stage = 0;
    R.coat = false;
    if (by("leader").dead) R.booth ||= "afraid";
    say(RAID_VOICE, by("leader").dead ? "Hello? ... Anyone?" : "Lost him. Back to your posts. Eyes open.", 3);
  }
  // (who comes knows where you were heard last)
  if (R.stage >= 1 && R.stage < 4) for (const f of FOES.list) if (!f.dead && !f.awake && !f.off && f.post && f.post.later && f.state === "search" && f.tries <= 0) ((f.lx = SQ.x), (f.lz = SQ.z), (f.tries = 2), squadSearch(f)); // prettier-ignore
}
// the mains give way at their joints: clouds to hide in, and whoever stands there is thrown down
function raidBurst() {
  const R = RAID;
  R.steam = true;
  factSet("raid.steam", true);
  for (const [x, z] of [[14.6, 13.6], [20, 15.6], [23.4, 11.6], [15.6, 17.5]]) { // prettier-ignore
    STEAM.all.push({ at: [x, 0.1, z], r: 2.2, thick: 0, life: 55, seed: x, lit: [] });
    for (let i = 0; i < 6; i++) fxSpark(x, 0.2, z, (Math.random() - 0.5) * 3, 4, (Math.random() - 0.5) * 3, 3, 0.5);
    if (len2(BODY.x - x, BODY.z - z) < 1) fightHurt(1, [x, 0.3, z]);
    for (const f of FOES.list) {
      const d = len2(f.p.x - x, f.p.z - z) || 1;
      if (f.dead || f.off || d > 2) continue;
      vset(FA, (f.p.x - x) / d, 0, (f.p.z - z) / d);
      foeFall(f, FA, 2.4, false);
    }
  }
  sfx("slam", null, 0.9), sfx("cloud", null, 1);
  if (!raidSettled() && !R.alarm) say(RAID_VOICE, "The mains! Get to the wheel, somebody!", 3);
  for (const f of FOES.list) if (!f.dead && !f.off && !f.awake && f.kind !== "leader" && len2(f.p.x - 14, f.p.z - 18) < 16) foeHears(f, 14.2, 18.9, 0.9);
}
Object.assign(SFX, {
  // two low notes of a tired horn
  raidHorn: k => {
    k.tone("sawtooth", 146, 142, 0.9, 0.2, 0, 0.12, 700);
    k.tone("sawtooth", 110, 106, 1.0, 0.2, 0.75, 0.12, 620);
    k.tone("sine", 73, 71, 1.7, 0.2, 0, 0.2);
  },
});
addLife("raid", () => {
  const So = Math.PI / 2, down = [0, -1, 0], G = RAID_G, freed = fact("raid.prisoner") === "freed"; // prettier-ignore
  return {
    people: [
      { id: "orrin", ...FOLK.orrin, x: 14.9, z: 4.4, yaw: So, y: G },
      ...(freed ? [] : [{ id: "ansa", ...FOLK.ansa, x: 10.45, z: 2.46, yaw: So }]),
    ],
    items: [],
    furniture: [],
    scenes: {
      watch: { auto: true, loop: true, acts: { orrin: [["touch", 0, [15.2, G + 0.86, 4.8], down, 0.7, 0.2, "palm", [0, 0, 1]], ["look", [17, 1, 12]], ["wait", 4], ["touch", 1, [14.65, G + 0.86, 4.8], down, 0.7, 0.2, "palm", [0, 0, 1]], ["look", [22, 1, 15]], ["wait", 5], ["rest", 1, 0.8], ["look", [15, G + 0.8, 5]], ["wait", 4]] } }, // prettier-ignore
      ...(freed ? {} : { caged: { auto: true, loop: true, acts: { ansa: [["touch", 0, [10.68, 1.165, 2.9], down, 0.7, 0.8, "palm", [0, 0, 1]], ["touch", 1, [10.22, 1.165, 2.9], down, 0.7, 0.8, "palm", [0, 0, 1]], ["look", [18, 1.4, 2]], ["wait", 6], ["look", [11, 1.2, 5]], ["wait", 4]] } } }), // prettier-ignore
    },
  };
});

// ---------- what is left of it elsewhere ----------
// in the docks: the hut has a guard before it when they know somebody was down there; Ansa stands on the quay until you have gone up again
// in the Well: she has a corner by the docks' door, and the doorman has heard
{
  const more = (place, make) => { const was = LIFE[place]; if (was) LIFE[place] = s => { const l = was(s); make(l); return l; }; }; // prettier-ignore
  const folded = ["all", ["hold", 1, [0.078, 0.145, 0.262], [1, 0.25, -0.1], [0, 0, -1], 0.7, 0.3], ["hold", 0, [-0.085, 0.08, 0.27], [-1, 0.2, -0.1], [0, 0, -1], 0.7, 0.3]];
  more("docks", l => {
    if (fact("raid.shut")) {
      l.people.push({ id: "hutman", ...FOLK.hutman, x: -2, z: 16.9, yaw: -Math.PI / 2 });
      l.scenes.hutman = { auto: true, loop: true, acts: { hutman: [folded, ["look", [-12, 1.5, 12]], ["wait", 6], ["look", [8, 1.5, 12]], ["wait", 6]] } };
    }
    if (fact("raid.prisoner") === "freed" && !fact("raid.ansaUp")) {
      l.people.push({ id: "ansa", ...FOLK.ansa, x: 2.4, z: 19.6, yaw: -2.2, lines: ["Real air. It stinks. I love it.", "When you need something carried, you ask me first."] });
      l.scenes.ansaQuay = { auto: true, loop: true, acts: { ansa: [folded, ["look", [-4, 1.4, 10]], ["wait", 5], ["look", "you"], ["wait", 4]] } };
    }
  });
  more("well", l => {
    if (fact("raid.prisoner") === "freed") {
      factSet("raid.ansaUp", true);
      l.people.push({ id: "ansa", ...FOLK.ansa, x: 29.2, z: -2.2, yaw: 1.2, lines: ["You opened a door for me. I don't forget doors.", "Orrin still writes me down, I hear. One, female, gone."] });
      l.scenes.ansaWell = { auto: true, loop: true, acts: { ansa: [folded, ["look", [24, 1.4, 2]], ["wait", 6], ["look", "you"], ["wait", 4]] } };
    }
    const g = l.people.find(p => p.id === "gorm"), h = fact("raid.hurt") || 0; // prettier-ignore
    if (g && fact("raid.way")) g.lines = [h > 3 ? "The guards carried their own up last night. People smiled. Don't." : fact("raid.alarm") ? "The horn blew under the docks. First time in years." : "The guards count and count. Something's gone, and nobody was there.", ...(g.lines || [])];
  });
}
if (!PARTS.some(p => p[1] === "raid")) PARTS.splice(3, 0, ["A raid", "raid", "Mouse shoot · Q dodge · Space leap · C crouch, hold to stay low · E use, talk, grab from behind, drag · R load · K skills"]); // prettier-ignore

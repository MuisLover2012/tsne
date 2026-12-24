// ===== cell: the holding cell beside the Well. Three cages, a turnkey, your things in a locker where you can see them. Metres; the plan: =====
//   cages   z 0..3.6: A x 0..4.2 (Varrok, who taught you), B x 4.2..8.4 (yours; its gate at x 6.3; the grate low in the north wall, x 7.1..8.2), C x 8.4..12.6
//   guard   z 3.7..8.6: the turnkey's table x 9.6..11 by the south wall, the lockers on the east wall (yours at z 5), the way out in the west wall, z 6.4
//   crawl   behind the grate north to z -2.6, east, then south behind the lockers (x 12.95..14.05) to a hatch at z 8.4
// How you are in it is one fact, `law.in` (cellIs()): it is saved, and gone when you are out. What came of it: law.out, law.nights, law.told (LAW.md)
const cellIs = () => fact("law.in") || {};
const CELL = { L: null, knock: 0, nextK: 5, sick: 0, heard: 0, pinT: 0 };
FOE_KINDS.lawbar = { hp: 11, poise: 3.2, pace: 2.3, rush: 3.3, reach: 2.05, tool: "bar", plate: 0.2, rest: [0.25, 0.6], blows: ["sweep", "back", "slam"], looks: [FOLK.lane1.look, FOLK.lane2.look] };
FOE_KINDS.lawgun = { ...FOE_KINDS.gunner, hp: 6, rest: [0.7, 1.3], looks: [FOLK.lane2.look] };
Object.assign(FOLK, {
  brask: { voice: "tired", name: "Brask", look: { h: 1.83, fat: 0.7, broad: 1.1, build: 2, skin: 3, hair: [0.4, 0.37, 0.35], style: "monk", beard: "short", chin: "round", nose: "broken", belly: 1, old: true, top: "vest", suit: DYE.ink, under: DYE.umber, patch: DYE.mud, dark: DYE.ink, side: 1, strap: true, keys: true, pushed: true } },
  varrok: { voice: "old", name: "Varrok", look: { h: 1.79, fat: -0.5, broad: 1.02, skin: 12, hair: [0.55, 0.52, 0.48], style: "long", beard: "long", chin: "long", nose: "hooked", gaunt: 0.6, old: true, top: "coat", suit: DYE.mud, under: DYE.ash, patch: DYE.umber, dark: DYE.slate, side: -1, hoodDown: true } },
  mirel: { voice: "woman", name: "Mirel", look: { h: 1.69, fat: -0.2, broad: 0.94, fem: true, skin: 2, hair: [0.2, 0.14, 0.12], style: "bun", chin: "pointed", nose: "straight", top: "wrap", suit: DYE.bone, under: DYE.ash, patch: DYE.sand, dark: DYE.umber, side: 1 } },
}); // prettier-ignore
addMind("brask", { greed: 62, pride: 30, nerve: 45, temper: 30, loyal: 45 });
addMind("varrok", { greed: 20, nerve: 85, loyal: 80, trust: 58 });
addMind("mirel", { greed: 5, nerve: 70, loyal: 90, trust: 55 });
// who would come for you, best first: [who, is it so, what they say, where they stand with you]
const CELL_FRIENDS = [
  ["ansa", () => fact("raid.prisoner") === "freed", "You opened a door for me once. Here's one back."],
  ["ilse", () => (fact("row.ilseHelped") || fact("row.ilsePaid") || fact("row.berthLent")) && fact("row.putOut") !== "ilse", "I brought what I had. It was enough. Come on, out of there."],
  ["tess", () => ["in", "liked"].includes(lawStand("well")), "The stalls put in a cell each. Don't make us sorry."],
  ["tamsin", () => ["in", "liked"].includes(lawStand("dock")), "I told them you were on shift with me. So you were on shift with me."],
  ["maret", () => ["in", "liked"].includes(lawStand("row")), "The Row passed a cup round. Even Ketch put in. One. But he put in."],
]; // prettier-ignore
const cellFriend = () => CELL_FRIENDS.find(f => f[1]() && fact("law.told") !== f[0] && fact("law.came") !== f[0]);
const cellNights = () => clamp(Math.ceil(lawNum("law.mark") / 1.4), 1, 4);

// ---------- the place ----------
addPlaceSteps("cell", function* () {
  const C = RAIDC, o = { wear: 1 }, soft = { wear: 1, solid: false }, movers = [], doors = {}, L = {}, ticks = [], H = 2.6, X = 12.6, Z = 8.6, // prettier-ignore
    r = new Room("block", [-0.4, -0.25, 12.82, 8.85, -1, 3], [0.115, 0.092, 0.105]),
    q = new Room("crawl", [6.9, -2.9, 14.3, 8.9, -1, 2], [0.07, 0.056, 0.07]);
  r.sees.push(q), q.sees.push(r);
  r.haze = 0.004;
  deckAndRoof(r, 0, 0, X, Z, H, { worn: 0.95, plate: 1.4, hang: [[2.2, 5.6]], gone: [[8.8, 5]] });
  yield;
  const W = { c: [0.35, 0.29, 0.28], worn: 0.42, mix: 0.25 },
    n = hullWall(r, "N", 0, 0, X, H, [[7.1, 8.2, 1.22]], { ...W, plain: [[4.2, 8.4]] }),
    s = hullWall(r, "S", Z, 0, X, H, [], { ...W, plain: [[8.8, 12]] });
  yield;
  const w = hullWall(r, "W", 0, 0, Z, H, [[5.76, 7.04, 2.17]], { ...W, top: 2.21 }),
    e = hullWall(r, "E", X, 0, Z, H, [], { ...W, plain: [[3.8, 6.2]] });
  yield;
  // ---- the cages: uprights on a curb, a flat bar at the hip, plates between them up to the knee ----
  const cage = (ax, line, a, b) => {
    const p = (u0, v0, d0, u1, v1, d1, c, k = o) => (ax ? r.box(line + d0, v0, u0, line + d1, v1, u1, c, k) : r.box(u0, v0, line + d0, u1, v1, line + d1, c, k));
    p(a, 0, -0.06, b, ax ? 0.52 : 0.1, 0.06, C.rib), p(a, H - 0.16, -0.06, b, H - 0.02, 0.06, C.rib), p(a, 1.12, -0.03, b, 1.18, 0.03, [0.42, 0.25, 0.15]);
    for (let u = a + 0.07; u < b - 0.02; u += 0.135) p(u - 0.014, 0.1, -0.014, u + 0.014, H - 0.16, 0.014, WORN);
  };
  for (const x of [4.2, 8.4]) cage(1, x, 0.05, 3.54), r.box(x - 0.08, 0, 3.52, x + 0.08, H, 3.68, C.rib, o);
  for (const [a, b, g] of [[0.05, 4.12, 2.1], [4.28, 8.32, 6.3], [8.48, 12.55, 10.5]]) { // prettier-ignore
    cage(0, 3.6, a, g - 0.46), cage(0, 3.6, g + 0.46, b);
    r.box(g - 0.46, 2.06, 3.54, g + 0.46, H, 3.66, C.rib, o);
    const d = new Mover("gate" + Math.round(g), r, [g, 0, 3.68]);
    for (const [x0, y0, x1, y1] of [[-0.47, 0.02, 0.47, 0.1], [-0.47, 1.96, 0.47, 2.04], [-0.47, 0.1, -0.41, 1.96], [0.41, 0.1, 0.47, 1.96], [-0.41, 1.0, 0.41, 1.07]]) d.box(x0, y0, -0.03, x1, y1, 0.03, [0.56, 0.3, 0.14], o); // prettier-ignore
    for (let u = -0.3; u < 0.35; u += 0.15) d.box(u - 0.013, 0.1, -0.013, u + 0.013, 1.96, 0.013, WORN, o);
    d.box(0.27, 0.93, 0.03, 0.46, 1.15, 0.085, STEEL, soft), d.box(0.34, 1.02, 0.085, 0.385, 1.07, 0.09, BLACK, SOFT);
    Object.assign(d, { shut: g, open: 0, want: 0, locked: true, wide: -0.86, n: 0 }), (d.tick = dt => doorTick(d, dt)), d.tick(0);
    movers.push(d);
    if (g === 6.3) doors.gate = d;
  }
  yield;
  // ---- in each cage a bunk of plate, a thin mat, a bucket. In yours the marks of who sat here before ----
  for (const [x, z, c] of [[0.12, 0.35, "grey"], [4.36, 0.35, "rust"], [11.75, 0.4, "moss"]]) { // prettier-ignore
    r.box(x, 0.36, z, x + 0.74, 0.42, z + 1.9, [0.33, 0.24, 0.17], o);
    for (const v of [z + 0.05, z + 1.75]) r.box(x + 0.05, 0, v, x + 0.69, 0.36, v + 0.08, C.rib, o);
    r.box(x + 0.03, 0.42, z + 0.03, x + 0.71, 0.48, z + 1.86, CLOTHS[c], { kind: "cloth", solid: false }), r.box(x + 0.1, 0.48, z + 0.06, x + 0.62, 0.55, z + 0.38, CLOTHS.sand, { kind: "cloth", solid: false });
  }
  modelAt(r, "bucket", 5.6, 0, 0.25, "N"), modelAt(r, "bucket", 0.6, 0, 2.7, "N"), modelAt(r, "bucket", 9.0, 0, 0.3, "N");
  for (let i = 0; i < 31; i++) { const g = Math.floor(i / 5), k = i % 5, u = 5.35 + (g % 4) * 0.36, v = 1.62 - Math.floor(g / 4) * 0.2; k < 4 ? n(u + k * 0.045, v, 0.045, u + k * 0.045 + 0.012, v + 0.12, 0.05, [0.7, 0.62, 0.5], SOFT) : n(u - 0.03, v + 0.05, 0.05, u + 0.18, v + 0.064, 0.054, [0.7, 0.62, 0.5], SOFT); } // prettier-ignore
  footDirt(r, 6.3, 3.4, 6.3, 0.8, 0, 9), footDirt(r, 0.6, 6.4, 10, 6.4, 0, 16), puddle(r, 2.3, 4.9, 1.3, 0.7), floorPatch(r, 7.1, 5.4, 8.3, 6.5);
  yield;
  // the grate, and the pipe over it that knocks
  const g = new Mover("grate", r, [7.65, 0, 0]);
  for (const [a, b, c, d] of [[-0.61, 0.02, 0.61, 0.1], [-0.61, 1.13, 0.61, 1.21], [-0.61, 0.1, -0.53, 1.13], [0.53, 0.1, 0.61, 1.13]]) g.box(a, b, 0.01, c, d, 0.07, [0.45, 0.29, 0.18], o); // prettier-ignore
  for (let u = -0.45; u < 0.5; u += 0.15) g.box(u - 0.02, 0.1, 0.022, u + 0.02, 1.13, 0.05, WORN, o);
  movers.push(g), (L.grate = g);
  pipeRun(r, [[0.1, 2.3, 0.2], [X - 0.1, 2.3, 0.2]], 0.1, C.rust, { joints: 2.1 }), pipeRun(r, [[8.32, 0, 0.16], [8.32, 2.3, 0.16]], 0.06, STEEL, {}); // prettier-ignore
  // ---- the turnkey's side: his table and lamp, papers, the lockers, a bench nobody sits on ----
  r.box(9.5, 0.72, 7.5, 11.2, 0.78, 8.3, [0.38, 0.26, 0.18], o);
  for (const x of [9.56, 11.06]) for (const z of [7.56, 8.16]) r.box(x, 0, z, x + 0.08, 0.72, z + 0.08, C.rib, o); // prettier-ignore
  modelAt(r, "mug", 10.9, 0.78, 7.9, "N", { solid: false }), modelAt(r, "tray", 9.9, 0.78, 7.75, "N", { solid: false });
  for (let i = 0; i < 5; i++) r.box(10.25 + i * 0.03, 0.78 + i * 0.006, 7.7 + 0.03 * hash(i), 10.5 + i * 0.03, 0.786 + i * 0.006, 8.02, PAPER, { kind: "cloth", solid: false });
  for (let i = 0; i < 4; i++) paperSheet(s, 9.4 + i * 0.52, 1.5 + 0.07 * (i % 2), 0.36, 0.46, 9 + i * 3);
  modelAt(r, "stool", 8.9, 0, 7.8, "N"), modelAt(r, "bench", 3.6, 0, Z - 0.06, "S", { w: 1.8 });
  for (const z of [4.35, 5.0, 5.65]) modelAt(r, "lockerBody", X - 0.06, 0, z, "E"), r.box(X - 0.54, 0.95, z - 0.27, X - 0.08, 0.965, z + 0.27, [0.3, 0.3, 0.36], soft);
  const front = (name, z, at) => { const d = new Mover(name, r, at); d.box(-0.02, 0.07, -0.29, 0, 0.13, 0.29, C.plate, soft), d.box(-0.02, 1.85, -0.29, 0, 1.91, 0.29, C.plate, soft); for (let u = -0.27; u < 0.29; u += 0.09) d.box(-0.014, 0.13, u - 0.008, -0.004, 1.85, u + 0.008, WORN, soft); d.box(-0.05, 0.98, 0.17, -0.02, 1.08, 0.27, [0.6, 0.42, 0.2], soft); movers.push(d); return d; }; // prettier-ignore
  front("lockA", 4.35, [X - 0.57, 0, 4.35]), (L.lock = front("lock", 5, [X - 0.57, 0, 5])), front("lockC", 5.65, [X - 0.57, 0, 5.65]);
  numberPlate(e, 5.0, 2.1, 2, { d: 0.06 });
  // what they took from you, behind its bars: the things themselves
  L.mine = [];
  const inLocker = fact("law.locker");
  if (inLocker) {
    const put = (name, y, dz, make) => { const m = new Mover(name, r, [X - 0.3, y, 5 + dz]); make(m); for (const b of m.list) b.solid = false; movers.push(m), L.mine.push(m); }; // prettier-ignore
    if (inLocker.cells) put("mycells", 1.625, 0.12, m => { for (let i = 0; i < Math.min(8, inLocker.cells); i++) m.box(-0.1 + (i % 4) * 0.05, 0, -0.06 + Math.floor(i / 4) * 0.055, -0.065 + (i % 4) * 0.05, 0.1, -0.025 + Math.floor(i / 4) * 0.055, [1, 0.62, 0.24], { glow: 0.35, lampless: true }); }); // prettier-ignore
    put("mybag", 0.965, 0, m => { const c = [0.42, 0.29, 0.17]; m.box(-0.13, 0, -0.22, 0.1, 0.07, 0.02, c, { kind: "cloth" }), m.box(-0.12, 0.07, -0.21, 0.09, 0.12, 0.01, c.map(v => v * 0.8), { kind: "cloth" }); }); // prettier-ignore
    [...new Set(inLocker.have.map(h => h.id))].filter(id => THINGS[id] && !THINGS[id].big).slice(0, 6).forEach((id, i) => put("my" + id, [0.965, 0.965, 0.09, 0.09, 1.625, 0.09][i], [0.08, 0.19, -0.15, 0.12, -0.15, 0][i], m => THINGS[id].make(m)));
  }
  yield;
  // ---- light: one that fails over the cages, his, a small red-orange one over the lockers ----
  L.over = ceilingLamp(r, 6.3, 5.0, H, { w: 0.9, d: 0.34, power: 15, reach: 8.5, c: [1, 0.55, 0.26], fill: 0.35, fail: "stutter", failing: 0.35 });
  L.table = shopLamp(r, 10.4, 7.85, 1.85, H, { c: [1, 0.66, 0.34], power: 8, reach: 6 });
  ceilingLamp(r, 11.0, 5.0, H, { w: 0.5, d: 0.26, power: 5.5, reach: 5, c: [1, 0.6, 0.3], fill: 0.4 }); // over the lockers
  r.lamp(X - 0.42, 1.55, 5, { power: 1.5, reach: 1.7, cone: 178, fill: 0.8, shadow: false, c: [1, 0.66, 0.36], bare: true }); // (what the cells in there give)
  wallLamp(e, 5.0, 2.36, { size: 1.2, power: 3.6, reach: 4.4, c: [1, 0.5, 0.2], fill: 0.5 });
  wallLamp(n, 6.3, 2.02, { size: 1.2, power: 6, reach: 5, c: [1, 0.5, 0.2], fail: "dip", failing: 0.3, fill: 0.6 });
  wallLamp(w, 5.1, 2.0, { size: 1.2, power: 4, reach: 5, c: [1, 0.42, 0.15] }), wallLamp(n, 2.1, 2.02, { power: 5, reach: 4.6, c: [1, 0.5, 0.22], fill: 0.5 }), wallLamp(n, 10.4, 1.95, { power: 5, reach: 4.6, c: [1, 0.55, 0.28], fill: 0.45 });
  streaks(n, 5.0, 2.1, 0.5, 1.5, 0.05), streaks(n, 7.9, 2.15, 0.3, 0.8, 0.05), handDirt(n, 6.6, 0.95, 0.9, 0.5), handDirt(w, 7.4, 1.2, 0.5, 0.5);
  ticks.push(drip([2.3, H - 0.05, 4.9], 0.02, r, 2.9));
  doors.out = slideDoorZ([r], movers, -0.25, 6.4, { name: "out", c: [0.5, 0.27, 0.15], bare: 14 });
  yield;
  // ---- the crawlway ----
  {
    const c = [0.24, 0.21, 0.22], T = 1.224, lay = (x0, z0, x1, z1) => (q.box(x0, -0.3, z0, x1, 0, z1, c, { kind: "deck", wear: 1 }), q.box(x0, T, z0, x1, T + 0.2, z1, c, o)), wall = (x0, z0, x1, z1) => q.box(x0, -0.1, z0, x1, T + 0.1, z1, c, o); // prettier-ignore
    lay(7.1, -1.4, 8.2, 0.02), lay(6.9, -2.6, 14.05, -1.4), lay(12.95, -1.4, 14.05, 8.4);
    wall(6.9, -1.4, 7.1, -0.2), wall(8.2, -1.4, 12.95, -1.2), wall(6.7, -2.6, 6.9, -1.4), wall(6.7, -2.8, 14.25, -2.6), wall(14.05, -2.6, 14.25, 8.4), wall(12.8, -1.2, 12.95, 8.4), wall(12.8, 8.4, 14.25, 8.6), wall(8.2, -1.2, 8.3, -0.2);
    for (let z = -0.6; z < 8; z += 1.3) for (const x of [12.95, 13.99]) q.box(x, 0, z, x + 0.06, T, z + 0.08, C.rib, soft); // prettier-ignore
    pipe(q, [8.4, 1.1, -1.5], [12.9, 1.1, -1.5], 0.05, C.rust, { joints: 1.3 });
    for (const [x, z] of [[10.4, -2.0], [13.5, 2.2], [13.5, 7.6]]) { const f = q.box(x - 0.13, T - 0.045, z - 0.08, x + 0.13, T - 0.004, z + 0.08, [1, 0.5, 0.2], { glow: 0.12, solid: false }); q.lamp(x, T - 0.09, z, { power: 2.6, reach: 4.6, c: [1, 0.44, 0.16], cone: 178, face: f, fill: 0.8, shadow: false }); } // prettier-ignore
    q.box(12.95, 0.3, 4.72, 12.965, 1.1, 5.28, [0.5, 0.33, 0.2], soft); // the back of your locker
    q.box(13.05, 0.1, 8.36, 13.95, 1.1, 8.4, [0.62, 0.3, 0.13], soft);
  }
  Object.assign(CELL, { L, knock: 0, nextK: 5, sick: 0, sickT: 0, heard: 0, last: 0, busy: false });
  return {
    name: "The holding cell", rooms: [r, q], movers, doors, uses: [], spawn: [6.4, 2.0, Math.PI / 2],
    story: { people: {} }, ready: cellReady, tick: dt => (ticks.forEach(t => t(dt)), cellTick(dt)),
  }; // prettier-ignore
});
addLife("cell", () => {
  const PI = Math.PI,
    f = cellFriend(),
    who = (id, x, z, yaw, o = {}) => ({ id, ...FOLK[id], lines: null, x, z, yaw, ...o }),
    third = fact("law.blamed") || "mirel",
    gone = fact("law.told") === "varrok";
  CELL.friend = f || null;
  return {
    people: [
      who("brask", 10.35, 6.95, PI / 2, { stance: { width: 0.17, toe: 0.2 } }),
      ...(gone ? [] : [who("varrok", 3.35, 2.75, 0, { seat: { x: 3.35, z: 2.75, h: 0.45, yaw: 0 }, arms: ["lap", "lap"] })]),
      who(third, 9.2, 2.6, PI, { stance: { shift: 0.04 } }),
      ...(f ? [who(f[0], 1.2, 6.4, 0)] : []),
    ],
    furniture: [],
    scenes: {
      brask: { auto: true, loop: true, acts: { brask: [["look", [10.4, 0.8, 7.9]], ["wait", 9], ["look", null], ["walk", [[6.9, 5.0]], 0.9, -PI / 2], ["look", "you"], ["wait", 3.2], ["look", null], ["walk", [[2.4, 5.0]], 0.9, -PI / 2], ["wait", 2.4], ["walk", [[6.9, 5.2], [10.35, 6.95]], 0.9, PI / 2], ["wait", 4]] } },
    },
  }; // prettier-ignore
});
boxesAdd("cell", P => modelAt(P.rooms[0], "stool", 3.35, 0, 2.58, "N"));

// ---------- what is so when you come in ----------
function cellReady() {
  const I = cellIs();
  if (I.gate) cellGate(true);
  if (I.grate < 0 || I.grate >= 9) cellGrateAside(I.grate >= 9);
  PLACE.uses.push(
    { at: [4.75, 0.6, 1.3], near: 2, say: () => (I.done || TALK.on ? "" : "Lie down and let the time go by"), go: cellServe },
    { at: () => [6.62, 1.05, 3.66], near: 1.5, say: () => (cellPin() && !I.gate && !CELL.sick ? ["Feel for the first pin", "The second pin", "The last pin"][I.pins || 0] : ""), touch: { at: [6.66, 1.04, 3.62], n: [0, 0, -1], form: "press", hold: 0.8 }, go: cellPick }, // prettier-ignore
    { at: [7.65, 0.65, 0.05], near: 1.7, say: () => ((I.grate || 0) >= 0 && (I.grate || 0) < 9 && !I.done ? "Pull at the grate" : ""), touch: { at: [7.65, 0.7, 0.07], n: [0, 0, 1], form: "hook", hold: 0.6 }, go: cellPull }, // prettier-ignore
    jobFace("varrok", "Talk to Varrok", cellVarrok, 2.6),
    jobFace(fact("law.blamed") || "mirel", () => (fact("law.blamed") ? "Talk to Wick" : "Talk to the woman"), () => (fact("law.blamed") ? cellWick() : cellMirel()), 2.6), // prettier-ignore
    jobFace("brask", () => (CELL.sick || I.shutIn ? "" : I.done ? "Talk to Brask" : "Call the turnkey"), cellBrask, 3.4),
    { at: [9.5, 1.3, 5.4], near: 6, tight: () => true, say: () => (!I.done && !I.gate && BODY.z < 3.6 && !cellNearBrask() && !TALK.on ? "Call the turnkey" : ""), go: cellCall }, // prettier-ignore
    { at: [12.0, 1.1, 5], near: 1.7, say: () => (fact("law.locker") && BODY.x < 12.7 ? "Take your things" : ""), touch: { at: [12.02, 1.03, 5.2], n: [-1, 0, 0], form: "hook", hold: 0.3 }, go: () => cellThings() }, // prettier-ignore
    { at: [12.97, 0.7, 5], near: 1.6, say: () => (fact("law.locker") && BODY.x > 12.8 ? "Reach into your locker from behind" : ""), go: () => cellThings() },
    { at: [13.5, 0.6, 8.38], near: 1.5, say: () => (BODY.x > 12.8 ? "Push the hatch open" : ""), go: () => cellLeave("grate") },
    { at: [-0.1, 1.2, 6.4], near: 1.9, say: () => (BODY.z > 3.7 ? "Go out to the Well" : ""), go: () => cellLeave(I.done || "pick") },
    { at: [6.3, 1.2, 3.7], near: 2.2, say: () => (CELL.sick === 2 && BODY.z > 3.95 ? "Shut the cage on him" : ""), go: cellShutIn },
  );
}
const cellNearBrask = () => ((p = mindBody("brask")) => !!p && len2(p.x - BODY.x, p.z - BODY.z) < 3.4)();
const cellPin = () => isFrom("thief") || cellIs().pin;
function cellGate(open) {
  const d = PLACE.doors.gate;
  d.locked = !open;
  doorSet(d, open);
}
function cellGrateAside(off) {
  if (off) ((CELL.L.grate.at[0] = 6.42), (CELL.L.grate.at[2] = 0.05));
}
// your things out of the locker, and on you again
function cellThings() {
  const K = fact("law.locker"),
    D = gearData();
  if (!K) return;
  for (const h of K.have) D.have.push(h);
  QUEST.cells += K.cells;
  QUEST.showCells = 4;
  factSet("law.locker", "");
  factSet("law.gun", false);
  for (const m of CELL.L ? CELL.L.mine : []) m.hidden = true;
  if (CELL.L && BODY.x < 12.8) CELL.L.lock.hidden = true;
  sfx("locker", null, 0.8);
  callSafe("gearWear", gearWear);
}
// ---------- in ----------
// they take you there. why: "along" (you came by yourself), "beaten"
function lawCell(why = "along") {
  if (LAW.fade || PLACE.id === "cell") return;
  if (TALK.on) ((TALK.done = null), talkShut());
  LAW.mode = "stop";
  FIGHT.down && (FIGHT.down = 1.3);
  lawFade(() => {
    if (PLACE.fight && PLACE.lawArmed) lawFightOff();
    FIGHT.down = 0;
    const D = gearData(),
      hot = lawHotThings();
    if (gearHeld()) (D.have.push({ id: gearHeld(), n: 1, hot: (D.hand || {}).hot || "" }), gearFree());
    const old = fact("law.locker") || { cells: 0, have: [] }; // (what you once left here is still in it; not the gun: that one is at Tamo's)
    factSet("law.locker", { cells: QUEST.cells + old.cells, have: [...old.have.filter(r => r.id !== "tack"), ...D.have.filter(r => !r.hot && !lawNever(r.id))] });
    for (const slot of ["body", "head"]) if (/guard/.test(D.worn[slot] || "")) delete D.worn[slot];
    for (const r of D.have) if (r.hot) mindTake(r.hot, "returned", r.hot, 100, 0.5);
    factSet("law.gun", D.have.some(r => (THINGS[r.id] || {}).gun || (THINGS[r.id] || {}).arm));
    D.have = [];
    QUEST.cells = 0;
    if (hot.length) factAdd("law.fine", 2);
    factAdd("law.cell");
    factSet("law.out", "");
    factSet("law.in", { why, nights: 0, pins: 0, grate: 0, withMan: WITH.on });
    if (WITH.on) (mateStop(), Object.assign(WITH, { on: false, up: false, want: false }));
    if (lawNum("law.mark") < 1) factSet("law.mark", 1);
    placeStart("cell");
    PLAYING = true;
    LAW.mode = "";
    saveNow();
    worldAfter(1.6, () => cellSay("brask", why === "beaten" ? "Awake? Good. You bleed on my floor, you mop my floor." : "Two. Same as the locker. Your things are in there. Look, don't touch.", 3.6));
    worldAfter(7, () => !TALK.on && mindBody("varrok") && cellSay("varrok", lawNum("law.cell") > 1 ? "Back again. I kept the draught out for you." : "Well, well. I know that walk.", 2.8));
  });
}
const cellSay = (id, text, secs = 2.6) => mindBody(id) && say(mindBody(id), text, secs);
// ---------- out ----------
// free to go, by right: the gate stands open
function cellFree(how, words) {
  const I = cellIs();
  I.done = how;
  I.gate = true;
  lawClean();
  cellGate(true);
  sfx("button", [6.6, 1, 3.7], 0.8);
  if (words) cellSay("brask", words, 3.2);
}
function cellLeave(how) {
  const I = cellIs();
  if (how === "pick" && I.shutIn) how = "trick";
  I.done ||= how;
  lawFade(() => {
    factSet("law.out", how);
    factSet("law.left", lawNum("law.cell")); // (somebody will have something to say about it: cellLater)
    if (["pick", "grate", "trick"].includes(how)) {
      if (fact("law.locker")) (factSet("law.lost", true), factSet("law.locker", { ...fact("law.locker"), left: true }));
      crimeDone("breakout", { seen: false });
      factSet("law.fine", Math.max(8, lawNum("law.fine")));
      factSet("law.mark", how === "grate" ? 1.9 : 2.7);
      factSet("law.last", "breakout");
      factSet("law.torn", 0);
    } else if (fact("law.locker")) cellThings();
    if (how === "trick") factSet("law.tricked");
    if (lawNum("law.nights") >= 2 || I.nights >= 2) cellMissedOut();
    const man = I.withMan;
    factSet("law.in", "");
    callSafe("heistAgain", heistAgain); // (no gun on you now? Then it hangs at Tamo's again)
    placeStart("well");
    bodyPlace(8.1, 7.7, -0.6);
    PLAYING = true;
    if (["lift", "car", "ride", "down"].includes(QUEST.step)) questGo("well");
    if (man) withHere();
    saveNow();
  });
}
// the world went on without you
function cellMissedOut() {
  if (fact("row.rent") === "owed") factSet("row.rent", "double");
  if (fact("row.hobFeels") === "warm") factSet("row.hobFeels", "cold");
  if (!jobIs("shove") && fact("job.shove.met") !== false) (jobEnd("shove", "well", "late"), factSet("law.late", "venn"));
}
// ---- served ----
function cellServe() {
  const I = cellIs(),
    n = cellNights();
  if (I.done) return;
  lawFade(
    () => {
      I.nights += n;
      factAdd("law.nights", n);
      const K = fact("law.locker"),
        cut = K ? Math.min(K.cells, Math.ceil(lawFine() / 2)) : 0;
      if (K) K.cells -= cut;
      bodyPlace(5.6, 1.8, 0.9);
      cellFree("served", cut ? `That's you done. ${cut} cells for the soup.` : "That's you done. Mind the step.");
    },
    n === 1 ? "One night" : `${n} nights`,
  );
}
// ---- the pin: three of them; he must not look, and what you have found slips back if you wait too long ----
function cellPick() {
  const I = cellIs();
  if (jobSees("brask", 11) || cellHears()) {
    if (isFrom("thief") && !I.warned) return ((I.warned = true), (I.pins = 0), cellSay("brask", "Hands off my lock.", 2.4)); // prettier-ignore
    I.pin = false;
    I.pins = 0;
    I.warned = true;
    cellSay("brask", "I'll have that. And you can sit on the other side of the cage.", 3);
    return void factAdd("law.fine", 2);
  }
  I.pins = (I.pins || 0) + 1;
  CELL.pinT = 22;
  sfx("button", [6.6, 1, 3.7], 0.35 + I.pins * 0.1);
  if (I.pins < 3) return;
  I.gate = true;
  I.done = "";
  cellGate(true);
  hudTell("It is open. He has good ears and a bad neck", 4);
}
const cellHears = () => ((p = mindBody("brask")) => p && len2(p.x - BODY.x, p.z - BODY.z) < 1.9)();
// ---- the grate: only while the pipe knocks ----
function cellPull() {
  const I = cellIs();
  if (CELL.knock <= 0) {
    I.heard = (I.heard || 0) + 1;
    sfx("rattle", [7.65, 0.6, 0], 1);
    if (I.heard > 2) ((I.grate = -1), cellSay("brask", "Enough. I've a chain for that.", 2.8), worldAfter(1.6, () => sfx("locker", [7.65, 0.6, 0], 1)));
    else (cellSay("brask", I.heard > 1 ? "I heard that. One more and I chain it." : "What was that?", 2.6), cellCall());
    return;
  }
  I.grate = (I.grate || 0) + (isFrom("hauler") ? 2 : 1);
  sfx("stagger", [7.65, 0.6, 0], 0.5);
  CELL.L.grate.at[2] = 0.012 * I.grate;
  if (I.grate < 4) return;
  I.grate = 9;
  cellGrateAside(true);
  sfx("rattle", [7, 0.6, 0], 0.7);
  hudTell("Off. It is low in there: go down on your knees", 4);
}
// ---- he comes when you call ----
function cellCall() {
  const p = mindBody("brask");
  if (!p || CELL.busy) return;
  CELL.busy = true;
  p.path = null;
  jobAct("brask", [["look", "you"], ["walk", [[6.75, 4.95]], 1.15, -Math.PI / 2], ["wait", 9], ["call", () => (CELL.busy = false)]], false, cellRound);
  worldAfter(12, () => (CELL.busy = false));
}
const cellRound = () => !CELL.sick && !cellIs().shutIn && jobAct("brask", SCENES.list.brask.acts.brask.slice(7).concat(SCENES.list.brask.acts.brask.slice(0, 7)), true);
function cellBrask() {
  const I = cellIs(),
    K = fact("law.locker") || { cells: 0 },
    price = Math.max(4, Math.round(lawFine() * 1.5)),
    f = CELL.friend && FOLK[CELL.friend[0]],
    back = () => !CELL.sick && cellRound(),
    name = (id, words) => [words, "named", () => ((CELL.T.named = id), 0), { need: () => (id === "varrok" ? !!mindBody("varrok") : !fact("law.told")) }];
  CELL.T = {};
  if (I.done) return jobTalk("brask", "a", { a: { say: ["Locker's open. Door's there. Don't come back. You will, but don't."] } });
  jobTalk(
    "brask",
    "a",
    {
      a: {
        say: ["What."],
        opts: [
          [`Pay your way out: ${price} cells, from my locker`, "paid", () => (K.cells -= price), { need: () => K.cells >= price }],
          ["How long do I sit here?", "long"],
          [f ? `Send word to ${f.name.replace("Water keeper", "the water keeper")}` : "Send word to somebody", f ? "word" : "nobody", null, { need: () => !I.asked }],
          ["I'm sick. I can't. I can't breathe", "sick", null, { need: () => !fact("law.tricked") }],
          ["I'm sick. I can't. I can't breathe", "sick2", null, { need: () => !!fact("law.tricked") }],
          ["What if I gave you a name?", "deal", null, { need: () => !fact("law.told") }],
          ["Inspection, fourth watch. Your list is wrong, and so is your collar", "watch", null, { need: () => isFrom("guard") && !I.watched, tag: "Guard" }],
          ["Nothing", null],
        ],
      }, // prettier-ignore
      paid: { run: () => (I.gave = true), say: [`${price}. Right. You could have said so at the start.`] },
      long: { say: [cellNights() > 1 ? `${cellNights()} nights, by the list.` : "A night, by the list.", "Whatever waits for you out there, it can wait. Or it won't."], next: "a" },
      word: { run: () => (I.sent = true), say: ["It's a long way for my legs. I'll send the boy."] },
      nobody: { run: () => (I.asked = true), say: ["Who?"], opts: [["...", "none"]] },
      none: { say: ["Take your time.", "That's all right. Most of them can't think of one either."] },
      sick: { run: () => (CELL.sick = 1), say: ["Not on my shift. No, no, no. Not on my shift."] },
      sick2: { say: ["You were sick last time. I sat in there until the morning.", "Be sick quietly."] },
      deal: {
        say: ["That's worth a door. Whose?"],
        opts: [
          name("ketch", "Ketch, on Berth Row. Forty tins, and not one has a paper"),
          name("sava", "The stall keeper in the Well. That's guard water she sells"),
          name("varrok", "Him. In there. He's been working on the grate"),
          ["No. Forget it", "a"],
        ],
      }, // prettier-ignore
      named: { say: ["...That'll do. That'll do nicely.", "Funny. They always look smaller on the way out."] },
      watch: { run: () => (I.watched = true), say: [mindPush("brask", "others", { hard: 26 }) ? "Fourth. ...You're the one who walked off." : "Nice try. You sat with a list yourself."] },
    },
    () => {
      if (I.gave) return cellFree("paid", "Everything's in there. I count too.");
      if (I.sent && !I.asked) return ((I.asked = true), cellWord());
      if (CELL.sick === 1) return cellSick();
      if (CELL.T.named) return cellTold(CELL.T.named);
      if (I.watched && !I.watch2) return ((I.watch2 = true), mindOf("brask").pat > 70 ? cellFree("friend", "I never had you here. Take the locker and go.") : back());
      back();
    },
  );
}
function cellTold(id) {
  factSet("law.told", id);
  mindTake(id, "told", id);
  if (id === "varrok") cellSay("varrok", "...I taught you that lock. I taught you every lock.", 4);
  cellFree("deal", "Go on, before I ask for two.");
}
// ---- a friend: it takes them a night, and then they stand there ----
function cellWord() {
  const f = CELL.friend;
  lawFade(
    () => {
      const I = cellIs();
      I.nights++;
      factAdd("law.nights");
      factSet("law.came", f[0]);
      factAdd("law.owes." + f[0]);
      bodyPlace(6.35, 2.5, Math.PI / 2);
      const p = jobPut(f[0], 5.9, 4.75, -Math.PI / 2);
      jobAct("brask", [["look", "you"], ["wait", 3]], false, cellRound);
      jobPut("brask", 7.2, 5.0, -Math.PI / 2);
      if (p) personLook(p, "you");
      worldAfter(1.0, () => p && say(p, f[2], 4));
      worldAfter(4.6, () => cellFree("friend"));
      worldAfter(6, () => mindGlance(mindBody("brask"), p && p.head_, 2));
    },
    "A night goes by",
  );
}
// ---- sick: he opens and comes in; whoever is quick stands outside ----
function cellSick() {
  cellGate(true);
  jobAct("brask", [["walk", [[6.35, 4.5]], 1.5, -Math.PI / 2], ["wait", 0.7], ["walk", [[6.35, 2.9], [5.55, 1.9]], 1.3, Math.PI], ["call", () => ((CELL.sick = 2), (CELL.sickT = 0))], ["say", "Where does it hurt? Show me. Not on the mat.", 2.8], ["wait", 7], ["say", "...You're not sick.", 2], ["walk", [[6.35, 2.9], [6.35, 4.6]], 1.2, -Math.PI / 2], ["call", () => cellSickOver()]], false, () => cellRound()); // prettier-ignore
  hudTell("When he bends over the bunk, be on the other side of the gate", 4.5);
}
function cellSickOver() {
  if (cellIs().shutIn) return;
  CELL.sick = 0;
  if (BODY.z > 3.7) cellBack();
  cellGate(false);
  factSet("law.tricked");
}
function cellShutIn() {
  const I = cellIs();
  CELL.sick = 3;
  I.shutIn = true;
  I.gate = false;
  PLACE.doors.gate.want = 0;
  PLACE.doors.gate.locked = true;
  sfx("doorShut", [6.3, 1, 3.7], 1);
  factSet("law.tricked");
  mindTake("brask", "accused", "brask");
  jobAct("brask", [["walk", [[6.35, 3.05]], 1.6, Math.PI / 2], ["look", "you"], ["say", "No. No! Open that. ...Please?", 3], ["wait", 5], ["say", "They'll laugh at me. You know that?", 3], ["wait", 30]], true);
  worldAfter(2.4, () => cellSay("varrok", "Ha! Oh, I've waited two years for that.", 3));
}
// he has you by the collar, and you are back in
function cellBack() {
  const I = cellIs();
  cellSay("brask", "Oh no you don't.", 2);
  lawFade(() => {
    bodyPlace(6.4, 2.0, Math.PI / 2);
    Object.assign(I, { gate: false, pins: 0, pin: false, shutIn: false });
    CELL.sick = 0;
    PLACE.doors.gate.want = PLACE.doors.gate.open = 0;
    PLACE.doors.gate.locked = true;
    PLACE.doors.gate.tick(0);
    factAdd("law.fine", 3);
    lawMark(0.4);
    cellRound();
  });
}
function cellTick(dt) {
  const I = cellIs(),
    p = mindBody("brask");
  if (CELL.shown !== PLACE && SCENES.place === PLACE) ((CELL.shown = PLACE), CELL.friend && !I.done && jobHide(CELL.friend[0]), I.done && cellGate(true));
  // the pipe knocks some seconds, then is still; the lamp under it dips with it
  if ((CELL.nextK -= dt) <= 0) ((CELL.nextK = 13 + 4 * hash(LAW.clock)), (CELL.knock = 4.5));
  if (CELL.knock > 0) {
    CELL.knock -= dt;
    if ((CELL.last -= dt) <= 0) ((CELL.last = 0.42 + 0.2 * hash(CELL.knock)), sfx("rattle", [7.8, 2.2, 0.3], 0.8), sfx("drip", [8.3, 1.5, 0.3], 0.5));
  }
  if (I.pins && !I.gate && (CELL.pinT -= dt) < 0) ((I.pins = 0), hudTell("The pins fall back"));
  if (I.gate && !I.done && !I.shutIn && !LAW.fade && p && BODY.z > 3.8 && BODY.x < 12.8 && CELL.sick !== 2) {
    // out without leave: his eyes, or your steps close behind him
    if (jobSees("brask", 8) || (len2(p.x - BODY.x, p.z - BODY.z) < 2.4 && BODY.pace > 0.5 && BODY.low < 0.5)) cellBack();
  }
}
// ---------- who sits beside you ----------
function cellVarrok() {
  const I = cellIs(),
    old = isFrom("thief"),
    met = fact("law.varrok");
  factSet("law.varrok", true);
  jobTalk("varrok", met && fact("law.told") !== "varrok" ? "again" : "a", {
    a: { say: [old ? "Hands like that, and you got caught? I taught you better." : "New face. Sit on the floor, it's cleaner than the bunk.", "Two years. They ask who I sold to. I ask what's for supper."], opts: [["Who did you sell to?", "sold"], ["Is there a way out of here?", "way"], ["Do you need anything?", "need"], ["Leave him be", null]] }, // prettier-ignore
    again: { say: ["Still here? Me too."], opts: [["Is there a way out of here?", "way"], ["Do you need anything?", "need", null, { need: () => !fact("law.gave.varrok") }], ["Leave him be", null]] }, // prettier-ignore
    sold: { say: ["Everybody. The guards most. Why do you think I'm still alive?"], next: "a2" },
    a2: { say: ["Something else?"], opts: [["Is there a way out of here?", "way"], ["Do you need anything?", "need"], ["No", null]] },
    way: { say: ["That grate. Four good pulls. But he has ears.", "Wait for the pipe. When it knocks, pull. When it stops, sit still.", "It comes out behind the lockers. Put your arm in. You'll know your own coat."], opts: [["And the lock?", "lock"], ["Then why are you here?", "why"], ["Thank you", null]] }, // prettier-ignore
    lock: { say: [old || I.pin ? "You have a pin. I can hear it in your collar. Three of them, and only when his back is turned." : fact("law.gave.varrok") ? "Here. Bent it myself. Three pins, and only when his back is turned." : "For a friend I'd have a pin."], run: () => !old && fact("law.gave.varrok") && !I.pin && ((I.pin = true), hudTell("He passes you a bent pin")) }, // prettier-ignore
    why: { say: ["Where would I go? My knees are older than that wall."] },
    need: { say: ["Somebody to say it to. My girl carries crates up there. Tamsin. She thinks I'm dead.", "It's better, maybe. I don't know. You tell me."], opts: [["I'll tell her you're alive", "tell", () => cellGave("alive")], ["Let her think it", "dead", () => cellGave("dead")], ["That's not mine to carry", "no"]] }, // prettier-ignore
    tell: { say: ["...Tell her I still can't whistle. Then she'll know it's true.", "Put your hand through. Here. It's bent, but it's good."] },
    dead: { say: ["Yes. That's what I thought too.", "Put your hand through. For thinking about it."] },
    no: { say: ["No. No, it isn't."] },
  }); // prettier-ignore
}
function cellGave(what) {
  factSet("law.gave.varrok", what);
  mindTake("varrok", "helped", "varrok");
  if (!isFrom("thief")) ((cellIs().pin = true), worldAfter(5, () => hudTell("You have a bent pin")));
}
function cellMirel() {
  const I = cellIs();
  jobTalk("mirel", "a", {
    a: { say: ["They said I sang too long. In the lane, at shift change. Forty people stood still.", "That's the crime. Forty people stood still."], opts: [["Sing it here", "sing", () => ((I.sung = true), factSet("law.gave.mirel", true))], ["The old words, half aloud", "words", () => factSet("law.gave.mirel", true), { need: () => isFrom("choir"), tag: "Choir" }], ["Did you stop?", "stop"], ["Say nothing", null]] }, // prettier-ignore
    sing: { run: cellSong, say: ["...", "He always stands with his back to me when I do. So nobody sees his face."] },
    words: { run: () => (cellSong(), (I.pin = true)), say: ["You know it. You know all of it.", "Take this out of my hair. I have another."] },
    stop: { say: ["When I'd finished."] },
  }); // prettier-ignore
}
// she sings: he goes to his table and turns his back, for as long as it lasts
function cellSong() {
  worldAfter(1.5, () => {
    const p = mindBody("mirel");
    for (const t of [0, 4.5, 9]) worldAfter(t, () => p && say(p, "...", 3.6));
    jobAct("brask", [["look", null], ["walk", [[10.35, 6.95]], 0.8, Math.PI / 2], ["look", [10.4, 0.5, 8.4]], ["wait", 22]], false, cellRound);
  });
}
function cellWick() {
  jobTalk("wick", "a", {
    a: { say: ["I sit by a rail. That's what I do. I sit by a rail.", "They said somebody saw me. Who sees me? Nobody sees me."], opts: [["It was me. I gave them your name", "me"], ["They'll let you go soon", "soon"], ["Say nothing", null]] }, // prettier-ignore
    me: { say: ["...Why? You don't even know me.", "No. Don't say. Tell him, then. Tell him over there."], opts: [["Brask! It was me, not him", "say", () => (factSet("law.blamed", ""), factSet("law.wickFree", true), lawKind("help", "wick"), factAdd("law.fine", 4), factAdd("law.sour.well", -1))], ["Not today", "no"]] }, // prettier-ignore
    say: { say: ["You said it. You said it out loud."] },
    no: { say: ["No. I'd have been surprised."] },
    soon: { say: ["You think? He hasn't written me down yet. I could be in here and not be in here."] },
  }); // prettier-ignore
}

// ---------- afterwards: what the places and people make of it. Called when a place opens (41-law, lawArrive) ----------
function cellLater() {
  if (!lawIs() && !LAW.test) return;
  const at = PLACE.id,
    gone = id => mindBody(id) && jobHide(id);
  if (at === "cell") return;
  if (fact("law.blamed")) gone(fact("law.blamed"));
  if (fact("law.told")) gone(fact("law.told"));
  if (!fact("law.out")) return;
  const n = lawNum("law.left"),
    once = (key, id, secs, text, need = 5) => {
      if (fact(key) === n) return; // (they may come in a moment later: looked for each tick)
      worldWhen(t => t > secs && !TALK.on && !LAW.mode && mindBody(id) && len2(mindBody(id).x - BODY.x, mindBody(id).z - BODY.z) < need, () => (factSet(key, n), mindGlance(mindBody(id), "you", 4), say(mindBody(id), text, 4))); // prettier-ignore
    },
    how = fact("law.out");
  // the cloaked man has heard, wherever you meet him next
  once("law.manSaid", "man", 1.5, { served: "They kept you. I counted the nights.", paid: "You paid them. Good. Paid people are forgotten.", friend: "Somebody came for you. I had heard you had nobody.", pick: "They have a drawing of you now. We go by the edges.", grate: "You smell of the inside of a wall. Good. So you can get out of things.", trick: "The turnkey in his own cage. Everybody tells it. Everybody. That is the trouble with it.", deal: "You are out early. I will not ask whose name it was. I know whose it was not." }[how], 6); // prettier-ignore
  if (at === "berth-row") {
    once("law.rowSaid", "maret", 1, { friend: "There you are. We put the cup back in the cupboard.", deal: fact("law.told") === "ketch" ? "Ketch's door is open. Nobody in it. Funny, that." : "Out already? Must be nice, to know names." }[how] || (lawNum("law.nights") > 1 ? "Hob was at your door. Twice. He's put the rent up." : "Heard you slept out."), 6); // prettier-ignore
    if (fact("law.late")) once("law.lateSaid", "tarn", 2, "You're late. The kid's gone down to the Well. Said he'd waited for somebody.", 7);
  }
  if (at === "well") {
    if (fact("law.gave.varrok") === "alive") once("law.tamsinTold", "tamsin", 1, "You came from down there? He still can't whistle? ...He's alive. The old fool's alive.", 3);
    if (fact("law.told") === "sava") once("law.savaGone", "ulm", 2, "Her stall's shut. Somebody talked. Somebody always eats well after.", 5);
    if (how === "trick") once("law.trickSaid", "tess", 1, "Brask? In the cage? All night? This one's on me.", 4);
    if (fact("law.blamed")) once("law.wickSaid", "tamsin", 3, "They took Wick. Wick! He's never even crossed the plaza.", 4);
  }
}
for (const id of ["berth-row", "bar", "docks"]) {
  const P = LAWPLACES[id];
  lifeAdd(id, L => L.people.push(...["lane1", "lane2"].map((g, i) => ({ id: g, ...FOLK[g], lines: null, x: P.in[i][0], z: P.in[i][1], yaw: P.in[i][2], stance: { width: 0.16, toe: 0.18 } }))));
}
// your face on a wall, in the Well and by the lift of Berth Row; a shutter for the galley
boxesAdd("well", P => {
  const r = P.room("plaza") || roomIn(P, 24, 0.5, -5),
    S = new Mover("shutter", r, [0, 1.42, 0]),
    put = wallFace({ bounds: r.bounds, name: r.name, box: (...a) => S.box(...a) }, "E", 32);
  for (let v = 0.96; v < 2.34; v += 0.115) put(4.82, v, -0.13, 8.38, v + 0.105, -0.09, v < 1.05 ? [0.5, 0.3, 0.15] : [0.36, 0.3, 0.27], { wear: 1, solid: false });
  P.movers.push(S);
  P.lawShut = { m: S, k: 0, go: 0, x: 32, z: 6.6 };
  P.movers.push((P.lawFace = lawDrawing(r, "N", -5.8, 24.25, 1.66)));
});
boxesAdd("berth-row", P => P.movers.push((P.lawFace = lawDrawing(roomIn(P, 52, 1, 0), "N", -1.2, 52.2, 1.55))));
// the room of a place in the making at a point
function roomIn(P, x, y, z) {
  return P.rooms.find(r => ((b = r.bounds) => x >= b[0] && z >= b[1] && x <= b[2] && z <= b[3] && (b.length < 6 || (y >= b[4] && y <= b[5])))()) || P.rooms[0];
}

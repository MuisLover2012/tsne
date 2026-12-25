// ===== heist: a gun in the pawnshop, the room behind the shop, and the ways to come by it =====
// NEW (GRAND.md, A): what you win here is an empty gun (`tackshell`, no hammer). Then `tamo.won` says how you won it, and the way goes on down, to the
// Deep Pledge (content/grand/tamo.js, js/72-pledge.js). `heist.gun` and `gun.way` are set when you come up again with the whole one (tamoUp).
// The gun (the Tack) lies in a locked glass case behind Tamo's hatch. Ways: the shop screen (js/40-trade.js: cells, trade, what you know of
// him), his back room (his rounds, his ears, the key), or force. Everything he notices, he notices with his eyes and ears: nothing is on a timer
// but his kettle. Facts: NOTES-4.md, "Heist". Metres; the shop is PAWN in well-shops.js
const PBACK = { x0: 11.2, x1: 15, z0: -14.6, z1: -11.1, door: [13.2, 14.1], h: 2.4, crawl: [-13.05, -12.2] };
const VENT = { x0: 7.35, x1: 8.15, top: 1.3 }; // the crawl way: from the back room west, then south to the plaza
const GUNCASE = { x: 12.8, z: -10.64, y: 0.9, w: 0.27, d: 0.16 };
const KEYHOOK = [14.42, 1.48, PBACK.z1 - 0.075]; // inside the back room, beside its door
const HEIST_BOARDS = [[12.95, -9.95, 13.75, -9.25], [13.25, -11.85, 14.05, -11.2], [12.0, -13.2, 12.75, -12.5]]; // loose plates: they sing under a walking foot
const HEIST = { mode: "front", t: 0, seen: 0, sus: 0, step: 0, warn: 0, knocks: 0, bell: 0, loud: 0, hp: 3, his: 3, p: null, place: null };

// ---------- the gun as a thing you carry ----------
addThing("tack", {
  name: "Tack", say: "A plate fastener, cut down to one hand. Eight shots. Somebody wound new cloth round the grip.", kind: "gun", gun: "tack", worth: 30, bulk: 2, grip: ["side", 0.019, 0.05],
  make: m => {
    const up = { box: (a, b, c, d, e, f, col, o = {}) => m.box(a, b + 0.1, c, d, e + 0.1, f, col, o.pivot ? { ...o, pivot: [o.pivot[0], o.pivot[1] + 0.1, o.pivot[2]] } : o) };
    GUNS.tack.build(() => up);
  },
}); // prettier-ignore
if (typeof GEAR_KINDS === "object") GEAR_KINDS.gun ||= "Gun";
SFX.creak = k => {
  k.tone("sawtooth", 92, 138, 0.24, 0.12, 0, 0.05, 700);
  k.tone("sawtooth", 131, 96, 0.2, 0.09, 0.2, 0.04, 620);
  k.nz(0.3, 500, 260, 0.05, "bandpass", 3, 0.02, 0.05);
};
SFX.shopbell = k => [0, 0.16, 0.36].forEach((at, i) => (k.tone("sine", 1180 - i * 14, 1176, 0.5, 0.09 - i * 0.02, at), k.tone("sine", 1770, 1764, 0.22, 0.03, at)));
SFX.kettle = k => (k.tone("sine", 980, 1240, 0.9, 0.05, 0, 0.3), k.nz(0.9, 1500, 1900, 0.05, "bandpass", 4, 0, 0.3));

// ---------- the back room, the crawl way, the case ----------
function* wellBack(W) {
  const B = PBACK,
    r = W.pawnback,
    c = W.crawl,
    WALL = [0.3, 0.25, 0.2],
    WOOD = [0.42, 0.29, 0.18];
  r.haze = 0.012;
  deckAndRoof(r, B.x0, B.z0, B.x1, B.z1, B.h, { worn: 1, c: [0.22, 0.19, 0.17], roof: [0.16, 0.13, 0.12] });
  hullWall(r, "S", B.z1, B.x0, B.x1, B.h, [[...B.door, 2.05]], { c: WALL, worn: 0.5, core: 0, plain: [[B.x0, B.x1]] });
  const n = hullWall(r, "N", B.z0, B.x0, B.x1, B.h, typeof PLEDGE_HOLE === "object" ? [PLEDGE_HOLE] : [], { c: WALL, worn: 0.4, plain: [[11.9, 13.4]] }),
    e = hullWall(r, "E", B.x1, B.z0, B.z1, B.h, [], { c: WALL, worn: 0.4, plain: [[B.z0, B.z1]] }),
    w = hullWall(r, "W", B.x0, B.z0, B.z1, B.h, [[...B.crawl, VENT.top]], { c: WALL, worn: 0.5, core: 0.1, plain: [[-12.2, B.z1]] });
  yield;
  r.box(B.door[0], -0.05, B.z1 - 0.02, B.door[1], 0.003, PAWN.z0 + 0.02, 15, { kind: "deck" });
  // his stove against the north wall, the pipe up from it (the kettle on it is a thing of its own)
  r.box(12.2, 0, B.z0 + 0.07, 13, 0.82, B.z0 + 0.55, [0.25, 0.24, 0.26], { wear: 1 });
  r.box(12.17, 0.82, B.z0 + 0.065, 13.03, 0.86, B.z0 + 0.58, 15, { wear: 1 });
  r.box(12.28, 0.3, B.z0 + 0.55, 12.62, 0.6, B.z0 + 0.565, BLACK, SOFT);
  const fire = r.box(12.32, 0.34, B.z0 + 0.553, 12.58, 0.42, B.z0 + 0.57, [1, 0.42, 0.12], { glow: 0.5, solid: false });
  r.lamp(12.45, 0.42, B.z0 + 0.7, { c: [1, 0.45, 0.16], dir: [0, -0.2, 1], power: 3.4, reach: 3.4, cone: 165, fill: 0.5, face: fire, shadow: false });
  pipe(r, [12.85, 0.86, B.z0 + 0.2], [12.85, B.h, B.z0 + 0.2], 0.06, [0.22, 0.2, 0.2], { joints: 0.8 });
  shopLamp(r, 12.05, -13.35, 1.92, B.h, { c: [1, 0.74, 0.4], power: 4.6, fill: 0.45 });
  yield;
  // a tall shelf across the room: what nobody asks for any more. Behind it, in the corner, it is dark
  for (const q of [B.z0 + 0.07, -13.12]) r.box(13.5, 0, q, 13.88, 2.0, q + 0.05, [0.27, 0.27, 0.32], { wear: 1 });
  r.box(13.68, 0.04, B.z0 + 0.12, 13.7, 1.96, -13.12, [0.18, 0.15, 0.13], { wear: 1 });
  const ODD = [[0.42, 0.2, 0.16], [0.46, 0.38, 0.22], [0.27, 0.29, 0.36], [0.2, 0.3, 0.31], [0.4, 0.32, 0.24]];
  for (const h of [0.08, 0.55, 1.02, 1.5]) {
    r.box(13.51, h, B.z0 + 0.12, 13.87, h + 0.03, -13.12, WOOD, { wear: 1, solid: false });
    for (let z = B.z0 + 0.16, i = 0; z < -13.3; i++) {
      const k = hash(i * 3.7 + h * 9),
        l = 0.1 + 0.16 * k;
      if (k > 0.14) r.box(13.53, h + 0.03, z, 13.66 - 0.05 * hash(i), h + 0.13 + 0.26 * hash(i * 1.9 + h), Math.min(z + l, -13.16), ODD[Math.floor(k * 4.99)], { solid: false, wear: 1, kind: i % 3 ? "steel" : "cloth" });
      if (k < 0.8) r.box(13.72, h + 0.03, z + 0.03, 13.84, h + 0.1 + 0.2 * hash(i * 2.9 + h), Math.min(z + l, -13.16), ODD[Math.floor(k * 9) % 5], { solid: false, wear: 1 });
      z += l + 0.03;
    }
  }
  yield;
  // crates by the east wall, low enough to look over, high enough to hide behind; coats on hooks; his bed; his desk
  r.box(14.5, 0, -12.8, 14.96, 0.62, -12.2, [0.33, 0.29, 0.22], { wear: 1 });
  r.box(14.52, 0.62, -12.77, 14.94, 1.16, -12.25, [0.4, 0.28, 0.18], { wear: 1 });
  for (const y of [0.08, 0.5]) r.box(14.48, y, -12.82, 14.96, y + 0.05, -12.18, 15, SOFT);
  r.box(14.6, 0.8, -12.25, 14.86, 0.98, -12.235, [0.24, 0.2, 0.17], SOFT);
  for (let i = 0; i < 4; i++) {
    e(-12.1 + i * 0.22, 0.78 + 0.1 * hash(i), 0.06, -11.93 + i * 0.22, 1.62, 0.2, [[0.3, 0.3, 0.38], [0.44, 0.26, 0.16], [0.24, 0.3, 0.26], [0.38, 0.33, 0.26]][i], { kind: "cloth", solid: false, wear: 1 }); // (a lane guard's among them)
    e(-12.04 + i * 0.22, 1.62, 0.02, -12.0 + i * 0.22, 1.68, 0.12, 15, SOFT);
  }
  modelAt(r, "bedroll", 14.45, 0, -14.1, "W", { scale: 0.95, solid: false });
  r.box(11.24, 0.7, -12.05, 12.35, 0.75, -11.17, WOOD, { wear: 1 });
  for (const [x, z] of [[11.26, -12.03], [12.27, -12.03], [11.26, -11.25], [12.27, -11.25]]) r.box(x, 0, z, x + 0.06, 0.7, z + 0.06, WOOD, { wear: 1 });
  modelAt(r, "stool", 12.2, 0, -12.2, "S");
  r.box(11.32, 0.75, -11.42, 11.62, 0.93, -11.2, [0.3, 0.33, 0.3], { wear: 1 }); // the cash box, its lid
  r.box(11.31, 0.9, -11.43, 11.63, 0.935, -11.19, 15, SOFT);
  paperSheet(w, -11.75, 1.35, 0.26, 0.34, 12, { d: 0.05 });
  paperSheet(w, -11.42, 1.42, 0.2, 0.28, 19, { d: 0.05 });
  wallLamp(w, -11.6, 1.95, { size: 1.1, c: [1, 0.6, 0.3], power: 2.2, reach: 3.2, fill: 0.4, fail: "dip", failing: 0.5 });
  pipe(r, [B.x0, 2.2, -14.3], [B.x1, 2.2, -14.3], 0.05, [0.34, 0.24, 0.18], { joints: 1.7 });
  // the hook with nothing under it but the key
  r.box(KEYHOOK[0] - 0.07, 1.5, B.z1 - 0.075, KEYHOOK[0] + 0.07, 1.62, B.z1 - 0.055, [0.36, 0.25, 0.16], { solid: false, wear: 1 });
  r.box(KEYHOOK[0] - 0.008, 1.53, B.z1 - 0.12, KEYHOOK[0] + 0.008, 1.545, B.z1 - 0.07, [0.6, 0.5, 0.35], SOFT);
  yield;
  void n;
  // loose plates: a rusty square, one corner up
  for (const [i, q] of HEIST_BOARDS.entries()) {
    const f = i ? r : W.pawn;
    floorPatch(f, ...q, [0.21, 0.2, 0.21]);
    f.box(q[0] + 0.1, 0.006, q[1] + 0.3, q[2] - 0.1, 0.011, q[1] + 0.34, BLACK, SOFT);
  }
  // the crawl way: bare ribs, a pipe, dust
  const crawl = (x0, z0, x1, z1) => {
    c.box(x0, -0.2, z0, x1, 0, z1, [0.17, 0.15, 0.15], { kind: "deck", wear: 1 });
    c.box(x0, VENT.top, z0, x1, VENT.top + 0.12, z1, [0.12, 0.11, 0.13], { wear: 1 });
  };
  // its mouth in the plaza's wall: a plate over it, an iron lip round it
  const mouth = wallFace(W.plaza, "N", -5.8);
  mouth(VENT.x0 + 0.02, VENT.top + 0.12, 0.002, VENT.x1 - 0.02, 2.12, 0.03, [0.37, 0.27, 0.21], { wear: 1, solid: false });
  mouth(VENT.x0 - 0.07, VENT.top, 0.003, VENT.x1 + 0.07, VENT.top + 0.09, 0.075, 15, { wear: 1, solid: false });
  for (const u of [VENT.x0 - 0.07, VENT.x1]) mouth(u, 0, 0.003, u + 0.07, VENT.top, 0.07, 15, { wear: 1, solid: false });
  crawl(VENT.x0, B.crawl[0], B.x0 - 0.1, B.crawl[1]);
  crawl(VENT.x0, B.crawl[1], VENT.x1, -6.0);
  const GREY = [0.23, 0.2, 0.2];
  c.box(VENT.x0 - 0.1, 0, B.crawl[0] - 0.1, B.x0 - 0.1, VENT.top, B.crawl[0], GREY, { wear: 1 });
  c.box(VENT.x0 - 0.1, 0, B.crawl[0], VENT.x0, VENT.top, -6.0, GREY, { wear: 1 });
  c.box(VENT.x1, 0, B.crawl[1], B.x0 - 0.1, VENT.top, B.crawl[1] + 0.1, GREY, { wear: 1 });
  c.box(VENT.x1, 0, B.crawl[1] + 0.1, VENT.x1 + 0.1, VENT.top, -6.0, GREY, { wear: 1 });
  for (let z = -11.4; z < -6.3; z += 1.15) for (const x of [VENT.x0, VENT.x1 - 0.04]) c.box(x, 0, z, x + 0.04, VENT.top, z + 0.08, [0.33, 0.24, 0.18], { solid: false, wear: 1 });
  for (let x = 8.6; x < 11; x += 1.15) c.box(x, 0, B.crawl[0], x + 0.08, VENT.top, B.crawl[0] + 0.04, [0.33, 0.24, 0.18], { solid: false, wear: 1 });
  c.lamp(7.75, 1.2, -9.4, { c: [1, 0.5, 0.2], power: 1.6, reach: 3.5, cone: 170, fill: 0.5, shadow: false, face: c.box(7.7, 1.24, -9.5, 7.8, 1.3, -9.3, [1, 0.6, 0.3], { glow: 0.3, solid: false }) });
  W.portals.push({ rooms: [W.pawn, r], box: [B.door[0], 0, B.z1 - 0.05, B.door[1], 2.05, PAWN.z0 + 0.05] }, { rooms: [r, c], box: [B.x0 - 0.15, 0, B.crawl[0], B.x0 + 0.05, VENT.top, B.crawl[1]] }, { rooms: [c, W.plaza], box: [VENT.x0, 0, -6.05, VENT.x1, VENT.top, -5.75] });
  (W.pawn.sees.push(r), r.sees.push(W.pawn, c), c.sees.push(r, W.plaza), W.plaza.sees.push(c));
  yield;
  // the case for the gun, in the shop: a stand, a tray of dark cloth, a lock; its glass lid moves
  const G = GUNCASE,
    S = W.pawn;
  S.box(G.x - G.w + 0.04, 0, G.z - G.d + 0.03, G.x + G.w - 0.04, G.y - 0.03, G.z + G.d - 0.03, [0.3, 0.21, 0.15], { wear: 1 });
  S.box(G.x - G.w, G.y - 0.03, G.z - G.d, G.x + G.w, G.y, G.z + G.d, [0.44, 0.31, 0.2], { wear: 1 });
  S.box(G.x - G.w + 0.02, G.y, G.z - G.d + 0.02, G.x + G.w - 0.02, G.y + 0.006, G.z + G.d - 0.02, [0.2, 0.08, 0.08], { kind: "cloth", solid: false });
  for (const x of [G.x + 0.02, G.x + 0.1]) S.box(x, G.y + 0.006, G.z - 0.03, x + 0.012, G.y + (x > G.x + 0.05 ? 0.138 : 0.108), G.z + 0.03, [0.6, 0.46, 0.2], SOFT); // the pegs it lies on
  const glow = S.box(G.x - 0.12, 1.62, G.z - 0.03, G.x + 0.12, 1.65, G.z + 0.03, [1, 0.86, 0.6], { glow: 0.5, solid: false });
  S.box(G.x - 0.14, 1.65, G.z - 0.05, G.x + 0.14, 1.7, G.z + 0.05, 15, SOFT);
  S.box(G.x - 0.01, 1.68, PAWN.z0 + 0.02, G.x + 0.01, 1.7, G.z, 15, SOFT);
  S.lamp(G.x, 1.6, G.z, { c: [1, 0.84, 0.56], dir: [0, -1, 0.02], power: 3.4, reach: 1.7, cone: 80, fill: 0.25, face: glow });
  const lid = new Mover("caselid", S, [G.x, G.y, G.z - G.d]);
  for (const [a, b, q, d, k, f] of [[-G.w, 0.2, 0, G.w, 0.212, 2 * G.d], [-G.w, 0, 2 * G.d - 0.012, G.w, 0.2, 2 * G.d], [-G.w, 0, 0, -G.w + 0.012, 0.2, 2 * G.d], [G.w - 0.012, 0, 0, G.w, 0.2, 2 * G.d]]) lid.box(a, b, q, d, k, f, [0.5, 0.58, 0.56], { kind: "glass", solid: false });
  for (const s of [-1, 1]) for (const z of [0, 2 * G.d]) lid.box(s * G.w - 0.008, 0.198, z ? z - 0.012 : 0, s * G.w + 0.008, 0.216, z ? z + 0.004 : 2 * G.d, [0.6, 0.46, 0.2], { solid: false, wear: 1 });
  lid.box(-G.w, 0.198, 2 * G.d - 0.01, G.w, 0.216, 2 * G.d + 0.006, [0.6, 0.46, 0.2], { solid: false, wear: 1 });
  lid.box(-0.03, 0.0, 2 * G.d, 0.03, 0.07, 2 * G.d + 0.022, [0.6, 0.46, 0.2], { solid: false, wear: 1 });
  lid.box(-0.006, 0.02, 2 * G.d + 0.02, 0.006, 0.045, 2 * G.d + 0.024, BLACK, SOFT);
  Object.assign(lid, { open: 0, to: 0, mat: new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...lid.at, 1]) });
  lid.tick = dt => {
    if (lid.open === lid.to) return;
    lid.open += clamp(lid.to - lid.open, -dt * 1.6, dt * 1.6);
    const a = -smooth(lid.open) * 1.25;
    lid.mat.set([0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0], 4);
  };
  W.movers.push(lid);
  // the gate he can drop, inside the wall; the plate before the crawl way; the bell on its cord
  const slide = (name, room, x, z, w, h, wide, build, rate) => {
    const m = new Mover(name, room, [x, 0, z]);
    build(m);
    Object.assign(m, { shut: x, open: 1, want: 1, wide, rate, half: w / 2 + 0.2, tick: dt => (m.open !== m.want || m.speed) && doorTick(m, dt) });
    m.at[0] = x + wide;
    W.movers.push(m);
    return m;
  };
  slide("shopgate", W.pawn, 11.1, -6.09, 1.2, 2.3, -1.21, m => {
    for (let x = -0.6; x < 0.6; x += 0.1) m.box(x, 0.02, -0.012, x + 0.022, 2.28, 0.012, [0.42, 0.36, 0.3], { wear: 1 });
    for (const y of [0.02, 0.75, 1.5, 2.22]) m.box(-0.6, y, -0.018, 0.6, y + 0.05, 0.018, [0.34, 0.3, 0.3], { wear: 1, solid: false });
  }, 2.6); // prettier-ignore
  const vent = slide("vent", c, 7.75, -5.9, 0.8, 1.3, 0.79, m => {
    m.box(-0.4, 0.01, -0.02, 0.4, 1.29, 0.02, [0.32, 0.24, 0.19], { wear: 1 });
    for (let y = 0.14; y < 1.15; y += 0.12) m.box(-0.32, y, 0.02, 0.32, y + 0.05, 0.034, [0.2, 0.18, 0.19], { solid: false, wear: 1 });
  }, 1.1); // prettier-ignore
  Object.assign(vent, { open: 0, want: 0 });
  vent.at[0] = vent.shut;
  const bell = new Mover("shopbell", W.pawn, [11.1, 2.26, -6.28]);
  bell.box(-0.004, -0.02, -0.004, 0.004, 0.1, 0.004, BLACK, SOFT);
  disc((...q) => bell.box(...q), 0, 0, 0.034, -0.075, -0.02, [0.7, 0.52, 0.2], { rim: 0.6, wear: 0.6 });
  disc((...q) => bell.box(...q), 0, 0, 0.044, -0.086, -0.07, [0.76, 0.58, 0.24], { rim: 0.6, wear: 0.6 });
  W.movers.push(bell);
  // things of his: the kettle, the key, the second book
  const kettle = new Mover("kettle", r, [12.5, 0.86, B.z0 + 0.32]);
  disc((...q) => kettle.box(...q), 0, 0, 0.1, 0, 0.13, [0.42, 0.4, 0.4], { wear: 1, rim: 0.5 });
  disc((...q) => kettle.box(...q), 0, 0, 0.06, 0.13, 0.155, [0.36, 0.33, 0.33], { wear: 1 });
  kettle.box(0.09, 0.07, -0.014, 0.16, 0.1, 0.014, [0.36, 0.33, 0.33], SOFT);
  kettle.box(-0.09, 0.2, -0.01, 0.09, 0.216, 0.01, [0.34, 0.22, 0.14], SOFT);
  for (const s of [-1, 1]) kettle.box(s * 0.085 - 0.006, 0.11, -0.008, s * 0.085 + 0.006, 0.21, 0.008, 15, SOFT);
  W.movers.push(kettle);
  const key = new Mover("casekey", r, [KEYHOOK[0], KEYHOOK[1] + 0.03, KEYHOOK[2] - 0.035]);
  key.box(-0.016, -0.036, -0.003, 0.016, 0.004, 0.003, [0.76, 0.58, 0.24], { solid: false, glow: 0.05 });
  key.box(-0.004, -0.09, -0.003, 0.004, -0.036, 0.003, [0.76, 0.58, 0.24], { solid: false, glow: 0.05 });
  key.box(0.004, -0.088, -0.003, 0.014, -0.076, 0.003, [0.76, 0.58, 0.24], { solid: false, glow: 0.05 });
  W.movers.push(key);
  const book = new Mover("secondbook", r, [12.0, 0.75, -11.6]);
  book.box(-0.13, 0, -0.09, 0.13, 0.034, 0.09, [0.2, 0.17, 0.2], { solid: false, wear: 1 });
  book.box(-0.125, 0.034, -0.085, 0.0, 0.037, 0.085, [0.62, 0.57, 0.45], { solid: false, rim: 0 });
  for (let i = 0; i < 7; i++) book.box(-0.11, 0.037, -0.07 + i * 0.02, -0.11 + 0.09 * (0.5 + 0.5 * hash(i)), 0.0378, -0.066 + i * 0.02, [0.24, 0.2, 0.2], { solid: false, rim: 0 });
  W.movers.push(book);
}
// ---------- where you are, and what is his ----------
const heistMover = n => PLACE.movers.find(m => m.name === n);
const inBox = (b, x = BODY.x, z = BODY.z) => x > b[0] && x < b[2] && z > b[1] && z < b[3];
const heistZone = () =>
  inBox([PAWN.x0, PAWN.cage - 0.05, PAWN.x1, PAWN.z1 + 0.05]) ? "shop" : inBox([PAWN.x0, PAWN.z0 - 0.2, PAWN.x1, PAWN.cage - 0.05]) ? "behind" : inBox([PBACK.x0, PBACK.z0, PBACK.x1, PBACK.z1 + 0.05]) ? "back" : inBox([VENT.x0, PBACK.crawl[0], PBACK.x0, -6]) && BODY.low > 0.5 ? "crawl" : "hall"; // prettier-ignore
const heistHere = () => !fact("heist.gun") && !fact("tamo.won") && !fact("heist.lost"); // is the gun still his
const heistWrong = z => z === "behind" || z === "back"; // no place for a customer
const heistTell = (text, secs = 2.4) => {
  const p = HEIST.p;
  if (!p || (TALK.on && TALK.person === p)) return;
  // (from behind his wall you still hear him: that is how you know where he is)
  const near = useSees(USE_CAM.eye, p.head());
  say(near ? p : { name: "Tamo", id: "tamo", voice: p.voice, at: [...p.head()], where: "in the back" }, text, secs);
};
const heistWay = way => (factSet("heist.gun", way), factSet("gun.way", { bought: "bought", traded: "bought", secret: "blackmail", stolen: "stolen", force: "force" }[way]));
// you have what lay in the case: the empty one, and the way goes on down. (Once you have been down there, he does not try that again: it is whole)
const heistWon = way => {
  if (fact("tamo.up")) return (heistWay(way), gearGive("tack", 1, way === "stolen" ? { hot: "tamo" } : {}));
  factSet("tamo.won", way);
  gearGive("tackshell", 1, way === "stolen" ? { hot: "tamo" } : {});
};
const heistHow = () => fact("heist.gun") || fact("tamo.won");

// ---------- what he does: at his hatch, in the back with his kettle, or looking for what he heard ----------
const HWAY = {
  front: [PAWN.hatch, PAWN.cage - 0.62],
  out: [[12.75, -9.75], [13.62, -10.25], [13.65, -11.7], [13.0, -12.45], [12.6, -13.55]],
  in: [[13.0, -12.45], [13.65, -11.7], [13.62, -10.25], [12.75, -9.75], [PAWN.hatch, PAWN.cage - 0.62]],
};
const HUMS = ["Mm, mm-mm. Hot, hot.", "Eleven tins, two coats, one liar...", "Nobody brings back the good spoons.", "Where did I put... no. There.", "One for me. None for the shelf."];
function heistRun(steps, then, o = {}) {
  if (PLACE !== HEIST.place) return; // (you are somewhere else by now: a save was loaded)
  const p = HEIST.p;
  if (SCENES.actors.tamo && !SHOP.held && SCENES.actors.tamo.loop) SHOP.held = SCENES.actors.tamo;
  for (const i of [0, 1]) armRest(p, i, 0.5);
  p.leanWant = p.twistWant = p.tiltWant = 0;
  if (!o.look) p.look_ = null;
  actorRun("tamo", steps, false, then);
}
function heistMode(m) {
  HEIST.mode = m;
  HEIST.t = 0;
}
// the kettle sings: he goes to it, pours, drinks with his back to the door, comes back. secs: how long he stays
function heistBack(secs, words) {
  heistMode("go");
  heistTell(words);
  heistRun([["wait", 0.7], ["walk", HWAY.out, 0.85, -Math.PI / 2], ["call", () => (heistMode("kettle"), (HEIST.stay = secs))], ["look", [12.5, 1, -14.3]], ["set", "leanWant", 0.14], ["touch", 1, [12.5, 1.075, PBACK.z0 + 0.32], [0, -1, 0], 0.8, 0.6, "palm"], ["wait", 1.6], ["rest", 1, 0.8], ["set", "leanWant", 0.05], ["wait", 999]]); // prettier-ignore
}
function heistReturn(words, pace = 0.9) {
  heistMode("come");
  if (words) heistTell(words);
  const at = [HEIST.p.x, HEIST.p.z],
    from = at[1] < -11.4 ? 0 : at[1] < -9.9 && at[0] > 12.4 ? 2 : 4;
  heistRun([["wait", 0.5], ["walk", HWAY.in.slice(from), pace, Math.PI / 2], ["call", () => heistFront()]]);
}
function heistFront() {
  heistMode("front");
  HEIST.next = 55 + 20 * mindNumber("tamo", "kettle" + Math.round(MINDS.clock / 60));
  HEIST.seen = HEIST.sus = 0;
  shopGoOn(HEIST.p);
  if (heistGone()) HEIST.miss = HEIST.lidShut ? 200 : 14; // (an open case he sees soon; a shut one much later)
}
// is it gone, and he does not know?
const heistGone = () => heistHow() === "stolen" && !fact("heist.tamo");
// he goes to see what that was
function heistLook(at, words) {
  if (HEIST.mode === "look" && HEIST.t < 2) return;
  const back = at[2] < -11.1,
    p = HEIST.p,
    here = p.z < -11.1;
  heistMode("look");
  heistTell(words);
  const to = back ? [clamp(at[0], 12.3, 13.2), clamp(at[2], -13.6, -11.9)] : [clamp(at[0], 9.4, 13.3), clamp(at[2], -10.1, -9.3)],
    way = here === back ? [to] : back ? [[12.75, -9.75], [13.62, -10.25], [13.65, -11.7], to] : [[13.65, -11.7], [13.62, -10.25], to],
    side = to[0] < 12.5 ? 1 : -1;
  heistRun([["look", [at[0], 1.2, at[2]]], ["wait", 0.7], ["walk", way, 1.1], ["face", 1.2 * side + (back ? 0.6 : 0)], ["wait", 1.4], ["face", -1.2 * side], ["wait", 1.4], ["call", () => (heistTell(HEIST.sus > 1.4 ? "I know I heard it." : "Rats. Rats with boots."), heistReturn("", 0.95))]], null, { look: true }); // prettier-ignore
}
// a sound at a place, heard so many metres away
function heistNoise(x, z, far, what) {
  const p = HEIST.p;
  if (!p || PLACE.id !== "well" || ["shout", "fight", "busy", "beaten"].includes(HEIST.mode) || TALK.on) return;
  const wall = p.z < -11.1 !== z < -11.1 ? 0.8 : 1,
    d = len2(p.x - x, p.z - z);
  HEIST.loud = Math.max(HEIST.loud, far / 9);
  if (d > far * wall || !inBox([PAWN.x0 - 0.5, PBACK.z0, PAWN.x1, PAWN.z1 + 0.4], x, z)) return;
  const his = z < PAWN.cage; // (on your side of the counter there may be noise: there are customers)
  HEIST.sus += what === "step" ? 0.34 : what === "creak" ? 0.95 : 1;
  if (!his && what !== "bell" && what !== "thing") return;
  if (HEIST.mode === "front") {
    if (z < -11.1 && what === "thing") return heistLook([x, 1, z], "Who's in my back room?");
    if (his || what === "thing") mindGlance(p, [x, 0.9, z], 2);
    return;
  }
  if (what === "bell") {
    if (HEIST.mode === "kettle" || HEIST.mode === "go") heistReturn("Coming, coming. Don't touch.", 1.15);
  } else if (HEIST.sus > 0.9) heistLook([x, 1, z], what === "thing" ? "What fell? What was that?" : "...Somebody there?");
  else mindGlance(p, [x, 1.2, z], 1.6);
}
// ---------- each tick ----------
function heistTick(dt) {
  if (PLACE.id !== "well") return;
  if (HEIST.place !== PLACE) heistOpen();
  const p = (HEIST.p = mindBody("tamo"));
  // (what your own hands do goes on whether he is there or not)
  tamoShellTick(dt);
  tamoFindTick(dt);
  tamoHeaveTick(dt);
  if (!p) return;
  if (tamoTick(dt)) return; // (what goes on in the front of the shop, and on the way down, comes first: content/grand/tamo.js)
  const H = HEIST,
    near = len2(BODY.x - 12, BODY.z + 9.5) < 15 && BODY.y < 2,
    zone = near ? heistZone() : "hall";
  H.t += dt;
  H.loud = Math.max(0, H.loud - dt * 0.8);
  H.sus = Math.max(0, H.sus - dt * 0.08);
  heistBell(dt, zone);
  heistStuff();
  if (!near && H.mode === "shout" && H.t > 20) return heistCalm();
  if (zone === "shop" && !STAGE.on && TAMO.on !== "show" && !fact("story.knows.pawn") && heistHere()) typeof storyKnow === "function" ? storyKnow("pawn", "you saw it lie there") : factSet("story.knows.pawn");
  if (TALK.on) return;
  if (near) heistSteps(dt, zone);
  if (H.mode === "fight") return heistFight(dt);
  if (H.mode === "shout") return heistShouting(dt, zone);
  if (H.mode === "busy" || H.mode === "beaten") return;
  if (near) heistEyes(dt, zone);
  if (!near) {
    // far away nobody walks: what he was doing is done by the time you are back, and he does not leave the moment you come in
    if ((H.mode === "go" || H.mode === "come" || H.mode === "look") && H.t > 15) ((p.pos[0] = HWAY.front[0]), (p.pos[2] = HWAY.front[1]), (p.yaw = Math.PI / 2), heistFront());
    H.next = Math.max(H.next, H.t + 14);
  }
  if (H.mode === "front") {
    if (H.miss > 0 && (H.miss -= dt) <= 0) return heistMissed(zone);
    // (not while you stand at his hatch and look at him: he has a customer)
    const asks = zone === "shop" && BODY.z < -7.2 && Math.abs(BODY.x - PAWN.hatch) < 0.8 && Math.abs(turnTo(BODY.yaw, -Math.PI / 2)) < 0.7 && BODY.low < 0.5;
    if (H.t > H.next - 7 && Math.floor(H.t * 1.1) !== Math.floor((H.t - dt) * 1.1)) sfx("kettle", [12.5, 1, PBACK.z0 + 0.3], 0.6);
    if (H.t > H.next + (asks ? 12 : 0) && !p.arms.some(a => a.holding)) heistBack(24, "The kettle. Don't touch anything.");
  } else if (H.mode === "kettle") {
    if (H.t < 1.5 && Math.floor(H.t * 1.1) !== Math.floor((H.t - dt) * 1.1)) sfx("kettle", [12.5, 1, PBACK.z0 + 0.3], 0.5);
    if ((H.hum = (H.hum ?? 4) - dt) < 0) ((H.hum = 7.5), heistTell(HUMS[(H.hums = ((H.hums ?? -1) + 1) % HUMS.length)], 2.6));
    // he drinks, and turns to the crawl way: who comes from there had better wait
    if (H.t > H.stay * 0.55 && p.face === -Math.PI / 2) p.face = -Math.PI / 2 - 0.8;
    if (H.t > H.stay) heistReturn("So. Where was I.");
  }
}
// your feet: how loud, and the plates that sing
function heistSteps(dt, zone) {
  if (!BODY.ground || BODY.pose || zone === "hall") return;
  // (a loose plate sings the moment you step on it, not only when a stride happens to end there)
  const board = HEIST_BOARDS.some(b => inBox(b)),
    onto = board && !HEIST.board;
  HEIST.board = board;
  if ((HEIST.step += len2(BODY.vx, BODY.vz) * dt) < 0.72 && !onto) return;
  HEIST.step = 0;
  const low = BODY.low > 0.5,
    run = BODY.pace > 1.35 && !low,
    soft = typeof skill === "function" && skill("silent");
  if (board) (sfx("creak", [BODY.x, 0, BODY.z], low ? 0.35 : 1), heistNoise(BODY.x, BODY.z, low ? 2.2 : 7.5, "creak"));
  else heistNoise(BODY.x, BODY.z, low ? 1.1 : run ? 9.5 : soft ? 1.6 : 5.5, "step");
}
// the bell on its cord over the door: it rings unless you come in low, or stilled it with your hand
function heistBell(dt, zone) {
  const H = HEIST,
    m = heistMover("shopbell"),
    inDoor = Math.abs(BODY.x - 11.1) < 0.62 && Math.abs(BODY.z + 6.15) < 0.25 && BODY.y < 1;
  H.still = Math.max(0, (H.still || 0) - dt);
  if (inDoor && !H.inDoor && BODY.low < 0.5 && !H.still) {
    H.bell = 1;
    sfx("shopbell", m ? m.at : [11.1, 2.2, -6.2], 0.8);
    heistNoise(BODY.x, -6.4, 14, "bell");
  }
  H.inDoor = inDoor;
  H.bell = Math.max(0, H.bell - dt * 0.7);
  if (m && (H.bell || m.at[0] !== 11.1)) m.at[0] = 11.1 + (H.bell ? Math.sin(H.bell * 40) * 0.02 * H.bell : 0);
}
// what lies and hangs there follows the facts
function heistStuff() {
  const H = HEIST,
    show = (m, on) => m && m.hidden !== !on && ((m.hidden = !on), (m.wear = on ? "" : "off"));
  show(heistMover("casekey"), !fact("heist.key"));
  show(H.gun, heistHere() && !H.lies);
}
function heistOpen() {
  Object.assign(HEIST, { place: PLACE, mode: "front", t: 0, next: 30, seen: 0, sus: 0, warn: 0, miss: 0, lies: null, his: 3, hp: 3, still: 0, act: null, light: 0.6, warned: 0, knocks: 0, bell: 0, loud: 0 });
  const g = (HEIST.gun = gearMake("tack"));
  gearSet(g, [GUNCASE.x - 0.07, GUNCASE.y + 0.014, GUNCASE.z], 0);
  PLACE.movers.push(g);
  HEIST.lid = heistMover("caselid");
  if (heistGone()) HEIST.miss = 60;
  if (fact("heist.tamo") === "beaten") HEIST.mode = "beaten";
  heistRows();
  tamoOpen();
}
// ---------- his eyes ----------
const HEYE = [0, 0, 0];
function heistEyes(dt, zone) {
  const H = HEIST,
    p = H.p,
    e = p.head(),
    x = BODY.x - e[0],
    z = BODY.z - e[2],
    d = len2(x, z) || 1,
    wrong = heistWrong(zone) || (H.act && zone !== "hall");
  H.warn = Math.max(0, H.warn - dt);
  if (!wrong) return void (H.seen = Math.max(0, H.seen - dt * 0.4));
  if ((H.lightT = (H.lightT || 0) - dt) < 0) ((H.lightT = 0.15), (H.light = clamp(lightAt(BODY.x, BODY.y + 1, BODY.z) * 1.5, 0, 1)));
  const at = p.headYaw !== undefined ? p.yaw - p.headYaw * 0.8 : p.yaw,
    off = Math.abs(turnTo(at, Math.atan2(z, x))),
    tall = lerp(1.5, 0.82, BODY.low);
  vset(HEYE, BODY.x, BODY.y + tall, BODY.z);
  const see = off < (d < 3 ? 1.75 : 1.5) && useSees(e, HEYE);
  if (see) {
    const r = 2.4 * lerp(1, Math.min(1, 0.6 + BODY.pace * 0.4), BODY.low) * (1 - Math.min(d, 8) / 9) * lerp(0.12, 1, H.light) * lerp(1, 0.32, BODY.low) * lerp(1, 0.35, smooth(clamp((off - 0.35) / 0.8, 0, 1)));
    H.seen += dt * (d < 1.6 ? Math.max(2.2, r) : r) * (H.warned ? 1.4 : 1);
  } else H.seen = Math.max(0, H.seen - dt * 0.25);
  if (H.seen > 0.3 && !p.lookBack) mindGlance(p, [BODY.x, 1.2, BODY.z], 1.2);
  if (H.seen >= 1) heistSeen(zone);
}
// he sees you where you should not be
function heistSeen(zone) {
  const H = HEIST,
    p = H.p,
    bad = fact("heist.key") || H.act || (H.lid && H.lid.to) || heistGone();
  H.seen = 0.6;
  if (H.warn > 0) return; // (he has just said so, and waits)
  factAdd("heist.caught");
  p.look_ = "you";
  if (!bad && !H.warned) {
    // once, words. He waits four breaths
    H.warned = 1;
    H.warn = 5;
    heistTell(isFrom("thief") ? "Ah. My colleague is lost. Out from there." : zone === "back" ? "Hey! That's my bed! Out. OUT." : "Hey, hey. That side is mine. Out.", 2.8);
    mindFeel("tamo", { trust: -10, anger: 12 });
    return heistRun([["look", "you"], ["wait", 5], ["call", () => (heistWrong(heistZone()) ? heistShout("trespass") : heistReturn("Customers stand THERE."))]], null, { look: true });
  }
  heistShout(bad ? "theft" : "trespass");
}
// ---------- caught: he shouts, the gate comes down, somebody is on the way ----------
function heistShout(kind, words) {
  const H = HEIST,
    p = H.p,
    g = heistMover("shopgate");
  heistMode("shout");
  H.kind = kind;
  H.asked = false;
  H.act = null;
  p.look_ = "you";
  heistTell(words || { theft: "THIEF! Thief in the shop! GUARDS!", trespass: "I SAID OUT! GUARDS! Guards!", threat: "HELP! In here! HELP!" }[kind] || "GUARDS!", 3);
  if (g) (doorSet(g, false), sfx("rattle", g.at, 1));
  if (kind === "theft" && heistGone()) factSet("heist.tamo", "robbed");
  const at = [BODY.x, BODY.y, BODY.z];
  if (typeof crimeDone === "function") crimeDone(kind, { of: "tamo", at, seen: true, worth: heistHow() === "stolen" ? 30 : 0, thing: "tack" });
  else mindDid(kind === "theft" ? "robbed" : "caught", "tamo");
  if (typeof lawGuardsCome === "function") lawGuardsCome([11.1, 0, -5.2], 16);
  heistRun([["look", "you"], ["hold", 1, [-0.1, 0.24, 0.52], [0.05, 0.05, 1], [0, -1, 0], 0.3, 0.7], ["wait", 1.6], ["rest", 1, 0.5], ["wait", 999]], null, { look: true });
}
// while the gate is down: he keeps you before him, and talks once. When the guards are there, he opens it for them
function heistShouting(dt, zone) {
  const H = HEIST,
    p = H.p;
  p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
  if (H.t > 2.6 && !H.asked && zone !== "hall" && zone !== "crawl") return ((H.asked = true), heistAnswer());
  if (H.t > 15 && typeof lawGuardsCome === "function") heistGate(true);
  if (H.t > 45) (heistGate(true), H.t < 46 && heistTell("Nobody comes. Nobody ever comes. Then go, thief."));
  if (zone === "hall" && H.t > 12) heistCalm();
}
const heistGate = open => {
  const g = heistMover("shopgate");
  if (g) doorSet(g, open);
};
function heistCalm() {
  heistGate(true);
  HEIST.p.look_ = null;
  heistReturn("");
}
// you are caught: what now?
function heistAnswer() {
  const p = HEIST.p,
    has = heistHow() === "stolen",
    fine = has ? 6 : 4,
    // (paid or talked round, he calls it off himself)
    off = () => typeof LAW === "object" && ((LAW.soon = null), LAW.tell && LAW.tell.of === "tamo" && (LAW.tell = null)),
    end = (o = {}) => () => {
      if (o.back) heistGiveBack();
      if (o.pay) shopPay("tamo", fine, () => {});
      if (!o.stay) (heistCalm(), (o.pay || !o.back) && off());
    };
  let then = () => {};
  const knows = heistPieces().length;
  talkOpen(
    p,
    {
      start: "a",
      nodes: {
        a: {
          say: [has ? "The gate is down. The coats are coming. Put. It. Back." : "The gate is down. What were you after? No. I know what."],
          opts: [
            ["Here. Take it back. And six for the fright", "paid", () => (then = end({ back: true, pay: true })), { need: () => has && QUEST.cells >= fine }],
            ["Here. Take it back", "back", () => (then = end({ back: true })), { need: () => has }],
            [`${fine} cells, and you saw nobody`, "paid", () => (then = end({ pay: true })), { need: () => !has && QUEST.cells >= fine }],
            ["You called for me. From the back. Didn't you?", "lie", () => (then = mindPush("tamo", "others", { hard: isFrom("thief") ? 58 : 44 }) && !has ? ((TALK.lied = true), end()) : ((TALK.lied = false), end({ stay: true }))), { need: () => !has }],
            ["Guards? Do they know what is in your other book?", "book", () => (then = () => (has ? factSet("heist.tamo", "squeezed") : 0, mindDid("held", "tamo"), heistCalm(), off(), has && uiFound("Tack", THINGS.tack.make, 1, "Still yours"))), { need: () => knows >= 2 || (isFrom("guard") && knows) }],
            ["Open that gate, or I open you", "threat", () => (then = () => heistThreat())],
            ["Say nothing, and look for a way out", "run", () => (then = end({ stay: true }))],
          ],
        },
        paid: { say: ["...I am a weak man. Go. Slowly, past the hatch."] },
        back: { say: ["Good. Good. Now wait there, nicely. They like to write things down."], run: () => {} },
        lie: { say: [""], run: () => (TALK.node = { ...TALK.node, say: [TALK.lied ? "I... did I? I talk when I pour. Out. Go. Stand where customers stand." : "I live alone. I know my own voice."] }) },
        book: { say: ["...", "False alarm! FALSE ALARM! It was the kettle!", "Take it. Go. I never want to know your name."] },
        threat: { say: ["You and what?"] },
        run: { say: ["There is one door, friend. I am looking at it."] },
      },
    },
    () => then(),
  ); // prettier-ignore
}
// the gun goes back to him
function heistGiveBack() {
  gearTake("tack");
  gearTake("tackshell");
  LEDGER.facts["heist.gun"] = LEDGER.facts["gun.way"] = LEDGER.facts["heist.tamo"] = LEDGER.facts["tamo.won"] = undefined;
  factSet("heist.key", false);
  if (HEIST.lid) HEIST.lid.to = 0;
  if (HEIST.gun) (gearSet(HEIST.gun, [GUNCASE.x - 0.07, GUNCASE.y + 0.014, GUNCASE.z], 0), (HEIST.lies = null));
  factSet("shop.tamo.barred");
  factSet("shop.tamo.met");
}
// the lane guards took it off you, or you left it in their locker: they sell what they take, and he buys. It hangs in his case again
function heistAgain() {
  if (!fact("heist.gun") || gearHas("tack") || fact("story.gunShown")) return;
  LEDGER.facts["heist.gun"] = LEDGER.facts["gun.way"] = LEDGER.facts["heist.price"] = LEDGER.facts["heist.how"] = undefined;
  factSet("heist.key", false);
  factSet("heist.again");
  if (/robbed|missing/.test(fact("heist.tamo"))) factSet("heist.tamo", "even");
  if (typeof storyKnow === "function") storyKnow("pawn", "eyes");
}
// he looks at the case, and it is empty
function heistMissed(zone) {
  const here = zone === "shop" || heistWrong(zone);
  heistRun([["look", [GUNCASE.x, 1, GUNCASE.z]], ["face", -1.1], ["wait", 0.8], ["say", "Where... WHERE IS IT?", 2.6], ["wait", 1.4], ["look", here ? "you" : [11.1, 1.4, -6]], ["face", Math.PI / 2], ["wait", 1], ["call", () => {
    if (here && heistZone() !== "hall") return heistShout("theft", "You. Only you were here. GUARDS!");
    factSet("heist.tamo", "missing");
    factAdd("gear.stolen.tamo");
    if (typeof crimeDone === "function") crimeDone("theft", { of: "tamo", at: [12.8, 0, -10], seen: false, worth: 30, thing: "tack" });
    else mindTake("tamo", "robbed", "tamo", 40);
    heistFront();
  }]], null, { look: true }); // prettier-ignore
}
// ---------- what you can do there ----------
// how you can open the case: with the key; quietly with a pick (a thief does it blind); or you lift the lid off its hinges with a bar
const heistPick = () => gearHas("pick") || isFrom("thief") || isFrom("tinker");
const heistBar = () => gearHas("hook") || gearHas("wrench") || isFrom("hauler");
const heistLid = () => HEIST.lid && HEIST.lid.to;
function heistCaseOpen(kind) {
  const at = [GUNCASE.x, GUNCASE.y + 0.1, GUNCASE.z + GUNCASE.d];
  if (kind === "force") {
    sfx("ironHit", at, 0.8);
    heistNoise(at[0], at[2], 11, "thing");
  } else sfx("locked", at, 0.25);
  HEIST.lid.to = 1;
  HEIST.act = null;
}
// work that takes a while with your hands: you hold still; step away and it is off
function heistWork(secs, words, at, then) {
  HEIST.act = { secs, t: 0, at: [BODY.x, BODY.z], words, spot: at, then };
  hudTell(words, secs);
}
function heistWorkTick(dt) {
  const a = HEIST.act;
  if (!a) return;
  if (len2(BODY.x - a.at[0], BODY.z - a.at[1]) > 0.35 || TALK.on) return void ((HEIST.act = null), hudTell("You let go of it"));
  a.t += dt;
  if (Math.floor(a.t * 1.6) !== Math.floor((a.t - dt) * 1.6)) (sfx("switch", a.spot, 0.18), heistNoise(BODY.x, BODY.z, 1.8, "step"));
  if (a.t >= a.secs) ((HEIST.act = null), a.then());
}
function heistTake() {
  HEIST.gun.hidden = true;
  heistWon("stolen");
  sfx("pickup", null, 0.7);
  tamoClick();
}
function heistRows() {
  const near = 1.5,
    caseAt = [GUNCASE.x, GUNCASE.y + 0.1, GUNCASE.z + 0.02],
    front = { at: [GUNCASE.x, GUNCASE.y + 0.04, GUNCASE.z + GUNCASE.d + 0.02], n: [0, 0, 1], form: "take" },
    free = () => !TALK.on && !HEIST.act && HEIST.mode !== "fight",
    behind = () => BODY.z < PAWN.cage - 0.1,
    row = PLACE.uses.find(u => u.name === "Tamo"); // (his own: content/well-shops.js)
  PLACE.uses.push(
    {
      name: "The case", at: caseAt, near, off: () => !behind(), touch: front, hold: 0.4,
      say: () => (!free() || (!heistHere() && !heistLid()) ? "" : heistLid() ? (heistHere() ? "Take the gun" : "Shut the lid") : fact("heist.key") ? "Open it with the key" : heistPick() ? "Pick the lock" : heistBar() ? "Force the lid" : "Try the lid"),
      go: () => {
        if (heistLid()) return heistHere() ? heistTake() : ((HEIST.lid.to = 0), (HEIST.lidShut = true), sfx("cloth", caseAt, 0.4));
        if (fact("heist.key")) return heistWork(1.4, "The key turns", caseAt, () => heistCaseOpen("key"));
        if (heistPick()) return heistWork(isFrom("thief") ? 3 : 7, "Feeling for the pins", caseAt, () => heistCaseOpen("pick"));
        if (heistBar()) return heistCaseOpen("force");
        sfx("locked", caseAt, 0.4);
        heistNoise(caseAt[0], caseAt[2], 2.5, "step");
        hudTell("Locked. It wants a small key");
      },
      say2: () => (free() && heistHere() && !heistLid() && heistBar() && (fact("heist.key") || heistPick()) ? "Force the lid" : ""),
      go2: () => heistCaseOpen("force"),
    },
    { name: "A small key", at: [KEYHOOK[0], KEYHOOK[1], KEYHOOK[2] - 0.03], near: 1.4, touch: { at: [KEYHOOK[0], KEYHOOK[1] - 0.02, KEYHOOK[2] - 0.04], n: [0, 0, -1], form: "take" }, say: () => (free() && !fact("heist.key") && BODY.z < PBACK.z1 ? "Take it off the hook" : ""), go: () => (factSet("heist.key"), sfx("cell", null, 0.25), hudTell("The key of the glass case. A long one hangs with it")) },
    { name: "A second book", at: [12.0, 0.8, -11.6], near: 1.5, off: () => BODY.z > PBACK.z1, say: () => (free() ? (fact("heist.book") ? "Read it again" : "Read it") : ""), go: () => heistWork(2.6, "Names, dates, a guard's number beside each", [12, 0.8, -11.6], () => (factSet("heist.book"), hudTell("Everybody who pawned something, and which guard paid to hear it. Your row is in it.", 5), typeof storyKnow === "function" && storyKnow("secret", "his second book"))) },
    { name: "The bell", at: [11.1, 1.95, -6.2], near: 1.5, off: () => BODY.z < -6.6 || BODY.z > -4.9, say: () => (free() && !HEIST.still ? "Hold it still" : ""), touch: { at: [11.1, 2.1, -6.2], n: [0, 0, 1], form: "take", hold: 0.5 }, go: () => ((HEIST.still = 6), hudTell("Quiet. Go in now")) },
    { name: "A pipe into the wall", at: [9.6, 1.25, -5.66], near: 1.7, off: () => BODY.z < -5.8, say: () => (free() ? "Knock on it" : ""), touch: { at: [9.6, 1.25, -5.64], n: [0, 0, 1], form: "fist", raps: 3 }, go: () => heistKnock() },
    { name: "A loose plate", at: () => [heistMover("vent").at[0] - 0.2, 0.75, BODY.z < -5.9 ? -5.93 : -5.86], near: 1.6, say: () => (!free() ? "" : heistMover("vent").want ? "Slide it shut" : BODY.z < -5.9 || heistVent() ? "Slide it open" : "Pull at it"), touch: () => ({ at: [heistMover("vent").at[0] - 0.12, 0.98, BODY.z < -5.9 ? -5.92 : -5.86], d: 0.5, n: [0, 0, BODY.z < -5.9 ? -1 : 1], form: "flat" }), go: () => {
      const v = heistMover("vent");
      if (!v.want && BODY.z > -5.9 && !heistVent()) return (sfx("locked", v.at, 0.5), hudTell("Held from inside. A bar would do it, or strong arms"));
      doorSet(v, !v.want);
      factSet("heist.vent");
    } },
    { name: "Tamo", near: 1.9, at: () => HEIST.p.head_ || HEIST.p.head(), off: () => !HEIST.p || HEIST.mode !== "fight", say: () => (HEIST.mode === "fight" ? "Hit him" : ""), go: () => heistHit() },
    { name: "The Tack", near: 1.7, at: [PAWN.hatch + 0.2, 1.02, PAWN.cage + 0.06], say: () => (HEIST.lies && free() ? "Take it" : ""), touch: { at: [PAWN.hatch + 0.2, 1.0, PAWN.cage + 0.06], n: [0, 1, 0], form: "take" }, go: () => heistYours() },
  ); // prettier-ignore
  if (row) {
    // (at his hatch, with something heavy in your hand)
    const say0 = row.say;
    row.say = () => (["shout", "fight", "go", "kettle", "come", "look", "busy"].includes(HEIST.mode) ? "" : say0());
    row.say2 = () => (heistHere() && HEIST.mode === "front" && !HEIST.lies ? "Threaten him" : "");
    row.go2 = () => heistThreat();
  }
}
const heistVent = () => fact("heist.vent") || heistBar() || heistPick();
function heistKnock() {
  const H = HEIST;
  tamoSettle();
  if (H.mode !== "front" || H.p.arms.some(a => a.holding && false)) return heistNoise(PAWN.x0 + 0.4, PBACK.z1, 9, "thing");
  H.knocks++;
  if (H.knocks > 2) return heistTell(H.knocks > 3 ? "I know it's you, whoever you are." : "Very funny. I'm not going again.", 3);
  heistBack(H.knocks > 1 ? 14 : 30, H.knocks > 1 ? "AGAIN? One of these days it floods." : "What now. The pipe. It's always the pipe.");
}

// ---------- the shop screen: the gun as one of his goods, and what you know of him ----------
// what you made of his price by what you know, kept until you have it
const heistCheap = () => (fact("heist.price") ? ((full, least) => ({ full, least, free: !full }))(...fact("heist.price")) : {});
SHOPS.tamo.extra = () => (heistHere() && !HEIST.lies ? [{ thing: "tack", gun: true, say: "In the glass case behind him. A plate fastener cut down to one hand. Eight shots.", note: "Locked", got: o => heistBought(o), ...heistCheap() }] : []);
// what you can lay on the counter about him: heard from people (js/15, content/story.js tell it), seen in his book, or lived it
function heistPieces() {
  const K = [];
  if (fact("story.knows.secret")) K.push({ id: "secret", name: "He talks to the guards", say: "He tells the coats who pawned what. If the Well knew, they would take his shop apart. You only heard it." });
  if (fact("heist.book")) K.push({ id: "book", name: "His second book", say: "Names, dates, a guard's number beside each. You read it with your own eyes." });
  if (fact("story.knows.paid")) K.push({ id: "paid", name: "What he gave for it", say: "Four cells. To a man who needed them that day." });
  if (isFrom("guard") && fact("story.knows.secret")) K.push({ id: "guard", name: "You read those reports", tag: "Guard", say: "You wore the coat. You know what a pawnbroker's report looks like, and who signs it." });
  return K;
}
// you say it. What counts: do you have proof, or two things that fit; and do you leave him a way out. Pure: gives how it ends
function heistWeigh(ids, loud, was) {
  const secret = ids.includes("secret") || ids.includes("book"),
    proof = ids.includes("book") || ids.includes("guard"),
    paid = ids.includes("paid");
  if (was === "bluffed" && !proof) return "again"; // (he laughed once)
  if (!secret) return loud ? "shame" : "paid"; // only the price he gave
  if (loud) return proof ? "cornered" : "slander";
  if (proof && ids.length > 1) return "gives";
  if (proof || paid) return "half";
  return "bluff";
}
TRADE_KNOW.tamo = {
  pieces: () => (TRADE.on && TRADE.on.his.some(r => r.gun) ? heistPieces().filter(q => !(fact("heist.said") || "").includes(q.id)) : []),
  press(D, ids, loud) {
    const how = heistWeigh(ids, loud, fact("heist.tamo")),
      gun = D.his.find(r => r.gun),
      cheap = (full, least) => ((gun.full = full), (gun.least = least), factSet("heist.price", [full, least]));
    factSet("heist.said", [fact("heist.said"), ...ids].filter(Boolean).join(" "));
    factSet("heist.pressed", how);
    if (how === "paid") return (cheap(Math.max(14, gun.full - 8), Math.max(12, gun.least - 6)), { ok: true, say: `Who told... Four, yes, FOUR, and eleven nights of polish! ${tradePriceWords()}` });
    if (how === "shame") return ((D.pat = Math.max(0, D.pat - 2)), mindFeel("tamo", { anger: 14 }), cheap(Math.max(14, gun.full - 6), gun.least), { say: `Shout, shout! Everybody buys low! ${tradePriceWords()}` });
    if (how === "gives") return ((gun.free = true), cheap(0, 0), (D.k = 0), mindDid("held", "tamo"), factSet("heist.how", "secret"), { ok: true, say: "...Close to the hatch. Closer. It's yours. You found it. We never spoke, and you never read." });
    if (how === "half") return (cheap(9, 6), (D.pat = Math.max(2, D.pat)), mindDid("held", "tamo"), factSet("heist.how", "secret"), { ok: true, say: `Not so loud. Not so... Fine. ${tradePriceWords()} And you forget that road.` });
    if (how === "bluff") return ((D.pat = Math.max(0, D.pat - 3)), factSet("heist.tamo", "bluffed"), mindFeel("tamo", { anger: 12, trust: -15 }), { say: "Who says? Which guard, which night? You have a rumour. I have forty. Next." });
    if (how === "again") return ((D.pat = 0), { say: "That story again. Bring me paper, or bring me cells." });
    // out loud: it can't be taken back
    mindDid("threatened", "tamo");
    factSet("heist.told"); // (the plaza heard it. Story, Crime: this one is yours to use)
    for (const q of ["gorm", "sava", "dov", "issa"]) mindTake(q, how === "cornered" ? "fair" : "insulted", q, 60);
    if (how === "cornered") return (cheap(0, 0), (gun.free = true), (D.k = 0), factSet("heist.how", "secret"), mindFeel("tamo", { anger: 40 }), factSet("heist.tamo", "squeezed"), { ok: true, say: "Quiet! QUIET! Take it! Take it and stop reading!... You have finished me. I'll remember who." });
    factSet("shop.tamo.barred");
    factSet("shop.tamo.met");
    return { shut: true, say: "LIAR! You hear this? No proof, no cells, only a mouth! OUT. The hatch is shut." };
  },
};
// it is a deal: he fetches it. He goes to the case, opens it, brings it, lays it on the counter
function heistBought(o) {
  const H = HEIST,
    p = H.p,
    way = H.how || fact("heist.how") || (o.goods || o.owe ? "traded" : "bought");
  factSet("heist.paid", o.cells);
  if (o.owe) factSet("heist.owe");
  if (fact("heist.tamo") !== "squeezed") factSet("heist.tamo", way === "secret" ? "squeezed" : o.won ? "friend" : "even");
  H.how = "";
  heistMode("busy");
  // (first he sweeps your cells in: 1.5 s after they lie there he reaches, and that takes him two)
  worldAfter(o.cells ? 4 : 1, () => heistRun([["wait", 0.4], ["walk", [[12.72, -10.02]], 0.9, -Math.PI / 2], ["look", [GUNCASE.x, 1, GUNCASE.z]], ["set", "leanWant", 0.12], ["touch", 1, [GUNCASE.x, GUNCASE.y + 0.05, GUNCASE.z + GUNCASE.d], [0, 0, -1], 0.6, 0.5, "palm"], ["sfx", "locked", 0.3], ["call", () => (H.lid.to = 1)], ["wait", 0.9], ["touch", 1, [GUNCASE.x - 0.05, GUNCASE.y + 0.1, GUNCASE.z], [0, -1, 0], 0.6, 0.7, "palm"], ["call", () => heistCarry(true)], ["rest", 1, 0.7], ["set", "leanWant", 0], ["walk", [HWAY.front], 0.9, Math.PI / 2], ["look", [PAWN.hatch + 0.2, 1, PAWN.cage]], ["touch", 1, [PAWN.hatch + 0.12, 1.06, PAWN.cage - 0.02], [0, -1, 0], 0.7, 0.6, "palm"], ["call", () => (heistCarry(false), (H.lies = way), (H.lid.to = 0))], ["rest", 1, 0.6], ["look", "you"], ["say", way === "secret" ? "There. It never lay here." : "There she is. Take her, take her. Don't look at her here.", 3], ["wait", 1.6], ["call", () => heistFront()]], null, { look: true })); // prettier-ignore
}
// the gun in his hand, or on the counter
function heistCarry(on) {
  const H = HEIST;
  H.held = on;
  if (!on) gearSet(H.gun, [PAWN.hatch + 0.12, 0.985, PAWN.cage + 0.05], 0);
}
function heistYours() {
  const way = HEIST.lies;
  HEIST.lies = null;
  HEIST.gun.hidden = true;
  heistWon(way);
  sfx("pickup", null, 0.7);
  if (!fact("heist.gun")) worldAfter(0.8, () => tamoEmpty(way));
}

// ---------- force ----------
// what is in your hand, or on you, that he would mind
const heistArm = () => (["wrench", "hook"].includes(gearHeld()) ? 30 : ["wrench", "hook"].some(gearHas) || isFrom("hauler") ? 18 : gearHeld() ? 6 : 0) + (isFrom("guard") ? 8 : 0);
function heistThreat() {
  const H = HEIST,
    p = H.p,
    ok = mindWeigh("tamo", "threat") + heistArm() >= 0;
  if (ok) {
    mindFeel("tamo", { fear: 50 });
    H.how = "force";
    factSet("heist.tamo", "robbed");
    heistMode("busy");
    heistTell("All right. All right! Not the face. It's in the case. I'm getting it. Slowly.", 3.4);
    heistRun([["hold", 0, [0.24, 0.3, 0.26], [0, 1, 0.1], [0, 0, -1], 0.3, 0.05], ["hold", 1, [-0.24, 0.3, 0.26], [0, 1, 0.1], [0, 0, -1], 0.3, 0.05], ["set", "leanWant", -0.12], ["wait", 2], ["rest", 0, 0.5], ["rest", 1, 0.5], ["set", "leanWant", 0], ["call", () => (heistBought({ cells: 0, goods: 0 }), factSet("heist.tamo", "robbed"), heistCrime("threat", 40))]], null, { look: true }); // prettier-ignore
    return;
  }
  heistTell("You think you're the first? I sell what the others left behind.", 3);
  factSet("heist.fought");
  heistCrime("threat", 26);
  heistMode("fight");
  Object.assign(H, { hp: 3, his: 3, blow: 0, stage: "come", way: HEIST.p.z < PAWN.cage ? [[13.0, -9.5], [14.45, -9.3], [14.45, -8.0]] : [] });
  delete SCENES.actors.tamo;
}
const heistCrime = (kind, secs) => {
  const at = [BODY.x, BODY.y, BODY.z];
  if (typeof crimeDone === "function") crimeDone(kind, { of: "tamo", at, seen: true });
  else mindDid("threatened", "tamo");
  if (secs && typeof lawGuardsCome === "function") lawGuardsCome([11.1, 0, -5.2], secs);
};
// he comes round his counter with a short bar. Every blow is drawn back for all to see; step away and he is open: then hit him
function heistFight(dt) {
  const H = HEIST,
    p = H.p,
    dx = BODY.x - p.x,
    dz = BODY.z - p.z,
    d = len2(dx, dz),
    to = Math.atan2(dz, dx);
  p.look_ = "you";
  H.blow += dt;
  if (d > 9) return ((H.mode = "shout"), (H.t = 20), heistTell("And don't come back! I have a list!", 3));
  if (H.stage === "come") {
    if (H.way.length) {
      if (!personBusy(p)) personWalk(p, H.way.splice(0), 1.5);
      return;
    }
    if (personBusy(p) && p.path && H.blow < 0.35) return;
    if (d > 1.15) ((H.blow = 0), personWalk(p, [[p.x + (dx / d) * (d - 0.95), p.z + (dz / d) * (d - 0.95)]], 1.55, to));
    else if (H.blow > 0.4) {
      ((H.stage = "back"), (H.blow = 0), (p.face = to));
      armHold(p, 1, [-0.26, 0.44, -0.02], [0, 0.9, -0.3], [0, 0.3, 1], 0.4, 0.9);
      p.twistWant = -0.35;
      sfx("cloth", p.pos, 0.6);
    }
  } else if (H.stage === "back" && H.blow > 0.8) {
    ((H.stage = "strike"), (H.blow = 0));
    armHold(p, 1, [0.06, 0.0, 0.5], [0.3, -0.5, 1], [0, 1, 0.3], 0.14, 0.9);
    p.twistWant = 0.3;
    p.leanWant = 0.2;
    if (d < 1.42) {
      H.hp--;
      H.shake = 1;
      sfx("ironHit", p.pos, 0.7);
      if (H.hp <= 0) return heistDown();
    } else sfx("by", p.pos, 0.5);
  } else if (H.stage === "strike" && H.blow > 0.22) ((H.stage = "open"), (H.blow = 0));
  else if (H.stage === "open" && H.blow > 1.15) {
    ((H.stage = "come"), (H.blow = 0));
    armRest(p, 1, 0.5);
    p.twistWant = p.leanWant = 0;
  }
}
const HEIST_CORNER = [13.0, -7.62]; // where he goes down when he has had enough: against the front of his counter, out of everybody's way
function heistHit() {
  const H = HEIST,
    p = H.p,
    open = H.stage === "open" || H.stage === "strike";
  useTouch({ at: () => [p.pos[0], 1.28, p.pos[2]], n: [-Math.cos(BODY.yaw), 0, -Math.sin(BODY.yaw)], form: "fist", hold: 0.05, time: 0.16, d: 0.72 }, () => {
    if (H.mode !== "fight") return;
    if (!open) return (sfx("cloth", p.pos, 0.9), (p.leanWant = -0.1));
    H.his--;
    sfx("ironHit", p.pos, 0.55);
    p.leanWant = -0.3;
    p.nod = 1;
    ((H.stage = "open"), (H.blow = 0.55));
    if (H.his > 0) return;
    // he has enough: he gives you the key, goes over to the side and sits down on the floor
    if (typeof crimeDone === "function") crimeDone("assault", { of: "tamo", at: [...p.pos], seen: true });
    else mindDid("threatened", "tamo");
    factSet("heist.tamo", "beaten");
    factSet("heist.key");
    H.mode = "beaten";
    p.leanWant = p.twistWant = 0;
    heistTell("Enough! ENOUGH. The key. Take the key. Take it and go.", 4);
    // (out of the opening of his counter first: down on the floor in it he would shut you out of his shop for good)
    const x = p.x + p.ox, z = p.z + p.oz, way = z < PAWN.cage + 0.2 ? [...(z < -9 && x < 13.9 ? [[14.45, -9.3]] : []), [14.45, -7.85]] : []; // prettier-ignore
    Object.assign(p, { path: null, letting: false });
    actorRun("tamo", [["rest", 0, 0.4], ["rest", 1, 0.4], ["walk", [...way, HEIST_CORNER], 1.3, Math.PI / 2], ["sit", { x: HEIST_CORNER[0], z: HEIST_CORNER[1] - 0.5, h: 0.12, yaw: Math.PI / 2 }], ["lap", 0, 0.8], ["lap", 1, 0.8], ["set", "leanWant", 0.25], ["wait", 9999]]); // prettier-ignore
    uiFound("A small key", null, 1, "He throws you");
  });
}
// you lose: you come to on the plaza, lighter
function heistDown() {
  const H = HEIST,
    lost = Math.ceil((QUEST.cells || 0) / 2);
  H.dark = 1;
  QUEST.cells -= lost;
  factSet("heist.tamo", "even");
  factSet("shop.tamo.barred");
  factSet("shop.tamo.met");
  if (gearHas("tack") || gearHas("tackshell")) heistGiveBack();
  bodyPlace(16.4, -3.4, -2.4);
  heistMode("shout");
  H.asked = true;
  H.t = 20;
  heistCalm();
  hudTell(lost ? `You wake up on the plaza. ${gearCount(lost).replace(/^./, c => c.toUpperCase())} gone` : "You wake up on the plaza. Your jaw hurts", 5);
}
// ---------- hung into the game ----------
addEventListener("load", () => {
  const tick0 = sceneTick,
    cam0 = uiCam,
    noise0 = gearNoise;
  sceneTick = dt => {
    tick0(dt);
    callSafe("heist", heistTick, dt);
    if (PLACE.id === "well" && HEIST.act) heistWorkTick(dt);
  };
  gearNoise = (at, far = 8) => (noise0(at, far), heistNoise(at[0], at[2], far, "thing"));
  uiCam = (cam, dt) => {
    cam0(cam, dt);
    const H = HEIST;
    // (the gun follows his hand while he carries it)
    if (H.held && H.p) ((h => h && gearSet(H.gun, [h[0], h[1] - 0.12, h[2]], H.p.yaw + 0.2))(H.p.arms[1].frame.p), 0);
    if (H.shake > 0) ((cam.roll += Math.sin(H.shake * 21) * 0.09 * H.shake), (cam.pitch -= 0.05 * H.shake), (H.shake = Math.max(0, H.shake - dt * 2.4)));
    if (H.dark > 0) ((cam.fade = Math.min(cam.fade ?? 1, 1 - smooth(Math.min(1, H.dark)))), (H.dark = Math.max(0, H.dark - dt * 0.5)), H.dark || (cam.fade = 1));
  };
});

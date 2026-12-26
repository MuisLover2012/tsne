// ===== heist: the gun under Tamo's counter: his back room, his eyes and ears, and what happens when he sees you there =====
// CLEAR.md, scene 5. The gun hangs on the chain in the store below, and the chain has jammed (content/grand/tamo.js tells that and has his talks). Down there you come
// in three ways: pay him 30 cells, press him with his secret, or slip past while he is at his kettle behind the shelf. All three end in `pledgeGo(how)`.
// This file: the room behind the shop, what he does (at his hatch, at his kettle, coming back, looking), what he sees and hears, and his shutter when he calls the guards.
// Facts: GRAND-NOTES.md, "Tamo". Metres; the shop is PAWN in well-shops.js
const PBACK = { x0: 11.2, x1: 15, z0: -14.6, z1: -11.1, door: [13.2, 14.1], h: 2.4, crawl: [-13.05, -12.2] };
const VENT = { x0: 7.35, x1: 8.15, top: 1.3 }; // the crawl way: from the back room west, then south to the plaza
const GUNCASE = { x: 12.8, z: -10.64, y: 0.9, w: 0.27, d: 0.16 };
const STOVE = 14.44; // his stove and his kettle, in the corner behind the shelf: from there he can't see the door or the way down
const HEIST = { mode: "front", t: 0, seen: 0, sus: 0, step: 0, warn: 0, bell: 0, p: null, place: null };

// ---------- the gun as a thing you carry ----------
addThing("tack", {
  name: "Tack", say: "A plate fastener, cut down to one hand. Eight shots. Somebody wound new cloth round the grip.", kind: "gun", gun: "tack", worth: 30, bulk: 2, grip: ["side", 0.019, 0.05],
  make: m => {
    const up = { box: (a, b, c, d, e, f, col, o = {}) => m.box(a, b + 0.1, c, d, e + 0.1, f, col, o.pivot ? { ...o, pivot: [o.pivot[0], o.pivot[1] + 0.1, o.pivot[2]] } : o) };
    GUNS.tack.build(() => up);
  },
}); // prettier-ignore
if (typeof GEAR_KINDS === "object") GEAR_KINDS.gun ||= "Gun";
SFX.shopbell = k => [0, 0.16, 0.36].forEach((at, i) => (k.tone("sine", 1180 - i * 14, 1176, 0.5, 0.09 - i * 0.02, at), k.tone("sine", 1770, 1764, 0.22, 0.03, at)));
SFX.kettle = k => (k.tone("sine", 980, 1240, 0.9, 0.05, 0, 0.3), k.nz(0.9, 1500, 1900, 0.05, "bandpass", 4, 0, 0.3));

// ---------- the back room, the crawl way ----------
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
  // his stove against the north wall, behind the shelf, the pipe up from it (the kettle on it is a thing of its own)
  const X = STOVE - 12.5;
  r.box(12.2 + X, 0, B.z0 + 0.07, 13 + X, 0.82, B.z0 + 0.55, [0.25, 0.24, 0.26], { wear: 1 });
  r.box(12.17 + X, 0.82, B.z0 + 0.065, 13.03 + X, 0.86, B.z0 + 0.58, 15, { wear: 1 });
  r.box(12.28 + X, 0.3, B.z0 + 0.55, 12.62 + X, 0.6, B.z0 + 0.565, BLACK, SOFT);
  const fire = r.box(12.32 + X, 0.34, B.z0 + 0.553, 12.58 + X, 0.42, B.z0 + 0.57, [1, 0.42, 0.12], { glow: 0.5, solid: false });
  r.lamp(12.45 + X, 0.42, B.z0 + 0.7, { c: [1, 0.45, 0.16], dir: [0, -0.2, 1], power: 7, reach: 4, cone: 170, fill: 0.7, face: fire, shadow: false });
  pipe(r, [12.85 + X, 0.86, B.z0 + 0.2], [12.85 + X, B.h, B.z0 + 0.2], 0.06, [0.22, 0.2, 0.2], { joints: 0.8 });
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
  modelAt(r, "bedroll", 13.05, 0, -14.1, "W", { scale: 0.95, solid: false });
  r.box(11.24, 0.7, -12.05, 12.35, 0.75, -11.17, WOOD, { wear: 1 });
  for (const [x, z] of [[11.26, -12.03], [12.27, -12.03], [11.26, -11.25], [12.27, -11.25]]) r.box(x, 0, z, x + 0.06, 0.7, z + 0.06, WOOD, { wear: 1 });
  modelAt(r, "stool", 12.2, 0, -12.2, "S");
  r.box(11.32, 0.75, -11.42, 11.62, 0.93, -11.2, [0.3, 0.33, 0.3], { wear: 1 }); // the cash box, its lid
  r.box(11.31, 0.9, -11.43, 11.63, 0.935, -11.19, 15, SOFT);
  paperSheet(w, -11.75, 1.35, 0.26, 0.34, 12, { d: 0.05 });
  paperSheet(w, -11.42, 1.42, 0.2, 0.28, 19, { d: 0.05 });
  wallLamp(w, -11.6, 1.95, { size: 1.1, c: [1, 0.6, 0.3], power: 2.2, reach: 3.2, fill: 0.4, fail: "dip", failing: 0.5 });
  pipe(r, [B.x0, 2.2, -14.3], [B.x1, 2.2, -14.3], 0.05, [0.34, 0.24, 0.18], { joints: 1.7 });
  yield;
  void n;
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
  // the plate before the crawl way; his shutter over the hatch; the bell on its cord
  const slide = (name, room, x, z, w, h, wide, build, rate) => {
    const m = new Mover(name, room, [x, 0, z]);
    build(m);
    Object.assign(m, { shut: x, open: 1, want: 1, wide, rate, half: w / 2 + 0.2, tick: dt => (m.open !== m.want || m.speed) && doorTick(m, dt) });
    m.at[0] = x + wide;
    W.movers.push(m);
    return m;
  };
  const vent = slide("vent", c, 7.75, -5.9, 0.8, 1.3, 0.79, m => {
    m.box(-0.4, 0.01, -0.02, 0.4, 1.29, 0.02, [0.32, 0.24, 0.19], { wear: 1 });
    for (let y = 0.14; y < 1.15; y += 0.12) m.box(-0.32, y, 0.02, 0.32, y + 0.05, 0.034, [0.2, 0.18, 0.19], { solid: false, wear: 1 });
  }, 1.1); // prettier-ignore
  Object.assign(vent, { open: 0, want: 0 });
  vent.at[0] = vent.shut;
  // his shutter: seven slats that lie one behind the other over the hatch, and run down to the counter
  const slats = (W.pawn.slats = []);
  for (let i = 0; i < 7; i++) {
    const m = new Mover("hatchslat" + i, W.pawn, [PAWN.hatch, 2.17, PAWN.cage + 0.012 + 0.004 * i]);
    m.box(-0.68, 0, -0.004, 0.68, 0.185, 0.004, [0.36, 0.3, 0.26].map(v => v * (0.92 + 0.03 * (i % 3))), { solid: false, wear: 1 });
    m.box(-0.68, 0, -0.008, 0.68, 0.02, 0.01, [0.27, 0.24, 0.24], { solid: false, wear: 1 });
    m.solo = true;
    slats.push(m);
    W.movers.push(m);
  }
  const bell = new Mover("shopbell", W.pawn, [11.1, 2.26, -6.28]);
  bell.box(-0.004, -0.02, -0.004, 0.004, 0.1, 0.004, BLACK, SOFT);
  disc((...q) => bell.box(...q), 0, 0, 0.034, -0.075, -0.02, [0.7, 0.52, 0.2], { rim: 0.6, wear: 0.6 });
  disc((...q) => bell.box(...q), 0, 0, 0.044, -0.086, -0.07, [0.76, 0.58, 0.24], { rim: 0.6, wear: 0.6 });
  W.movers.push(bell);
  // things of his: the kettle, and the book on his desk
  const kettle = new Mover("kettle", r, [STOVE, 0.86, B.z0 + 0.32]);
  disc((...q) => kettle.box(...q), 0, 0, 0.1, 0, 0.13, [0.42, 0.4, 0.4], { wear: 1, rim: 0.5 });
  disc((...q) => kettle.box(...q), 0, 0, 0.06, 0.13, 0.155, [0.36, 0.33, 0.33], { wear: 1 });
  kettle.box(0.09, 0.07, -0.014, 0.16, 0.1, 0.014, [0.36, 0.33, 0.33], SOFT);
  kettle.box(-0.09, 0.2, -0.01, 0.09, 0.216, 0.01, [0.34, 0.22, 0.14], SOFT);
  for (const s of [-1, 1]) kettle.box(s * 0.085 - 0.006, 0.11, -0.008, s * 0.085 + 0.006, 0.21, 0.008, 15, SOFT);
  W.movers.push(kettle);
  const book = new Mover("secondbook", r, [12.0, 0.75, -11.6]);
  book.box(-0.13, 0, -0.09, 0.13, 0.034, 0.09, [0.2, 0.17, 0.2], { solid: false, wear: 1 });
  book.box(-0.125, 0.034, -0.085, 0.0, 0.037, 0.085, [0.62, 0.57, 0.45], { solid: false, rim: 0 });
  for (let i = 0; i < 7; i++) book.box(-0.11, 0.037, -0.07 + i * 0.02, -0.11 + 0.09 * (0.5 + 0.5 * hash(i)), 0.0378, -0.066 + i * 0.02, [0.24, 0.2, 0.2], { solid: false, rim: 0 });
  W.movers.push(book);
}
// ---------- where you are ----------
const heistMover = n => PLACE.movers.find(m => m.name === n);
const inBox = (b, x = BODY.x, z = BODY.z) => x > b[0] && x < b[2] && z > b[1] && z < b[3];
const heistZone = () =>
  inBox([PAWN.x0, PAWN.cage - 0.05, PAWN.x1, PAWN.z1 + 0.05]) ? "shop" : inBox([PAWN.x0, PAWN.z0 - 0.2, PAWN.x1, PAWN.cage - 0.05]) ? "behind" : inBox([PBACK.x0, PBACK.z0, PBACK.x1, PBACK.z1 + 0.05]) ? "back" : inBox([VENT.x0, PBACK.crawl[0], PBACK.x0, -6]) && BODY.low > 0.5 ? "crawl" : "hall"; // prettier-ignore
const heistWrong = z => z === "behind" || z === "back"; // no place for a customer
const heistNear = () => len2(BODY.x - 12, BODY.z + 9.5) < 15 && BODY.y < 2;
const heistAsked = () => !!fact("tamo.jam") && !fact("tamo.won") && gunAsk(); // the gun is stuck below, and the way down is not yours yet
const heistOften = () => heistAsked() || (!!fact("tamo.up") && gunAsk()); // (only now does his kettle call him away: before, nobody needs him to go)
const heistTell = (text, secs = 2.4) => {
  const p = HEIST.p;
  if (!p || !text || (TALK.on && TALK.person === p)) return;
  // (from behind his wall you still hear him: that is how you know where he is)
  const near = useSees(USE_CAM.eye, p.head());
  say(near ? p : { name: "Tamo", id: "tamo", voice: p.voice, at: [...p.head()], where: "in the back" }, text, secs);
};
// it is yours, and how: "bought", "secret" or "stolen" (other files read `gun.way`)
const heistWay = way => (factSet("heist.gun", way), factSet("gun.way", { bought: "bought", secret: "blackmail", stolen: "stolen" }[way] || "bought"));

// ---------- what he does: at his hatch, in the back with his kettle, or looking for what he heard ----------
const HWAY = {
  front: [PAWN.hatch, PAWN.cage - 0.62],
  out: [[12.75, -9.75], [13.62, -10.25], [13.65, -11.7], [14.18, -12.75], [14.42, -13.5]],
  in: [[14.18, -12.75], [13.65, -11.7], [13.62, -10.25], [12.75, -9.75], [PAWN.hatch, PAWN.cage - 0.62]],
}; // prettier-ignore
const HSTAY = 36; // how long he stays with his kettle
const HUMS = ["Hot, hot.", "Mm, mm, mm.", "Not yet. Nearly."];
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
// the kettle sings: he goes to it, stands over it with his back to the room, comes back
function heistBack() {
  heistMode("go");
  heistTell("My kettle. You stay on that side.");
  if (heistZone() === "shop") storyKnow("back", "eyes");
  heistRun([["wait", 0.9], ["walk", HWAY.out, 0.8, -Math.PI / 2], ["call", () => heistMode("kettle")], ["look", [STOVE, 1, -14.4]], ["wait", 999]]); // prettier-ignore
}
function heistReturn(words, pace = 0.8) {
  heistMode("come");
  if (words) heistTell(words);
  const at = [HEIST.p.x, HEIST.p.z],
    from = at[1] < -12.3 && at[0] > 13.9 ? 0 : at[1] < -11.2 ? 1 : at[1] < -9.9 && at[0] > 12.4 ? 3 : 4;
  heistRun([["wait", 0.5], ["walk", HWAY.in.slice(from), pace, Math.PI / 2], ["call", () => heistFront()]]);
}
function heistFront() {
  heistMode("front");
  HEIST.next = 26;
  HEIST.seen = HEIST.sus = HEIST.warned = 0;
  shopGoOn(HEIST.p);
}
// he goes to see what that was
function heistLook(at, words) {
  if (HEIST.mode === "look" && HEIST.t < 2) return;
  const back = at[2] < -11.1,
    here = HEIST.p.z < -11.1;
  heistMode("look");
  heistTell(words);
  const to = back ? [clamp(at[0], 12.6, 13.2), clamp(at[2], -13.0, -11.9)] : [clamp(at[0], 9.4, 13.3), clamp(at[2], -10.1, -9.3)],
    door = here && HEIST.p.x > 13.9 && HEIST.p.z < -12.3 ? [[14.18, -12.75]] : [], // (out from behind his shelf first)
    way = here === back ? [...door, to] : back ? [[12.75, -9.75], [13.62, -10.25], [13.65, -11.7], to] : [...door, [13.65, -11.7], [13.62, -10.25], to],
    side = to[0] < 12.9 ? 1 : -1; // prettier-ignore
  heistRun([["wait", 0.7], ["walk", way, 1, Math.atan2(at[2] - to[1], at[0] - to[0])], ["wait", 1.6], ["face", 1.2 * side + (back ? 0.6 : 0)], ["wait", 1.8], ["call", () => heistReturn("Nobody. Good.")]], null, { look: true }); // prettier-ignore
}
// a sound at a place, heard so many metres away
function heistNoise(x, z, far, what) {
  const p = HEIST.p;
  if (!p || PLACE.id !== "well" || !["front", "go", "kettle", "come", "look"].includes(HEIST.mode) || TALK.on || !heistAsked()) return;
  const wall = p.z < -11.1 !== z < -11.1 ? 0.8 : 1;
  if (len2(p.x - x, p.z - z) > far * wall || !inBox([PAWN.x0 - 0.5, PBACK.z0, PAWN.x1, PAWN.cage], x, z)) return; // (on your side of the counter there may be noise)
  HEIST.sus += what === "step" ? 0.3 : 1;
  if (HEIST.mode === "look") return;
  if (HEIST.sus > 1) heistLook([x, 1, z], "Is somebody there?");
  else mindGlance(p, [x, 1.2, z], 1.6);
}
// ---------- each tick ----------
function heistTick(dt) {
  if (PLACE.id !== "well") return;
  if (HEIST.place !== PLACE) heistOpen();
  const p = (HEIST.p = mindBody("tamo"));
  heistSlats(dt);
  heistRow();
  if (!p) return;
  if (tamoTick(dt)) return; // (the chain, and the way down with him, come first: content/grand/tamo.js)
  const H = HEIST,
    near = heistNear(),
    zone = near ? heistZone() : "hall";
  H.t += dt;
  H.sus = Math.max(0, H.sus - dt * 0.12);
  if (zone === "hall") H.free = false;
  heistBell(dt);
  if (TALK.on) return;
  if (H.mode === "warn" || H.mode === "shout") ((p.lookBack = 0), (p.look_ = "you")); // (a glance from before would end in nothing, and his head would wander off)
  if (H.mode === "shout") return heistShouting(zone);
  if (H.mode === "busy") return;
  if (near) (heistSteps(dt, zone), heistEyes(dt, zone));
  else {
    // far away nobody walks: what he was doing is done by the time you are back, and he does not leave the moment you come in
    if (H.mode !== "front" && H.t > 15) (personPlace(p, ...HWAY.front, Math.PI / 2), heistFront());
    H.next = Math.max(H.next, H.t + 8);
    return;
  }
  if (H.mode === "front") {
    if (!heistOften()) return void (H.next = H.t + 12);
    if (H.t > H.next - 4 && Math.floor(H.t * 1.1) !== Math.floor((H.t - dt) * 1.1)) sfx("kettle", [STOVE, 1, PBACK.z0 + 0.3], 0.8); // (first it sings, then he goes)
    if (H.t > H.next && !p.arms.some(a => a.holding)) heistBack();
  } else if (H.mode === "kettle") {
    if ((H.hum = (H.hum ?? 5) - dt) < 0) ((H.hum = 9), heistTell(HUMS[(H.hums = ((H.hums ?? -1) + 1) % HUMS.length)], 2.2));
    if (H.t > HSTAY) heistReturn("That's better.");
  }
}
// your feet: how loud
function heistSteps(dt, zone) {
  if (!BODY.ground || BODY.pose || zone === "hall") return;
  if ((HEIST.step += len2(BODY.vx, BODY.vz) * dt) < 0.72) return;
  HEIST.step = 0;
  const low = BODY.low > 0.5,
    run = BODY.pace > 1.35 && !low,
    soft = typeof skill === "function" && skill("silent");
  heistNoise(BODY.x, BODY.z, low ? 0.9 : run ? 9.5 : soft ? 1.2 : 1.95, "step"); // (his kettle sings over a quiet walk; not over somebody who runs, or passes close behind him)
}
// the bell on its cord over the door: it rings when you walk in
function heistBell(dt) {
  const H = HEIST,
    m = heistMover("shopbell"),
    inDoor = Math.abs(BODY.x - 11.1) < 0.62 && Math.abs(BODY.z + 6.15) < 0.25 && BODY.y < 1;
  if (inDoor && !H.inDoor && BODY.low < 0.5) ((H.bell = 1), sfx("shopbell", m ? m.at : [11.1, 2.2, -6.2], 0.6));
  H.inDoor = inDoor;
  H.bell = Math.max(0, H.bell - dt * 0.7);
  if (m && (H.bell || m.at[0] !== 11.1)) m.at[0] = 11.1 + (H.bell ? Math.sin(H.bell * 40) * 0.02 * H.bell : 0);
}
function heistOpen() {
  Object.assign(HEIST, { place: PLACE, mode: "front", t: 0, next: 12, seen: 0, sus: 0, warn: 0, warned: 0, bell: 0, step: 0, light: 0.6, free: false, down: 0, downTo: 0 });
  // (your gun is gone without a cell: sold, or left somewhere. It is back with him, once, and as the story's own)
  if (tamoWants() && !gearHas("tack")) heistAgain("lost");
  // the gun the guards took off you and sold him: it lies on his desk
  const g = (HEIST.gun = gearMake("tack"));
  gearSet(g, HDESK, 0.4);
  g.hidden = true;
  PLACE.movers.push(g);
  heistRows();
  tamoOpen();
}
const HDESK = [11.95, 0.764, -11.86];
const heistDesk = () => !!fact("tamo.up") && !!fact("heist.again") && gunAsk();
// ---------- his eyes ----------
const HEYE = [0, 0, 0];
function heistEyes(dt, zone) {
  const H = HEIST,
    p = H.p,
    e = p.head(),
    x = BODY.x - e[0],
    z = BODY.z - e[2],
    d = len2(x, z) || 1;
  H.warn = Math.max(0, H.warn - dt);
  if (!heistWrong(zone) || H.free) return void (H.seen = Math.max(0, H.seen - dt * 0.4)); // (free: you came up out of the store, and walk out past him)
  if ((H.lightT = (H.lightT || 0) - dt) < 0) ((H.lightT = 0.15), (H.light = clamp(lightAt(BODY.x, BODY.y + 1, BODY.z) * 1.5, 0, 1)));
  const at = p.headYaw !== undefined ? p.yaw - p.headYaw * 0.8 : p.yaw,
    off = Math.abs(turnTo(at, Math.atan2(z, x)));
  vset(HEYE, BODY.x, BODY.y + lerp(1.5, 0.82, BODY.low), BODY.z);
  if (off < (d < 3 ? 1.75 : 1.5) && useSees(e, HEYE)) {
    const r = 2.4 * lerp(1, Math.min(1, 0.6 + BODY.pace * 0.4), BODY.low) * (1 - Math.min(d, 8) / 9) * lerp(0.12, 1, H.light) * lerp(1, 0.32, BODY.low) * lerp(1, 0.35, smooth(clamp((off - 0.35) / 0.8, 0, 1))); // prettier-ignore
    H.seen += dt * (d < 1.6 ? Math.max(2.2, r) : r);
  } else H.seen = Math.max(0, H.seen - dt * 0.25);
  if (H.seen > 0.3 && !(p.lookBack > 0)) mindGlance(p, [BODY.x, 1.2, BODY.z], 1.2);
  if (H.seen >= 1) heistSeen(zone);
}
// he sees you where you should not be: once he says so, and waits; then he calls the guards
function heistSeen() {
  const H = HEIST;
  H.seen = 0.6;
  if (H.warn > 0) return;
  factAdd("heist.caught");
  if (H.warned || (TAMO.act && TAMO.act.k > 0)) return heistShout("trespass");
  H.warned = 1;
  H.warn = 7;
  mindFeel("tamo", { trust: -10, anger: 12 });
  heistMode("warn");
  heistTell("Not back here! Out, or I call the guards.", 3.4);
  heistRun([["look", "you"], ["wait", 0.4], ["call", () => (H.p.face = Math.atan2(BODY.z - H.p.z, BODY.x - H.p.x))], ["wait", 6], ["call", () => (heistWrong(heistZone()) ? heistShout("trespass") : heistReturn("Good. Customers stand in front."))]], null, { look: true }); // prettier-ignore
}
// ---------- he calls the guards, and his shutter comes down over the hatch ----------
function heistShout(kind) {
  const H = HEIST,
    p = H.p;
  heistMode("shout");
  H.kind = kind;
  if (TAMO.act) tamoActStop();
  p.look_ = "you";
  heistTell({ trespass: "I told you to get out! Guards! GUARDS!", threat: "Not in my shop! Guards! GUARDS!", assault: "You hit me! Guards! GUARDS!", theft: "Thief! Guards! GUARDS!" }[kind] || "Guards! GUARDS!", 3); // prettier-ignore
  heistGate(false);
  factSet("heist.mad", kind);
  mindFeel("tamo", { trust: -20, anger: 25 });
  if (typeof crimeDone === "function" && !H.booked) callSafe("crime", crimeDone, kind, { of: "tamo", at: [BODY.x, BODY.y, BODY.z], seen: true });
  H.booked = false;
  if (typeof lawGuardsCome === "function") lawGuardsCome([11.1, 0, -5.2], 16);
  const wrong = heistWrong(heistZone());
  worldAfter(4.6, () => HEIST.mode === "shout" && hudTell(wrong ? "Tamo has called the guards. Get out of his back room" : "Tamo has called the guards. Walk away, or wait for them", 4.5));
  heistRun([["look", "you"], ["wait", 999]], null, { look: true });
}
// while it is down: he keeps his face to you. When nobody is after you any more it goes up again
function heistShouting(zone) {
  const H = HEIST,
    p = H.p,
    busy = typeof LAW === "object" && (LAW.mode || LAW.soon);
  if (heistNear() && len2(BODY.x - p.x, BODY.z - p.z) < 6) p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
  if ((H.t > 22 && !busy && !heistWrong(zone)) || H.t > 90) (heistGate(true), heistReturn(""));
}
const heistGate = open => {
  if (HEIST.downTo === (open ? 0 : 1)) return;
  HEIST.downTo = open ? 0 : 1;
  sfx("rattle", [PAWN.hatch, 1.6, PAWN.cage], 1);
};
function heistSlats(dt) {
  const H = HEIST,
    S = tamoRoom("pawn");
  if (H.down === H.downTo || !S || !S.slats) return;
  H.down += clamp(H.downTo - H.down, -dt * 0.7, dt * 2.6);
  S.slats.forEach((m, i) => (m.at[1] = 2.17 - Math.min(H.down * 7, i + 1) * 0.17)); // (each hangs on the one before it)
  if (H.down === 1) sfx("ironHit", [PAWN.hatch, 1, PAWN.cage], 0.6);
}
// the lane guards took it off you, or you left it in their locker: they sell what they take, and he buys
function heistAgain(why) {
  if (!fact("heist.gun") || gearHas("tack") || fact("story.gunShown")) return;
  LEDGER.facts["heist.gun"] = LEDGER.facts["gun.way"] = undefined;
  factSet("heist.again", why || true);
  factSet("tamo.up", true);
  if (/robbed|missing/.test(fact("heist.tamo"))) factSet("heist.tamo", "even");
}
// ---------- what you can do there ----------
const heistAway = () => ["go", "kettle", "come", "look"].includes(HEIST.mode);
function heistRows() {
  const free = () => !TALK.on && !TAMO.act;
  PLACE.uses.push(
    { name: "His book", at: [12.0, 0.8, -11.6], near: 1.5, off: () => BODY.z > PBACK.z1, say: () => (free() && !(heistDesk() && !HEIST.gun.hidden) ? "Read it" : ""), go: () => (factSet("heist.book"), storyKnow("secret", "book"), hudTell("Names, and beside each the guard who paid Tamo to hear it", 5)) },
    { name: "Your gun", at: () => [HDESK[0], HDESK[1] + 0.06, HDESK[2]], near: 1.5, off: () => BODY.z > PBACK.z1, say: () => (free() && heistDesk() ? "Take it back" : ""), touch: { at: [HDESK[0], HDESK[1] + 0.03, HDESK[2]], n: [0, 1, 0], form: "take" }, go: () => (tamoAgain("stolen"), sfx("pickup", null, 0.7)) },
    { name: "A loose plate", at: () => [heistMover("vent").at[0] - 0.2, 0.75, BODY.z < -5.9 ? -5.93 : -5.86], near: 1.6, say: () => (!free() ? "" : heistMover("vent").want ? "Slide it shut" : "Slide it open"), touch: () => ({ at: [heistMover("vent").at[0] - 0.12, 0.98, BODY.z < -5.9 ? -5.92 : -5.86], d: 0.5, n: [0, 0, BODY.z < -5.9 ? -1 : 1], form: "flat" }), go: () => { const v = heistMover("vent"); doorSet(v, !v.want); } },
    // (his hatch when he is not at it: a key that does nothing says why)
    { name: "Tamo's hatch", at: [PAWN.hatch, 1.25, PAWN.cage], near: 1.9, off: () => BODY.z < PAWN.cage, say: () => (!free() || !HEIST.p ? "" : HEIST.mode === "shout" ? "Knock" : heistAway() ? "Call Tamo" : ""), go: () => (HEIST.mode === "shout" ? (sfx("rattle", [PAWN.hatch, 1.4, PAWN.cage], 0.4), heistTell("Closed! Tell it to the guards.")) : HEIST.mode === "come" || HEIST.mode === "look" ? hudTell("He is coming") : heistReturn("Coming, coming.")) },
  ); // prettier-ignore
}
// his own row (content/well-shops.js puts it there, sometimes after we have opened): wrapped as soon as it is there
function heistRow() {
  const row = PLACE.uses.find(u => u.name === "Tamo");
  if (row && !row.gun) {
    row.gun = true;
    // (while you are after the gun he talks about that: tamoTalk. F: his trade)
    const say0 = row.say,
      go0 = row.go,
      off = () => HEIST.mode !== "front" || !!TAMO.step || !!TAMO.on;
    row.say = () => (off() ? "" : say0());
    row.go = () => (tamoWants() ? tamoTalk() : go0());
    row.say2 = () => (off() || !tamoWants() || !say0() ? "" : "Trade");
    row.go2 = () => go0();
  }
}
// the trade screen (js/40-trade.js): the gun lies among his goods once the chain has jammed, and his secret is something to use on him
SHOPS.tamo.extra = () => (heistOften() ? [{ thing: "tack", gun: true, full: tamoPrice(), least: tamoPrice(), say: fact("tamo.up") ? "Your own gun. It came back to him." : "It hangs on the jammed chain, in the store below. Pay, and he lets you down to free it.", note: fact("tamo.up") ? "It came back" : "In the store", got: o => worldWhen(() => !TALK.on, () => (tamoDeal("bought", 0), factSet("heist.paid", o.cells))) }] : []); // prettier-ignore
TRADE_KNOW.tamo = {
  pieces: () => (heistAsked() && fact("story.knows.secret") ? [{ id: "secret", name: "He tells the guards", say: "He tells the guards who sells him what. Nobody in the Well may know." }] : []),
  press: () => (worldWhen(() => !TALK.on, () => tamoDeal("secret")), { shut: true, ok: true, say: "Quiet! Take the gun. And never say that again." }),
}; // prettier-ignore
// ---------- hung into the game ----------
addEventListener("load", () => {
  const tick0 = sceneTick,
    noise0 = gearNoise,
    read0 = saveRead;
  sceneTick = dt => (tick0(dt), callSafe("heist", heistTick, dt));
  gearNoise = (at, far = 8) => (noise0(at, far), heistNoise(at[0], at[2], far, "thing"));
  // (saves from before: a gun without its hammer, haggled for or beaten out of him)
  saveRead = key => {
    const s = read0(key),
      F = s && s.ledger;
    if (!F) return s;
    const now = { traded: "bought", force: "stolen" };
    for (const k of ["tamo.won", "heist.gun", "pledge.how"]) if (now[F[k]]) F[k] = now[F[k]];
    if (["beaten", "bluffed"].includes(F["heist.tamo"])) F["heist.tamo"] = "even";
    if (F["tamo.won"]) F["tamo.jam"] = true;
    if (F.gear && F.gear.have) F.gear.have = F.gear.have.filter(r => r.id !== "tackshell");
    return s;
  };
  // a weapon pointed at him, or worse, by whatever road: his shutter comes down
  const crime0 = crimeDone;
  crimeDone = (kind, o = {}) => {
    const eyes = crime0(kind, o);
    if (o.of !== "tamo" || !["threat", "assault", "robbery"].includes(kind) || PLACE.id !== "well" || HEIST.mode === "shout" || !HEIST.p) return eyes;
    HEIST.booked = true;
    worldAfter(0.1, () => HEIST.mode !== "shout" && heistShout(kind));
    return eyes;
  };
});

// ===== Tamo's side of the gun quest: his front shop, his words, who else wants the gun, what comes of it (Tamo) =====
// THE SHOP: behind his counter the roof is open, and there it goes up: a dark tall room over his back room, full of what people left with him. A rail
// goes round through it and along over his counter; he pulls a lever, and it comes past. Coats hang before the door to the back.
// Nothing here is a film (LIVED.md): you throw his lever, catch what falls off his roof, lay your hand on her; you slide her back open yourself and see the hole; the rail runs away
// and you push it back; you lift the shutter with him. Who does none of it is not stuck: he does it, more slowly, and it is told differently.
// THE QUEST: what lies in his glass case is a gun without its hammer. However you win it (content/heist.js), the rest hangs one floor down
// (js/72-pledge.js, `pledgeGo(how)`). Facts: GRAND-NOTES.md, "Tamo". Metres, the Well's.

// ---------- what hangs there ----------
const TAMO = { on: false, s: 0, v: 0, want: 0, hooks: [], swing: 0, t: 0, gun: null, coats: [], pull: 0, clank: 0 };
const TUP = { x0: 8.8, x1: 15, z0: -14.2, z1: -8.79, y0: 2.72, y1: 6.05 }; // the dark over the shop
PAWN.up = -8.75; // (the roof behind his counter is open right from the cage: standing at the hatch you look up into it)
const TLEVER = [11.3, 0.32, -8.975]; // (just behind his counter: its handle comes out over the wood, for him and for you)
const TREST = -0.22, TPULLED = 0.32; // how the lever leans: at rest, and thrown
const TKET = { x: 11.95, y: 2.3, z: -8.565, top: 2.36, lies: [12.24, 0.98, -8.74] }; // the kettle over his hatch: the top of its handle; where it stands once somebody has caught it
const TBITS = { iron: [0.28, 0.28, 0.32], tin: [0.46, 0.44, 0.42], brass: [0.6, 0.45, 0.2], hide: [0.36, 0.23, 0.15], bone: [0.55, 0.5, 0.4], rope: [0.34, 0.27, 0.18], red: [0.45, 0.19, 0.14], blue: [0.22, 0.28, 0.4], moss: [0.26, 0.3, 0.22], sand: [0.44, 0.37, 0.27] }; // prettier-ignore
// one thing on a cord from (x, y, z): `put` takes a box round that point. k: which; l: how long the cord is. All of it somebody's
const TKINDS = [
  // a coat on a bar
  (b, B, l, c) => (b(-0.2, -l - 0.02, -0.012, 0.2, -l, 0.012, B.iron), b(-0.17, -l - 0.5, -0.05, 0.17, -l - 0.02, 0.05, c, "cloth"), b(-0.25, -l - 0.4, -0.04, -0.17, -l - 0.04, 0.04, c, "cloth"), b(0.17, -l - 0.4, -0.04, 0.25, -l - 0.04, 0.04, c, "cloth"), b(-0.012, -l - 0.48, 0.05, 0.012, -l - 0.05, 0.056, B.iron)),
  // a pair of boots by their laces
  (b, B, l) => [-0.07, 0.07].forEach((x, i) => (b(x - 0.045, -l - 0.3 - i * 0.05, -0.05, x + 0.045, -l - 0.08 - i * 0.05, 0.05, B.hide, "rubber"), b(x - 0.045, -l - 0.38 - i * 0.05, -0.05, x + 0.045, -l - 0.3 - i * 0.05, 0.15, B.hide, "rubber"), b(x - 0.003, -l - 0.09 - i * 0.05, -0.003, x + 0.003, -l, 0.003, B.rope, "cloth"))),
  // a lamp nobody lights
  (b, B, l) => (b(-0.05, -l - 0.05, -0.05, 0.05, -l, 0.05, B.brass), b(-0.045, -l - 0.24, -0.045, 0.045, -l - 0.05, 0.045, [0.36, 0.4, 0.38], "glass"), b(-0.075, -l - 0.29, -0.075, 0.075, -l - 0.24, 0.075, B.brass)),
  // a kettle
  (b, B, l) => (b(-0.012, -l - 0.09, -0.08, 0.012, -l, 0.08, B.iron), b(-0.11, -l - 0.29, -0.11, 0.11, -l - 0.09, 0.11, B.tin), b(0.11, -l - 0.17, -0.02, 0.2, -l - 0.13, 0.02, B.tin), b(-0.06, -l - 0.09, -0.06, 0.06, -l - 0.065, 0.06, B.iron)),
  // a hull helmet, its glass out
  (b, B, l) => (b(-0.15, -l - 0.3, -0.15, 0.15, -l, 0.15, B.sand), b(-0.11, -l - 0.21, 0.15, 0.11, -l - 0.07, 0.157, [0.05, 0.06, 0.08], "rubber"), b(-0.17, -l - 0.34, -0.17, 0.17, -l - 0.3, 0.17, B.iron)),
  // a string box: a neck, a belly, three strings
  (b, B, l) => (b(-0.025, -l - 0.3, -0.015, 0.025, -l, 0.015, B.hide), b(-0.12, -l - 0.62, -0.05, 0.12, -l - 0.3, 0.05, [0.48, 0.3, 0.15]), b(-0.03, -l - 0.5, 0.05, 0.03, -l - 0.42, 0.054, [0.05, 0.04, 0.04], "rubber"), [-0.014, 0, 0.014].forEach(x => b(x - 0.0015, -l - 0.56, 0.055, x + 0.0015, -l - 0.02, 0.058, B.bone))),
  // a hand tool chest by one handle
  (b, B, l) => (b(-0.05, -l - 0.05, -0.012, 0.05, -l, 0.012, B.iron), b(-0.2, -l - 0.26, -0.1, 0.2, -l - 0.05, 0.1, B.red), b(-0.206, -l - 0.14, -0.106, 0.206, -l - 0.12, 0.106, B.iron)),
  // a crutch
  (b, B, l) => (b(-0.11, -l - 0.05, -0.02, 0.11, -l, 0.02, B.hide, "cloth"), b(-0.016, -l - 0.6, -0.014, 0.016, -l - 0.05, 0.014, B.bone), b(-0.07, -l - 0.3, -0.016, 0.07, -l - 0.27, 0.016, B.bone)),
  // a framed glass: you see yourself go by in it, nearly
  (b, B, l) => (b(-0.15, -l - 0.42, -0.014, 0.15, -l, 0.014, B.brass), b(-0.125, -l - 0.39, 0.014, 0.125, -l - 0.03, 0.018, [0.4, 0.47, 0.5], "glass")),
  // a fan from some wall
  (b, B, l) => (b(-0.17, -l - 0.36, -0.03, 0.17, -l - 0.33, 0.03, B.iron), b(-0.17, -l - 0.03, -0.03, 0.17, -l, 0.03, B.iron), b(-0.17, -l - 0.36, -0.03, -0.14, -l, 0.03, B.iron), b(0.14, -l - 0.36, -0.03, 0.17, -l, 0.03, B.iron), b(-0.13, -l - 0.21, -0.008, 0.13, -l - 0.15, 0.008, B.tin), b(-0.03, -l - 0.31, -0.012, 0.03, -l - 0.05, 0.012, B.tin)),
  // a coil of line
  (b, B, l) => (b(-0.13, -l - 0.34, -0.04, 0.13, -l - 0.27, 0.04, B.rope, "cloth"), b(-0.13, -l - 0.07, -0.04, 0.13, -l, 0.04, B.rope, "cloth"), b(-0.15, -l - 0.3, -0.04, -0.08, -l - 0.04, 0.04, B.rope, "cloth"), b(0.08, -l - 0.3, -0.04, 0.15, -l - 0.04, 0.04, B.rope, "cloth")),
  // a breather with its two cans
  (b, B, l) => (b(-0.08, -l - 0.16, -0.05, 0.08, -l, 0.07, B.moss, "rubber"), b(-0.13, -l - 0.22, 0, -0.05, -l - 0.12, 0.1, B.iron), b(0.05, -l - 0.22, 0, 0.13, -l - 0.12, 0.1, B.iron)),
]; // prettier-ignore
function tamoThing(room, at, k, l, seed) {
  const B = TBITS,
    cloth = [B.red, B.blue, B.moss, B.sand, B.hide, [0.3, 0.29, 0.33]][Math.floor(hash(seed * 1.7) * 5.99)],
    b = (x0, y0, z0, x1, y1, z1, c, kind = "steel") => room.box(at[0] + x0, at[1] + y0, at[2] + z0, at[0] + x1, at[1] + y1, at[2] + z1, c, { kind, solid: false, wear: 1 });
  b(-0.004, -l, -0.004, 0.004, 0, 0.004, B.rope, "cloth");
  TKINDS[k % TKINDS.length](b, B, l, cloth);
  // its ticket: a pale slip on a thread, on every one of them
  b(0.03, -l - 0.12, 0.062, 0.075, -l - 0.05, 0.064, [0.66, 0.6, 0.46], "cloth");
}

// ---------- the rail: a closed line, from the left along over his counter, then up into the dark and round ----------
const TPATH = [[9.4, 2.6, -9.85], [14.3, 2.6, -9.85], [14.7, 2.74, -10.2], [14.7, 3.25, -10.75], [14.6, 3.95, -11.6], [14.2, 4.75, -12.7], [13.3, 5.35, -13.5], [11.9, 5.55, -13.72], [10.5, 5.35, -13.5], [9.6, 4.75, -12.7], [9.2, 3.95, -11.6], [9.1, 3.25, -10.75], [9.1, 2.74, -10.2]]; // prettier-ignore
const TRAIL = { len: 0, at: [], gap: 0.56, from: 0 };
for (let i = 0; i <= TPATH.length; i++) {
  const a = TPATH[i % TPATH.length],
    b = TPATH[(i + 1) % TPATH.length];
  TRAIL.at.push([TRAIL.len, a]);
  if (i < TPATH.length) TRAIL.len += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
}
const TV = [0, 0, 0];
// the point so many metres along the rail; `o` gets it
function trailAt(s, o = TV) {
  s = ((s % TRAIL.len) + TRAIL.len) % TRAIL.len;
  let i = 0;
  while (TRAIL.at[i + 1][0] < s) i++;
  const [d, a] = TRAIL.at[i],
    [e, b] = TRAIL.at[i + 1],
    k = (s - d) / (e - d);
  for (let j = 0; j < 3; j++) o[j] = lerp(a[j], b[j], k);
  return o;
}
const TGUN = { down: 0.6, low: 0.95 }; // (and how far in the end: he lets the chain out)
const gunDown = () => lerp(TGUN.down, TGUN.low, smooth(clamp(TAMO.s / 2, 0, 1))); // how far under its hook the gun hangs
function* tamoTower(W) {
  const U = TUP,
    r = W.pawnup,
    S = W.pawn,
    up = W.up(r, U.y0),
    h = U.y1 - U.y0,
    WALL = [0.2, 0.16, 0.15];
  r.haze = 0.012;
  // its shell: the back room's roof under it, walls of old plate, a roof lost in the dark
  r.box(U.x0, U.y0 - 0.06, U.z0, U.x1, U.y0, PAWN.z0 - 0.02, [0.19, 0.16, 0.15], { wear: 1 });
  r.box(U.x0 - 0.2, U.y0 - 0.22, PAWN.z0 - 0.2, U.x1 + 0.2, U.y0 + 0.03, PAWN.z0, [0.3, 0.23, 0.18], { wear: 1 });
  r.box(U.x0, U.y1, U.z0, U.x1, U.y1 + 0.08, -10.02, [0.08, 0.075, 0.085], { wear: 0.3 });
  for (const [side, line, a, b] of [["N", U.z0, U.x0, U.x1], ["E", U.x1, U.z0, -10.02], ["W", U.x0, U.z0, -10.02]]) (hullWall(up, side, line, a, b, h, side === "E" ? [[-12.1, -11.1, 4.82 - U.y0, 3.62 - U.y0]] : [], { c: WALL, worn: 0.8, core: 0.02, plate: 1.55 }), yield); // (the hole in the east wall: the Exchange's chain meets his rail there)
  // the front of it, over his counter: where the plaza's upper walk also runs (y 3.3). You see one or the other, never both, so this part is there only for who stands in the shop
  const front = (r.front = new Mover("tamofront", r, [0, 0, 0])), dark = (...q) => front.box(...q, { solid: false, noShadow: true, wear: 0.8 }); // prettier-ignore
  dark(U.x0, U.y1, -10.04, U.x1, U.y1 + 0.08, U.z1, [0.08, 0.075, 0.085]);
  dark(U.x0, U.y0, U.z1, U.x1, U.y1, U.z1 + 0.06, WALL);
  for (const [x, w] of [[U.x0 - 0.06, 0.06], [U.x1, 0.06]]) (dark(x, U.y0, -10.04, x + w, U.y1, U.z1, WALL), dark(x === U.x1 ? x - 0.03 : x + w, 3.9, -10.04, x === U.x1 ? x : x + w + 0.03, 3.98, U.z1, [0.3, 0.23, 0.18]));
  W.movers.push(front);
  yield;
  // the rail itself: a bar in short straight lengths, hung from the roof on rods
  const bar = [0.36, 0.3, 0.26];
  for (let i = 0; i < TPATH.length; i++) cable(TPATH[i][2] > -10 && TPATH[(i + 1) % TPATH.length][2] > -10 ? S : r, TPATH[i], TPATH[(i + 1) % TPATH.length], 0, bar, 0.022);
  for (let x = 9.6; x < 14.4; x += 1.16) S.box(x - 0.012, 2.6, -9.86, x + 0.012, PAWN.high, -9.84, bar, SOFT);
  // three thin beams across the open roof: the front of the rail hangs from one, his lamps from the others
  for (const z of [-9.85, PAWN.cage - 0.62, PAWN.cage - 0.36]) r.box(U.x0, PAWN.high - 0.02, z - 0.025, U.x1, PAWN.high + 0.05, z + 0.025, [0.25, 0.2, 0.18], { solid: false, wear: 1 });
  for (const i of [4, 5, 6, 7, 8, 9, 10]) r.box(TPATH[i][0] - 0.012, TPATH[i][1], TPATH[i][2] - 0.012, TPATH[i][0] + 0.012, U.y1, TPATH[i][2] + 0.012, bar, SOFT);
  yield;
  // in the middle of the loop, and at the back: what never comes down any more, on long chains, at all heights
  for (const [z, y, n] of [[-11.05, 5.75, 6], [-11.95, 5.85, 7], [-12.8, 5.75, 6]]) {
    r.box(U.x0, y, z - 0.03, U.x1, y + 0.06, z + 0.03, [0.25, 0.2, 0.18], { solid: false, wear: 1 });
    for (let i = 0; i < n; i++) {
      const q = hash(i * 3.3 + z * 7);
      tamoThing(r, [10.15 + (3.5 / (n - 1)) * i + 0.16 * (q - 0.5), y, z], Math.floor(q * 97), 0.35 + 1.5 * hash(q * 31 + i), i + z);
    }
    yield;
  }
  // on the back room's roof: what would not hang
  const ODD = [TBITS.red, TBITS.sand, TBITS.blue, TBITS.moss, TBITS.hide];
  for (let i = 0, x = 9.0; x < 14.5; i++) {
    const k = hash(i * 4.1 + 2),
      w = 0.3 + 0.35 * k,
      t = 0.25 + 0.75 * hash(i * 2.3);
    r.box(x, U.y0, U.z0 + 0.08, x + w, U.y0 + t, U.z0 + 0.45 + 0.3 * k, ODD[i % 5], { wear: 1, kind: i % 3 === 1 ? "cloth" : "steel" });
    r.box(x + 0.04, U.y0 + t, U.z0 + 0.12, x + w * 0.7, U.y0 + t + 0.12 + 0.2 * k, U.z0 + 0.4, ODD[(i + 2) % 5], { wear: 1, solid: false });
    x += w + 0.04;
  }
  // two lamps on long cords: each lights a ring of hanging things, and leaves the rest to you
  S.rows.push([shopLamp(r, 12.45, -11.5, 4.1, U.y1, { c: [1, 0.66, 0.3], power: 10, reach: 6, fill: 0.55, cone: 172 })], [shopLamp(r, 10.6, -12.5, 5.0, U.y1, { c: [1, 0.55, 0.22], power: 9, reach: 6, fill: 0.55, cone: 172 })]);
  (S.sees.push(r), r.sees.push(S));
  W.portals.push({ rooms: [S, r], box: [U.x0, 2.5, PAWN.z0, U.x1, 2.95, PAWN.up] });
  yield;
  // the moving ones: one mover each, zero at its hook
  const n = Math.floor(TRAIL.len / TRAIL.gap),
    step = TRAIL.len / n;
  r.hooks = [];
  for (let i = 0; i < n; i++) {
    if (i > n - 4 || i === 1) continue; // (one hook before the gun's and three behind it are empty)
    const m = new Mover("hook" + i, r, [0, 0, 0]);
    if (i) tamoThing(m, [0, 0, 0], i === 2 ? 7 : i === 3 ? 11 : Math.floor(hash(i * 5.3) * 97), 0.08 + 0.12 * hash(i * 2.9), i * 1.3);
    else (m.box(-0.004, -TGUN.down + 0.08, -0.004, 0.004, 0, 0.004, TBITS.iron, SOFT), m.box(-0.02, -TGUN.down + 0.06, -0.02, 0.02, -TGUN.down + 0.085, 0.02, TBITS.brass, SOFT));
    m.box(-0.02, -0.03, -0.012, 0.02, 0.03, 0.012, TBITS.iron, SOFT);
    m.mat = new Float32Array(16);
    m.solo = true;
    r.hooks.push({ m, s: i * step, yaw: 6.28 * hash(i * 7.7), k: hash(i * 1.9), i });
    W.movers.push(m);
    if (!(i % 6)) yield;
  }
  // the coats before the door to the back: whoever goes through goes through them
  const rod = [13.1, 14.2];
  S.box(rod[0], 2.1, -10.81, rod[1], 2.13, -10.78, TBITS.iron, SOFT);
  for (const x of rod) S.box(x - 0.015, 2.08, PAWN.z0 + 0.02, x + 0.015, 2.15, -10.77, TBITS.iron, SOFT);
  S.coats = [];
  const DYES = [[0.3, 0.29, 0.36], [0.4, 0.24, 0.16], [0.24, 0.29, 0.25], [0.38, 0.33, 0.25], [0.31, 0.2, 0.2], [0.25, 0.27, 0.33]];
  for (let i = 0; i < 6; i++) {
    const m = new Mover("coat" + i, S, [rod[0] + 0.1 + i * 0.18, 2.115, -10.795]),
      l = 1.2 + 0.24 * hash(i * 3.7),
      b = (x0, y0, z0, x1, y1, z1, c, kind = "cloth") => m.box(x0, y0, z0, x1, y1, z1, c, { kind, solid: false, wear: 1 });
    b(-0.01, -0.05, -0.006, 0.01, 0.022, 0.006, TBITS.iron, "steel");
    b(-0.13, -0.09, -0.02, 0.13, -0.05, 0.02, TBITS.hide, "steel");
    b(-0.125, -l, -0.045, 0.125, -0.07, 0.045, DYES[i]);
    b(-0.15, -l * 0.62, -0.035, -0.12, -0.1, 0.035, DYES[i].map(v => v * 0.85));
    b(0.12, -l * 0.62, -0.035, 0.15, -0.1, 0.035, DYES[i].map(v => v * 0.85));
    b(-0.012, -l + 0.02, 0.045, 0.012, -0.1, 0.05, DYES[i].map(v => v * 0.6));
    m.mat = new Float32Array(16);
    const c = { m, x: m.at[0], a: 0, b: 0, to: 0, sw: 0 };
    coatSet(c);
    S.coats.push(c);
    W.movers.push(m);
  }
  // the lever: a foot, a bar, and a worn handle that comes out over the counter
  const L = TLEVER;
  S.box(L[0] - 0.09, 0, L[2] - 0.12, L[0] + 0.09, 0.26, L[2] + 0.02, [0.26, 0.24, 0.26], { wear: 1, solid: false });
  const lever = new Mover("tamolever", S, L);
  lever.box(-0.014, -0.05, -0.014, 0.014, 0.88, 0.014, [0.4, 0.36, 0.34], { solid: false, wear: 1 });
  lever.box(-0.012, 0.862, -0.03, 0.012, 0.886, 0.05, [0.4, 0.36, 0.34], { solid: false, wear: 1 });
  lever.box(-0.018, 0.856, 0.04, 0.018, 0.892, 0.275, TBITS.hide, { solid: false, kind: "rubber" });
  lever.mat = new Float32Array(16);
  S.lever = lever;
  W.movers.push(lever);
  leverSet(lever, TREST);
  r.bounds[3] = -9.95;
  // over the hatch, by one cord: a kettle. It has hung there since he was young
  const kettle = new Mover("tamokettle", S, [TKET.x, TKET.y, TKET.z]), cord = new Mover("tamocord", S, [TKET.x, TKET.top, TKET.z]); // prettier-ignore
  const kb = (...q) => kettle.box(...q), ring = (r, a, b, c) => disc(kb, 0, 0, r, a, b, c, { wear: 1, rim: 0.5 }); // prettier-ignore
  (ring(0.086, -0.29, -0.275, TBITS.brass), ring(0.1, -0.275, -0.19, TBITS.brass), ring(0.088, -0.19, -0.155, TBITS.brass), ring(0.06, -0.155, -0.135, TBITS.brass), ring(0.045, -0.135, -0.122, TBITS.iron), ring(0.013, -0.122, -0.1, TBITS.iron));
  for (let i = 0; i < 4; i++) kb(0.085 + i * 0.018, -0.235 + i * 0.024, -0.013, 0.112 + i * 0.018, -0.2 + i * 0.024, 0.013, TBITS.brass, { solid: false, wear: 1 }); // its spout
  for (const x of [-0.08, 0.08]) kb(x - 0.005, -0.16, -0.006, x + 0.005, -0.012, 0.006, TBITS.iron, SOFT);
  kb(-0.08, -0.014, -0.009, 0.08, 0.004, 0.009, TBITS.hide, SOFT);
  cord.box(-0.004, -1, -0.004, 0.004, 0, 0.004, TBITS.rope, { kind: "cloth", solid: false });
  for (const m of [kettle, cord]) ((m.mat = new Float32Array(16)), (m.solo = true), W.movers.push(m));
  Object.assign(S, { kettle, cord });
  // what the rail has thrown off when it ran away: a heap behind the counter, there only on that day
  const heap = (S.heap = []);
  for (let i = 0; i < 5; i++) {
    const m = new Mover("tamoheap" + i, S, [0, 0, 0]), q = hash(i * 5.1 + 1), c = [TBITS.red, TBITS.sand, TBITS.blue, TBITS.moss, TBITS.hide][i]; // prettier-ignore
    m.box(-0.2, 0, -0.14, 0.2, 0.05 + 0.03 * q, 0.14, c, { kind: "cloth", solid: false, wear: 1 });
    m.box(-0.13, 0.05, -0.1, 0.16, 0.11 + 0.04 * q, 0.07, c.map(v => v * 0.85), { kind: "cloth", solid: false, wear: 1 });
    if (i % 2) m.box(-0.05, 0.1, -0.07, 0.08, 0.22, 0.05, TBITS.tin, { solid: false, wear: 1 });
    m.hidden = true;
    m.mat = new Float32Array(16);
    m.solo = true;
    tamoMat(m, [9.45 + i * 0.27, 0.002, -9.86 + 0.5 * hash(i * 2.2)], q * 6);
    heap.push(m);
    W.movers.push(m);
  }
  TAMO.s = 0;
  tamoHooks(r.hooks, 0, 0);
}
// place mover m: turned by yaw, then tipped by a (over its x) and b (over its z), its zero at p
function tamoMat(m, p, yaw, a = 0, b = 0) {
  const q = quatTurn([a, yaw, b]);
  for (let i = 0; i < 3; i++) {
    const v = quatPut(q, [+(i === 0), +(i === 1), +(i === 2)]);
    for (let j = 0; j < 3; j++) m.mat[i * 4 + j] = v[j];
    m.mat[12 + i] = m.at[i] = p[i];
  }
  m.mat[15] = 1;
}
const leverSet = (m, a) => tamoMat(m, TLEVER, 0, 0, -a);
const coatSet = c => tamoMat(c.m, [c.x + c.a, 2.115, -10.795], 0, c.sw, c.b);
// put every hook where the rail has it now
function tamoHooks(hooks, sway, t) {
  const p = [0, 0, 0];
  for (const h of hooks) {
    trailAt(TAMO.s + h.s, p);
    if (h.fall !== undefined) p[1] -= h.fall;
    tamoMat(h.m, p, h.yaw + (h.i ? 0.5 * Math.sin(t * 0.7 + h.i) * sway : t * 0.5), 0.16 * sway * Math.sin(t * 2.6 + h.i * 1.7), 0.2 * sway * Math.sin(t * 2.2 + h.i * 2.3));
    if (!h.i) for (let j = 4; j < 7; j++) h.m.mat[j] *= gunDown() / TGUN.down;
    h.m.room = p[1] > 2.75 || p[2] < -10.95 ? h.room || h.m.room : h.m.room;
  }
}

// ---------- the gun without its hammer ----------
if (!THINGS.tackshell) addThing("tackshell", { name: "Tack, no hammer", say: "The coat of a gun. Where the hammer should be there is a hole, and he has oiled the hole.", kind: "keep", worth: 2, bulk: 2, grip: ["side", 0.019, 0.05], make: m => THINGS.tack.make(m) }); // prettier-ignore
const tamoRoom = n => PLACE.rooms.find(r => r.name === n);
const tamoMine = () => PLACE.id === "well" && !!HEIST.p;
// ---------- the place opens, or you come back: how far are we ----------
function tamoOpen() {
  const P = tamoRoom("pawn"),
    U = tamoRoom("pawnup"),
    gate = heistMover("shopgate");
  Object.assign(TAMO, { on: "", pend: false, v: 0, want: 0, sway: 0, t: 0, s: 0, leverTo: TREST, lever: TREST, up: U, shop: P, lead: 0, said: {}, walk: false, gone: false, again: 0, low: 1, dim: 0, rush: 0, step: "", st: 0, act: null, put: null, quake: null, heave: null, find: null, kettle: null });
  tamoShellShut();
  tamoKettleOpen();
  Object.assign(SETHE, { on: false, near: 0 }); // (a save opened while the cutter was falling)
  for (const h of (U && U.hooks) || []) h.room = U;
  if (!P || !P.rows) return;
  // nobody has been in yet: the gate is down, the lamps are off, he is somewhere at the back among his coats. Not if you stand in there already
  const inside = heistZone() !== "hall" && BODY.y < 2;
  TAMO.pend = !fact("tamo.shown") && heistHere() && !inside && !fact("shop.tamo.barred") && HEIST.mode === "front";
  // (you come back in the middle of it: he has shut up shop for you, and goes on ahead)
  const won = fact("tamo.won");
  if (won && !fact("tamo.up") && ["bought", "traded", "secret"].includes(won) && !(typeof pledgeOn === "function" && pledgeOn())) TAMO.again = 0.6;
  if (TAMO.pend) {
    if (gate) ((gate.want = gate.open = 0), (gate.at[0] = gate.shut));
    tamoLamps(-0.5); // (one lamp by the door glows a little)
  } else tamoSettled();
  tamoAfter();
}
// the lamps, row by row: rows up to `k` burn (a part of a row: it is just coming on)
function tamoLamps(k) {
  const rows = TAMO.shop.rows,
    low = (fact("pledge.fell") && fact("tamo.up") ? 0.55 : 1) * (TAMO.low ?? 1);
  rows.forEach((r, i) => r.forEach((l, j) => (l.on = clamp(k - i + 1, 0, 1) * (i > 2 ? low * low * (1 + 1.6 * (TAMO.dim || 0)) : (TAMO.low ?? 1) * (i < 2 || !j ? 1 - 0.65 * (TAMO.dim || 0) : 1 + 0.5 * (TAMO.dim || 0))))));
  const c = TAMO.shop.lamps.find(l => Math.abs(l.at[0] - GUNCASE.x) < 0.01 && l.at[1] < 1.7);
  if (c) c.on = clamp(k - 1, 0, 1);
}
// as it always is: lamps on, gate up, he at his hatch, the gun in its case
function tamoSettled() {
  TAMO.pend = false;
  tamoLamps(9);
}
// the arrival is given up (you knocked on his pipe, or came some other way): everything is where it belongs at once
function tamoSettle() {
  if (!TAMO.pend || TAMO.on) return;
  tamoSettled();
  factSet("tamo.shown", "missed");
  heistGate(true);
}

// ---------- walking in for the first time ----------
SFX.tamolamp = k => (k.tone("triangle", 150, 90, 0.12, 0.2), k.nz(0.05, 1600, 700, 0.16, "bandpass", 1.5), k.tone("sawtooth", 100, 101, 0.7, 0.018, 0.04, 0.2, 420));
SFX.tamorail = k => [0, 0.07].forEach((t, i) => (k.tone("triangle", 210 - i * 60, 120, 0.09, 0.13, t), k.nz(0.05, 1900 - i * 700, 800, 0.12, "bandpass", 2, t)));
SFX.tamolever = k => (k.nz(0.3, 300, 900, 0.14, "bandpass", 2), k.tone("triangle", 120, 60, 0.25, 0.3, 0.22), k.nz(0.09, 900, 300, 0.3, "lowpass", 1, 0.22));
SFX.dryclick = k => (k.tone("triangle", 1500, 900, 0.03, 0.2), k.nz(0.02, 3800, 2000, 0.22, "bandpass", 2), k.tone("triangle", 500, 420, 0.05, 0.1, 0.03));
const tamoNew = () => (typeof gunAsk === "function" && gunAsk() ? "gun" : "new");
const tamoGreet = () =>
  ({
    hauler: "Hands like shovels. You carried half of this down here, you know that?",
    thief: "Don't look at the lock. Look at me. I'm more interesting.",
    tinker: "You're listening to the motor. Everybody else looks at the coats.",
    choir: "One of the long singers. Don't sing in here, something always falls.",
    guard: "Coat's gone, but you still count the doors. Two. There are two.",
    fallen: "I know that chin. I have your sort's spoons. Whole drawers of you.",
  })[fact("you.from")] || "You're not selling. Sellers hold it in front of them, like soup.";
const TAMO_SAY = {
  dark: ["Stand still! There's a drum by your knee.", "Forty years I say, I'll hang a lamp by that door."],
  bring: { gun: "And you look at walls. So. A gun. They all think I can't tell.", new: "New face. New faces get to see one thing. Pick... no. I'll pick." },
  pull: "That lever, over the counter. All the way. My shoulder is older than the shop.",
  slow: "No? No. I'll do it. I do everything.",
  lever: ["Mind your head. It's all going the same way as you.", "That was a wedding. That was a leg. That one still owes me."],
  kettle: "The kettle! Over you! Hands!",
  caught: ["You caught it. Nobody ever caught one.", "On the wood. Gently. It's somebody's."],
  stands: "There it stays. Now I'll never find another place for it.",
  fell: "...That one has been falling since I was thirty.",
  gun: { gun: "There. There she is. A hand on her, go on. Everybody wants to.", new: "There. The best thing I have. Put a hand on her. That's free." },
  felt: ["That's enough. Warm hands. They mark the oil.", "No? Clever. It's harder to pay when you've touched it."],
  after: { gun: "Eight shots. Thirty cells. From now on you look with your eyes, and I hold the key.", new: "Pretty, no? Thirty. Now buy a wrench." },
  left: "Go, go. The good ones always go.",
  light: ["...It's light, no? They're lighter than people think.", "Look in the back of it. Slide it, where the thumb goes."],
  far: ["There's no hammer in it! I take it out. Of every one!", "It hangs below, under the shop. Come back in. I'll take you down."],
  rob: { aim: "There. You have it. Now point it at me. ...Go on. Pull it!", click: "Hear that? No? That's my favourite sound.", not: "No? Then you're quicker than the other eleven.", far: "It's empty! Hah! The rest is below! The key's on the hook! Take it, take it!" },
  quake: ["Oh no. No, no. That's her. Below. THE LEVER!", "Push it back! It'll strip the whole rail!"],
  held: { you: "...Good. Good hands. That was forty years, pulling on one rail.", him: "...Don't help. I only live here." },
  chain: "It slips when it's cold down there. One day it won't stop.",
  lift: ["Your side. Under the brass. It was lighter when I was.", "Then rest. I'll lift. I lifted it before you were born."],
}; // prettier-ignore
const TCOATS = [13.65, -11.62]; // behind his coats

// ---------- something to do with your hands: a stageAct with your hands on it for as long as you hold ----------
// o as for stageAct; hands: [[1 or -1, a goal for handTouch], ...]
function tamoAct(o) {
  const hands = o.hands || [],
    tick = o.tick,
    done = o.done;
  let on = false;
  const free = () => {
    if (on) for (const [s, g] of hands) if (HANDS.arms[s] && HANDS.arms[s].goal === g) handFree(s);
    on = false;
  };
  o.tick = (k, now) => {
    if (now && !on) {
      if (GEAR.hand && hands.length) gearPocket(true);
      for (const [s, g] of hands) handTouch(s, g, 0.3);
      on = true;
    } else if (!now) free();
    if (tick) tick(k, now);
  };
  o.done = ok => (free(), (TAMO.act = null), done(ok));
  o.free = free;
  return (TAMO.act = stageAct(o));
}
function tamoActStop() {
  const a = TAMO.act;
  TAMO.act = null;
  if (!a) return;
  a.free();
  if (STAGE.act === a) stageActStop();
}
// a point before your eyes: metres ahead, to the right, up
const tamoBefore = (o, f, r, u) => { const e = USE_CAM.eye, c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw); return vset(o, e[0] + c * f - q * r, e[1] + u, e[2] + q * f + c * r); }; // prettier-ignore
const tamoOnce = (key, f) => TAMO.said[key] || ((TAMO.said[key] = true), f());
const tamoStep = k => ((TAMO.step = k), (TAMO.st = 0));

// ---------- the gun in your two hands: her back slides open, and there is a hole ----------
const TSH = { on: false, k: 0, aim: 0, aimTo: 0, up: 0, kick: 0, body: null, block: null, place: null, F: { p: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0] } }; // prettier-ignore
function tamoShellMake() {
  if (TSH.place === PLACE && TSH.body) return;
  const make = name => { const m = new Mover(name, PLACE.rooms[0], [0, 0, 0]); m.solo = true; m.hidden = true; m.mat = new Float32Array(16); PLACE.movers.push(m); return m; }, body = make("tamoshell"), block = make("tamoshellback"); // prettier-ignore
  GUNS.tack.build(part => (part === "block" ? block : body));
  // what the back covers: two thin walls, a floor wet with oil, two pins that hold nothing
  for (const s of [-1, 1]) gunBox(body, 0.042, 0.1, 0.024, 0.043, [s * 0.0145 - 0.0012, s * 0.0145 + 0.0012], GUN_WORN);
  gunBox(body, 0.044, 0.1, 0.0236, 0.0252, 0.0135, [0.035, 0.03, 0.028], { wet: 1, rim: 0 });
  gunBox(body, 0.097, 0.1, 0.0252, 0.043, 0.0135, [0.03, 0.028, 0.03], { rim: 0 });
  for (const x of [0.054, 0.084]) for (const s of [-1, 1]) gunBox(body, x, x + 0.006, 0.031, 0.037, [s * 0.0105 - 0.003, s * 0.0105 + 0.003], GUN_BRASS, { rim: 0.8 });
  // the ticket on her guard
  gunBox(body, 0.05, 0.0512, -0.052, -0.034, 0.0008, [0.4, 0.32, 0.22], { rim: 0 });
  gunBox(body, 0.032, 0.07, -0.082, -0.052, 0.0008, [0.68, 0.61, 0.46], { kind: "cloth", rim: 0 });
  for (const m of [body, block]) for (const b of m.list) b.solid = false;
  Object.assign(TSH, { body, block, place: PLACE });
}
// where she is this frame: looked at from the side, her top turned to your eyes; or held out at somebody
function tamoShellPlace() {
  const T = TSH,
    F = T.F,
    e = USE_CAM.eye,
    c = Math.cos(BODY.yaw),
    q = Math.sin(BODY.yaw),
    pt = clamp(USE_CAM.pitch, -0.9, 0.6) * lerp(0.45, 1, T.aim),
    cp = Math.cos(pt),
    sp = Math.sin(pt),
    k = smooth(T.k),
    turn = lerp(lerp(1.25, 1.02, k), 0.03, T.aim),
    roll = lerp(lerp(0.35, 0.85, k), 0, T.aim),
    f = lerp(lerp(0.46, 0.42, k), 0.52, T.aim) - 0.05 * T.kick,
    r = lerp(0.055, 0.07, T.aim),
    u = lerp(lerp(-0.13, -0.085, k), -0.085, T.aim) - (TALK.on ? 0.05 : 0) - 0.22 * (1 - smooth(T.up)),
    ca = Math.cos(turn),
    sa = Math.sin(turn),
    tip = lerp(lerp(0.32, 0.12, k), 0, T.aim),
    fw = [c * cp, sp, q * cp],
    ri = [-q, 0, c],
    up = [-c * sp, cp, -q * sp];
  for (let i = 0; i < 3; i++) {
    F.x[i] = ca * fw[i] - sa * ri[i];
    F.z[i] = sa * fw[i] + ca * ri[i];
  }
  // (her nose a little up)
  const ct = Math.cos(tip), st = Math.sin(tip), y0 = [...up]; // prettier-ignore
  for (let i = 0; i < 3; i++) {
    const x = F.x[i];
    F.x[i] = x * ct + y0[i] * st;
    up[i] = y0[i] * ct - x * st;
  }
  const cr = Math.cos(roll), sr = Math.sin(roll); // prettier-ignore
  for (let i = 0; i < 3; i++) {
    const z = F.z[i];
    F.y[i] = up[i] * cr - z * sr;
    F.z[i] = z * cr + up[i] * sr;
    F.p[i] = e[i] + fw[i] * f + ri[i] * r + y0[i] * u - F.x[i] * 0.05 * (1 - T.aim);
  }
  if (!(FIGHT.on && gunNow())) frameTo(GUN.G, F); // (the hand carved round a pistol lies where the gun lies)
  const room = roomAt(e[0], e[1], e[2]);
  for (const m of [T.body, T.block]) {
    const d = m === T.block ? -0.056 * k : 0;
    for (let i = 0; i < 3; i++) ((m.mat[i] = F.x[i]), (m.mat[4 + i] = F.y[i]), (m.mat[8 + i] = F.z[i]), (m.at[i] = m.mat[12 + i] = F.p[i] + F.x[i] * d));
    m.mat[15] = 1;
    if (room) m.room = room;
  }
}
const TSH_BACK = { p: [0.085, 0.092, -0.058], x: [-0.82, -0.3, 0.5], y: [0.05, 1, -0.42], curl: [[0.5, 0.7], [0.55, 0.75], [0.62, 0.8], [0.7, 0.85]], thumb: [0.35, 0.3, 0.7] }; // the left hand over her back
const tamoShellHand = s => {
  const o = { f: null, curl: null, thumb: null, at: null, n: [0, 1, 0] },
    v = (F, a, d = 0) => vecOf(F.x[0] * (a[0] + d) + F.y[0] * a[1] + F.z[0] * a[2], F.x[1] * (a[0] + d) + F.y[1] * a[1] + F.z[1] * a[2], F.x[2] * (a[0] + d) + F.y[2] * a[1] + F.z[2] * a[2]);
  return {
    get carved() {
      return s > 0 ? "pistol" : TSH.aim > 0.5 ? "cup" : "";
    },
    get pose() {
      if (s < 0 || HANDS.arms[-1].goal !== TSH_GOALS[-1]) tamoShellPlace(); // (the left hand is asked first)
      const F = TSH.F,
        H = s > 0 ? GUN_HOLDS.grip : TSH.aim > 0.5 ? GUN_HOLDS.cup : TSH_BACK,
        p = v(F, H.p, H === TSH_BACK ? -0.056 * smooth(TSH.k) : 0);
      o.at = vecOf(F.p[0] + p[0], F.p[1] + p[1], F.p[2] + p[2]);
      o.f = handFrame(o.at, v(F, H.x), v(F, H.y));
      o.curl = H.curl;
      o.thumb = H.thumb;
      return o;
    },
  };
};
const TSH_GOALS = { 1: tamoShellHand(1), "-1": tamoShellHand(-1) };
function tamoShellShow(aim = 0) {
  tamoShellMake();
  if (GEAR.hand) gearPocket(true);
  TSH.aimTo = aim;
  if (TSH.on) return;
  Object.assign(TSH, { on: true, k: 0, aim, up: 0, kick: 0 });
  tamoShellPlace();
  TSH.body.hidden = TSH.block.hidden = false;
  handTouch(1, TSH_GOALS[1], 0.4);
  if (aim) handTouch(-1, TSH_GOALS[-1], 0.4);
}
// your other hand comes over her back for as long as it pulls
const tamoShellPull = on => (on ? HANDS.arms[-1].goal !== TSH_GOALS[-1] && handTouch(-1, TSH_GOALS[-1], 0.25) : HANDS.arms[-1].goal === TSH_GOALS[-1] && HANDS.arms[-1].speed > 0 && handFree(-1, 0.4)); // prettier-ignore
function tamoShellShut() {
  if (!TSH.on) return;
  TSH.on = false;
  if (TSH.body) TSH.body.hidden = TSH.block.hidden = true;
  for (const s of [-1, 1]) if (HANDS.arms[s] && HANDS.arms[s].goal === TSH_GOALS[s]) handFree(s);
}
function tamoShellTick(dt) {
  if (!TSH.on) return;
  if (TSH.place !== PLACE) return tamoShellShut();
  TSH.up = Math.min(1, TSH.up + dt * 2.4);
  TSH.aim += clamp(TSH.aimTo - TSH.aim, -dt * 3, dt * 3);
  TSH.kick = Math.max(0, TSH.kick - dt * 6);
  // (another hand's work: she waits in your coat)
  if (HANDS.arms[1].goal && HANDS.arms[1].goal !== TSH_GOALS[1]) tamoShellShut();
}

// ---------- the kettle over the hatch: it slips, you catch it or you don't, and there it stays ----------
const tamoKettleSet = (p, yaw = 0.6, a = 0, b = 0) => { const S = TAMO.shop, l = TKET.top - p[1]; tamoMat(S.kettle, p, yaw, a, b); tamoMat(S.cord, [TKET.x, TKET.top, TKET.z], 0); for (let i = 4; i < 7; i++) S.cord.mat[i] *= Math.max(0.01, l); }; // prettier-ignore
function tamoKettleOpen() {
  const S = TAMO.shop,
    was = fact("tamo.kettle");
  if (!S || !S.kettle) return;
  TAMO.kettle = { st: was ? "done" : "hang", t: 0, y: TKET.y, v: 0, p: [TKET.x, TKET.y, TKET.z], tip: 0 };
  S.cord.hidden = !!was;
  if (was === "caught") tamoKettleSet([TKET.lies[0], TKET.lies[1] + 0.29, TKET.lies[2]]);
  else if (was) tamoKettleSet([12.7, 0.115, -8.12], 0.9, 0, 1.5);
  else tamoKettleSet(TAMO.kettle.p);
}
const TKHANDS = [-1, 1].map(s => [s, { at: () => { const K = TAMO.kettle; if (s < 0 && K.st === "held") tamoKettleSet(tamoBefore(K.p, 0.4, 0.02, -0.06), 1.57 - BODY.yaw); return vecOf(K.p[0] - Math.sin(BODY.yaw) * 0.103 * s, K.p[1] - 0.21, K.p[2] + Math.cos(BODY.yaw) * 0.103 * s); }, n: () => vecOf(-Math.sin(BODY.yaw) * s, 0, Math.cos(BODY.yaw) * s), along: () => vecOf(Math.cos(BODY.yaw), 0.25, Math.sin(BODY.yaw)), form: "drum" }]); // prettier-ignore
function tamoKettleSlip() {
  const K = TAMO.kettle;
  if (!K || K.st !== "hang") return;
  Object.assign(K, { st: "slip", t: 0, to: TKET.y - 0.1 });
  sfx("pledgecreak", K.p, 0.5);
}
function tamoKettleTick(dt) {
  const T = TAMO,
    K = T.kettle,
    S = T.shop;
  if (!K || K.st === "done" || !S.kettle) return;
  K.t += dt;
  const sw = T.sway;
  if (K.st === "hang") {
    if (sw > 0.01) tamoKettleSet(K.p, 0.6 + 0.2 * sw * Math.sin(T.t), 0.12 * sw * Math.sin(T.t * 3.1), 0.1 * sw * Math.sin(T.t * 2.7));
  } else if (K.st === "slip") {
    if (K.t > 1.3 && !K.asked) {
      K.asked = true;
      K.to = TKET.y - 0.26;
      sfx("pledgecreak", K.p, 0.9);
      heistTell(TAMO_SAY.kettle, 2.6);
      tamoAct({ say: "Catch it", at: () => vecOf(K.p[0], K.p[1] - 0.2, K.p[2]), near: 1.75, secs: 0.35, most: 5.5, hands: TKHANDS, done: ok => (ok ? tamoKettleHeld() : tamoKettleFall()) }); // prettier-ignore
    }
    if (K.t > 9.5) return tamoKettleFall();
    K.p[1] += clamp(K.to - K.p[1], -dt * 1.6, dt);
    const w = 0.5 + 0.3 * Math.min(1, K.t / 3);
    tamoKettleSet(K.p, 0.6, 0.2 * w * Math.sin(K.t * 5.2), 0.24 * w * Math.sin(K.t * 4.3));
  } else if (K.st === "put") {
    const k = smooth(clamp(K.t / 0.45, 0, 1)), q = TKET.lies; // prettier-ignore
    vset(K.p, lerp(K.from[0], q[0], k), lerp(K.from[1], q[1] + 0.29, k), lerp(K.from[2], q[2], k));
    tamoKettleSet(K.p, lerp(K.yaw, 0.6, k));
    if (K.t > 0.45) (sfx("tamorail", K.p, 0.5), (K.st = "done"), TKHANDS.forEach(([s]) => handFree(s)));
  } else if (K.st === "fall") {
    K.v += 9.8 * dt;
    K.p[1] -= K.v * dt;
    K.p[2] += K.vz * dt;
    K.p[0] += 0.25 * dt;
    K.tip = Math.min(1.5, K.tip + dt * 3.6);
    if (K.p[1] < 0.115) {
      K.p[1] = 0.115;
      sfx("toolFall", K.p, 1);
      if (K.v > 1.6) return ((K.v = -1.3), (K.vz *= 0.5), tamoKettleSet(K.p, 0.9, 0, K.tip));
      ((K.tip = 1.5), (K.st = "done"));
    }
    tamoKettleSet(K.p, 0.9, 0, K.tip);
  }
}
function tamoKettleHeld() {
  const K = TAMO.kettle;
  Object.assign(K, { st: "held", t: 0 });
  TAMO.shop.cord.hidden = true;
  sfx("tamorail", K.p, 0.7);
  sfx("cloth", null, 0.6);
  for (const [s, g] of TKHANDS) handTouch(s, g, 0.12);
  heistTell(TAMO_SAY.caught[0], 2.4);
  mindFeel("tamo", { trust: 10 });
  worldAfter(2.6, () => K.st === "held" && heistTell(TAMO_SAY.caught[1], 2.6));
  tamoAct({ say: "Set it on the counter", at: [TKET.lies[0], 1.12, TKET.lies[2] + 0.1], near: 1.7, secs: 0.35, most: 16, done: ok => {
    if (!ok) return tamoKettleFall();
    Object.assign(K, { st: "put", t: 0, from: [...K.p], yaw: 1.57 - BODY.yaw });
    factSet("tamo.kettle", "caught");
    heistTell(TAMO_SAY.stands, 3);
  } }); // prettier-ignore
}
function tamoKettleFall() {
  const K = TAMO.kettle;
  if (!K || !["slip", "held"].includes(K.st)) return;
  if (K.st === "held") TKHANDS.forEach(([s]) => handFree(s));
  factSet("tamo.kettle", "fell");
  TAMO.shop.cord.hidden = true;
  Object.assign(K, { st: "fall", t: 0, v: 0, vz: K.st === "held" ? 0.35 : 0.9 });
  worldAfter(1.3, () => heistTell(TAMO_SAY.fell, 2.8));
}

// ---------- walking in for the first time: the dark, his lamps, his lever, the river of things, and she comes down out of it ----------
function tamoArrive() {
  const p = HEIST.p;
  factSet("tamo.shown", true);
  Object.assign(TAMO, { on: "show", pend: false, r: -1, w: 0, out: 0, wrong: 0, kind: tamoNew() });
  heistMode("busy");
  if (SCENES.actors.tamo && !SHOP.held && SCENES.actors.tamo.loop) SHOP.held = SCENES.actors.tamo;
  delete SCENES.actors.tamo;
  personPlace(p, TCOATS[0], TCOATS[1], Math.PI / 2);
  for (const i of [0, 1]) (armRest(p, i, 0.05), (p.arms[i].t = 1));
  TAMO.s = trailStart();
  TAMO.v = TAMO.want = 0;
  HEIST.gun.hidden = false;
  score("wonder", 2);
  tamoStep("in");
  tamoNoPrice();
}
// nobody to ask for a price while he is still coming to his counter (the shop screen would stop him in his tracks)
function tamoNoPrice() {
  for (const L of GEAR.laid) {
    if (!L.ware || L.ware.shop !== "tamo" || L.use.tamo) continue;
    const say = L.use.say;
    Object.assign(L.use, { tamo: true, say: () => (TAMO.step && L.ware ? "" : say()) });
  }
}
const tamoLeverAt = (z = -8.75) => { const a = TAMO.lever; return vecOf(TLEVER[0] + Math.sin(a) * 0.874, TLEVER[1] + Math.cos(a) * 0.874, z); }; // prettier-ignore
// your hands on his lever: `side` -1 from the left of it, pushing it over to the right; 1 the other way
const tamoLeverHands = (side, both) => (both ? [-1, 1] : [1]).map(s => [s, { at: () => { const p = tamoLeverAt(both ? (s > 0 ? -8.74 : -8.83) : -8.77); p[0] += side * 0.018; p[1] += 0.008; return p; }, n: [side * 0.8, 0.6, 0], along: [0.15 * side, 0.1, -1], form: "grip" }]); // prettier-ignore
function tamoShow(dt) {
  const T = TAMO,
    st = (T.st += dt),
    zone = heistZone(),
    P = T.shop;
  // out of the door again, or round the counter: then not
  T.out = zone === "hall" ? T.out + dt : 0;
  T.wrong = heistWrong(zone) ? T.wrong + dt : 0;
  if (T.out > 5 || T.wrong > 1.2) return tamoShowEnd(T.wrong > 1.2 ? zone : "");
  T.dim = clamp(T.dim + (T.step === "run" ? dt : -dt) / 1.5, 0, 1);
  if (T.step === "in") {
    const r = clamp(Math.floor((st - 0.3) / 0.6), -1, 4);
    if (r > T.r) ((T.r = r), sfx("tamolamp", P.rows[r][0].at, 0.8));
    if (st > 0.25) tamoOnce("dark", () => heistTell(TAMO_SAY.dark[0], 2.2));
    if (st > 3.4) tamoOnce("walk", () => heistRun([["look", "you"], ["walk", HWAY.in.slice(1), 1.05, Math.PI / 2], ["all", ["hold", 0, [0.1, 0.12, 0.26], [-0.7, 0, 0.7], [0, 0, -1], 0.5, 0.5], ["hold", 1, [-0.06, 0.1, 0.3], [0.7, 0, 0.7], [0, 0, -1], 0.5, 0.5]], ["wait", 99]], null, { look: true })); // prettier-ignore
    if (st > 4.6) tamoOnce("greet", () => heistTell(tamoGreet(), 3.3));
    if (st > 8) tamoOnce("bring", () => heistTell(TAMO_SAY.bring[T.kind], 2.6));
    if (st > 10.6) tamoLeverAsk();
  } else if (T.step === "lever" && st > 14) tamoHimPull();
  else if (T.step === "him" && st > 7) tamoPulled("him");
  else if (T.step === "run") {
    if (st > 1.6) tamoOnce("mind", () => heistTell(TAMO_SAY.lever[0], 2.6));
    if (st > 3.2) tamoOnce("slip", tamoKettleSlip);
    if (st > 5.6 && !["slip", "held"].includes(T.kettle.st)) tamoOnce("wedding", () => heistTell(TAMO_SAY.lever[1], 3));
    if ((!T.want && T.v < 0.01 && ["done", "hang"].includes(T.kettle.st) && st > 8) || st > 32) tamoOffer();
  } else if (T.step === "offer" && st > 9) tamoOffered(0);
  // (his lamps come up one after the other, and go down a little while the dark over them moves)
  if (T.r >= 0) tamoLamps((T.w = Math.min(T.r === 4 ? 9 : T.r, T.w + dt * 6)));
}
function tamoLeverAsk() {
  const T = TAMO;
  tamoStep("lever");
  heistTell(TAMO_SAY.pull, 3.6);
  heistRun([["look", () => tamoLeverAt()], ["hold", 1, [-0.24, 0.02, 0.36], [-0.3, -0.35, 0.8], [0, 1, 0.3], 0.5, 0.25], ["wait", 1.6], ["look", "you"], ["rest", 1, 0.6], ["wait", 99]], null, { look: true }); // prettier-ignore
  tamoAct({ say: "Pull the lever over", at: [11.38, 1.42, -8.75], near: 1.45, secs: 1.3, most: 9.5, hands: tamoLeverHands(-1), tick: k => {
    if (k > 0.45 && !T.said.stick) ((T.said.stick = true), sfx("pledgecreak", TLEVER, 0.6));
    // (it sticks half way, and then gives)
    T.lever = T.leverTo = lerp(TREST, TPULLED, k < 0.4 ? k * 1.1 : k < 0.7 ? 0.44 : lerp(0.44, 1, (k - 0.7) / 0.3));
    leverSet(T.shop.lever, T.lever);
  }, done: ok => (ok ? tamoPulled("you") : tamoHimPull()) }); // prettier-ignore
}
function tamoHimPull() {
  tamoActStop();
  tamoStep("him");
  TAMO.leverTo = TREST;
  heistTell(TAMO_SAY.slow, 2.4);
  const grip = o => { const p = tamoLeverAt(-8.94); return vcopy(o || TV, [p[0] + 0.02, p[1], p[2]]); }; // prettier-ignore
  heistRun([["look", TLEVER], ["touch", 1, grip, [-1, 0, 0.2], 0.45, 0.8, "palm", [0, 0, 1]], ["call", () => tamoPulled("him")], ["wait", 1.2], ["rest", 1, 0.5], ["look", () => HEIST.gun.at], ["wait", 99]], null, { look: true }); // prettier-ignore
}
// where the rail has to stand for the gun to hang where he can take it, and where it starts, high at the back
const TSTOP = 11.62 - TPATH[0][0];
const trailStop = () => TSTOP;
const TRUN = 8.6, TPACE = 1.24; // prettier-ignore
const trailStart = () => TSTOP - (TRUN - 0.7) * TPACE;
// the lever is over: the whole dark up there begins to walk
function tamoPulled(who) {
  const T = TAMO;
  if (T.step === "run") return;
  tamoActStop();
  tamoStep("run");
  sfx("tamolever", TLEVER, 0.9);
  T.leverTo = TPULLED;
  T.want = TPACE;
  T.who = who;
  scoreHit("reveal");
  if (len2(BODY.x - 11.7, BODY.z + 8) < 2) stageNudge(() => [11.6, 3.5, -12], 1.4); // (once, and only until you move your own head: it comes from up there)
  if (who === "you") (heistRun([["look", () => HEIST.gun.at], ["walk", [[12.28, -9.3]], 0.8, 2.2], ["wait", 99]], null, { look: true }), mindFeel("tamo", { trust: 4 })); // prettier-ignore
}
// the gun on its hook, turning slowly
function tamoGunHang() {
  const g = HEIST.gun,
    p = trailAt(TAMO.s, TAMO.gp || (TAMO.gp = [0, 0, 0]));
  if (!g) return;
  gearSet(g, [p[0] - 0.07, p[1] - gunDown() - 0.05, p[2]], 0.5 * Math.sin(TAMO.t * 0.8));
}
// he takes it off the hook and holds it out to you over the wood; you may lay a hand on it; then it goes into the glass case
function tamoOffer() {
  const H = HEIST, T = TAMO, at = () => [...H.gun.at]; // prettier-ignore
  tamoStep("take");
  T.on = "hang";
  T.want = T.v = 0;
  T.s = trailStop();
  heistRun([
    ["look", at], ["walk", [[11.95, -9.36]], 0.9, -Math.PI / 2 - 0.5], ["touch", 1, () => vset(TV, H.gun.at[0], H.gun.at[1] + 0.1, H.gun.at[2]), [0, 0, -1], 0.7, 0.7, "palm", [0, 1, 0]], ["call", () => (heistCarry(true), (T.on = "put"), sfx("locked", at(), 0.4))], ["hold", 1, [-0.05, 0.3, 0.34], [0.5, 0.3, 0.8], [0.8, 0, -0.4], 0.7, 0.6],
    ["walk", [[11.82, -9.3]], 0.8, Math.PI / 2], ["look", "you"], ["set", "leanWant", 0.16], ["call", () => heistTell(TAMO_SAY.gun[T.kind], 3.2)], ["hold", 1, [0.02, 0.18, 0.5], [0.3, 0, 1], [0, 1, -0.2], 0.8, 0.6], ["call", tamoOffering], ["when", () => T.step !== "offer"], ["set", "leanWant", 0], ["hold", 1, [-0.05, 0.3, 0.34], [0.5, 0.3, 0.8], [0.8, 0, -0.4], 0.5, 0.6], ["wait", 0.8],
    ["hold", 0, [0.03, 0.27, 0.36], [-0.8, 0.1, 0.5], [0, -1, 0], 0.5, 0.4], ["wait", 0.2], ["hold", 0, [-0.03, 0.27, 0.38], [-0.8, 0.1, 0.5], [0, -1, 0], 0.4, 0.4], ["rest", 0, 0.4], // (his thumb over the plate)
    ["walk", [[12.72, -10.02]], 0.9, -Math.PI / 2], ["look", [GUNCASE.x, 1, GUNCASE.z]], ["call", () => (H.lid.to = 1)], ["set", "leanWant", 0.14], ["wait", 0.6], ["touch", 1, [GUNCASE.x - 0.05, GUNCASE.y + 0.13, GUNCASE.z], [0, -1, 0], 0.7, 0.7, "palm"],
    ["call", () => (heistCarry(false), gearSet(H.gun, [GUNCASE.x - 0.07, GUNCASE.y + 0.014, GUNCASE.z], 0), (T.on = "back"))], ["rest", 1, 0.5], ["call", () => (H.lid.to = 0)], ["wait", 0.5], ["sfx", "locked", 0.5], ["set", "leanWant", 0], ["walk", [HWAY.front], 0.95, Math.PI / 2], ["look", "you"], ["say", TAMO_SAY.after[T.kind], 3.4], ["call", () => ((T.on = ""), tamoStep(""), score("none", 6), heistFront())],
  ], null, { look: true }); // prettier-ignore
}
function tamoOffering() {
  const H = HEIST;
  tamoStep("offer");
  tamoAct({ say: "Put a hand on her", at: () => vecOf(H.gun.at[0] + 0.05, H.gun.at[1] + 0.03, H.gun.at[2]), near: 1.6, secs: 0.8, most: 5, hands: [[1, { at: () => vecOf(H.gun.at[0] + 0.05 * Math.cos(H.p.yaw + 0.2), H.gun.at[1] + 0.058, H.gun.at[2] + 0.05 * Math.sin(H.p.yaw + 0.2)), n: [0, 1, 0], form: "flat" }]], done: tamoOffered }); // prettier-ignore
}
function tamoOffered(ok) {
  if (TAMO.step !== "offer") return;
  tamoActStop();
  tamoStep("case");
  heistTell(TAMO_SAY.felt[ok ? 0 : 1], 2.8);
  if (!ok) return;
  factSet("tamo.felt", true);
  if (isFrom("thief") || isFrom("tinker") || isFrom("guard")) worldAfter(1.2, () => hudTell("Cold, and well oiled. And lighter than a Tack ought to be", 3.6)); // prettier-ignore
}
// you walked out in the middle of it, or came round his counter: everything goes where it belongs
function tamoShowEnd(zone) {
  const T = TAMO,
    H = HEIST;
  tamoActStop();
  tamoKettleFall();
  Object.assign(T, { on: "", want: 0, v: 0, s: trailStop(), dim: 0, leverTo: TREST, sway: Math.max(T.sway, 0.4) });
  tamoStep("");
  tamoLamps(9);
  tamoHooks(T.up.hooks, T.sway, T.t);
  heistCarry(false);
  gearSet(H.gun, [GUNCASE.x - 0.07, GUNCASE.y + 0.014, GUNCASE.z], 0);
  H.lid.to = 0;
  H.p.leanWant = 0;
  score("none", 4);
  if (!zone) return heistReturn(TAMO_SAY.left);
  heistFront();
  heistSeen(zone);
}

// ---------- every tick, before the rest of the shop; true: the shop itself waits ----------
function tamoTick(dt) {
  const T = TAMO;
  if (!T.shop || !T.shop.rows) return false;
  tamoMoves(dt);
  setheTick(dt);
  tamoQuakeTick(dt);
  if (typeof pledgeOver === "function" && pledgeOver() && fact("tamo.won") && !fact("tamo.up")) tamoUp();
  if (typeof pledgeOn === "function" && pledgeOn()) return true;
  if (T.again > 0 && (T.again -= dt) <= 0) {
    if (SCENES.actors.tamo && !SHOP.held && SCENES.actors.tamo.loop) SHOP.held = SCENES.actors.tamo;
    heistMode("busy");
    Object.assign(T, { on: "lead", lead: 1, gone: false });
    tamoLead(fact("tamo.won"));
    if (heistZone() === "hall") heistGate(true);
  }
  if (T.pend) {
    // you come near his door: he has seen you in some mirror, and the gate goes up by itself
    const d = len2(BODY.x - 11.1, BODY.z + 5.4),
      g = heistMover("shopgate");
    if (d < 3.1 && BODY.y < 1.2 && g && !g.want) (doorSet(g, true), sfx("rattle", g.at, 1), (T.walk = true));
    if (heistZone() === "shop" && BODY.z < PAWN.z1 - 0.28) {
      if (T.walk && !TALK.on && !BODY.pose && !STAGE.on && !STAGE.act) tamoArrive();
      else if (!T.walk) tamoSettle();
    }
    return T.on === "show";
  }
  if (T.step) return (tamoShow(dt), false);
  if (T.on === "lead") return (tamoLeading(dt), true);
  return false;
}
function tamoMoves(dt) {
  const T = TAMO,
    U = T.up,
    near = Math.abs(BODY.x - 12) < 14 && Math.abs(BODY.z + 8) < 14;
  T.t += dt;
  if (U.front) U.front.hidden = BODY.y > 1.6;
  if (!near && !T.on) return;
  // the lever, and the rail after it
  if (T.lever !== T.leverTo) leverSet(T.shop.lever, (T.lever += clamp(T.leverTo - T.lever, -dt * 2.2, dt * 2.2)));
  const go = T.on === "show" && T.want ? clamp((trailStop() - T.s) * 1.1, 0, T.want) : T.on === "show" ? 0 : T.want;
  T.v += clamp(go - T.v, -dt * (T.rush ? 4 : 1.6), dt * (T.rush || 1.4));
  if (T.v > 0.001) {
    const was = Math.floor(T.s / 0.42);
    T.s += T.v * dt;
    if (Math.floor(T.s / 0.42) !== was) sfx("tamorail", [11.7, 2.6, -9.85], Math.min(1, 0.55 + 0.12 * T.v));
    T.sway = Math.min(1, T.sway + dt * 0.9 * T.v);
  } else {
    if (T.on === "show" && T.want && trailStop() - T.s < 0.02) ((T.want = 0), (T.leverTo = TREST));
    T.sway = Math.max(0, T.sway - dt * 0.22);
  }
  if ((T.sway > 0 || T.v > 0.001 || T.hung !== T.s) && U.hooks) (tamoHooks(U.hooks, T.sway, T.t), (T.hung = T.s));
  if ((T.on === "show" || T.on === "hang") && HEIST.gun && !HEIST.held) tamoGunHang();
  tamoKettleTick(dt);
  tamoFallTick(dt);
  // the coats give way to whoever goes through, and swing shut behind them
  const p = HEIST.p;
  for (const c of T.shop.coats) {
    let to = 0,
      k = 0;
    for (const [x, z] of [[BODY.x, BODY.y < 1 ? BODY.z : 99], [p.pos[0], p.pos[2]]]) {
      const dz = Math.abs(z + 10.8);
      if (dz > 0.62 || Math.abs(x - c.x) > 0.45) continue;
      const q = 1 - smooth(clamp((dz - 0.2) / 0.42, 0, 1));
      to += (c.x >= x ? 1 : -1) * (0.42 - Math.abs(x - c.x)) * 0.75 * q;
      k = Math.max(k, q);
    }
    const was = c.a;
    c.v = (c.v || 0) + ((to - c.a) * 46 - (c.v || 0) * 7.5) * dt;
    c.a += c.v * dt;
    if (k > 0.5 && !c.hit) ((c.hit = true), T.cloth > 0 || ((T.cloth = 0.5), sfx("cloth", [c.x, 1.3, -10.8], 0.5)));
    if (k < 0.1) c.hit = false;
    c.b = clamp(-c.v * 0.16, -0.5, 0.5);
    if (Math.abs(c.a - was) > 1e-5 || c.moved) (coatSet(c), (c.moved = Math.abs(c.v) > 1e-4));
  }
  T.cloth = Math.max(0, (T.cloth || 0) - dt);
}

// ---------- you have it, and it is empty: you slide her open yourself, and see ----------
const tamoClick = () => (TAMO.find = { way: "stolen", step: "later", t: 0, calm: 0, all: 0 });
// a thief finds it when it is quiet round him: out from behind the counter, and standing still
function tamoFindTick(dt) {
  const T = TAMO,
    f = T.find;
  if (!f) return;
  if (!fact("tamo.won") || fact("tamo.up")) return tamoFindEnd(); // (it was taken off you again)
  if (TALK.on) return;
  f.t += dt;
  f.all += dt;
  const zone = heistZone();
  if (f.way === "stolen") {
    const calm = zone !== "behind" && !["shout", "fight"].includes(HEIST.mode) && len2(BODY.vx, BODY.vz) < 0.25 && !ACT && !HEIST.act && !GUN.id && !T.heave && !(T.act && f.step === "later");
    if (f.step === "later") {
      f.calm = calm ? f.calm + dt : 0;
      if (f.all > 45) return tamoFound(f, 0);
      if (f.calm > (USE ? 2.2 : 0.7)) {
        f.step = "try";
        f.t = 0;
        tamoAct({ say: "Try the hammer with your thumb", secs: 1.1, most: 9, tick: (k, on) => (on && tamoShellShow(), (TSH.k = k), tamoShellPull(on)), done: ok => tamoFound(f, ok) });
      }
    } else if (f.step === "try") {
      if (T.act && !T.act.on && len2(BODY.vx, BODY.vz) > 0.6) (tamoActStop(), tamoShellShut(), Object.assign(f, { step: "later", calm: 0 })); // (not now, then)
      else if (f.t > 12) tamoFound(f, 0);
    } else if (f.step === "ticket" && f.t > 4.4) {
      sfx("cloth", null, 0.3);
      hudTell("On the guard hangs a ticket: 2291. No hook in this shop has a number that high", 5);
      storyKnow("empty", "ticket");
      f.step = "look";
      f.t = 0;
    } else if (f.step === "look" && f.t > 3) tamoFindEnd();
    return;
  }
  const away = zone === "hall" || zone === "back" || zone === "crawl";
  if (f.step === "light") {
    if (f.t > 0.5 && !f.a) ((f.a = true), f.way !== "force" && heistTell(TAMO_SAY.light[0], 2.6));
    if (f.t > 2.6 && !f.b) ((f.b = true), f.way !== "force" && heistTell(TAMO_SAY.light[1], 3));
    if (away) tamoFound(f, -1);
    else if (f.t > 19) tamoFound(f, 0);
  } else if (f.step === "seen" && f.t > f.wait) tamoFindTalk(f);
  else if (f.step === "far") {
    // you walked off with it: he shouts it after you
    if (!f.c) ((f.c = true), heistTell(f.way === "force" ? TAMO_SAY.rob.far : TAMO_SAY.far[0], 3.4));
    if (f.t > 3.6 && f.way === "force") (tamoFindEnd(), tamoStays());
    else if (f.t > 3.6 && !f.d) ((f.d = true), heistTell(TAMO_SAY.far[1], 3.6));
    else if (f.t > 7) (tamoFindEnd(), (T.lead = 1), tamoLead(f.way));
  }
}
// ok: 1 you did it, 0 the chance went by, -1 you walked off
function tamoFound(f, ok) {
  tamoActStop();
  if (f.way !== "force") tamoShellPull(false);
  if (TAMO.find !== f) return;
  f.t = 0;
  if (f.way === "stolen") {
    f.step = "ticket";
    if (ok) ((TSH.k = 1), heistNoise(BODY.x, BODY.z, 1.2, "step"));
    sfx("dryclick", null, ok ? 0.7 : 0.4);
    return hudTell(ok ? (isFrom("thief") ? "Too light, you thought so. Her back slides open, and there is no hammer. Somebody oiled the hole" : "Her back slides open. No hammer. Somebody oiled the hole") : "It's too light. Your thumb goes in where a hammer ought to be", 4.2);
  }
  storyKnow("empty", f.way === "force" ? "grin" : "tamo");
  if (ok < 0) return void ((f.step = "far"), tamoShellShut());
  f.step = "seen";
  f.ok = ok;
  f.wait = f.way === "force" ? 3 : ok ? 2.4 : 0.2;
  if (f.way !== "force") return ok ? ((TSH.k = 1), sfx("dryclick", null, 0.9)) : tamoShellShut();
  if (ok) (sfx("dryclick", null, 1), (TSH.kick = 1));
  heistTell(ok ? TAMO_SAY.rob.click : TAMO_SAY.rob.not, 2.8);
  heistRun(TAMO_ACTS.lean(), null, { look: true });
}
function tamoFindEnd() {
  TAMO.find = null;
  tamoActStop();
  tamoShellShut();
}
// a robber: he stays at his counter, and grins. He has nothing left up here to lose
function tamoStays() {
  for (const i of [0, 1]) armRest(HEIST.p, i, 0.6);
  HEIST.p.leanWant = 0;
  TAMO.on = "";
  heistMode("busy");
  heistRun([["look", "you"], ["wait", 9999]], null, { look: true });
}
const tamoPart = tree => ({ ...tree, part: id => { const n = tree.nodes[id]; if (n && n.act) actorRun("tamo", TAMO_ACTS[n.act]()); } }); // prettier-ignore
const TWOOD = [PAWN.hatch - 0.12, 0.992, PAWN.cage - 0.2];
const TAMO_ACTS = {
  // his thumb goes over the wood of his counter, always the same spot
  rub: () => [["look", TWOOD], ["set", "leanWant", 0.14], ["touch", 1, TWOOD, [0, -1, 0], 0.5, 0.35, "palm", [0, 0, 1]], ...[0, 1, 2].flatMap(() => [["touch", 1, [TWOOD[0] + 0.07, TWOOD[1], TWOOD[2]], [0, -1, 0], 0.45, 0.35, "palm", [0, 0, 1]], ["touch", 1, [TWOOD[0] - 0.05, TWOOD[1], TWOOD[2] + 0.03], [0, -1, 0], 0.45, 0.35, "palm", [0, 0, 1]]])],
  // he takes his hand off it as if it were hot, and looks at the door
  door: () => [["hold", 1, [-0.1, 0.2, 0.22], [0.2, 0.7, 0.5], [0, -1, 0], 0.25, 0.7], ["look", [11.1, 1.2, -6.4]], ["set", "leanWant", 0], ["wait", 2.2], ["rest", 1, 0.7], ["look", TWOOD]],
  you: () => [["look", "you"], ["set", "leanWant", 0.06], ["all", ["hold", 0, [0.12, 0.1, 0.27], [-0.8, 0.1, 0.5], [0, 0, -1], 0.6, 0.45], ["hold", 1, [-0.1, 0.12, 0.29], [0.8, 0.1, 0.5], [0, 0, -1], 0.6, 0.45]], ["wait", 1.2]],
  // both hands beside his head, and under them a grin
  grin: () => [["look", "you"], ["hold", 0, [0.24, 0.3, 0.26], [0, 1, 0.1], [0, 0, -1], 0.3, 0.05], ["hold", 1, [-0.24, 0.3, 0.26], [0, 1, 0.1], [0, 0, -1], 0.3, 0.05], ["set", "leanWant", -0.04]],
  lean: () => [["look", "you"], ["rest", 0, 0.6], ["set", "leanWant", 0.12], ["touch", 1, [PAWN.hatch + 0.1, 0.99, PAWN.cage - 0.1], [0, -1, 0], 0.6, 0.3, "palm", [0, 0, 1]]],
  key: () => [["look", [13.6, 1.4, -10.9]], ["hold", 1, [-0.3, 0.3, 0.12], [-0.7, 0.3, 0.2], [0, 0, 1], 0.4, 0.3], ["wait", 0.9], ["look", "you"], ["rest", 1, 0.5]],
}; // prettier-ignore
// you take it off his counter, and it is too light
function tamoEmpty(way) {
  const p = HEIST.p,
    force = way === "force";
  if (!p || TALK.on) return worldAfter(0.6, () => tamoEmpty(way));
  const f = (TAMO.find = { way, step: "light", t: 0, all: 0 });
  heistMode("busy");
  TAMO.on = "lead";
  TAMO.lead = 0;
  if (force) (factSet("tamo.grin", true), heistRun(TAMO_ACTS.grin(), null, { look: true }), worldAfter(0.4, () => heistTell(TAMO_SAY.rob.aim, 3.6)));
  else heistRun(TAMO_ACTS.rub(), null, { look: true });
  tamoShellShow(force ? 1 : 0);
  tamoAct(force ? { say: "Pull the trigger", secs: 0.25, most: 10, done: ok => tamoFound(f, ok) } : { say: "Slide her open", secs: 1.2, most: 15, tick: (k, on) => ((TSH.k = k), tamoShellPull(on), k > 0.3 && !f.creak && ((f.creak = true), sfx("tamorail", null, 0.35))), done: ok => tamoFound(f, ok) });
}
// then he has to say something
function tamoFindTalk(f) {
  if (f.way === "force") return tamoGrin();
  const p = HEIST.p,
    way = f.way;
  const paid = fact("heist.paid") || 0,
    secret = way === "secret",
    ask = [
      askOnce("sorry", "I'm sorry", "sorry"),
      askOnce("still", "And you still sell them", "still"),
      askOnce("same", "Is it the same wood?", "same"),
      ["So where is the rest of it?", "where"],
    ];
  PUT_ONCE.clear();
  f.step = "talk";
  talkOpen(
    p,
    tamoPart({
      start: f.ok ? "a" : "shut",
      nodes: {
        shut: { act: "you", say: ["You don't even look. Nobody looks. There's no hammer in it."], next: "ham" },
        a: {
          act: "rub",
          say: [secret ? "...So. You have it. It's a nice thing to have. On a shelf." : "...Yes. Well. Don't look at me. Look at her."],
          opts: [
            choiceOpt("tinker", "No hammer, no slide. And you oiled the hole", "tink"),
            choiceOpt("guard", "That's how we hung them in the lane office. Empty", "coat"),
            choiceOpt("thief", "I knew it when I saw you let me hold it", "knew"),
            ["There's no hammer in it", "ham"],
            [paid ? `${gearCount(paid).replace(/^./, c => c.toUpperCase())}. For half a gun` : "You gave me half a gun", "half", null, { need: () => !secret }],
            ["I could go on reading. Out loud, this time", "read", null, { need: () => secret }],
          ],
        },
        tink: { act: "you", say: ["You saw the oil. Nobody sees the oil. ...I do it every week. In case somebody wants it back in."], next: "ham" },
        coat: { act: "you", say: ["Yes. Because of what one of yours once did in there with a full one. And me, because of what I saw in here."], next: "why" },
        knew: { act: "you", say: ["Thieves are quick. Buyers are home by now, and then they come back and shout."], next: "ham" },
        half: { act: "door", say: ["I was going to say it. When you were at the door. ...No. I wasn't. I was going to let you find out at home."], next: "ham" },
        read: { act: "door", say: ["No! No. Listen. It isn't to cheat you. It isn't only to cheat you."], next: "ham" },
        ham: { act: "rub", say: ["I take it out. I take it out of every one that comes in. Nothing that shoots is whole up here."], opts: [["Why?", "why"], ["Where is it?", "where"]] },
        why: {
          act: "rub",
          run: () => factSet("tamo.why", true),
          say: ["Nine years ago a man stood where you stand. He paid. He was polite. He loaded it here, on this wood, and I was wrapping him a cloth for it.", "He used it before he got to that door. On the man who lived with my daughter.", "I had wrapped the cloth very nicely."],
          opts: ask,
        },
        sorry: { act: "door", say: ["Everybody is. She moved two decks up. She nods to me on the stairs."], opts: ask },
        still: { act: "you", say: ["Every week. It's what people need, and it's what I have. That's the part I don't tell. Now I've told it."], opts: ask },
        same: { act: "rub", say: ["I turned the plank round. It took me a year to think of that."], opts: ask },
        where: {
          act: "you",
          say: ["Under your feet. There's a floor down there nobody asks about. Forty years of what the Well couldn't buy back, and it all hangs.", secret ? "You squeezed me, so you carry the lamp. Come. Before I think about it." : "Come down with me. I put her heart in, and you load her somewhere I can't see it.", "Nobody comes down with me. Mind the coats."],
        },
      },
    }),
    () => (tamoFindEnd(), tamoQuake(way)),
  );
}
// a robber gets a grin
function tamoGrin() {
  TAMO.find.step = "talk";
  talkOpen(
    HEIST.p,
    tamoPart({
      start: "a",
      nodes: {
        a: { act: "lean", say: ["Eleven people robbed me of that gun. It always comes home. They get hungry, and it doesn't shoot.", "Nothing in it. Like in my till. Like in your plan."], opts: [["Where is the rest of it?", "where"], ["Then I'll make you eat it", "eat"], choiceOpt("guard", "Stand easy. I heard that it was empty", "where")] },
        eat: { act: "lean", say: ["You'd be the third who tried. It's the plate, it doesn't go down."], next: "where" },
        where: { act: "key", say: ["Below. The tin shutter in my back room. The long key hangs by that door. Take it yourself, I'm a robbed man.", "But I don't go down with people who point at me. And I shouted before you were in here. So I'd be quick."] },
      },
    }),
    () => (tamoFindEnd(), tamoStays()),
  );
}
// ---------- the thing below slips: the lights go, the rail runs away, and somebody has to push that lever back ----------
SFX.tamobelow = k => (k.tone("sine", 46, 27, 2.6, 0.75, 0, 0.12), k.tone("sawtooth", 61, 38, 1.9, 0.16, 0.1, 0.2, 260), [0.15, 0.5, 0.75, 1.2, 1.7].forEach(t => k.nz(0.16, 520, 120, 0.34, "lowpass", 1, t)));
function tamoQuake(way) {
  const T = TAMO;
  Object.assign(T, { on: "lead", lead: 0, quake: { way, t: 0, k: 0, next: 1.5, n: 0, over: 0 }, rush: 2.6 });
  heistMode("busy");
  sfx("tamobelow", [11.7, -2, -12], 1);
  stageShake(0.3, 1.2);
  worldAfter(0.35, () => (sfx("lightsOut", [11.7, 2.4, -9], 0.9), tamoLamps(-0.2)));
  T.low = 0.4;
  score("dread", 1);
  heistRun([["look", [11.6, 2.6, -9.9]], ["hold", 0, [0.2, 0.42, 0.2], [0, 1, 0], [0, 0, -1], 0.3, 0.3], ["wait", 1.1], ["look", () => tamoLeverAt()], ["rest", 0, 0.3], ["walk", [[12.1, -9.35]], 1.4, 2.6], ["look", () => tamoLeverAt()], ["hold", 1, [0.05, 0.05, 0.42], [0.1, -0.2, 1], [0, 1, 0.3], 0.3, 0.4], ["wait", 99]], null, { look: true }); // prettier-ignore
  worldAfter(0.7, () => T.quake && heistTell(TAMO_SAY.quake[0], 2.6));
}
function tamoQuakeTick(dt) {
  const T = TAMO,
    q = T.quake;
  if (!q) return;
  q.t += dt;
  if (q.over) {
    q.over += dt;
    T.rush = T.v > 0.02 ? 2.6 : 0;
    if (q.over > 1.1) tamoLamps(Math.min(9, (q.over - 1.1) * 3 - 0.5));
    if (q.over > 1.7 && !q.a) ((q.a = true), heistTell(TAMO_SAY.held[q.who], 3));
    if (q.over > 5 && !q.b) ((q.b = true), heistTell(TAMO_SAY.chain, 3));
    if (q.over > 7.4) ((T.quake = null), (T.lead = 1), score("none", 5), tamoLead(q.way));
    return;
  }
  // it throws itself over, and the rail runs
  if (q.t > 0.5 && !q.run) ((q.run = true), sfx("tamolever", TLEVER, 1), (T.leverTo = TPULLED), (T.want = 3.6), stageShake(0.2, 0.8));
  if (q.run && T.want > 0.1) STAGE.shake < 0.08 && stageShake(0.09, 0.5);
  // the lamps catch, and lose it again
  if (q.t > 0.8) {
    const wild = Math.sin(q.t * 7.3) + Math.sin(q.t * 11.9), k = wild > -0.4 ? 1 : 0.35; // prettier-ignore
    T.shop.rows.forEach((r, i) => r.forEach((l, j) => (l.on = [0.1, 0.35 * k, j ? 1.1 * k : 0.12, 1.3 * (wild > -1 ? 1 : 0.3), 1.2 * k][i])));
  }
  if (q.t > 2 && !q.b0) ((q.b0 = true), heistTell(TAMO_SAY.quake[1], 2.8));
  if (q.t > 1.1 && !q.act) {
    q.act = true;
    tamoAct({ say: "Push the lever back", at: [11.38, 1.42, -8.75], near: 1.5, secs: isFrom("hauler") ? 1.1 : 1.7, most: 9, hands: tamoLeverHands(1, true), tick: (k, on) => {
      q.k = k;
      if (q.t < 0.9) return;
      // (it fights back: it shivers under your hands)
      T.lever = T.leverTo = lerp(TPULLED, TREST, k) + (on ? 0.014 * Math.sin(q.t * 47) * (1 - k) : 0);
      leverSet(T.shop.lever, T.lever);
      T.want = lerp(3.6, 1, k);
    }, done: ok => tamoQuakeOver(ok ? "you" : "him") }); // prettier-ignore
  }
  if (q.t > 16) return tamoQuakeOver("him");
  // what hangs over the counter comes off its hook, one after the other
  if (q.t > q.next && q.n < 5) {
    const h = T.up.hooks.find(h => h.i && h.fall === undefined && !h.m.hidden && h.m.at[2] > -9.95 && h.m.at[0] > 9.35 && h.m.at[0] < 10.7);
    if (h) ((h.fall = 0), (h.fv = 0), (h.to = q.n++), (q.next = q.t + 1.2), sfx("pledgecreak", h.m.at, 0.4));
  }
}
function tamoQuakeOver(who) {
  const T = TAMO,
    q = T.quake;
  if (!q || q.over) return;
  tamoActStop();
  const stop = () => {
    Object.assign(q, { over: 0.001, who });
    T.want = 0;
    T.leverTo = TREST;
    sfx("tamolever", TLEVER, 1);
    sfx("tamobelow", [11.7, -3, -12], 0.4);
    stageShake(0.14, 0.4);
    tamoLamps(-0.2);
  };
  factSet("tamo.lever", who);
  if (who === "you") {
    mindFeel("tamo", { trust: 12 });
    heistRun([["wait", 0.8], ["rest", 1, 0.5], ["wait", 0.6], ["look", "you"], ["wait", 99]], null, { look: true });
    return stop();
  }
  // he throws himself on it
  q.t = -9;
  const grip = o => { const p = tamoLeverAt(-8.94); return vcopy(o || TV, [p[0] - 0.02, p[1], p[2]]); }; // prettier-ignore
  heistRun([["set", "leanWant", 0.2], ["touch", 1, grip, [1, 0, 0.2], 0.35, 0.8, "palm", [0, 0, 1]], ["call", stop], ["wait", 1], ["set", "leanWant", 0], ["rest", 1, 0.6], ["look", "you"], ["wait", 99]], null, { look: true }); // prettier-ignore
}
// what came off the rail falls behind the counter, and lies there
function tamoFallTick(dt) {
  const T = TAMO;
  if (!T.up || !T.up.hooks) return;
  for (const h of T.up.hooks) {
    if (h.fall === undefined || h.m.hidden) continue;
    h.fv += 9.8 * dt;
    h.fall += h.fv * dt;
    if (h.fall < 1.75) continue;
    h.m.hidden = true;
    const heap = T.shop.heap[h.to];
    if (heap) heap.hidden = false;
    sfx(h.to % 2 ? "toolFall" : "pledgecrash", [h.m.at[0], 0.3, -9.7], h.to % 2 ? 0.9 : 0.35);
  }
}

// ---------- the tin shutter: both your hands, and his ----------
const tamoTin = () => { const r = tamoRoom("pawnback"); return r && r.lift && r.lift.shut; }; // prettier-ignore
const tamoTinAt = (x = 11.7, d = 0) => { const S = tamoTin(); return vecOf(x, Math.min(1.5, 0.945 + 2.08 * (S ? S.up : 0)) + d, -14.752); }; // prettier-ignore
const TINHANDS = [-1, 1].map(s => [s, { at: () => tamoTinAt(11.6 + 0.13 * s, -0.03), n: [0, 0, 1], along: [-0.12 * s, 1, 0], form: "flat" }]);
function tamoHeave(him) {
  if (TAMO.heave || TAMO.gone) return;
  const S = tamoTin();
  if (!S || S.up > 0.4) return tamoDown();
  TAMO.lead = him ? 4 : TAMO.lead;
  TAMO.heave = { t: 0, him };
}
function tamoHeaveTick(dt) {
  const T = TAMO,
    h = T.heave,
    S = tamoTin();
  if (!h || !S) return;
  h.t += dt;
  if (h.t > 0.5 && !h.act) {
    h.act = true;
    const over = ok => {
      T.heave = null;
      if (ok || !h.him) return tamoDown();
      heistTell(TAMO_SAY.lift[1], 2.8);
      S.to = 0.3;
      sfx("pledgeshut", [11.7, 1, -14.8], 0.5);
      worldAfter(1.6, tamoDown);
    };
    tamoAct({ say: () => (h.him && len2(HEIST.p.pos[0] - 11.98, HEIST.p.pos[2] + 13.96) < 0.6 ? "Lift it with him" : "Lift the shutter"), at: () => tamoTinAt(), near: 1.6, secs: (h.him ? 1.9 : 2.8) * (isFrom("hauler") ? 0.7 : 1), most: h.him ? 7 : 12, hands: TINHANDS, tick: (k, on) => {
      const n = Math.floor(k * 6);
      if (on && n > (h.n ?? -1)) (sfx("rattle", [11.7, 1, -14.7], 0.45), !h.him && heistNoise(11.7, -14, 3, "step"));
      h.n = n;
      S.to = Math.max(0.0001, 0.34 * k);
    }, done: over }); // prettier-ignore
  }
  if (h.t > 18) (tamoActStop(), (T.heave = null), tamoDown());
}
// he shuts the shop, goes ahead of you through his coats, and waits for you at the tin shutter
const TSHUT = [12.42, -13.5];
function tamoLead(way) {
  if (heistZone() !== "hall") (heistGate(false), sfx("rattle", [11.1, 1, -6], 0.8)); // (he shuts up shop: with you in it)
  factSet("tamo.lead", true);
  TAMO.low = Math.min(TAMO.low, 0.6);
  heistRun([
    ["wait", 0.3], ["look", null], ["rest", 1, 0.4], ["walk", [[12.75, -9.75], [13.62, -10.25], [13.65, -11.7]], 0.9], ["say", "Mind the coats. There were people in them.", 2.8], ["walk", [[13.0, -12.45], TSHUT], 0.85, -2.6], ["call", () => (TAMO.lead = 2)], ["look", "you"], ["wait", 9999],
  ], null, { look: true }); // prettier-ignore
  TAMO.wait = 0;
  void way;
}
function tamoLeading(dt) {
  const T = TAMO,
    p = HEIST.p;
  if (T.lead < 1 || TALK.on) return;
  T.wait = (T.wait || 0) + dt;
  const here = heistZone() === "back";
  // (you stand in his way: he asks once, and in the back room he makes do with where he is)
  const was = T.stood || (T.stood = { x: 0, z: 0, t: 0 });
  if (len2(was.x - p.pos[0], was.z - p.pos[2]) > 0.06) ((was.x = p.pos[0]), (was.z = p.pos[2]), (was.t = 0));
  else was.t += dt;
  if (T.lead === 1 && was.t > 2 && T.wait > 5 && p.pos[2] < -11.4 && here) T.lead = 2;
  else if (T.lead === 1 && was.t > 5 && T.wait > 5) ((was.t = 0), heistTell("Go on, go on. I'm not thin.", 2));
  if (T.lead === 2 && here && len2(BODY.x - p.pos[0], BODY.z - p.pos[2]) < 2.3) {
    T.lead = 3;
    const sold = fact("tamo.sethe") === "sold";
    heistRun([["look", [11.7, 1.2, -14.5]], ["say", sold ? "If somebody comes after us, you tell me. You told me once already." : "When I was thirty I thought, I'll sell all this in a year.", 3.2], ["wait", 0.6], ["say", TAMO_SAY.lift[0], 3], ["walk", [[11.98, -13.96]], 0.6, -Math.PI / 2], ["look", () => tamoTinAt()], ["call", () => tamoHeave(true)], ["set", "leanWant", 0.2], ["all", ["touch", 1, () => tamoTinAt(12.05), [0, 0, 1], 0.6, 0.15, "palm", [0, 1, 0]], ["touch", 0, () => tamoTinAt(11.88), [0, 0, 1], 0.6, 0.15, "palm", [0, 1, 0]]], ["wait", 9999]], null, { look: true });
    T.wait = 0;
  } else if (T.lead === 3 && T.wait > 9.5 && !T.heave && !T.gone) ((T.wait = 0), tamoHeave(true)); // (you stand where he wanted to stand)
  else if (T.lead === 1 && T.wait > 40) T.wait = 0;
  else if (T.lead === 2 && !here && T.wait > 14) ((T.wait = 0), heistTell(["You coming? It won't fetch itself.", "Round by the flap. Through the coats. Come."][(T.calls = (T.calls || 0) + 1) % 2], 2.8));
}
// the way down is yours
function tamoDown() {
  const how = fact("tamo.won") || "bought";
  if (TAMO.gone) return;
  TAMO.gone = true;
  setheGone();
  if (typeof pledgeGo === "function") return pledgeGo(how);
  // (no floor under the shop yet: he goes down alone, and comes up with it)
  stageFade(0, 0.8);
  worldAfter(1.4, () => (gearGive("tack", 1, { quiet: true }), tamoUp(), stageFade(1, 1), hudTell("Hammer and slide. It clicks", 3)));
}
// the tin shutter, for who has to find it alone
function tamoShutRow() {
  const alone = () => ["stolen", "force"].includes(fact("tamo.won")) && !fact("tamo.up") && !TAMO.gone;
  PLACE.uses.push({
    name: "The tin shutter", at: [11.7, 1.15, -14.52], near: 1.7,
    off: () => heistZone() !== "back",
    say: () => (TALK.on || HEIST.act || TAMO.on || TAMO.heave || (typeof pledgeOn === "function" && pledgeOn()) || fact("tamo.up") ? "" : !alone() ? "A tin shutter" : fact("heist.key") ? "Open it with the long key" : heistPick() ? "Pick the lock" : "Try it"),
    touch: { at: [11.7, 1.05, -14.5], n: [0, 0, 1], form: "flat" },
    go: () => {
      const at = [11.7, 1, -14.5];
      if (!alone()) return (sfx("locked", at, 0.5), hudTell(fact("heist.book") ? "Cold air comes from under it. It is locked" : "Locked. Cold air comes from under it, and something far down creaks", 4));
      if (fact("heist.key")) return heistWork(1.6, "The long key turns", at, () => tamoHeave(false));
      if (heistPick()) return heistWork(isFrom("thief") ? 4 : 8, "An old lock. Big pins", at, () => tamoHeave(false));
      sfx("locked", at, 0.5);
      hudTell("Locked. It wants a long key", 3);
    },
  }); // prettier-ignore
}
addEventListener("load", () => {
  const rows = heistRows,
    say0 = say;
  say = (p, ...a) => (TAMO.on === "show" && p && p.id !== "tamo" ? 0 : say0(p, ...a)); // (while he shows you his shop, the plaza keeps its voice down)
  heistRows = () => (rows(), tamoShutRow(), setheRow());
});

// ---------- up again, with the whole one ----------
function tamoUp() {
  if (fact("tamo.up")) return;
  const way = fact("tamo.won") || "bought",
    T = fact("pledge.tamo"),
    P = tamoMine();
  Object.assign(TAMO, { quake: null, heave: null, low: 1, rush: 0, want: 0 });
  tamoFindEnd();
  gearTake("tackshell");
  if (!gearHas("tack")) gearGive("tack", 1, { quiet: true });
  factSet("tamo.up", true);
  const end = T === "helped" ? "friend" : way === "force" || T === "left" ? "enemy" : way === "stolen" ? "even" : way === "secret" ? "even" : "friend";
  factSet("tamo.end", end);
  factSet("heist.tamo", { friend: "friend", even: way === "secret" ? "squeezed" : "even", enemy: way === "stolen" ? "missing" : "robbed" }[end]);
  if (end === "friend") (mindFeel("tamo", { trust: 25, anger: -30 }), factSet("shop.tamo.barred", false));
  if (end === "enemy") mindFeel("tamo", { trust: -30, anger: 35 });
  heistWay(way);
  const step = stepNow();
  hudLine((step && val(step.line)) || ""); // (not "Go with Tamo" any more)
  if (!P) return;
  TAMO.gone = false;
  TAMO.on = "";
  heistGate(true);
  HEIST.gun.hidden = true;
  HEIST.lies = null;
  tamoAfter();
}
// how his shop is from now on
function tamoAfter() {
  if (!fact("tamo.up")) return;
  const U = TAMO.up,
    p = mindBody("tamo");
  for (const m of (TAMO.shop && TAMO.shop.heap) || []) m.hidden = true; // (he has swept up)
  tamoLamps(9);
  // the main chain is down: half the hooks of the rail up here hang empty, and it does not go round any more
  if (fact("pledge.fell") && U && U.hooks) for (const h of U.hooks) if (h.i && h.k < 0.62) h.m.hidden = true;
  if (p && HEIST.mode !== "front" && !["fight", "shout"].includes(HEIST.mode)) {
    p.hidden = false;
    personPlace(p, HWAY.front[0], HWAY.front[1], Math.PI / 2);
    heistFront();
  }
  setheAfter();
}

// ---------- Sethe Varn, who stands by the awning and watches his door; and her two, with something heavy under a cloth ----------
Object.assign(HAIR, { salt: [0.42, 0.39, 0.37] });
// (what is left of a lane guard: the grey under-jacket the coat went over, paler where the badge was cut off; hair shorn when they took the cap)
FOLK.sethe = { voice: "woman", name: "Sethe Varn", look: { h: 1.79, fat: -0.55, broad: 1.03, fem: true, build: 1, skin: 12, hair: HAIR.salt, style: "buzz", chin: "strong", nose: "broken", brow: "thick", gaunt: 0.55, wide: 0.98, top: "jacket", suit: [0.29, 0.31, 0.36], patch: [0.42, 0.43, 0.46], under: DYE.ink, dark: DYE.ink, side: 1, marks: ["cheek"], gait: "firm" }, lines: null }; // prettier-ignore
FOLK.bren = { voice: "deep", name: "Bren", look: { h: 1.94, fat: 0.25, broad: 1.2, build: 2, skin: 3, hair: HAIR.brown, style: "curls", chin: "round", nose: "broad", beard: "short", wide: 1.08, gaunt: 0.3, top: "overall", suit: DYE.umber, patch: DYE.slate, under: DYE.ash, dark: DYE.mud, side: -1, knees: true, pushed: true, gait: "tired" }, lines: null }; // prettier-ignore
FOLK.mott = { voice: "high", name: "Mott", look: { h: 1.67, fat: -0.9, broad: 0.86, build: 0, skin: 13, hair: HAIR.black, style: "twists", chin: "pointed", nose: "small", gaunt: 0.5, top: "wrap", suit: DYE.moss, patch: DYE.rust, under: DYE.sand, dark: DYE.ink, side: 1, scarf: DYE.ash }, lines: null }; // prettier-ignore
const PLEDGE_LOOKS = { sethe: FOLK.sethe, bren: FOLK.bren, mott: FOLK.mott };
addMind("sethe", { greed: 10, pride: 82, nerve: 78, temper: 48, loyal: 88, trust: 30 });
HOLDS.shell = { at: [0.0032, 0.1, 0.031], y: [0, 0, -1], z: [0, 1, 0], curl: 0.5, grip: "pinch" };
HOLDS.cutter = { at: [0, 0.06, 0.08], y: [0, 0, 1], z: [0, 1, 0], curl: 0.35, grip: "palm" };
ITEM_SHAPES.shell = m => (m.box(-0.026, -0.008, -0.008, 0.026, 0.008, 0.008, [0.72, 0.55, 0.24], { kind: "steel" }), m.box(-0.03, -0.0095, -0.0095, -0.025, 0.0095, 0.0095, [0.6, 0.44, 0.2]));
// a hull cutter: two flasks, a valve, a hose, the long head with its bent mouth
ITEM_SHAPES.cutter = m => {
  for (const z of [-0.055, 0.055]) (m.box(-0.38, -0.05, z - 0.05, 0.12, 0.05, z + 0.05, [0.4, 0.2, 0.13]), m.box(-0.41, -0.03, z - 0.03, -0.38, 0.03, z + 0.03, [0.5, 0.42, 0.28]), m.box(-0.2, -0.054, z - 0.054, -0.17, 0.054, z + 0.054, [0.24, 0.24, 0.27]));
  m.box(0.12, -0.03, -0.07, 0.17, 0.03, 0.07, [0.5, 0.42, 0.28]);
  m.box(0.17, -0.02, -0.02, 0.5, 0.02, 0.02, [0.3, 0.31, 0.35]);
  m.box(0.47, -0.075, -0.024, 0.52, 0.02, 0.024, [0.62, 0.46, 0.22]);
  m.box(0.482, -0.09, -0.012, 0.508, -0.075, 0.012, [0.08, 0.07, 0.08]);
  m.box(0.24, -0.09, -0.012, 0.27, -0.02, 0.012, [0.2, 0.17, 0.15], { kind: "rubber" });
}; // prettier-ignore
ITEM_SHAPES.cutcloth = m => {
  const c = [0.34, 0.31, 0.25], o = { kind: "cloth" }; // prettier-ignore
  m.box(-0.44, 0.052, -0.13, 0.56, 0.066, 0.13, c, o);
  for (const s of [-1, 1]) m.box(-0.44, -0.11, s * 0.13 - 0.007, 0.56, 0.06, s * 0.13 + 0.007, c.map(v => v * (s > 0 ? 0.86 : 0.95)), o);
  for (const x of [-0.24, 0.2]) m.box(x, -0.112, -0.139, x + 0.022, 0.07, 0.139, [0.2, 0.15, 0.12], o);
}; // prettier-ignore
const SETHE = { at: [10.75, -2.15], t: 0, near: 0, on: false };
const setheHere = () => !fact("tamo.up") && !TAMO.gone;
lifeMore("well", () => {
  const door = [11.1, 1.5, -5.9],
    roll = (x, y, f, n) => ["hold", 1, [x, y, 0.3], f, n, 0.34, 0.5]; // (the shell goes over her knuckles: the hand turns, and turns back)
  return {
    people: [
      { id: "sethe", ...FOLK.sethe, x: SETHE.at[0], z: SETHE.at[1], yaw: -1.35, stance: { width: 0.17, toe: 0.2, stoop: -0.03 } },
      { id: "bren", ...FOLK.bren, x: 9.75, z: -1.35, yaw: -1.0, stance: { width: 0.18, stoop: 0.1 } },
      { id: "mott", ...FOLK.mott, x: 10.15, z: -0.62, yaw: -1.9, stance: { on: -1, shift: 0.05, free: [0.03, 0.06], heel: 0.2 } },
    ],
    items: [
      { name: "shell", kind: "shell", at: [SETHE.at[0], 1.1, SETHE.at[1] - 0.3], yaw: 0, held: ["sethe", 1], pose: [[-0.1, 0.12, 0.3], [0.6, 0.1, 0.7], [0, -1, 0]] },
      { name: "cutter", kind: "cutter", at: [9.75, 1.05, -1.7], yaw: 0, held: ["bren", 1], pose: [[-0.09, 0.03, 0.3], [0.15, 0, 1], [0, 1, 0]] },
      { name: "cutcloth", kind: "cutcloth", at: [9.75, 1.05, -1.7], yaw: 0 },
    ],
    scenes: {
      sethe: { auto: true, loop: true, acts: { sethe: [["look", door], roll(-0.1, 0.13, [0.6, 0.1, 0.7], [0, -1, 0]), roll(-0.09, 0.14, [0.65, 0.1, 0.6], [0.7, -0.6, 0]), roll(-0.1, 0.13, [0.6, 0.1, 0.7], [0, -1, 0]), roll(-0.11, 0.14, [0.6, 0.1, 0.7], [-0.7, -0.6, 0]), roll(-0.1, 0.13, [0.6, 0.1, 0.7], [0, -1, 0]), ["wait", 2.6], ["hold", 0, [0.17, 0.0, 0.1], [-0.2, -0.8, 0.5], [-0.6, 0, -0.6], 0.6, 0.6], ["wait", 2.4], ["look", [18, 1.4, -1.5]], ["wait", 1.2], ["rest", 0, 0.6]] } },
      bren: { auto: true, loop: true, acts: { bren: [["hold", 0, [0.16, 0.03, 0.3], [-0.15, 0, 1], [0, 1, 0], 0.4, 0.35], ["look", [11.1, 1.5, -5.9]], ["wait", 5], ["look", () => choiceWho("mott").neck.p], ["wait", 2.4]] } },
      mott: { auto: true, loop: true, acts: { mott: [["look", [13.4, 1.2, 5.6]], ["wait", 4.5], ["set", "leanWant", 0.22], ["hold", 1, [-0.02, 0.5, 0.2], [0.5, 0.8, 0], [0, 0, -1], 0.25, 0.7], ["wait", 0.9], ["set", "leanWant", 0.02], ["rest", 1, 0.5], ["look", "you"], ["wait", 2]] } }, // (it smells of food over there; he coughs)
    },
  };
}); // prettier-ignore
change("well", () => true, () => {
  const c = SCENES.items.cutcloth, i = SCENES.items.cutter; // prettier-ignore
  if (c && i) itemIn(c, i, [0, 0, 0]);
  if (fact("tamo.cutter") && i && setheHere()) setheLaid();
  setheAfter();
});
// the cutter lies at Bren's feet, the cloth thrown over it again
function setheLaid() {
  const i = SCENES.items.cutter,
    b = choiceWho("bren");
  if (i.by) i.by.arms[i.arm].holding = null;
  itemSet(i, [9.3, 0.092, -1.95], 0.5);
  itemIn(SCENES.items.cutcloth, i, [0.02, 0.004, 0.0]);
  for (const k of [0, 1]) armRest(b, k, 0.1);
  actorRun("bren", [["look", [11.1, 1.5, -5.9]], ["wait", 5], ["look", () => choiceWho("mott").neck.p], ["wait", 2.4]], true);
}
// below, or gone for good: who still stands here
function setheGone() {
  for (const id of ["sethe", "bren", "mott"]) { const p = choiceWho(id); if (p && PLACE.id === "well") (delete SCENES.actors[id], (p.hidden = true)); } // prettier-ignore
  for (const n of ["shell", "cutter", "cutcloth"]) if (SCENES.items[n]) SCENES.items[n].show = false;
}
function setheAfter() {
  if (PLACE.id !== "well" || setheHere() || !choiceWho("sethe")) return;
  setheGone();
  const S = fact("pledge.sethe"),
    [p, b, m] = ["sethe", "bren", "mott"].map(choiceWho),
    put = (q, x, z, yaw, steps) => (Object.assign(q, { hidden: false }), personPlace(q, x, z, yaw), actorRun(q.id, steps, true));
  if (!S) return;
  const hips = [["hold", 0, [0.2, -0.02, 0.1], [-0.3, -0.8, 0.5], [-0.8, 0, -0.4], 0.7, 0.5], ["hold", 1, [-0.2, -0.02, 0.1], [0.3, -0.8, 0.5], [0.8, 0, -0.4], 0.7, 0.5]];
  // his friend and hers: she stands inside his door now, where a guard would, and he has given her a belt to put her thumbs behind
  if (S === "friend") {
    if (fact("tamo.end") !== "enemy") put(p, 12.15, -6.75, Math.PI * 0.62, [...hips, ["look", [11.1, 1.4, -4.6]], ["wait", 6], ["look", [11.7, 1.4, -9.2]], ["wait", 3]]);
    else put(p, ...SETHE.at, 0.4, [...hips, ["look", [16, 1.4, 0]], ["wait", 6]]);
    put(b, 9.75, -1.35, 0.6, [["look", [13.4, 1.2, 5.6]], ["wait", 6]]);
    put(m, 10.15, -0.62, 1.2, [["look", () => b.neck.p], ["wait", 4], ["look", "you"], ["wait", 2]]);
  } else if (S !== "beaten") {
    // nobody by the awning but the two who were hers, and her shell on the deck between them
    put(b, 9.75, -1.35, -0.6, [["look", [SETHE.at[0], 0, SETHE.at[1]]], ["set", "leanWant", 0.14], ["wait", 9]]);
    put(m, 10.35, -0.95, -1.6, [["look", [SETHE.at[0], 0, SETHE.at[1]]], ["wait", 7], ["look", "you"], ["wait", 2.5]]);
    const s = SCENES.items.shell;
    if (s) (s.by && (s.by.arms[s.arm].holding = null), itemSet(s, [SETHE.at[0], 0.012, SETHE.at[1]], 0.7), (s.show = true));
  }
}
// what they do when you come near: Mott coughs, Bren looks at him, and the thing goes out of his arms
function setheTick(dt) {
  const b = choiceWho("bren");
  if (!b || !setheHere() || b.hidden || fact("tamo.cutter") || SETHE.on || TALK.on || BODY.y > 1 || STAGE.on) return;
  const d = len2(BODY.x - b.x, BODY.z - b.z);
  SETHE.near = d < 3.4 ? SETHE.near + dt : 0;
  if (SETHE.near > 0.5) setheDrop();
}
function setheDrop() {
  const b = choiceWho("bren"),
    m = choiceWho("mott"),
    s = choiceWho("sethe"),
    i = SCENES.items.cutter,
    c = SCENES.items.cutcloth,
    to = [9.3, 0.092, -1.95];
  SETHE.on = true;
  factSet("tamo.cutter", true);
  actorRun("mott", [["set", "leanWant", 0.4], ["hold", 1, [-0.02, 0.5, 0.2], [0.5, 0.8, 0], [0, 0, -1], 0.2, 0.7], ["say", "Hkh. Hkh, hkh...", 1.4], ["wait", 1.6], ["set", "leanWant", 0.1], ["look", () => i.F.p], ["wait", 1.2], ["say", "That was... pipe. We sell pipe.", 2.4], ["rest", 1, 0.5], ["look", "you"], ["wait", 3], ["set", "leanWant", 0], ["call", () => sceneStart("mott")]]); // prettier-ignore
  actorRun("bren", [["look", () => m.neck.p], ["wait", 0.7], ["call", () => {
    const from = [...i.F.p];
    b.arms[1].holding = null;
    itemThrow(i, from, to, 0.5, 0.75);
    c.of = null;
    c.show = true;
    itemThrow(c, [from[0], from[1] + 0.1, from[2]], [8.95, 0.12, -1.35], 2.2, 0.95);
    worldAfter(0.44, () => (sfx("ironHit", to, 1), sfx("toolFall", to, 1), stageShake(0.12, 0.3)));
    worldAfter(0.7, () => sfx("toolFall", to, 0.6));
  }], ["rest", 0, 0.3], ["rest", 1, 0.3], ["look", () => i.F.p], ["wait", 1.1], ["set", "leanWant", 0.6], ["set", "crouchWant", 0.5], ["wait", 0.9], ["call", () => setheLaidSoft()], ["sfx", "cloth", 0.8], ["wait", 0.5], ["set", "leanWant", 0.08], ["set", "crouchWant", 0], ["wait", 0.6], ["call", () => (SETHE.on = false)], ["say", "Sorry, watch.", 1.8], ["wait", 2], ["call", () => setheLaid()]]); // (from "Sorry" on you can talk to them) // prettier-ignore
  worldAfter(1.6, () => (delete SCENES.actors.sethe, personLook(s, "you"), actorRun("sethe", [["look", () => i.F.p], ["wait", 1.2], ["look", "you"], ["wait", 4], ["call", () => sceneStart("sethe")]])));
  worldAfter(5.2, () => !TALK.on && !STAGE.on && hudTell(isFrom("hauler") || isFrom("tinker") || isFrom("guard") ? "A hull cutter. That goes through a deck in the time it takes to eat" : "Two flasks and a long bent mouth. That was no pipe", 4));
}
const setheLaidSoft = () => (itemIn(SCENES.items.cutcloth, SCENES.items.cutter, [0.02, 0.004, 0]), 0);
// ---------- talking with her ----------
const setheRow = () =>
  PLACE.uses.push(
    { name: "Sethe", at: () => (choiceWho("sethe") ? choiceWho("sethe").neck.p : [0, -50, 0]), near: 2.4, say: () => (TALK.on || SETHE.on || !choiceWho("sethe") || choiceWho("sethe").hidden ? "" : "Talk"), go: () => (setheHere() ? setheTalk() : setheLater()) },
    { name: "Bren", at: () => (choiceWho("bren") ? choiceWho("bren").neck.p : [0, -50, 0]), near: 2.1, say: () => (TALK.on || SETHE.on || !choiceWho("bren") || choiceWho("bren").hidden ? "" : "Talk"), go: () => sayBack("bren", brenSays()) },
    { name: "Mott", at: () => (choiceWho("mott") ? choiceWho("mott").neck.p : [0, -50, 0]), near: 1.9, say: () => (TALK.on || SETHE.on || !choiceWho("mott") || choiceWho("mott").hidden ? "" : "Talk"), go: () => sayBack("mott", mottSays()) },
  ); // prettier-ignore
const sayBack = (id, text) => { const p = choiceWho(id); p.lookWas = p.look_; p.look_ = "you"; p.lookBack = 3.5; p.nod = 1; say(p, text, 3); }; // prettier-ignore
const brenSays = () => { const S = fact("pledge.sethe"); return setheHere() ? (fact("tamo.sethe") === "promised" ? "She slept last night. First time." : "I only carry it.") : S === "friend" ? "She eats at a table now. We get what's over. It's a lot." : S === "caught" ? "Two coats, one on each arm. She walked in step with them. She couldn't help it." : S === "dead" ? "I carry nothing today." : "She went off. She said, stay by the post."; }; // prettier-ignore
const mottSays = () => { const S = fact("pledge.sethe"); return setheHere() ? "You smell of soup. Do you know that?" : S === "friend" ? "I got shoes! Off a chain! They're nearly the same size!" : S === "caught" ? "They take your name first. Then they sell the rest. Everybody knows that." : S === "dead" ? "I keep saying watch, and nobody turns round." : "She'll be back. She counts things. She'll count us."; }; // prettier-ignore
const SETHE_ACTS = {
  shell: [["look", "you"], ["hold", 1, [-0.1, 0.13, 0.3], [0.6, 0.1, 0.7], [0, -1, 0], 0.35, 0.5], ["hold", 1, [-0.09, 0.14, 0.3], [0.65, 0.1, 0.6], [0.7, -0.6, 0], 0.35, 0.5], ["hold", 1, [-0.1, 0.13, 0.3], [0.6, 0.1, 0.7], [0, -1, 0], 0.35, 0.5]],
  door: [["look", [11.1, 1.5, -5.9]], ["wait", 2.4], ["look", "you"]],
  fist: [["look", "you"], ["hold", 1, [-0.14, 0.06, 0.24], [0.3, 0, 0.9], [0.6, -0.7, 0], 0.25, 1], ["set", "leanWant", 0.06], ["wait", 2], ["set", "leanWant", 0]], // (the shell stops: her hand shuts on it)
  chest: [["hold", 0, [0.09, 0.3, 0.2], [-0.8, 0.4, 0], [0, 0, -1], 0.5, 0.25], ["wait", 1.4], ["rest", 0, 0.6]], // (where the badge was)
}; // prettier-ignore
function setheTalk() {
  const p = choiceWho("sethe"),
    was = fact("tamo.sethe"),
    met = fact("tamo.met"),
    owns = () => factSet("tamo.hers", true),
    asks = [
      askOnce("who", "Who are you?", "who", null, { need: () => !met }),
      askOnce("look", "What is there to look at?", "look"),
      choiceOpt("guard", "You stand like a coat", "coat"),
      askOnce("gun", "I need a gun. He has one", "gun", null, { need: () => gunAsk() }),
      askOnce("bundle", "That was no pipe your friend dropped", "bundle", null, { need: () => !!fact("tamo.cutter") }),
      ["I'm only passing", null],
    ],
    end = [
      ["If I get it, you read the number on it. Out loud, to whoever you like", "promise", () => factSet("tamo.sethe", "promised")],
      ["A man on the Row drank it. Four cells. His wife would say so", "maret", () => (factSet("tamo.sethe", "promised"), factSet("tamo.witness", true), mindFeel("sethe", { trust: 30 })), { need: () => fact("story.knows.paid") === "maret" }],
      ["He tells the coats who pawns what. Every tenth night", "names", () => factSet("tamo.sethe", "told"), { need: () => !!fact("story.knows.secret") }],
      ["Why don't you just ask him for it?", "askhim"],
      ["I need it too. I'm sorry", "brush", () => factSet("tamo.sethe", "brushed")],
    ];
  PUT_ONCE.clear();
  personLook(p, "you");
  factSet("tamo.met", true);
  talkOpen(
    p,
    {
      start: was ? "again" : met ? "back" : "a",
      part: id => { const a = { a: "shell", who: "chest", look: "door", gun: "fist", yours: "fist", coat: "chest", askhim: "door", promise: "fist", maret: "fist", names: "fist", brush: "door", again: "shell" }[id]; if (a) actorRun("sethe", SETHE_ACTS[a]); }, // prettier-ignore
      nodes: {
        a: { say: ["You look at that shop the way I look at it. Move a step. ...The other way. Thank you."], opts: asks },
        back: { say: ["You again. He has been to his kettle twice since."], opts: asks },
        again: { say: [{ promised: "Still a promise? Or is it a thing already?", told: "Every tenth night. I've been counting back. I know which one was mine.", brushed: "You're in my light.", sold: "He looks this way now. He never looked this way." }[was]], opts: [["Not yet", null, null, { need: () => was === "promised" }], ["Take care", null]] },
        who: { say: ["Varn. I was lane watch, the cold end. Eleven years.", "Now I'm somebody by a post."], opts: asks },
        coat: { say: ["Stood. ...And you. You still leave room for a belt.", "Which end? No. Don't say it. We'd only find somebody we both know."], opts: asks },
        look: { run: () => storyKnow("back", "sethe"), say: ["A man and his kettle. When it sings he goes: twenty-four steps, and his back to the door until the cup's empty.", "Nine days I've counted him. It's what I was trained for. Nobody told me what to do after the counting."], opts: asks },
        bundle: { say: ["It was pipe. If somebody asks you, it was pipe.", "They haven't eaten since yesterday. Then your arms get stupid."], opts: [["Here. Two cells. For the three of you", "fed", () => (choicePay(2), factSet("tamo.fed", true), mindFeel("sethe", { trust: 20 })), { need: () => QUEST.cells >= 2 }], ["It was pipe", "asks"], ["What is it for?", "through"]] },
        fed: { say: ["...Mott. Mott! Say thank you, and don't cough on it.", "I'll write that down. I still write things down."], opts: asks },
        through: { say: ["For when counting isn't enough."], opts: asks },
        asks: { say: ["Good."], opts: asks },
        gun: {
          run: () => storyKnow("pawn", "sethe"),
          say: ["Yes. A Tack. New cloth round the grip. Under the cloth there's a number: 4471.", "I could say that number asleep. I've been told I do."],
          opts: [["It was yours", "yours", owns], ["How would you know what's under the cloth?", "yours", owns]],
        },
        yours: { say: ["My watch leader lost it at cards. To a man from the Row, who drank it. In the book it says: lost by S. Varn.", "That same night they took the coat. Then the berth. Then people were careful not to use my name.", "I don't want to shoot anybody. I want that number to lie next to that book."], opts: end },
        askhim: { say: ["I did. I said, that's mine. He said, everything in here is somebody's.", "He was right. That's what I can't stand about him."], opts: end },
        promise: { run: () => storyKnow("back", "sethe"), say: ["People promise me things. They look at my shoes while they do it.", "You didn't. ...All right. Twenty-four steps. That's how long he's gone each way. Use it."] },
        maret: { say: ["Say that again. ...She'd say it? To a coat? With her name?", "I had stopped thinking there was anybody. You don't know what you just... No. Go. Get it, and come and find me."] },
        names: { say: ["Then he knew. When I stood at that hatch and asked. He knew whose it was, and who wrote what about it.", "Thank you. I think. ...I won't be standing here much longer."] },
        brush: { say: ["Don't be sorry. Be quick. I'm not the only one who's counting."] },
      },
    },
    () => (personLook(p, null), sceneStart("sethe")),
  ); // prettier-ignore
}
// afterwards, in his doorway with her thumbs behind a belt; or by the awning
function setheLater() {
  const p = choiceWho("sethe"),
    inside = p.pos[2] < -5.8;
  personLook(p, "you");
  talkOpen(p, {
    start: "a",
    nodes: {
      a: { say: [inside ? "Name and business. ...No. I know both." : "He doesn't want to see either of us. I can live with that. I've had practice."], opts: [
        ["He gave you a belt", "belt", null, { need: () => inside }],
        ["And the number?", "number"],
        ["Look after yourself, Varn", null],
      ] },
      belt: { say: ["Off hook nineteen. Somebody's father. It fits.", "I watch the door, he makes the tea. Nobody has gone into the back since. He talks to me about shelves."], opts: [["And the number?", "number"], ["Good", null]] },
      number: { say: [fact("tamo.witness") ? "Read out, in the lane office, by a woman from the Row with soup on her sleeve. You should have heard how quiet it was." : "I read it out in the lane office. All four of it. They said they'd look into the book.", "They won't. But eleven people heard me say it."] },
    },
  }, () => personLook(p, null)); // prettier-ignore
}

// ---------- what he says about it, before and after ----------
const tamoAsks = () => [
  askOnce("grey", "There's a guard without a coat, watching your door", "grey", null, { need: () => heistHere() && setheHere() && !!fact("tamo.met") && fact("tamo.sethe") !== "sold" }),
  askOnce("hang", "Who left all this with you?", "hang", null, { need: () => !fact("tamo.up") }),
  ["How is it, down there?", "below", null, { need: () => !!fact("tamo.up") }],
  ["The woman with the number", "hernow", null, { need: () => !!fact("tamo.up") && !!fact("pledge.sethe") }],
];
const tamoAnswers = () => {
  const S = fact("pledge.sethe"),
    fell = fact("pledge.fell"),
    friend = fact("tamo.end") === "friend";
  return {
    grey: {
      act: "x",
      run: () => {
        factSet("tamo.sethe", "sold");
        const was = fact("heist.price");
        if (!was || was[0] > 20) factSet("heist.price", [22, 15]);
      },
      say: ["Tall? Stands like a door? ...No, no. I don't know her. I know what of hers I have.", "That's worth something to me. Not in your hand. Off a price, if you were looking at a price."],
      next: "hello2",
    },
    hang: { say: ["Everybody. A man comes in, he says, one week, Tamo. I say of course. I give him a ticket. He means it! That's what gets me. They all mean it.", "That's his drum. That was in my time as a boy."], next: "hello2" },
    below: { say: fell ? ["On the floor. Forty years, on the floor. I put it out on blankets.", friend ? "And they come! A woman found her mother's kettle. She didn't pay. I didn't ask. I don't know what I am now. Not a pawnbroker." : "They come, and they pick through it, and they look at me. Like it was me who dropped it."] : ["Hanging. Going round. I start it up in the evening now, and I just look."], next: "hello2" },
    hernow: {
      say: { friend: ["Varn? She's by the door. You walked past her. That's how good she is.", "I pay her in suppers. She corrects my sums."], caught: ["The coats took her. They asked me her name, and I gave it. It's a habit.", "I hear they sell them on. To the dead ships. I didn't sleep. I had tea."], dead: ["I keep her ticket on the first hook. In case somebody asks.", "Nobody asks."], beaten: ["She went off, holding her arm. She said good evening. Who says good evening?"], gone: ["Went. I look at that post every time the bell rings."] }[S] || ["I look at that post every time the bell rings."],
      next: "hello2",
    },
  }; // prettier-ignore
};
// his first words when you come back to his hatch
function tamoHello() {
  if (!fact("tamo.up") || fact("tamo.greeted")) return "";
  factSet("tamo.greeted", true);
  return { friend: fact("pledge.tamo") === "helped" ? "There's the hand that pulled me out. Everything's half for you. Nearly half." : "You. You're one of three people who've seen it. Sit. There's no chair. Lean.", even: "We say nothing. You came in, you bought a wrench. Good evening.", enemy: "You've some neck. Look at my shop. Look at it! ...What do you want?" }[fact("tamo.end")] || ""; // prettier-ignore
}

// ---------- in the story: what you know, and what the man in the hood hears in it ----------
Object.assign(GUN_NOTES.pawn, { sethe: "A guard without a coat watches the pawnshop. There's a Tack in there, she says, number 4471 under the cloth." });
Object.assign(GUN_NOTES.back, { sethe: "When Tamo's kettle sings he goes in the back: twenty-four steps, and his back to the door till the cup is empty. Sethe Varn counted." });
GUN_NOTES.empty = {
  tamo: "The gun in Tamo's case has no hammer. He takes it out of all of them. The rest hangs in a store under his shop, and he'll go down with me.",
  ticket: "The gun is empty: no hammer. The ticket on it says 2291. In Tamo's back room is a tin shutter with cold air under it.",
  grin: "The gun is empty, and Tamo grinned. The rest is below: the tin shutter in his back room, and the long key by the door.",
};
JOBS.gun.notes.push(
  [() => !!fact("tamo.won"), () => noteOf("empty")],
  [() => fact("tamo.hers"), "The gun was Sethe Varn's. Her watch leader lost it at cards and wrote her name in the book. They took her coat for it."],
  [() => fact("tamo.sethe") === "promised", "I told Varn she can read the number on it, out loud, to whoever she likes."],
  [() => fact("tamo.sethe") === "sold", "I told Tamo about the woman by the awning. He took it off the price."],
  [() => fact("tamo.why"), "Nine years ago a man loaded a gun at Tamo's counter and used it before he got to the door. Since then nothing in the shop is whole."],
  [() => fact("tamo.up"), "It's whole now. It clicks."],
); // prettier-ignore

// ===== Tamo's side of the gun quest: his front shop, his words, who else wants the gun, what comes of it (Tamo) =====
// THE SHOP: behind his counter the roof is open, and there it goes up: a dark tall room over his back room, full of what people left with him. A rail
// goes round through it and along over his counter; he pulls a lever, and it comes past. Coats hang before the door to the back.
// THE QUEST: what lies in his glass case is a gun without its hammer. However you win it (content/heist.js), the rest hangs one floor down
// (js/72-pledge.js, `pledgeGo(how)`). Facts: GRAND-NOTES.md, "Tamo". Metres, the Well's.

// ---------- what hangs there ----------
const TAMO = { on: false, s: 0, v: 0, want: 0, hooks: [], swing: 0, t: 0, gun: null, coats: [], pull: 0, clank: 0 };
const TUP = { x0: 8.8, x1: 15, z0: -14.2, z1: -10.02, y0: 2.72, y1: 6.05 }; // the dark over the shop
const TLEVER = [11.12, 0.32, -9.06];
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
  r.box(U.x0, U.y1, U.z0, U.x1, U.y1 + 0.08, U.z1, [0.08, 0.075, 0.085], { wear: 0.3 });
  for (const [side, line, a, b] of [["N", U.z0, U.x0, U.x1], ["S", U.z1, U.x0, U.x1], ["E", U.x1, U.z0, U.z1], ["W", U.x0, U.z0, U.z1]]) (hullWall(up, side, line, a, b, h, [], { c: WALL, worn: 0.8, core: 0.02, plate: 1.55 }), yield);
  // the rail itself: a bar in short straight lengths, hung from the roof on rods
  const bar = [0.36, 0.3, 0.26];
  for (let i = 0; i < TPATH.length; i++) cable(TPATH[i][2] > -10 && TPATH[(i + 1) % TPATH.length][2] > -10 ? S : r, TPATH[i], TPATH[(i + 1) % TPATH.length], 0, bar, 0.022);
  for (let x = 9.6; x < 14.4; x += 1.16) S.box(x - 0.012, 2.6, -9.86, x + 0.012, PAWN.high, -9.84, bar, SOFT);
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
  // the lever he pulls: a foot, a bar with a worn grip
  const L = TLEVER;
  S.box(L[0] - 0.09, 0, L[2] - 0.07, L[0] + 0.09, 0.26, L[2] + 0.07, [0.26, 0.24, 0.26], { wear: 1, solid: false });
  const lever = new Mover("tamolever", S, L);
  lever.box(-0.014, -0.05, -0.014, 0.014, 0.84, 0.014, [0.4, 0.36, 0.34], { solid: false, wear: 1 });
  lever.box(-0.024, 0.78, -0.024, 0.024, 0.93, 0.024, TBITS.hide, { solid: false, kind: "rubber" });
  lever.mat = new Float32Array(16);
  S.lever = lever;
  W.movers.push(lever);
  leverSet(lever, -0.3);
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
    tamoMat(h.m, p, h.yaw + (h.i ? 0.5 * Math.sin(t * 0.7 + h.i) * sway : t * 0.5), 0.16 * sway * Math.sin(t * 2.6 + h.i * 1.7), 0.2 * sway * Math.sin(t * 2.2 + h.i * 2.3));
    if (!h.i) for (let j = 4; j < 7; j++) h.m.mat[j] *= gunDown() / TGUN.down;
    h.m.room = p[1] > 2.75 || p[2] < -10.02 ? h.room || h.m.room : h.m.room;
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
  Object.assign(TAMO, { on: "", pend: false, v: 0, want: 0, sway: 0, t: 0, s: 0, leverTo: -0.3, lever: -0.3, up: U, shop: P, lead: 0, said: {}, walk: false, gone: false, again: 0 });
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
    low = fact("pledge.fell") && fact("tamo.up") ? 0.55 : 1;
  rows.forEach((r, i) => r.forEach(l => (l.on = clamp(k - i + 1, 0, 1) * (i > 2 ? low * low : 1))));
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
  lever: ["Mind your head. It's all going the same way as you.", "That was a wedding. That was a leg. That one still owes me."],
  gun: { gun: "There. There she is. Don't breathe on her.", new: "There. The best thing I have. I wouldn't sell it. Thirty." },
  after: { gun: "Eight shots. Thirty cells. You look with your eyes, and I hold the key.", new: "Pretty, no? Thirty. Now buy a wrench." },
};
const TCOATS = [13.65, -11.62]; // behind his coats
function tamoArrive() {
  const p = HEIST.p,
    kind = tamoNew(),
    k = { r: -1 },
    P = TAMO.shop,
    hatch = HWAY.front,
    lit = i => [0.3 + i * 0.6, () => ((k.r = i), sfx("tamolamp", P.rows[i][0].at, 0.8))],
    gun = () => HEIST.gun.at,
    say_ = (t, text, secs) => [t, () => stageSub(text, { ...TAMO_VOICE(), head: null, at: [...p.head()] }, secs)]; // (low in the frame, like every line of a film)
  factSet("tamo.shown", true);
  Object.assign(TAMO, { on: "show", pend: false });
  heistMode("busy");
  if (SCENES.actors.tamo && !SHOP.held && SCENES.actors.tamo.loop) SHOP.held = SCENES.actors.tamo;
  delete SCENES.actors.tamo;
  personPlace(p, TCOATS[0], TCOATS[1], Math.PI / 2);
  for (const i of [0, 1]) (armRest(p, i, 0.05), (p.arms[i].t = 1));
  TAMO.s = trailStart();
  TAMO.v = TAMO.want = 0;
  HEIST.gun.hidden = false;
  score("wonder", 2);
  const line = () => (kind === "gun" ? "gun" : "new");
  stagePlay({
    id: "tamoshow",
    shots: [
      { t: 3.9, eyes: true, look: [13.2, 1.5, -10.6], pull: 2.2 },
      { t: 6.1, eyes: true, look: () => p.head(), pull: 2.6 },
      // high in the dark, behind the gun on its hook: down with it, out over the counter, and there you stand, very small
      { t: 5.9, you: true, at: tamoRide, blend: 0 },
      // your eyes, and then nearer than your eyes get: over the counter, until she fills it, turning
      { t: 4.4, at: tamoNear },
      { t: 0.7, eyes: true, look: () => [gun()[0] + 0.05, gun()[1] - 0.05, gun()[2]], pull: 6 },
    ],
    beats: [
      say_(0.25, TAMO_SAY.dark[0], 2.2),
      ...[0, 1, 2, 3, 4].map(lit),
      [3.4, () => heistRun([["look", "you"], ["walk", HWAY.in.slice(1), 1.05, Math.PI / 2], ["all", ["hold", 0, [0.1, 0.12, 0.26], [-0.7, 0, 0.7], [0, 0, -1], 0.5, 0.5], ["hold", 1, [-0.06, 0.1, 0.3], [0.7, 0, 0.7], [0, 0, -1], 0.5, 0.5]]], null, { look: true })],
      say_(4.6, tamoGreet(), 3.4),
      say_(8.0, TAMO_SAY.bring[line()], 2.4),
      [8.6, () => heistRun([["look", TLEVER], ["rest", 0, 0.4], ["touch", 1, tamoGrip(), [-1, 0, 0.2], 0.45, 0.8, "palm", [0, 0, 1]], ["call", tamoPull], ["set", "leanWant", 0.12], ["touch", 1, o => vcopy(o || TV, tamoGrip()), [-1, 0, 0.2], 0.4, 0.8, "palm", [0, 0, 1]], ["wait", 0.8], ["rest", 1, 0.5], ["set", "leanWant", 0], ["walk", [[12.18, -9.3]], 0.7, -2.55], ["look", () => HEIST.gun.at]], null, { look: true })],
      [9.6, () => scoreHit("reveal")],
      [11.0, () => stageSub(TAMO_SAY.lever[0], { ...TAMO_VOICE(), head: null, at: [...p.head()] })],
      [13.2, () => stageSub(TAMO_SAY.lever[1], { ...TAMO_VOICE(), head: null, at: [...p.head()] })],
      say_(17.2, TAMO_SAY.gun[kind], 3),
    ],
    tick: (t, dt) => {
      if (PLACE !== HEIST.place) return stageClear();
      if (k.r >= 0) tamoLamps(Math.min(k.r, (k.w = Math.max(k.w ?? 0, Math.min(k.r, (k.w ?? 0) + dt * 6)))));
      void hatch;
    },
    done: () => {
      if (PLACE !== HEIST.place) return;
      tamoLamps(9);
      TAMO.want = 0;
      TAMO.v = 0;
      TAMO.s = trailStop();
      TAMO.sway = Math.max(TAMO.sway, 0.4);
      tamoGunHang();
      TAMO.on = "hang";
      if (len2(p.x - hatch[0], p.z - hatch[1]) > 0.7) (personPlace(p, hatch[0], hatch[1], Math.PI / 2), heistRun([["wait", 0.2]]));
      for (const i of [0, 1]) armRest(p, i, 0.4);
      p.leanWant = 0;
      score("none", 6);
      tamoCase(kind);
    },
  });
}
const TAMO_VOICE = () => ({ name: "Tamo", voice: HEIST.p ? HEIST.p.voice : "low", id: "tamo" });
// where the rail has to stand for the gun to hang where he can take it, and where it starts, high at the back
const TSTOP = 11.62 - TPATH[0][0];
const trailStop = () => TSTOP;
const TRUN = 8.6, TPACE = 1.24; // prettier-ignore
const trailStart = () => TSTOP - (TRUN - 0.7) * TPACE;
const tamoGrip = () => { const a = TAMO.lever; return [TLEVER[0] + Math.sin(a) * 0.85 + 0.03, TLEVER[1] + Math.cos(a) * 0.85, TLEVER[2]]; }; // prettier-ignore
function tamoPull() {
  sfx("tamolever", TLEVER, 0.9);
  TAMO.leverTo = 0.45;
  TAMO.want = TPACE;
}
// the ride: a little over and behind the gun, along the rail. (The rail has corners: the camera goes by the middle of a stretch of it)
const trailSoft = (s, w, o) => {
  o[0] = o[1] = o[2] = 0;
  for (let i = -4; i <= 4; i++) {
    const q = trailAt(s + (i * w) / 4);
    for (let j = 0; j < 3; j++) o[j] += q[j] / 9;
  }
  return o;
};
function tamoRide(k, t, C) {
  const e = trailSoft(TAMO.s - lerp(1.0, 0.85, k), 0.7, (TAMO.ce ||= [0, 0, 0])),
    g = trailSoft(TAMO.s + 0.1, 0.4, (TAMO.cg ||= [0, 0, 0])),
    q = smooth(clamp((k - 0.62) / 0.38, 0, 1)),
    a = 0.35 * (1 - smooth(clamp(k / 0.4, 0, 1))), // (at first also into the thick of it, where the rest hangs)
    x = lerp(lerp(g[0], 12, a), BODY.x, q * 0.5) - (e[0] += 0.3 * (1 - q)),
    y = lerp(lerp(g[1] - gunDown(), 4.2, a), BODY.y + 1.35, q * 0.5) - (e[1] -= lerp(0.3, 0.55, q)),
    z = lerp(lerp(g[2], -11.6, a), BODY.z, q * 0.5) - e[2];
  vcopy(C.eye, e);
  C.yaw = Math.atan2(z, x);
  C.pitch = Math.atan2(y, len2(x, z));
  C.fov = 1.15;
  C.roll = 0.03 * Math.sin(t * 0.9);
}
function tamoNear(k, t, C) {
  const g = trailAt(TAMO.s, (TAMO.cg ||= [0, 0, 0])),
    q = smooth(clamp((k - 0.12) / 0.8, 0, 1)),
    y0 = BODY.y + 1.6 - 0.75 * BODY.low,
    e = C.eye,
    y = g[1] - gunDown();
  // (from the side at the end: she hangs in front, and behind her is his face, looking at her)
  vset(e, lerp(BODY.x, 11.12, q * q), lerp(y0, y + 0.02, q), lerp(BODY.z, -9.42, q));
  const x = g[0] + 0.22 * q - e[0], z = g[2] + 0.16 * q - e[2]; // prettier-ignore
  C.yaw = Math.atan2(z, x);
  C.pitch = Math.atan2(y - 0.05 * q - e[1], len2(x, z));
  C.fov = lerp(1.12, 0.9, q);
  C.roll = 0;
}
// the gun on its hook, turning slowly
function tamoGunHang() {
  const g = HEIST.gun,
    p = trailAt(TAMO.s, TAMO.gp || (TAMO.gp = [0, 0, 0]));
  if (!g) return;
  gearSet(g, [p[0] - 0.07, p[1] - gunDown() - 0.05, p[2]], 0.5 * Math.sin(TAMO.t * 0.8));
}
// he reaches up, takes it off the hook, carries it to the glass case, lays it in, shuts the lid
function tamoCase(kind) {
  const H = HEIST,
    p = H.p,
    at = () => [...H.gun.at];
  heistRun([
    ["look", at], ["walk", [[11.95, -9.36]], 0.9, -Math.PI / 2 - 0.5], ["touch", 1, () => vset(TV, H.gun.at[0], H.gun.at[1] + 0.1, H.gun.at[2]), [0, 0, -1], 0.7, 0.7, "palm", [0, 1, 0]], ["call", () => (heistCarry(true), (TAMO.on = "put"), sfx("locked", at(), 0.4))], ["hold", 1, [-0.05, 0.3, 0.34], [0.5, 0.3, 0.8], [0.8, 0, -0.4], 0.7, 0.6],
    ["hold", 0, [0.03, 0.27, 0.36], [-0.8, 0.1, 0.5], [0, -1, 0], 0.5, 0.4], ["wait", 0.3], ["hold", 0, [-0.03, 0.27, 0.38], [-0.8, 0.1, 0.5], [0, -1, 0], 0.4, 0.4], ["hold", 0, [0.03, 0.27, 0.36], [-0.8, 0.1, 0.5], [0, -1, 0], 0.4, 0.4], ["rest", 0, 0.4], // (his thumb over the plate, twice)
    ["walk", [[12.72, -10.02]], 0.9, -Math.PI / 2], ["look", [GUNCASE.x, 1, GUNCASE.z]], ["call", () => (H.lid.to = 1)], ["set", "leanWant", 0.14], ["wait", 0.6], ["touch", 1, [GUNCASE.x - 0.05, GUNCASE.y + 0.13, GUNCASE.z], [0, -1, 0], 0.7, 0.7, "palm"],
    ["call", () => (heistCarry(false), gearSet(H.gun, [GUNCASE.x - 0.07, GUNCASE.y + 0.014, GUNCASE.z], 0), (TAMO.on = "back"))], ["rest", 1, 0.5], ["call", () => (H.lid.to = 0)], ["wait", 0.5], ["sfx", "locked", 0.5], ["set", "leanWant", 0], ["walk", [HWAY.front], 0.95, Math.PI / 2], ["look", "you"], ["say", TAMO_SAY.after[kind], 3.4], ["call", () => ((TAMO.on = ""), heistFront())],
  ], null, { look: true }); // prettier-ignore
}

// ---------- every tick, before the rest of the shop; true: the shop itself waits ----------
function tamoTick(dt) {
  const T = TAMO,
    H = HEIST;
  if (!T.shop || !T.shop.rows) return false;
  tamoMoves(dt);
  setheTick(dt);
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
      if (T.walk && !TALK.on && !BODY.pose && !STAGE.on) tamoArrive();
      else if (!T.walk) tamoSettle();
    }
    return T.on === "show";
  }
  if (T.on === "show" || T.on === "hang") return (T.on === "show" ? 0 : 0, false);
  if (T.on === "lead") return (tamoLeading(dt), true);
  void H;
  return false;
}
function tamoMoves(dt) {
  const T = TAMO,
    U = T.up,
    near = Math.abs(BODY.x - 12) < 14 && Math.abs(BODY.z + 8) < 14;
  T.t += dt;
  if (!near && !T.on) return;
  // the lever, and the rail after it
  if (T.lever !== T.leverTo) leverSet(T.shop.lever, (T.lever += clamp(T.leverTo - T.lever, -dt * 2.2, dt * 2.2)));
  const go = T.on === "show" && T.want ? clamp((trailStop() - T.s) * 1.1, 0, T.want) : T.on === "show" ? 0 : T.want;
  T.v += clamp(go - T.v, -dt * 1.6, dt * 1.4);
  if (T.v > 0.001) {
    const was = Math.floor(T.s / 0.42);
    T.s += T.v * dt;
    if (Math.floor(T.s / 0.42) !== was) sfx("tamorail", T.on === "show" && STAGE.cam && STAGE.cam.at ? [...trailAt(T.s)] : [11.7, 2.6, -9.85], 0.55);
    T.sway = Math.min(1, T.sway + dt * 0.9 * T.v);
  } else {
    if (T.on === "show" && T.want && trailStop() - T.s < 0.02) ((T.want = 0), (T.leverTo = -0.3));
    T.sway = Math.max(0, T.sway - dt * 0.22);
  }
  if ((T.sway > 0 || T.v > 0.001 || T.hung !== T.s) && U.hooks) (tamoHooks(U.hooks, T.sway, T.t), (T.hung = T.s));
  if ((T.on === "show" || T.on === "hang") && HEIST.gun && !HEIST.held) tamoGunHang();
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

// ---------- you have it, and it is empty: each way finds out in its own way ----------
// a thief hears nothing click
function tamoClick() {
  worldAfter(1.1, () => (sfx("dryclick", null, 0.7), hudTell(isFrom("thief") ? "Too light. You try the hammer with your thumb. There is no hammer" : "You try the hammer with your thumb. Nothing clicks. There is no hammer", 4.2)));
  worldAfter(5.6, () => (sfx("cloth", null, 0.3), hudTell("On the guard hangs a ticket: 2291. No hook in this shop has a number that high", 5), typeof storyKnow === "function" && storyKnow("empty", "ticket")));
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
  const p = HEIST.p;
  if (!p || TALK.on) return worldAfter(0.6, () => tamoEmpty(way));
  if (way === "force") return tamoGrin();
  const paid = fact("heist.paid") || 0,
    secret = way === "secret",
    ask = [
      askOnce("sorry", "I'm sorry", "sorry"),
      askOnce("still", "And you still sell them", "still"),
      askOnce("same", "Is it the same wood?", "same"),
      ["So where is the rest of it?", "where"],
    ];
  PUT_ONCE.clear();
  heistMode("busy");
  TAMO.on = "lead";
  TAMO.lead = 0;
  sfx("dryclick", null, 0.6);
  storyKnow("empty", "tamo");
  talkOpen(
    p,
    tamoPart({
      start: "a",
      nodes: {
        a: {
          act: "rub",
          say: [secret ? "...So. You have it. It's a nice thing to have. On a shelf." : "...It's light, no? They're lighter than people think.", "Don't look at me. Look in the back of it, where the thumb goes."],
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
    () => ((TAMO.lead = 1), tamoLead(way)),
  );
}
// a robber gets a grin
function tamoGrin() {
  const p = HEIST.p;
  heistMode("busy");
  TAMO.on = "lead";
  TAMO.lead = 0;
  factSet("tamo.grin", true);
  talkOpen(
    p,
    tamoPart({
      start: "a",
      nodes: {
        a: { act: "grin", say: ["There. You have it. Now point it at me. ...Go on. Point it!"], opts: [["Pull it, at the roof", "click"], ["Look where the hammer goes", "look"], choiceOpt("guard", "Lower your hands. I can hear it's empty", "look")] },
        click: { act: "lean", run: () => sfx("dryclick", null, 1), say: ["Hear that? No? That's my favourite sound.", "Eleven people robbed me of that gun. It always comes home. They get hungry, and it doesn't shoot."], opts: [["Where is the rest of it?", "where"], ["Then I'll make you eat it", "eat"]] },
        look: { act: "lean", say: ["Nothing in it. Like in my till. Like in your plan."], opts: [["Where is the rest of it?", "where"], ["Then I'll make you eat it", "eat"]] },
        eat: { act: "lean", say: ["You'd be the third who tried. It's the plate, it doesn't go down."], next: "where" },
        where: { act: "key", run: () => (factSet("heist.key"), storyKnow("empty", "grin")), say: ["Below. The tin shutter in my back room. The long key, on the hook by that door. Take it, take it!", "But I don't go down with people who point at me. And I shouted before you were in here. So I'd be quick."] },
      },
    }),
    () => {
      for (const i of [0, 1]) armRest(p, i, 0.6);
      p.leanWant = 0;
      TAMO.on = "";
      heistMode("busy"); // (he stays at his counter, and grins: he has nothing left up here to lose)
      heistRun([["look", "you"], ["wait", 9999]], null, { look: true });
    },
  );
}
// he shuts the shop, goes ahead of you through his coats, and waits for you at the tin shutter
const TSHUT = [12.42, -13.5];
function tamoLead(way) {
  heistGate(false);
  sfx("rattle", [11.1, 1, -6], 0.8);
  factSet("tamo.lead", true);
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
  if (T.lead === 2 && here && len2(BODY.x - p.pos[0], BODY.z - p.pos[2]) < 2.3) {
    T.lead = 3;
    const sold = fact("tamo.sethe") === "sold";
    heistRun([["look", [11.7, 1.2, -14.5]], ["say", sold ? "If somebody comes after us, you tell me. You told me once already." : "When I was thirty I thought, I'll sell all this in a year.", 3.2], ["wait", 2.2], ["set", "leanWant", 0.1], ["call", () => tamoDown()], ["wait", 9999]], null, { look: true });
  } else if (T.lead === 1 && T.wait > 40) T.wait = 0;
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
    say: () => (TALK.on || HEIST.act || TAMO.on || (typeof pledgeOn === "function" && pledgeOn()) || fact("tamo.up") ? "" : !alone() ? "A tin shutter" : fact("heist.key") ? "Open it with the long key" : heistPick() ? "Pick the lock" : "Try it"),
    touch: { at: [11.7, 1.05, -14.5], n: [0, 0, 1], form: "flat" },
    go: () => {
      const at = [11.7, 1, -14.5];
      if (!alone()) return (sfx("locked", at, 0.5), hudTell(fact("heist.book") ? "Cold air comes from under it. It is locked" : "Locked. Cold air comes from under it, and something far down creaks", 4));
      if (fact("heist.key")) return heistWork(1.6, "The long key turns", at, tamoDown);
      if (heistPick()) return heistWork(isFrom("thief") ? 4 : 8, "An old lock. Big pins", at, tamoDown);
      sfx("locked", at, 0.5);
      hudTell("Locked. It wants a long key", 3);
    },
  }); // prettier-ignore
}
addEventListener("load", () => {
  const rows = heistRows,
    say0 = say;
  say = (p, ...a) => (TAMO.on === "show" && STAGE.on && p && p.id !== "tamo" ? 0 : say0(p, ...a)); // (while he shows you his shop, the plaza keeps its voice down)
  heistRows = () => (rows(), tamoShutRow(), setheRow());
});

// ---------- up again, with the whole one ----------
function tamoUp() {
  if (fact("tamo.up")) return;
  const way = fact("tamo.won") || "bought",
    T = fact("pledge.tamo"),
    P = tamoMine();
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

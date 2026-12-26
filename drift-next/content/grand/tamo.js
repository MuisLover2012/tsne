// ===== Tamo: his chain, his talks, who else wants the gun, and what comes of it =====
// THE SHOP: behind his counter the roof is open, and there it goes up: a dark tall room over his back room, full of what people left with him. A chain
// goes round through it and along over his counter; the lever on the counter starts it. Coats hang before the door to the back.
// THE GUN (CLEAR.md, scene 5): you ask him for one. He has one, on the chain, down in the store: thirty cells. You pull the lever to bring it up, things roll by over
// the counter, and it jams: the gun is stuck below. Then he names his price again, and there are three ways down: pay ("bought"), what you know about him ("secret"),
// or past him while he is at his kettle ("stolen", content/heist.js). All three end in `pledgeGo(how)` (js/72-pledge.js); `tamoUp()` when you are back.
// Facts: GRAND-NOTES.md, "Tamo". Metres, the Well's.

// ---------- what hangs there ----------
const TAMO = { on: false, s: 0, v: 0, want: 0, hooks: [], swing: 0, t: 0, coats: [], pull: 0 };
const TUP = { x0: 8.8, x1: 15, z0: -14.2, z1: -8.79, y0: 2.72, y1: 6.05 }; // the dark over the shop
PAWN.up = -8.75; // (the roof behind his counter is open right from the cage: standing at the hatch you look up into it)
const TLEVER = [11.3, 0.32, -8.975]; // (just behind his counter: its handle comes out over the wood, for him and for you)
const TREST = -0.22, TPULLED = 0.32; // how the lever leans: at rest, and thrown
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
const TSOFT = softLine(TPATH, 0.6, true); // (the rail as it is bent: nothing turns a sharp corner on it)
const TRAIL = { len: 0, at: [], gap: 0.56, from: 0 };
for (let i = 0; i <= TSOFT.length; i++) {
  const a = TSOFT[i % TSOFT.length],
    b = TSOFT[(i + 1) % TSOFT.length];
  TRAIL.at.push([TRAIL.len, a]);
  if (i < TSOFT.length) TRAIL.len += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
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
  for (let i = 0; i < TSOFT.length; i++) { const a = TSOFT[i], b = TSOFT[(i + 1) % TSOFT.length]; cable(a[2] > -10 && b[2] > -10 ? S : r, a, b, 0, bar, 0.022); } // prettier-ignore
  for (let x = 9.6; x < 14.4; x += 1.16) S.box(x - 0.012, 2.6, -9.86, x + 0.012, PAWN.high, -9.84, bar, SOFT);
  // three thin beams across the open roof: the front of the rail hangs from one, his lamps from the others
  for (const z of [-9.85, PAWN.cage - 0.62, PAWN.cage - 0.36]) r.box(U.x0, PAWN.high - 0.02, z - 0.025, U.x1, PAWN.high + 0.05, z + 0.025, [0.25, 0.2, 0.18], { solid: false, wear: 1 });
  for (const i of [4, 5, 6, 7, 8, 9, 10]) { const q = TSOFT.mid[i]; r.box(q[0] - 0.012, q[1], q[2] - 0.012, q[0] + 0.012, U.y1, q[2] + 0.012, bar, SOFT); } // prettier-ignore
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
        const m = new Mover("hook" + i, r, [0, 0, 0]);
    tamoThing(m, [0, 0, 0], Math.floor(hash(i * 5.3 + 0.7) * 97), 0.08 + 0.12 * hash(i * 2.9), i * 1.3);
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
    tamoMat(h.m, p, h.yaw + 0.5 * Math.sin(t * 0.7 + h.i) * sway, 0.16 * sway * Math.sin(t * 2.6 + h.i * 1.7), 0.2 * sway * Math.sin(t * 2.2 + h.i * 2.3));
    h.m.room = p[1] > 2.75 || p[2] < -10.95 ? h.room || h.m.room : h.m.room;
  }
}

const tamoRoom = n => PLACE.rooms.find(r => r.name === n);
const tamoMine = () => PLACE.id === "well" && !!HEIST.p;
// ---------- the place opens, or you come back: how far are we ----------
function tamoOpen() {
  Object.assign(TAMO, { on: "", v: 0, want: 0, sway: 0, t: 0, s: 0, leverTo: TREST, lever: TREST, up: tamoRoom("pawnup"), shop: tamoRoom("pawn"), lead: 0, gone: false, again: 0, dip: 0, dim: 0, step: "", st: 0, act: null, said: {} }); // prettier-ignore
  for (const h of (TAMO.up && TAMO.up.hooks) || []) h.room = TAMO.up;
  if (!TAMO.shop || !TAMO.shop.lever) return;
  leverSet(TAMO.shop.lever, TREST);
  // (you come back in the middle of it: he goes on ahead of you)
  if (["bought", "secret"].includes(fact("tamo.won")) && !fact("tamo.up") && !(typeof pledgeOn === "function" && pledgeOn())) TAMO.again = 0.6;
  tamoAfter();
}
SFX.tamorail = k => [0, 0.07].forEach((t, i) => (k.tone("triangle", 210 - i * 60, 120, 0.09, 0.13, t), k.nz(0.05, 1900 - i * 700, 800, 0.12, "bandpass", 2, t)));
SFX.tamolever = k => (k.nz(0.3, 300, 900, 0.14, "bandpass", 2), k.tone("triangle", 120, 60, 0.25, 0.3, 0.22), k.nz(0.09, 900, 300, 0.3, "lowpass", 1, 0.22));
SFX.tamojam = k => (k.tone("sine", 60, 32, 1.1, 0.7, 0, 0.02), k.nz(0.12, 1400, 300, 0.5, "bandpass", 1.5), k.tone("sawtooth", 88, 52, 0.9, 0.16, 0.05, 0.1, 320), [0.25, 0.5, 0.95].forEach(t => k.nz(0.1, 620, 160, 0.3, "lowpass", 1, t)));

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
const tamoStep = k => ((TAMO.step = k), (TAMO.st = 0));

// ---------- what he says about the gun ----------
const TPRICE = 30, THALF = 15; // prettier-ignore
// what he asks now: half, once you have said that you must free it yourself; and half for a gun he bought off the guards
const tamoPrice = () => (fact("tamo.half") || fact("tamo.up") ? THALF : TPRICE);
const tamoCells = () => (tamoPrice() === THALF ? "fifteen cells" : "thirty cells");
const tamoWants = () => typeof gunAsk === "function" && gunAsk(); // you are after a gun
function tamoTalk() {
  const p = HEIST.p,
    again = !!fact("tamo.up"),
    jam = !!fact("tamo.jam") && !again,
    asked = !!fact("tamo.asked") && !again,
    knows = !!fact("story.knows.secret"),
    mad = fact("heist.mad");
  let then = null;
  // (h: he asks half by now. At most three answers and one to leave)
  const go = f => () => (then = f),
    pay = h => [`Here are ${h ? "fifteen" : "thirty"} cells`, "pay", go(() => tamoDeal("bought")), { need: () => QUEST.cells >= (h ? THALF : TPRICE) }],
    press = ["You tell the guards who sells you what", "press", go(() => tamoDeal("secret")), { need: () => knows }],
    waysAt = h => [
      pay(h),
      ...(h ? [] : [["I have to free it myself. Ask less", "half"]]),
      press,
      askOnce("other", "Is there another way?", "other", null, { need: () => !knows }),
      ["Open up, or I'll hurt you", "threat", go(() => heistShout("threat")), { need: () => !mad && (h || QUEST.cells < TPRICE) }],
      ["Let me think about it", "think"],
    ],
    half = !!fact("tamo.half"),
    ways = waysAt(half),
    waysHalf = waysAt(true);
  PUT_ONCE.clear();
  shopStop(p);
  factSet("shop.tamo.met");
  factSet("heist.mad", false);
  talkOpen(
    p,
    {
      start: again ? "again" : jam ? (fact("tamo.told") ? "back" : "jam") : asked ? "lever" : "hi",
      nodes: {
        hi: {
          say: ["I'm Tamo. Everything on this ship is bought and sold here.", "What do you need?"],
          opts: [["I need a gun", "gun"], ["Show me what you have", null, go(() => tradeOpen("tamo", {}))], ["Nothing now", null]],
        },
        gun: { run: () => (storyKnow("pawn", "eyes"), storyKnow("price", "eyes"), factSet("tamo.asked", true), (then = tamoLever)), say: ["I have one. Thirty cells, and it's yours.", "It hangs in the store below. Pull that lever, and the chain brings it up."], next: null },
        lever: { run: go(tamoLever), say: ["Your gun is still in the store below. Pull the lever, here on the counter."], next: null },
        jam: { run: () => factSet("tamo.told", true), say: ["The chain has jammed. Your gun is stuck on it, down in the store.", "Give me the thirty cells, and I let you down to free it yourself."], opts: ways },
        back: { say: [mad ? "I remember what you did. The price is still " + tamoCells() + "." : `The chain is still stuck. ${half ? "Fifteen" : "Thirty"} cells, and I let you down.`], opts: ways },
        half: { run: () => (factSet("tamo.half", true), storyKnow("poker", "tamo")), say: ["True. You do the work, so you pay half. Fifteen cells.", ...(QUEST.cells >= THALF ? [] : ["Too much? Kesh lends cells, in the bar. Or sell me something."])], opts: waysHalf },
        other: { run: () => factSet("tamo.other", true), say: ["Not with me. I'm an honest man, ask anybody.", "Well. Don't ask old Hale."], get opts() { return fact("tamo.half") ? waysHalf : ways; } },
        think: { say: ["Think, then. My kettle will sing in a minute, and I want my tea."], run: go(() => (HEIST.next = HEIST.t + 7)), next: null },
        pay: { say: ["Good. Come round the counter, I'll let you down."], next: null },
        press: { say: ["Quiet! Who told you that?", "Take the gun. Come round the counter. And never say that again."], next: null },
        threat: { say: ["..."], next: null },
        again: { say: [fact("heist.again") === "lost" ? "Your gun came back to me. Everything does." : "The guards took your gun, and I bought it from them.", "Fifteen cells, and you have it back."], opts: [pay(true), press, ["Let me think about it", "think"]] },
      },
    },
    () => {
      shopGoOn(p);
      if (then) then();
    },
  ); // prettier-ignore
}
// it is a deal: he takes you to the way down. how: "bought" or "secret". (The trade screen may call it too: see TAMO_WARE)
function tamoDeal(how, paid = how === "bought" ? tamoPrice() : 0) {
  if (fact("tamo.up")) return paid ? shopPay("tamo", paid, () => tamoAgain(how)) : tamoAgain(how);
  factSet("tamo.won", how);
  factSet("heist.paid", paid);
  factSet("heist.tamo", how === "secret" ? "squeezed" : "even");
  if (how === "secret") mindDid("held", "tamo");
  heistMode("busy");
  TAMO.on = "lead";
  TAMO.lead = 0;
  if (!paid) return worldAfter(0.6, tamoLead);
  shopPay("tamo", paid, () => {});
  worldAfter(4.2, tamoLead);
}
// the gun you had already, out of the guards' hands and his
function tamoAgain(how) {
  factSet("heist.again", false);
  HEIST.gun.hidden = true;
  heistWay(how);
  factSet("heist.tamo", { bought: "even", secret: "squeezed", stolen: "missing" }[how]);
  gearGive("tack", 1, how === "stolen" ? { hot: "tamo" } : {});
}
const tamoSpeaks = () => PLACE.id === "well" && HEIST.place === PLACE && heistNear() && (!!TAMO.step || TAMO.on === "lead" || (typeof pledgeOn === "function" && pledgeOn()) || (tamoWants() && !TAMO.gone && heistZone() !== "hall"));

// ---------- the lever, the chain, and the jam ----------
const tamoLeverAt = (z = -8.75) => { const a = TAMO.lever; return vecOf(TLEVER[0] + Math.sin(a) * 0.874, TLEVER[1] + Math.cos(a) * 0.874, z); }; // prettier-ignore
const TLHAND = [[1, { at: () => { const p = tamoLeverAt(-8.77); p[0] -= 0.018; p[1] += 0.008; return p; }, n: [-0.8, 0.6, 0], along: [-0.15, 0.1, -1], form: "grip" }]]; // prettier-ignore
function tamoLever() {
  const T = TAMO;
  if (T.step || fact("tamo.jam")) return;
  heistMode("busy");
  tamoStep("lever");
  stageNudge(() => [11.45, 1.3, -8.75], 1); // (your eyes go to it once)
  heistRun([["look", () => tamoLeverAt()], ["wait", 2], ["look", "you"], ["wait", 999]], null, { look: true });
}
const TRUN = 7.4, TPACE = 1.24; // prettier-ignore
function tamoShow(dt) {
  const T = TAMO,
    st = (T.st += dt),
    zone = heistZone(),
    here = zone === "shop" && len2(BODY.x - 11.5, BODY.z + 7.8) < 2.4;
  if (T.step === "lever") {
    if (here && !T.act && !TALK.on)
      tamoAct({ say: "Pull the lever", at: [11.38, 1.42, -8.75], near: 1.6, secs: 0.9, most: 1e9, hands: TLHAND, tick: k => {
        T.lever = T.leverTo = lerp(TREST, TPULLED, smooth(k));
        leverSet(T.shop.lever, T.lever);
      }, done: ok => ok && tamoPulled() }); // prettier-ignore
    if (st > 13 && here) ((T.st = 0), heistTell("The lever. Here, on the counter."));
    // (you went off: he goes back to his things, and asks you again when you come)
    if (zone === "hall" || heistWrong(zone)) {
      tamoActStop();
      T.leverTo = TREST;
      tamoStep("");
      heistFront();
    }
  } else if (T.step === "run") {
    if (st > 1.4 && !T.said.all) ((T.said.all = true), heistTell("Everything people sold me hangs on this chain.", 3));
    if (st > 4.9 && !T.said.yours) ((T.said.yours = true), heistTell("Yours is next.", 2));
    if (st > TRUN) {
      tamoStep("jam");
      T.v = T.want = 0;
      T.sway = 1;
      T.dip = 1.6;
      T.leverTo = TREST;
      factSet("tamo.jam", true);
      sfx("tamojam", [11.7, 0, -11], 1);
      stageShake(0.12, 0.5);
      heistRun([["wait", 0.5], ["look", [12.3, 0.2, -8.6]], ["wait", 1.6], ["look", "you"], ["wait", 999]], null, { look: true });
    }
  } else if (T.step === "jam") {
    if (st > 0.9 && !T.said.no) ((T.said.no = true), heistTell("No, no. It has jammed.", 2.2));
    if (st < 3.6 || TALK.on) return;
    tamoStep("");
    heistFront();
    if (here && !BODY.pose) tamoTalk();
  }
}
// the lever is over: the whole dark up there begins to walk
function tamoPulled() {
  const T = TAMO;
  tamoStep("run");
  T.said = {};
  sfx("tamolever", TLEVER, 0.9);
  T.leverTo = TPULLED;
  T.want = TPACE;
  stageNudge(() => [11.6, 3.3, -11.4], 1.4); // (once, and only until you move your own head: it comes from up there)
  heistRun([["look", [12.5, 2.1, -8.0]], ["wait", 4.6], ["look", "you"], ["wait", 999]], null, { look: true });
}
// ---------- every tick, before the rest of the shop; true: the shop itself waits ----------
function tamoTick(dt) {
  const T = TAMO;
  if (!T.shop || !T.shop.lever) return false;
  tamoMoves(dt);
  if (typeof pledgeOver === "function" && pledgeOver() && fact("tamo.won") && !fact("tamo.up")) tamoUp();
  if (typeof pledgeOn === "function" && pledgeOn()) {
    // (your own way down makes a noise: he knows somebody is in his store)
    if (fact("tamo.won") === "stolen" && PWELL.step === "ride" && !T.said.lift) ((T.said.lift = true), heistTell("Hey! Who is in my lift?", 2.6));
    return true;
  }
  tamoSneak();
  if (T.again > 0 && (T.again -= dt) <= 0) (heistMode("busy"), Object.assign(T, { on: "lead", lead: 1, gone: false }), tamoLead());
  if (T.step) return (tamoShow(dt), true);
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
  // the lever, and the chain after it
  if (T.lever !== T.leverTo) leverSet(T.shop.lever, (T.lever += clamp(T.leverTo - T.lever, -dt * 2.2, dt * 2.2)));
  T.v += clamp(T.want - T.v, -dt * 1.6, dt * 1.4);
  if (T.v > 0.001) {
    const was = Math.floor(T.s / 0.42);
    T.s += T.v * dt;
    if (Math.floor(T.s / 0.42) !== was) sfx("tamorail", [11.7, 2.6, -9.85], Math.min(1, 0.55 + 0.12 * T.v));
    T.sway = Math.min(0.6, T.sway + dt * 0.5 * T.v);
  } else T.sway = Math.max(0, T.sway - dt * 0.22);
  if ((T.sway > 0 || T.v > 0.001 || T.hung !== T.s) && U.hooks) (tamoHooks(U.hooks, T.sway, T.t), (T.hung = T.s));
  // (it jams: his lamps dip, and come back)
  if (T.dip > 0) {
    T.dip = Math.max(0, T.dip - dt);
    const k = T.dip > 1.3 ? 0.15 : T.dip > 1.1 ? 0.8 : T.dip > 0.8 ? 0.25 : 1 - T.dip;
    for (const r of T.shop.rows || []) for (const l of r) l.on = k;
  } else if (T.dim > 0 || T.step === "run") {
    // (while the chain runs the light is on what hangs from it, and lower over the counter)
    T.dim = clamp(T.dim + (T.step === "run" ? dt : -dt), 0, 1);
    (T.shop.rows || []).forEach((r, i) => r.forEach((l, j) => (l.on = i < 2 || (i === 2 && !j) ? 1 - 0.6 * T.dim : 1 + 1.4 * T.dim)));
  }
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

// ---------- the way down: the tin shutter in his back room ----------
const tamoTin = () => { const r = tamoRoom("pawnback"); return r && r.lift && r.lift.shut; }; // prettier-ignore
const tamoTinAt = (x = 11.7, d = 0) => { const S = tamoTin(); return vecOf(x, Math.min(1.5, 0.945 + 2.08 * (S ? S.up : 0)) + d, -14.752); }; // prettier-ignore
const TINHANDS = [-1, 1].map(s => [s, { at: () => tamoTinAt(11.6 + 0.13 * s, -0.03), n: [0, 0, 1], along: [-0.12 * s, 1, 0], form: "flat" }]);
const TSHUT = [12.34, -13.75];
// he goes ahead of you through his coats, and waits at the shutter
function tamoLead() {
  const p = HEIST.p,
    back = p.z < -11.2;
  TAMO.lead = 1;
  TAMO.wait = 0;
  heistRun([["wait", 0.3], ["walk", [...(back ? [] : [[12.75, -9.75], [13.62, -10.25], [13.65, -11.7]]), [13.1, -12.6], TSHUT], 0.8, 1.0], ["call", () => (TAMO.lead = 2)], ["look", "you"], ["wait", 9999]], null, { look: true }); // prettier-ignore
}
function tamoLeading(dt) {
  const T = TAMO,
    p = HEIST.p;
  if (T.lead < 1 || TALK.on) return;
  T.wait += dt;
  const here = heistZone() === "back";
  if (T.lead === 1 && T.wait > 25) T.lead = 2; // (you stood in his way: he makes do with where he is)
  if (T.lead === 2 && here && len2(BODY.x - p.pos[0], BODY.z - p.pos[2]) < 2.6) {
    T.lead = 3;
    T.wait = 0;
    heistRun([["look", "you"], ["wait", 0.4], ["say", "This lift goes down to the store.", 2.4], ["wait", 2.4], ["say", "Free the chain, and your gun is yours.", 2.8], ["wait", 2.6], ["call", tamoDown]], null, { look: true }); // prettier-ignore
  } else if (T.lead === 2 && !here && T.wait > 12 && heistNear()) ((T.wait = 0), heistTell("Round the counter, and through the coats. I'm waiting.", 2.8));
}
// and for who comes without him: lift it yourself, slowly
function tamoSneak() {
  const T = TAMO,
    S = tamoTin(),
    may = S && S.up < 0.4 && !TALK.on && !T.on && !T.step && !T.gone && (heistAsked() || (fact("tamo.won") === "stolen" && !fact("tamo.up"))) && heistZone() === "back" && len2(BODY.x - 11.7, BODY.z + 14.4) < 1.7; // prettier-ignore
  if (!may) return void (T.lifts && ((T.lifts = false), tamoActStop(), S && !T.gone && (S.to = 0)));
  if (T.act) return;
  T.lifts = true;
  tamoAct({ say: "Lift the shutter, quietly", at: () => tamoTinAt(), near: 1.7, secs: 2.4, most: 1e9, hands: TINHANDS, tick: (k, on) => {
    const n = Math.floor(k * 6);
    if (on && n > (T.rat ?? -1)) sfx("rattle", [11.7, 1, -14.7], 0.2);
    T.rat = n;
    S.to = Math.max(0.0001, 0.34 * k);
  }, done: ok => { T.lifts = false; if (ok) (factSet("tamo.won", "stolen"), tamoDown()); } }); // prettier-ignore
}
// the way down is yours
function tamoDown() {
  if (TAMO.gone) return;
  TAMO.gone = true;
  TAMO.on = "";
  setheGone();
  pledgeGo(fact("tamo.won") || "bought");
}
function tamoShutRow() {
  PLACE.uses.push({
    name: "The tin shutter", at: [11.7, 1.15, -14.52], near: 1.7,
    off: () => heistZone() !== "back",
    say: () => (TALK.on || TAMO.on || TAMO.act || TAMO.gone || fact("tamo.up") ? "" : "Look"),
    go: () => hudTell("A lift, down to Tamo's store. You have nothing to do there yet", 3.6),
  }); // prettier-ignore
}
addEventListener("load", () => {
  const rows = heistRows,
    say0 = say;
  // one voice at a time: while he has something to tell you, the plaza keeps its voice down (the guards don't)
  say = (p, ...a) => (p && p.id === "tamo" && HEIST.mode === "shout" && /^Guards! Some/.test(a[0]) ? 0 : p && p.id !== "tamo" && tamoSpeaks() && !(typeof LAW === "object" && LAW.men.includes(p)) ? 0 : say0(p, ...a));
  heistRows = () => (rows(), tamoShutRow(), setheRow());
});

// ---------- up again, with the gun ----------
function tamoUp() {
  if (fact("tamo.up")) return;
  const way = fact("tamo.won") || "bought",
    T = fact("pledge.tamo"),
    P = PLACE.id === "well" && !!HEIST.p;
  tamoActStop();
  if (!gearHas("tack")) gearGive("tack", 1, { quiet: true });
  factSet("tamo.up", true);
  const end = T === "helped" ? "friend" : T === "left" ? "enemy" : way === "bought" ? "friend" : "even";
  factSet("tamo.end", end);
  factSet("heist.tamo", end === "friend" ? "friend" : end === "enemy" ? "robbed" : way === "secret" ? "squeezed" : "missing");
  if (end === "friend") (mindFeel("tamo", { trust: 25, anger: -30 }), factSet("shop.tamo.barred", false));
  if (end === "enemy") mindFeel("tamo", { trust: -30, anger: 35 });
  heistWay(way);
  const step = stepNow();
  hudLine((step && val(step.line)) || ""); // (not "Go down" any more)
  if (!P) return;
  Object.assign(TAMO, { gone: false, on: "", step: "", want: 0 });
  HEIST.free = true;
  heistGate(true);
  tamoAfter();
}
// how his shop is from now on
function tamoAfter() {
  if (HEIST.gun) HEIST.gun.hidden = !heistDesk();
  if (!fact("tamo.up")) return;
  const U = TAMO.up,
    p = mindBody("tamo");
  // the main chain is down: half the hooks up here hang empty, and it does not go round any more
  if (fact("pledge.fell") && U && U.hooks) for (const h of U.hooks) if (h.k < 0.62) h.m.hidden = true;
  if (p && HEIST.mode !== "front" && HEIST.mode !== "shout") {
    p.hidden = false;
    personPlace(p, HWAY.front[0], HWAY.front[1], Math.PI / 2);
    heistFront();
  }
  setheAfter();
}

// ---------- Sethe Varn, who stands by the awning and watches his door; and her two ----------
Object.assign(HAIR, { salt: [0.42, 0.39, 0.37] });
// (what is left of a lane guard: the grey under-jacket the coat went over, paler where the badge was cut off)
FOLK.sethe = { voice: "woman", name: "Sethe Varn", look: { h: 1.79, fat: -0.55, broad: 1.03, fem: true, build: 1, skin: 12, hair: HAIR.salt, style: "buzz", chin: "strong", nose: "broken", brow: "thick", gaunt: 0.55, wide: 0.98, top: "jacket", suit: [0.29, 0.31, 0.36], patch: [0.42, 0.43, 0.46], under: DYE.ink, dark: DYE.ink, side: 1, marks: ["cheek"], gait: "firm" }, lines: null }; // prettier-ignore
FOLK.bren = { voice: "deep", name: "Bren", look: { h: 1.94, fat: 0.25, broad: 1.2, build: 2, skin: 3, hair: HAIR.brown, style: "curls", chin: "round", nose: "broad", beard: "short", wide: 1.08, gaunt: 0.3, top: "overall", suit: DYE.umber, patch: DYE.slate, under: DYE.ash, dark: DYE.mud, side: -1, knees: true, pushed: true, gait: "tired" }, lines: null }; // prettier-ignore
FOLK.mott = { voice: "high", name: "Mott", look: { h: 1.67, fat: -0.9, broad: 0.86, build: 0, skin: 13, hair: HAIR.black, style: "twists", chin: "pointed", nose: "small", gaunt: 0.5, top: "wrap", suit: DYE.moss, patch: DYE.rust, under: DYE.sand, dark: DYE.ink, side: 1, scarf: DYE.ash }, lines: null }; // prettier-ignore
const PLEDGE_LOOKS = { sethe: FOLK.sethe, bren: FOLK.bren, mott: FOLK.mott };
addMind("sethe", { greed: 10, pride: 82, nerve: 78, temper: 48, loyal: 88, trust: 30 });
const SETHE = { at: [10.75, -2.15] };
const setheHere = () => !fact("tamo.up") && !TAMO.gone;
lifeMore("well", () => {
  const door = [11.1, 1.5, -5.9];
  return {
    people: [
      { id: "sethe", ...FOLK.sethe, x: SETHE.at[0], z: SETHE.at[1], yaw: -1.35, stance: { width: 0.17, toe: 0.2, stoop: -0.03 } },
      { id: "bren", ...FOLK.bren, x: 9.75, z: -1.35, yaw: -1.0, stance: { width: 0.18, stoop: 0.1 } },
      { id: "mott", ...FOLK.mott, x: 10.15, z: -0.62, yaw: -1.9, stance: { on: -1, shift: 0.05, free: [0.03, 0.06], heel: 0.2 } },
    ],
    scenes: {
      sethe: { auto: true, loop: true, acts: { sethe: [["look", door], ["wait", 7], ["look", [18, 1.4, -1.5]], ["wait", 2]] } },
      bren: { auto: true, loop: true, acts: { bren: [["look", door], ["wait", 5], ["look", () => choiceWho("mott").neck.p], ["wait", 2.4]] } },
      mott: { auto: true, loop: true, acts: { mott: [["look", [13.4, 1.2, 5.6]], ["wait", 5.5], ["look", "you"], ["wait", 2]] } }, // (it smells of food over there)
    },
  };
}); // prettier-ignore
change("well", () => true, () => setheAfter());
// below, or gone for good: who still stands here
function setheGone() {
  for (const id of ["sethe", "bren", "mott"]) { const p = choiceWho(id); if (p && PLACE.id === "well") (delete SCENES.actors[id], (p.hidden = true)); } // prettier-ignore
}
function setheAfter() {
  if (PLACE.id !== "well" || setheHere() || !choiceWho("sethe")) return;
  setheGone();
  const S = fact("pledge.sethe"),
    [p, b, m] = ["sethe", "bren", "mott"].map(choiceWho),
    put = (q, x, z, yaw, steps) => (Object.assign(q, { hidden: false }), personPlace(q, x, z, yaw), actorRun(q.id, steps, true));
  if (!S || S === "beaten") return;
  put(b, 9.75, -1.35, 0.6, [["look", [13.4, 1.2, 5.6]], ["wait", 6]]);
  put(m, 10.15, -0.62, 1.2, [["look", () => b.neck.p], ["wait", 4], ["look", "you"], ["wait", 2]]);
  // she stands inside his door now, where a guard would; or by the awning, if he wants to see neither of you
  if (S === "friend" && fact("tamo.end") !== "enemy") put(p, 12.15, -6.75, Math.PI * 0.62, [["look", [11.1, 1.4, -4.6]], ["wait", 6], ["look", [11.7, 1.4, -9.2]], ["wait", 3]]);
  else if (S === "friend") put(p, ...SETHE.at, 0.4, [["look", [16, 1.4, 0]], ["wait", 6]]);
}
// ---------- talking with them ----------
const setheRow = () => {
  const row = (id, name, near, go) => ({ name, near, at: () => (choiceWho(id) ? choiceWho(id).neck.p : [0, -50, 0]), say: () => (TALK.on || !choiceWho(id) || choiceWho(id).hidden ? "" : "Talk"), go }); // prettier-ignore
  PLACE.uses.push(row("sethe", "Sethe", 2.4, () => (setheHere() ? setheTalk() : setheLater())), row("bren", "Bren", 2.1, () => sayBack("bren", brenSays())), row("mott", "Mott", 1.9, () => sayBack("mott", mottSays()))); // prettier-ignore
};
const sayBack = (id, text) => { const p = choiceWho(id); p.lookWas = p.look_; p.look_ = "you"; p.lookBack = 3.5; p.nod = 1; say(p, text, 3); }; // prettier-ignore
const brenSays = () => (setheHere() ? "I'm with her. She'll find us something to eat." : { friend: "She has work now. We eat every day.", caught: "The guards took her. We don't know where.", dead: "She didn't come back up." }[fact("pledge.sethe")] || "She went away. She said, wait here."); // prettier-ignore
const mottSays = () => (setheHere() ? "I'm Mott. I'm hungry. That's all." : { friend: "I had soup. Twice!", caught: "They took her. It's our fault too.", dead: "Don't talk to me." }[fact("pledge.sethe")] || "She'll come back. She said so."); // prettier-ignore
function setheTalk() {
  const p = choiceWho("sethe"),
    was = fact("tamo.sethe"),
    asks = [
      askOnce("too", "I came for that gun too", "too", null, { need: () => tamoWants() && !was }),
      askOnce("buy", "Why don't you buy it back?", "buy"),
      askOnce("in", "How would you get it?", "in"),
      ["Good luck", null],
    ];
  PUT_ONCE.clear();
  delete SCENES.actors.sethe; // (she looks at you, not at his door)
  personLook(p, "you");
  factSet("tamo.met", true);
  factSet("tamo.hers", true);
  if (tamoWants()) storyKnow("pawn", "sethe");
  talkOpen(
    p,
    {
      start: was ? "again" : "a",
      nodes: {
        a: { say: ["I'm Sethe. I was a guard here, until I lost my gun.", "Tamo has it now, and I want it back."], opts: asks },
        again: { say: [was === "promised" ? "You said we would talk first. I haven't forgotten." : "You want my gun. We have nothing to talk about."], next: null },
        buy: { say: ["With what? They threw me out. My friends and I haven't eaten today."], opts: asks },
        in: { run: () => storyKnow("back", "sethe"), say: ["When his kettle sings, he goes to the back. Then nobody watches the counter."], opts: asks },
        too: { say: ["Then one of us goes home without it."], opts: [["If I get it, we talk first", "promise", () => factSet("tamo.sethe", "promised")], ["I need it more than you", "brush", () => factSet("tamo.sethe", "brushed")]] },
        promise: { say: ["Nobody has talked to me for a while. All right."], next: null },
        brush: { say: ["Then be quick. We won't wait long."], next: null },
      },
    },
    () => (personLook(p, null), sceneStart("sethe")),
  ); // prettier-ignore
}
const setheLater = () => sayBack("sethe", choiceWho("sethe").pos[2] < -5.8 ? "I watch his door now. He pays me in suppers." : "Tamo doesn't want to see me. I still have my friends.");

// ---------- what he says about it afterwards ----------
const tamoAsks = () => [["What happened to Sethe?", "hernow", null, { need: () => !!fact("tamo.up") && !!fact("pledge.sethe") }]];
const tamoAnswers = () => ({
  hernow: { say: [{ friend: "She watches my door now. Nobody steals from me any more.", caught: "The guards took her. I told them her name. I'm not proud of it.", dead: "She is still down there. I don't use the lift any more.", beaten: "She went off, holding her arm." }[fact("pledge.sethe")] || "Gone. I look out for her every evening."], next: "hello2" },
}); // prettier-ignore
// his first words when you come back to his hatch
function tamoHello() {
  if (!fact("tamo.up") || fact("tamo.greeted")) return "";
  factSet("tamo.greeted", true);
  return { friend: fact("pledge.tamo") === "helped" ? "You pulled me out of there. For you everything is cheap today." : "You have your gun, and my chain is free. Good business.", even: "You have what you wanted. Do you want to buy something too?", enemy: "You left me down there. Buy something, or go." }[fact("tamo.end")] || ""; // prettier-ignore
}

// ---------- in the story: what you know ----------
JOBS.gun.notes.push(
  [() => !!fact("tamo.jam") && !fact("tamo.up"), "The gun hangs on Tamo's chain, in the store under his counter. The chain has jammed. I have to go down and free it."],
  [() => fact("tamo.hers"), "It was Sethe's gun. She was a guard, and they threw her out for losing it."],
  [() => fact("tamo.sethe") === "promised", "I told Sethe we would talk before I keep it."],
); // prettier-ignore

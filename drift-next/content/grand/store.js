// ===== Tamo's store, under and behind the Exchange (CLEAR.md, scene 5): the round stair behind his counter, and the tall dark room it goes down to =====
// PLAN. Metres, the Well's. Nothing else of the Well lies under or behind here, so every spot (x, z) still has one floor (`underGround`; WELL.ground asks it).
//   the stair  SPIRAL: round (24.1, -18.5). You step on the landing at its north west side through a low gate (x 22.3), turn right, and go round by the south and
//              the east: 20 steps of 18 cm. At the foot you walk out north, under the hall's back wall
//   the store  UNDER: x 15.4..31.4, z -37..-20.9, its floor at -3.6, its roof at 5.3. From the door: left three rows of coats, right the racks, before you the
//              middle way with the chain over it; far left the table where they sort, far right Tamo's own corner behind wire: his desk and the locker
// Who works here, what they see, and what you can do: content/heist.js
const UNDER = { x0: 15.4, x1: 31.4, z0: -37, z1: -20.9, y: -3.6, high: 8.9, door: [24.05, 25.3], coats: [-24.2, -26.9, -29.6], cage: [26.2, -33.4], way: [29.2, 30.5] };
const SPIRAL = { x: 24.1, z: -18.5, r: 1.75, core: 0.17, steps: 19, turn: (230 / 180) * Math.PI, rise: 0.18, gate: [-19.76, -18.66] };
// how far round the stair a point is, from the landing on (radians, 0 to 2 pi), going down
const spiralAt = (x, z) => { const a = Math.PI - Math.atan2(z - SPIRAL.z, x - SPIRAL.x); return a >= Math.PI * 2 ? a - Math.PI * 2 : a; }; // prettier-ignore
// a point on it: so far round, so far from its middle
const spiralPut = (k, r = 1.12) => [SPIRAL.x + Math.cos(Math.PI - k) * r, SPIRAL.z + Math.sin(Math.PI - k) * r];
// how high the floor is here, or null where the Exchange has its own
function underGround(x, z) {
  const S = SPIRAL, U = UNDER; // prettier-ignore
  if (z < -20.3) return x > U.x0 - 0.3 && x < U.x1 + 0.3 && z > U.z0 - 0.3 ? (z > -20.6 && (x < U.door[0] - 0.1 || x > U.door[1] + 0.1) ? null : U.y) : null;
  if (len2(x - S.x, z - S.z) > S.r + 0.03) return x > U.door[0] - 0.05 && x < U.door[1] + 0.05 && z < S.z - 1 ? U.y : null;
  const k = spiralAt(x, z);
  if (k > S.turn + 0.8) return 0; // (the landing at the top)
  return k > S.turn ? U.y : -S.rise * (Math.min(S.steps - 1, Math.floor((k / S.turn) * S.steps)) + 1);
}
// the way down and the way up, for whoever carries things: from the hall through the gate to the foot of the stair
const STAIRDOWN = [[21.5, -19.2], [22.9, -19.25], ...[0.12, 0.6, 1.1, 1.6, 2.1, 2.6, 3.1, 3.6, 4.1].map(k => spiralPut(k)), [24.7, -20.4], [24.7, -21.6]];
const STAIRUP = [...STAIRDOWN].reverse();

// ---------- the stair ----------
function* spiralBuild(W) {
  const H = W.exhall, S = SPIRAL, U = UNDER, C = EXC, [px, pz, qx, qz] = EX.pit, low = U.y - 0.3; // prettier-ignore
  const solid = (H.blocks ||= []);
  // round it the hall's floor is thick, and that is the wall of the shaft: thin strips make it round
  const WALL = [0.25, 0.21, 0.2], n = 30; // prettier-ignore
  for (let i = 0; i < n; i++) {
    const a = lerp(px, qx, i / n), b = lerp(px, qx, (i + 1) / n), d = Math.min(Math.abs(a - S.x), Math.abs(b - S.x)), e = d < S.r ? Math.sqrt(S.r * S.r - d * d) : 0; // prettier-ignore
    const c = WALL.map(v => v * (0.82 + 0.34 * hash(i * 2.7)));
    H.box(a, low, S.z + e, b, 0, qz, c, { wear: 1 });
    if (b > 24.01) H.box(a, b > U.door[0] && a < U.door[1] ? -1.35 : low, U.z1, b, a > 24.0 && a < 25.42 ? -0.3 : 0, S.z - e, c, { wear: 1 });
    if (b > 24.01) H.box(a, -0.3, pz, b, 0, Math.min(S.z - e, pz + 0.9), c, { wear: 1 });
  }
  // the landing: one block of plate, with the hall's floor on it
  H.box(px, low, pz, 24.0, 0, S.z - 0.004, WALL, { wear: 1 });
  H.box(px + 0.02, 0, pz + 0.02, 24.0, 0.006, S.z - 0.01, C.rust, { kind: "deck", wear: 1, solid: false });
  H.box(23.7, low, U.z1, U.door[0], -0.3, pz, WALL, { wear: 1 });
  H.box(U.door[1], low, U.z1, 25.6, -0.3, pz - 0.0, WALL, { wear: 1 });
  H.box(px, low - 0.05, U.z1, qx, U.y, qz, [0.24, 0.21, 0.2], { kind: "deck", wear: 1 });
  for (let y = -3; y < -0.6; y += 0.8) for (let i = 1; i < 23; i++) { const k = (i / 24) * 4.3, p = spiralPut(k, S.r - 0.02); H.box(p[0] - 0.12, y, p[1] - 0.012, p[0] + 0.12, y + 0.05, p[1] + 0.012, C.rust, { solid: false, wear: 1, turn: [0, k - Math.PI / 2, 0] }); } // prettier-ignore
  yield;
  // the steps: each a plank of worn plate from the middle post to the wall, with a bright edge. You walk on blocks nobody sees
  const wide = S.turn / S.steps;
  for (let i = 0; i < S.steps; i++) {
    const k = (i + 0.5) * wide, y = -(i + 1) * S.rise, c = [0.33, 0.27, 0.24].map(v => v * (0.85 + 0.3 * hash(i * 3.3))); // prettier-ignore
    const long = (r0, r1, w, y0, y1, off, col, o) => { const p = spiralPut(k + off, 0); H.box(p[0] + r0, y0, p[1] - w / 2, p[0] + r1, y1, p[1] + w / 2, col, { solid: false, wear: 1, turn: [0, k + off - Math.PI, 0], pivot: [S.x, y0, S.z], ...o }); }; // prettier-ignore
    long(0.1, 0.62, 0.16, y - 0.04, y, 0, c, { kind: "deck" });
    long(0.6, 1.12, 0.3, y - 0.041, y - 0.001, 0, c, { kind: "deck" });
    long(1.1, S.r - 0.01, 0.42, y - 0.042, y - 0.002, 0, c, { kind: "deck" });
    long(0.14, S.r - 0.02, 0.03, y - 0.05, y + 0.003, -wide * 0.46, i % 5 === 3 ? C.rust : C.chain);
    long(0.12, S.r - 0.02, 0.04, y - 0.12, y - 0.045, 0, C.slate);
  }
  for (let j = 0; j < 30; j++) {
    const z0 = S.z - S.r + (j / 30) * S.r * 2, z1 = z0 + S.r / 15, z = (z0 + z1) / 2; // prettier-ignore
    let from = null, was = null; // prettier-ignore
    for (let x = S.x - S.r; x <= S.x + S.r + 0.06; x += 0.06) {
      const y = len2(x - S.x, z - S.z) < S.r ? underGround(x, z) : null, h = y === null || y > -0.01 || y < U.y + 0.01 ? null : y; // prettier-ignore
      if (h === was) continue;
      if (was !== null) solid.push([from - 0.03, low, z0, x - 0.03, was, z1]);
      ((from = x), (was = h));
    }
  }
  yield;
  // the post in the middle, up to a lamp you see from the plaza; a rail round the hole, and the low gate
  for (const [r, y0, y1, c] of [[S.core, low, 1.02, C.slate], [S.core + 0.03, 1.02, 1.1, C.chain], [0.06, 1.1, 2.5, C.iron]]) H.box(S.x - r, y0, S.z - r, S.x + r, y1, S.z + r, c, { wear: 1 });
  H.box(S.x - 0.3, 2.56, S.z - 0.3, S.x + 0.3, 2.64, S.z + 0.3, [0.24, 0.26, 0.27], { solid: false, wear: 1 });
  H.lamp(S.x + 0.02, 2.44, S.z + 0.12, { c: C.lamp, power: 9, reach: 7, cone: 168, fill: 0.5, face: H.box(S.x - 0.2, 2.5, S.z - 0.2, S.x + 0.2, 2.56, S.z + 0.2, [1, 0.83, 0.62], { glow: 0.5, solid: false }) });
  const rail = (x0, z0, x1, z1) => {
    const X = x1 - x0 > z1 - z0, l = X ? x1 - x0 : z1 - z0, m = Math.max(1, Math.round(l / 0.9)), bar = (a, b, y0, y1, w, c, o) => (X ? H.box(x0 + a, y0, z0 - w, x0 + b, y1, z0 + w, c, o) : H.box(x0 - w, y0, z0 + a, x0 + w, y1, z0 + b, c, o)); // prettier-ignore
    for (let i = 0; i <= m; i++) bar(clamp((i / m) * l - 0.03, 0, l - 0.06), clamp((i / m) * l + 0.03, 0.06, l), 0, 1.0, 0.03, C.slate, { wear: 1 });
    bar(0, l, 1.0, 1.06, 0.04, C.chain, { wear: 1 });
    bar(0.02, l - 0.02, 0, 0.12, 0.014, C.slate, { wear: 1 });
    for (let a = 0.12; a < l - 0.05; a += 0.15) bar(a - 0.01, a + 0.01, 0.12, 1.0, 0.01, C.iron, { wear: 1, solid: false });
    bar(0.03, l - 0.03, 0.5, 0.53, 0.02, C.iron, { wear: 1 });
  };
  rail(px - 0.05, S.gate[1], px - 0.05, qz);
  rail(px - 0.05, qz + 0.05, qx + 0.05, qz + 0.05);
  rail(qx + 0.05, pz, qx + 0.05, qz);
  rail(px - 0.05, pz, px - 0.05, S.gate[0]);
  rail(23.96, pz, 23.96, S.z - S.core);
  const g = new Mover("stairgate", H, [px - 0.05, 0, (S.gate[0] + S.gate[1]) / 2]), w = (S.gate[1] - S.gate[0]) / 2; // prettier-ignore
  for (const y of [0.16, 0.52, 0.9]) g.box(-0.02, y, -w, 0.02, y + 0.06, w, C.chain, { wear: 1 });
  for (let z = -w; z < w; z += 0.18) g.box(-0.012, 0.16, z, 0.012, 0.95, z + 0.03, C.iron, { wear: 1 });
  g.box(-0.035, 0.45, -0.24, -0.02, 0.74, 0.24, [0.55, 0.42, 0.24], { solid: false, wear: 0.8 }); // (a plate with a hand on it: not for you)
  g.box(-0.04, 0.5, -0.07, -0.035, 0.66, 0.07, [0.45, 0.14, 0.1], { solid: false });
  Object.assign(g, { shut: g.at[2], axis: 2, wide: w * 2 - 0.06, half: w + 0.2, rate: 1.7, open: 0, want: 0 });
  g.tick = dt => (g.open !== g.want || g.speed) && doorTick(g, dt);
  W.movers.push(g);
  // light down there: one at the foot, so that you see where the steps go
  H.lamp(24.7, -1.55, -20.55, { c: C.lamp, dir: [0, -0.75, 0.65], power: 9, reach: 6, cone: 168, fill: 0.7, face: H.box(24.4, -1.5, -20.65, 25, -1.42, -20.5, [1, 0.8, 0.55], { glow: 0.5, solid: false }) });
  yield;
}

// ---------- the store ----------
function* storeBuild(W) {
  const R = W.under, U = UNDER, C = EXC, G = W.up(R, U.y), H = U.high; // prettier-ignore
  const ex = (x0, y0, z0, x1, y1, z1, c, o) => G.box(x0, y0, z0, x1, y1, z1, c, o), soft = { solid: false, wear: 1 }; // prettier-ignore
  R.haze = 0.006;
  R.coats = [];
  // floor, roof, walls: the same old plates as upstairs, going up into the dark
  ex(U.x0, -0.3, U.z0, U.x1, -0.014, U.z1, C.ink, { wear: 0.4 });
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      const a = lerp(U.x0, U.x1, i / 12), b = lerp(U.z0, U.z1, j / 12), k = hash(a * 2.3 + b * 3.9); // prettier-ignore
      ex(a + 0.012, -0.05, b + 0.012, lerp(U.x0, U.x1, (i + 1) / 12) - 0.012, 0, lerp(U.z0, U.z1, (j + 1) / 12) - 0.012, (k > 0.9 ? C.rust : [0.27, 0.24, 0.24]).map(v => v * (0.8 + 0.32 * k)), { kind: "deck", wear: 1, wet: k < 0.06 ? 0.5 : 0 });
    }
    if (i % 4 === 3) yield;
  }
  ex(U.x0, H, U.z0, U.x1, H + 0.1, U.z1, [0.07, 0.07, 0.1], { wear: 0.3 });
  const L = { c: C.brown, worn: 0.5, mix: 0.35, plate: 1.6 };
  hullWall(G, "S", U.z1, U.x0, U.x1, 2.7, [[U.door[0], U.door[1], 2.25]], { ...L, core: 0.12 });
  yield;
  hullWall(G, "N", U.z0, U.x0, U.x1, 2.7, [], { ...L, c: C.slate });
  hullWall(G, "W", U.x0, U.z0, U.z1, 2.7, [], L);
  hullWall(G, "E", U.x1, U.z0, U.z1, 2.7, [], L);
  yield;
  exHigh(G, "S", U.z1, U.x0, U.x1, 2.7, H);
  exHigh(G, "N", U.z0, U.x0, U.x1, 2.7, H);
  exHigh(G, "W", U.x0, U.z0, U.z1, 2.7, H);
  exHigh(G, "E", U.x1, U.z0, U.z1, 2.7, H);
  for (const [x, z] of [[24.05 - 0.14, 0], [U.door[1], 0]]) ex(x, 0, U.z1 - 0.12, x + 0.14, 2.4, U.z1 + 0.05, C.chain, { wear: 1 });
  ex(U.door[0] - 0.14, 2.25, U.z1 - 0.14, U.door[1] + 0.14, 2.45, U.z1 + 0.05, C.chain, { wear: 1, solid: false });
  // the two holes high in the wall where the chain comes in: black strips before them
  for (const x of [23.4, 24.8]) {
    ex(x - 0.55, 7.2, U.z1 - 0.06, x + 0.55, 8.6, U.z1 - 0.03, C.chain, soft);
    ex(x - 0.45, 7.2, U.z1 - 0.07, x + 0.45, 8.5, U.z1 - 0.055, [0.03, 0.03, 0.04], { solid: false, rim: 0 });
  }
  yield;

  // ---------- over your head: beams, and on every beam what nobody came back for ----------
  for (let i = 0; i < 6; i++) {
    const z = -22.6 - i * 2.55;
    ex(U.x0, H - 0.34, z - 0.09, U.x1, H, z + 0.09, [0.17, 0.16, 0.2], soft);
    ex(U.x0, H - 0.4, z - 0.15, U.x1, H - 0.34, z + 0.15, C.rust, soft);
    if (i % 2) ex(U.x0, 4.3, z + 1.1, U.x1, 4.38, z + 1.18, C.slate, soft);
    for (let j = 0; j < 15; j++) {
      const q = hash(i * 4.1 + j * 2.7), x = U.x0 + 0.6 + j * 1.05 + 0.4 * (q - 0.5), up = i % 2 && j % 2; // prettier-ignore
      if (Math.abs(x - 24.1) < 1.3 || q < 0.16) continue;
      tamoThing(G, [x, up ? 4.3 : H - 0.4, up ? z + 1.14 : z], q < 0.62 ? 0 : Math.floor(q * 97), 0.15 + (up ? 0.9 : 3.6) * hash(q * 31 + j), i * 3 + j);
    }
    yield;
  }

  // ---------- left: three rows of coats on rails. Between them it is dark, and nobody sees through ----------
  const x0 = 16.3, x1 = 21.9, dyes = [[0.36, 0.17, 0.14], [0.2, 0.24, 0.34], [0.46, 0.38, 0.27], [0.27, 0.29, 0.19], [0.17, 0.27, 0.29], [0.42, 0.27, 0.15], [0.3, 0.27, 0.29], [0.24, 0.17, 0.15]]; // prettier-ignore
  for (const [n, z] of U.coats.entries()) {
    for (const x of [x0 - 0.1, (x0 + x1) / 2, x1 + 0.1]) (ex(x - 0.025, 0, z - 0.025, x + 0.025, 2.06, z + 0.025, C.slate, { wear: 1 }), ex(x - 0.04, 0, z - 0.32, x + 0.04, 0.05, z + 0.32, C.slate, soft));
    ex(x0 - 0.13, 2.0, z - 0.02, x1 + 0.13, 2.04, z + 0.02, C.chain, soft);
    for (let i = 0; i < 17; i++) {
      const k = hash(n * 9.1 + i * 3.7), own = n === 2 && i === 2, l = own ? 1.42 : 1.2 + 0.28 * k, w = 0.15 + 0.05 * k, c = own ? [0.54, 0.1, 0.09] : n === 2 ? dyes[[1, 3, 4, 6][Math.floor(k * 3.99)]] : dyes[Math.floor(k * 7.99)], x = x0 + 0.12 + i * 0.335; // prettier-ignore
      const m = new Mover("storecoat" + n + "-" + i, R, [x, U.y + 2.0, z]), b = (a, d, e, f, g, h, col, kind = "cloth") => m.box(a, d, e, f, g, h, col, { kind, solid: false, wear: 1 }); // prettier-ignore
      b(-0.01, -0.06, -0.006, 0.01, 0.045, 0.006, C.iron, "steel");
      b(-w - 0.02, -0.12, -0.05, w + 0.02, -0.06, 0.05, c);
      b(-w, -l, -0.055, w, -0.1, 0.055, c);
      b(-w - 0.055, -l * 0.6, -0.04, -w + 0.01, -0.09, 0.04, c.map(v => v * 0.84));
      b(w - 0.01, -l * 0.6, -0.04, w + 0.055, -0.09, 0.04, c.map(v => v * 0.84));
      b(-0.012, -l + 0.02, 0.055, 0.012, -0.12, 0.06, c.map(v => v * 0.6));
      b(0.04, -0.5, 0.056, 0.1, -0.41, 0.06, own ? [0.75, 0.2, 0.12] : [0.66, 0.6, 0.46]); // (its ticket)
      if (own) (b(-0.12, -0.13, -0.065, 0.12, -0.03, 0.065, [0.5, 0.42, 0.3]), b(-w, -0.86, 0.056, -0.03, -0.74, 0.066, c.map(v => v * 1.25)));
      m.mat = new Float32Array(16);
      const o = { m, x, z, y: U.y + 2.0, a: 0, b: 0, v: 0, own };
      storeCoatSet(o);
      R.coats.push(o);
      W.movers.push(m);
    }
    yield;
  }
  ex(15.8, 0, -25.9, 16.3, 0.5, -25.2, C.rust, { wear: 1 });
  exGood(G, 20.6, 0, -25.7, 0.7, 0.95, 0.55, 0.31, { solid: true });
  exGood(G, 16.5, 0, -28.6, 0.8, 1.0, 0.6, 0.74, { solid: true });

  // ---------- right: racks, and the table where things come in and go out ----------
  const HI = [0.12, 1.0, 1.85, 2.7, 3.55];
  exRack(G, false, 27.1, -31.6, 5, 0.8, HI, 33.1, 0.3, { bay: 1.36 });
  yield;
  exRack(G, false, 30.93, -32.2, 6, 0.44, HI, 41.7, 0.34, { bay: 1.36 });
  yield;
  exCounter(G, 26.9, -21.95, 30.3, -21.2, -1, 0.78);
  exGood(G, 29.4, 0.78, -21.85, 0.55, 0.36, 0.5, 0.21);
  exGood(G, 30.5, 0, -21.8, 0.7, 0.9, 0.65, 0.05, { solid: true });
  // ---------- the middle way: stacks you can duck behind ----------
  for (const [x, z, w, h, d, k] of [[22.9, -25.6, 0.9, 0.62, 0.7, 0.21], [23.0, -25.5, 0.7, 0.42, 0.5, 0.83], [25.0, -28.7, 0.95, 0.6, 0.8, 0.44], [25.1, -28.6, 0.7, 0.42, 0.6, 0.63], [23.2, -32.0, 1.0, 0.95, 0.7, 0.1], [21.4, -31.6, 0.7, 0.6, 0.7, 0.55]]) exGood(G, x, k === 0.83 ? 0.62 : k === 0.63 ? 0.6 : 0, z, w, h, d, k, { solid: true });
  yield;
  // ---------- far left: the table where they sort, a heap before it ----------
  exCounter(G, 17.0, -34.9, 19.8, -34.1, 1, 0.86);
  for (let i = 0; i < 4; i++) ex(17.2 + i * 0.02, 0.86 + i * 0.05, -34.75, 17.65 - i * 0.02, 0.91 + i * 0.05, -34.35, dyes[i * 2], { kind: "cloth", ...soft });
  exGood(G, 19.2, 0.86, -34.7, 0.4, 0.26, 0.36, 0.6);
  for (const [x, z, s, k] of [[15.9, -33.4, 0.9, 1], [15.8, -36.4, 1.2, 4], [18.2, -36.6, 1.0, 2]]) (ex(x, 0, z, x + s, 0.3, z + s * 0.8, dyes[k], { kind: "cloth", wear: 1 }), ex(x + 0.1, 0.3, z + 0.08, x + s * 0.8, 0.55, z + s * 0.6, dyes[k + 1], { kind: "cloth", wear: 1 }));
  // ---------- where she writes down what goes out: a stand by the way into his corner ----------
  ex(28.1, 0, -32.9, 28.7, 1.0, -32.5, C.brown, { wear: 1 });
  ex(28.05, 1.0, -32.95, 28.75, 1.05, -32.45, C.wood, { wear: 1 });
  ex(28.2, 1.05, -32.85, 28.6, 1.09, -32.58, [0.2, 0.17, 0.2], soft);
  ex(28.21, 1.09, -32.84, 28.59, 1.094, -32.59, [0.62, 0.57, 0.45], soft);

  // ---------- far right: his own corner behind wire ----------
  const [wx, wz] = U.cage, wire = [0.3, 0.27, 0.24]; // prettier-ignore
  for (const [a, b] of [[wx, U.way[0]], [U.way[1], U.x1]]) {
    for (let x = a + 0.06; x < b; x += 0.11) ex(x - 0.006, 0.1, wz - 0.006, x + 0.006, 2.3, wz + 0.006, wire, soft);
    for (const y of [0.05, 1.15, 2.3]) ex(a, y, wz - 0.025, b, y + 0.05, wz + 0.025, C.slate, { wear: 1 });
  }
  for (let z = U.z0 + 0.06; z < wz; z += 0.11) ex(wx - 0.006, 0.1, z - 0.006, wx + 0.006, 2.3, z + 0.006, wire, soft);
  for (const y of [0.05, 1.15, 2.3]) ex(wx - 0.025, y, U.z0, wx + 0.025, y + 0.05, wz, C.slate, { wear: 1 });
  for (const x of [wx, U.way[0], U.way[1], U.x1 - 0.06]) ex(x - 0.035, 0, wz - 0.035, x + 0.035, 2.42, wz + 0.035, C.chain, { wear: 1 });
  R.blocks = [[wx, U.y, wz - 0.02, U.way[0], U.y + 0.9, wz + 0.02], [U.way[1], U.y, wz - 0.02, U.x1, U.y + 0.9, wz + 0.02], [wx - 0.02, U.y, U.z0, wx + 0.02, U.y + 0.9, wz]];
  yield;
  // his desk, his chair, what he keeps on the wall
  ex(29.3, 0.7, -36.85, 31.1, 0.76, -36.1, C.wood, { wear: 1 });
  for (const x of [29.35, 30.95]) ex(x, 0, -36.8, x + 0.1, 0.7, -36.15, C.brown, { wear: 1 });
  modelAt(G, "stool", 30.2, 0, -35.7, "N");
  ex(29.45, 0.76, -36.6, 29.8, 0.94, -36.35, [0.3, 0.33, 0.3], { wear: 1 });
  ex(30.35, 0.76, -36.5, 30.65, 0.775, -36.25, [0.62, 0.57, 0.45], soft);
  const back = wallFace(G, "N", U.z0);
  paperSheet(back, 29.5, 1.45, 0.26, 0.34, 12, { d: 0.05 });
  paperSheet(back, 29.95, 1.5, 0.2, 0.28, 19, { d: 0.05 });
  paperSheet(back, 30.5, 1.4, 0.3, 0.36, 27, { d: 0.05 });
  modelAt(G, "bedroll", 27.1, 0, -34.2, "W", { scale: 0.95, solid: false });
  // the locker of guns: a steel cupboard against the back wall, its door with a small window of wire. The gun stands in it
  const K = (R.locker = { x: 27.5, z: -36.55, w: 0.9, d: 0.44, h: 1.75 }), [kx, kz] = [K.x - K.w / 2, K.z - K.d / 2]; // prettier-ignore
  ex(kx, 0, kz, kx + 0.04, K.h, kz + K.d, C.slate, { wear: 1 });
  ex(kx + K.w - 0.04, 0, kz, kx + K.w, K.h, kz + K.d, C.slate, { wear: 1 });
  ex(kx, K.h, kz, kx + K.w, K.h + 0.05, kz + K.d + 0.01, C.rust, { wear: 1 });
  ex(kx + 0.04, 0, kz, kx + K.w - 0.04, K.h, kz + 0.03, [0.13, 0.13, 0.16], { wear: 1 });
  for (const y of [0.08, 0.98]) ex(kx + 0.04, y, kz + 0.03, kx + K.w - 0.04, y + 0.03, kz + K.d - 0.03, C.wood, { wear: 1 });
  for (let i = 0; i < 3; i++) { const x = kx + 0.16 + i * 0.12; (ex(x, 0.12, kz + 0.1, x + 0.05, 0.85 + 0.06 * i, kz + 0.15, [0.3, 0.31, 0.36], soft), ex(x, 0.11, kz + 0.08, x + 0.05, 0.4, kz + 0.19, [0.4, 0.26, 0.16], soft)); } // prettier-ignore
  const door = new Mover("gunlocker", R, [kx + 0.02, U.y, kz + K.d - 0.02]);
  door.box(0, 0.06, 0, K.w - 0.04, 1.05, 0.03, [0.3, 0.31, 0.35], { wear: 1 });
  door.box(0, 1.5, 0, K.w - 0.04, K.h - 0.02, 0.03, [0.3, 0.31, 0.35], { wear: 1 });
  for (const x of [0, K.w - 0.14]) door.box(x, 1.05, 0, x + 0.1, 1.5, 0.03, [0.3, 0.31, 0.35], { wear: 1 });
  for (let x = 0.14; x < K.w - 0.16; x += 0.06) door.box(x, 1.05, 0.01, x + 0.012, 1.5, 0.02, C.iron, soft);
  door.box(K.w - 0.13, 0.86, 0.03, K.w - 0.07, 1.0, 0.055, [0.62, 0.46, 0.2], soft);
  door.mat = new Float32Array(16);
  Object.assign(K, { door, open: 0, to: 0 });
  storeDoorSet(K);
  W.movers.push(door);
  yield;

  // ---------- light: a few warm pools, and dark between them ----------
  const lamp = (x, y, z, o) => exLamp(G, x, y, z, H - 0.35, o);
  lamp(28.5, 2.5, -22.4, { power: 9, reach: 7, fill: 0.5 });
  lamp(24.1, 3.4, -26.2, { power: 10, reach: 8, c: C.deep, fill: 0.4 });
  lamp(18.4, 2.35, -33.9, { power: 9, reach: 6.5, fill: 0.5 });
  lamp(30.1, 2.2, -36.0, { power: 7, reach: 6, fill: 0.55, c: [1, 0.72, 0.36] });
  G.lamp(27.6, 1.66, -36.4, { c: C.lamp, dir: [0, -1, 0], power: 1.6, reach: 1.6, cone: 150, fill: 0.6, shadow: false }); // (in the locker, over the guns)
  lamp(28.7, 3.3, -30.4, { power: 7, reach: 7, c: C.deep, fail: "stutter", failing: 0.25 });
  lamp(19.0, 3.6, -28.2, { power: 9, reach: 7, c: C.deep, fill: 0.5 });
  G.lamp(23.4, 7.3, U.z0 + 0.6, { c: C.cold, dir: [0, -0.5, 1], power: 12, reach: 13, cone: 150, fill: 0.5, shadow: false, face: ex(22.9, 7.2, U.z0 + 0.3, 23.9, 7.4, U.z0 + 0.4, [0.6, 0.75, 1], { glow: 0.4, solid: false }) });
  footDirt(G, 24.7, -21.2, 24.4, -33, 0, 16);
  footDirt(G, 25.4, -22.8, 29.5, -23.2, 0, 9);
  pipe(G, [U.x0 + 0.1, 5.2, U.z0 + 0.3], [U.x1 - 0.1, 5.2, U.z0 + 0.3], 0.12, C.rust, { joints: 2.6 });
  // seen from where
  W.portals.push({ rooms: [W.exhall, R], box: [U.door[0], U.y, U.z1 - 0.05, U.door[1], -1.35, -20.25] });
  (W.exhall.sees.push(R), R.sees.push(W.exhall));
  yield;
}
// a coat where it hangs now: it swings to the side (a) for who goes through, and about its hook (b)
const storeCoatSet = c => tamoMat(c.m, [c.x + c.a, c.y, c.z], 0, 0, c.b);
const storeDoorSet = K => tamoMat(K.door, [K.x - K.w / 2 + 0.02, UNDER.y, K.z + K.d / 2 - 0.02], 1.9 * K.open);

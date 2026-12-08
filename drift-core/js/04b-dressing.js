// ===== dressing: real 3D shapes on every indoor surface =====
// Each open cell of an indoor level gets one voxel model holding whatever belongs there: skirting along the foot of each
// wall, pipe runs with brackets, conduits under the ceiling line, pillars between wall bays, I-beams and ducts under the
// ceiling, and raised hatch rims on open floor, all kept sparse and clear of doors and hatches. Models are built per combination (walls around the cell + what it
// carries), cached, and drawn like props (no collision). Big open levels (tall ceilings) are left as they are.
const DRS = 40, // voxels per cell: one voxel is 2.5 cm
  DRESS_M = {};
// world-oriented helpers: in a model, x runs along world y and y along world x (see drawVox with fa = 0)
function dressModel(key, f) {
  if (DRESS_M[key]) return DRESS_M[key];
  const N = DRS,
    T = N - 1;
  const m = model(
    N,
    N,
    N,
    k => {
      const B = (x0, x1, y0, y1, z0, z1, c) => k.box(y0, y1, x0, x1, z0, z1, c); // a box in world x, world y, z
      const pipeX = (wy, z, r, c, x0 = 0, x1 = T) => k.cylY(wy + 0.5, z + 0.5, r, x0, x1, c); // a pipe running along world x
      const pipeY = (wx, z, r, c, y0 = 0, y1 = T) => k.cylX(wx + 0.5, z + 0.5, r, y0, y1, c); // ...and along world y
      // each wall side: n (wall at small y), s (large y), w (small x), e (large x)
      const sides = [
        ["n", (a, b, d0, d1, z0, z1, c) => B(a, b, d0, d1, z0, z1, c), (d, z, r, c) => pipeX(d, z, r, c)],
        ["s", (a, b, d0, d1, z0, z1, c) => B(a, b, T - d1, T - d0, z0, z1, c), (d, z, r, c) => pipeX(T - d, z, r, c)],
        ["w", (a, b, d0, d1, z0, z1, c) => B(d0, d1, a, b, z0, z1, c), (d, z, r, c) => pipeY(d, z, r, c)],
        ["e", (a, b, d0, d1, z0, z1, c) => B(T - d1, T - d0, a, b, z0, z1, c), (d, z, r, c) => pipeY(T - d, z, r, c)],
      ];
      for (const [s, W, P] of sides) {
        if (!f[s]) continue;
        // skirting with a lit lip, and a dark cable along its foot
        W(0, T, 0, 1, 0, 2, 15);
        W(0, T, 0, 1, 3, 3, 14);
        if (f.cab) P(2.5, 1, 1, 0);
        // a pair of pipes at hip height, clamped to the wall by brackets
        if (f[s + "p"]) {
          P(3, 11, 1.8, 14);
          P(3, 15.5, 1.3, f.tint);
          for (const a of [9, 29]) {
            W(a, a + 1, 0, 5, 9, 17, 15);
            W(a, a + 1, 5, 5, 10, 16, 13);
          }
          if (f.valve) {
            W(19, 20, 4, 6, 10, 12, 3);
            W(18, 21, 6, 6, 9, 13, 3);
          }
        }
        // a square conduit just under the ceiling line
        if (f[s + "c"]) {
          W(0, T, 0, 3, 29, 32, 15);
          W(0, T, 3, 3, 29, 29, 14);
          for (let a = 4; a < N; a += 12) W(a, a + 1, 3, 4, 28, 32, 13);
        }
        // a pillar at the start of the bay, with a lamp strip or bolts
        if (f[s + "l"]) {
          W(0, 4, 0, 3, 0, T, 15);
          W(0, 4, 3, 3, 4, 34, 14);
          if (f.glow) W(1, 3, 4, 4, 14, 24, 27);
          else for (const z of [6, 20, 32]) W(2, 2, 4, 4, z, z, 13);
        }
      }
      // under the ceiling: an I-beam across the cell, pipes or a duct running along it
      if (f.beam === "x" || f.beam === "y") {
        const span = f.beam === "x"; // true: the beam runs along world x
        const BM = (a0, a1, z0, z1, c) => (span ? B(0, T, a0, a1, z0, z1, c) : B(a0, a1, 0, T, z0, z1, c));
        BM(16, 23, 33, 33, 14);
        BM(19, 20, 34, 38, 15);
        BM(16, 23, 39, 39, 15);
        for (let a = 4; a < N; a += 9) span ? B(a, a, 17, 22, 32, 32, 13) : B(17, 22, a, a, 32, 32, 13); // rivet heads along the flange
      }
      if (f.pipes === "x") {
        pipeX(9, 35, 1.9, 14);
        pipeX(14, 36, 1.4, f.tint);
        pipeX(26, 36, 1.2, 13);
      } else if (f.pipes === "y") {
        pipeY(9, 35, 1.9, 14);
        pipeY(14, 36, 1.4, f.tint);
        pipeY(26, 36, 1.2, 13);
      }
      if (f.duct === "x" || f.duct === "y") {
        const D = (a0, a1, z0, z1, c, b0 = 0, b1 = T) =>
          f.duct === "x" ? B(b0, b1, a0, a1, z0, z1, c) : B(a0, a1, b0, b1, z0, z1, c);
        D(12, 27, 32, 38, 14);
        D(12, 27, 32, 32, 15);
        for (let b = 2; b < N; b += 10) D(11, 28, 31, 38, 15, b, b + 1); // ribs
        D(15, 24, 31, 31, 0, 16, 23); // a grille underneath
        for (let a = 16; a < 24; a += 2) D(a, a, 31, 31, 15, 16, 23);
      }
      // the floor: a raised hatch rim with a grip bar
      if (f.hatch) {
        B(10, 29, 10, 29, 0, 0, 14);
        B(12, 27, 12, 27, 0, 0, 255);
        B(17, 22, 18, 21, 1, 1, 13);
      }
    },
    DRS,
    true,
  );
  DRESS_M[key] = m;
  return m;
}
// work out what every open cell of a level carries
function dressLevel(L) {
  if (((L.ceil || 1) > 1 && !L.indoor) || L.nodress) return [];
  const { MW, MH, MAP } = L,
    out = [],
    sol = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || (MAP[y][x] !== "." && MAP[y][x] !== "D"),
    lampAt = new Set((L.LAMPS || []).map(l => (l.y | 0) * MW + (l.x | 0))),
    salt = (L.id || "").length * 7 + 3,
    H = (a, b, c) => hsh(a + salt * 31, b, c + salt);
  const nearProp = (x, y, dx, dy) =>
    (L.PROPS || []).some(
      p => Math.abs(p.x - (x + 0.5 + dx * 0.38)) < p.hx + 0.12 && Math.abs(p.y - (y + 0.5 + dy * 0.38)) < p.hy + 0.12,
    );
  for (let y = 0; y < MH; y++)
    for (let x = 0; x < MW; x++) {
      if (MAP[y][x] !== ".") continue;
      // doors, hatches, windows and screens stay clear: only plain wall carries anything, and nothing near a door
      const at = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH ? "#" : MAP[y][x]);
      if ([at(x, y - 1), at(x, y + 1), at(x - 1, y), at(x + 1, y)].includes("D")) continue;
      const plain = (x, y) => at(x, y) === "#";
      const f = { n: plain(x, y - 1), s: plain(x, y + 1), w: plain(x - 1, y), e: plain(x + 1, y) };
      // props standing against a wall hide that wall's pipes and skirting
      if (f.n && nearProp(x, y, 0, -1)) f.n = false;
      if (f.s && nearProp(x, y, 0, 1)) f.s = false;
      if (f.w && nearProp(x, y, -1, 0)) f.w = false;
      if (f.e && nearProp(x, y, 1, 0)) f.e = false;
      // runs: a whole stretch of wall carries pipes, or a conduit, decided per six cells so they line up
      for (const [s, along, line] of [
        ["n", x, y],
        ["s", x, y + 1],
        ["w", y, x + 50],
        ["e", y, x + 51],
      ]) {
        if (!f[s]) continue;
        const r = H(line, Math.floor(along / 6), 11);
        f[s + "p"] = r < 0.18;
        f[s + "c"] = r > 0.85;
        f[s + "l"] = along % 6 === 0 && H(line, along, 20) < 0.5;
      }
      f.cab = H(x >> 2, y >> 2, 12) < 0.5;
      f.valve = H(x, y, 13) < 0.2;
      f.glow = H(x, y, 14) < 0.35;
      f.tint = [7, 9, 2, 14][(H(x >> 3, y >> 3, 15) * 4) | 0];
      const corrX = sol(x, y - 1) && sol(x, y + 1),
        corrY = sol(x - 1, y) && sol(x + 1, y);
      if (!lampAt.has(y * MW + x)) {
        // corridors: beams across every other cell, pipes or a duct down the middle; rooms: a grid of beams
        if (corrX) {
          if (x % 5 === 0) f.beam = "y";
          const r = H(Math.floor(x / 8), y, 16);
          if (r < 0.2) f.pipes = "x";
          else if (r < 0.28) f.duct = "x";
        } else if (corrY) {
          if (y % 5 === 0) f.beam = "x";
          const r = H(x, Math.floor(y / 8), 16);
          if (r < 0.2) f.pipes = "y";
          else if (r < 0.28) f.duct = "y";
        } else {
          if (x % 6 === 0 && H(x, y >> 2, 17) < 0.5) f.beam = "y";
        }
      }
      if (!(f.n || f.s || f.w || f.e || f.beam || f.pipes || f.duct || f.hatch)) continue; // nothing to add here
      const key = JSON.stringify(f);
      out.push({ x: x + 0.5, y: y + 0.5, f, key, m: null });
    }
  return out;
}
// draw the dressing near the camera and in front of it
function drawDressing() {
  if (!CUR.dress) CUR.dress = dressLevel(CUR);
  const D = CUR.dress;
  for (let i = 0; i < D.length; i++) {
    const d = D[i],
      dx = d.x - CX,
      dy = d.y - CY;
    if (Math.abs(dx) + Math.abs(dy) > 11) continue;
    if (dx * DX + dy * DY < -0.9) continue; // behind you
    if (!d.m) d.m = dressModel(d.key, d.f);
    drawVox(d.m, d.x, d.y, 0, false, 0);
  }
}

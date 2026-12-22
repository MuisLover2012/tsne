// ===== Runner Seven, to stand next to =====
// Her model in space is SHIPS.runner (js/18p-cutspace.js). This is the same ship, same frame and colours, with what you see from a
// metre away. Boxes are `[x0, x1, y0, y1, z0, z1, colour, tag]` in the ship's own units (x forward, y right, z up; colours from 16 up
// glow), `scale` cells to a unit. Most of it is written here in a person's cells, in a hall where her middle is at `mid`, nose east,
// the gangway along y 13 to 14 with its floor at z 2, and turned into the ship's units by `put` (in the real hall, content/levels/
// berth-four.js, all of it is 12 further east and 1.6 higher). Two fits for the hall: her engine pods are
// 0.1 further out than in space (so the gangway passes), and her wings and pod pylons sit 0.14 higher (so they pass over your head).
// The hatch leaf is tagged "hatch" (`anim.hatch`: swing it open with pose.hatch, radians).
// `parts`: what can be shot off her (the names of SHIPS.runner.spots) and the tags of its boxes; a box tagged "stub:NAME" is only there
// once that part is gone (the yard draws her so with `torn`, js/13v-yard.js).
globalThis.NEAR_SHIPS = globalThis.NEAR_SHIPS || {};
(() => {
  const S = 3.75,
    MID = [24.7, 16.5, 3.1],
    boxes = [];
  // a box given in the hall's cells
  const put = (x0, x1, y0, y1, z0, z1, c, tag) => {
    const b = [x0 - MID[0], x1 - MID[0], y0 - MID[1], y1 - MID[1], z0 - MID[2], z1 - MID[2]].map(
      v => Math.round((v / S) * 1e4) / 1e4,
    );
    boxes.push(tag ? [...b, c, tag] : [...b, c]);
  };
  // and one, and its mirror across her middle
  const both = (x0, x1, y0, y1, z0, z1, c, tag) => {
    put(x0, x1, y0, y1, z0, z1, c, tag);
    put(x0, x1, 2 * MID[1] - y1, 2 * MID[1] - y0, z0, z1, c, tag);
  };
  // a fixed scatter, 0..1
  const rnd = (i, j) => {
    const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  // a skin of plates over a flat side that don't quite match: `axis` the way the side faces (1: along y, 2: along z), at `at`,
  // out toward `dir`; u runs forward over [a0, a1] and v over [b0, b1]. Gaps of dark between them, some proud, some sunk;
  // `skip(u0, u1, v0, v1)` leaves a hole
  const skin = (axis, at, dir, a0, a1, rows, wide, k, skip) => {
    for (let r = 0; r < rows.length - 1; r++) {
      let u = a0;
      for (let i = 0; u < a1 - 0.05; i++) {
        let u1 = u + wide * (0.6 + rnd(i + k, r) * 0.8);
        if (u1 > a1 - 0.4) u1 = a1;
        const v0 = rows[r] + 0.018,
          v1 = rows[r + 1] - 0.018,
          kind = rnd(i * 3 + k, r + 7),
          proud = 0.005 + rnd(i, r + k) * 0.055,
          c = kind < 0.09 ? 13 : kind > 0.8 ? 15 : 14,
          d0 = at + dir * proud,
          d1 = at - dir * 0.05;
        for (const [s0, s1, t0, t1] of skip ? skip(u + 0.018, u1 - 0.018, v0, v1) : [[u + 0.018, u1 - 0.018, v0, v1]])
          axis === 1
            ? put(s0, s1, Math.min(d0, d1), Math.max(d0, d1), t0, t1, c)
            : put(s0, s1, t0, t1, Math.min(d0, d1), Math.max(d0, d1), c);
        u = u1;
      }
    }
  };
  // rows of bolt heads: small proud studs along x at height z on a side facing along y
  const bolts = (x0, x1, step, y, z, dir, c = 13) => {
    for (let x = x0; x <= x1; x += step)
      put(x, x + 0.04, Math.min(y, y + dir * 0.035), Math.max(y, y + dir * 0.035), z, z + 0.04, c);
  };
  // a patch off some other ship, on a face that looks along `axis` (0: aft or fore, 1: a side, 2: up) at `at`, out toward `dir`:
  // [a0, a1] by [b0, b1] over the other two axes, a dark edge round it and a big rivet `v` wide at each corner
  const patch = (axis, at, dir, a0, a1, b0, b1, c, v = 0.14) => {
    const on = (u0, u1, w0, w1, t0, t1, col) => {
      const n = [at + dir * t0, at + dir * t1].sort((i, j) => i - j);
      const sides = [
        [u0, u1],
        [w0, w1],
      ];
      sides.splice(axis, 0, n);
      put(...sides.flat(), col);
    };
    on(a0 - 0.08, a1 + 0.08, b0 - 0.08, b1 + 0.08, 0, 0.022, 0);
    on(a0, a1, b0, b1, 0, 0.045, c);
    for (const u of [a0 + 0.06, a1 - 0.06 - v])
      for (const w of [b0 + 0.06, b1 - 0.06 - v]) on(u, u + v, w, w + v, 0.045, 0.08, c === 12 || c === 13 ? 15 : 13);
  };
  const HULL = { x0: 14.95, x1: 28.45, y0: 14.44, y1: 18.56, z0: 1.675, z1: 4.3 },
    LOCK = { x0: 18, x1: 19, y1: 17, z0: 1.96, z1: 3.1 }; // the hatch and the little room behind it
  const H = HULL;
  // ---- the hull's dark inside (what shows in the gaps), cut away round the lock ----
  const in_ = 0.06;
  put(H.x0 + 0.65, LOCK.x0, H.y0 + in_, H.y1 - in_, H.z0 + in_, H.z1 - in_, 0);
  put(LOCK.x1, H.x1 - in_, H.y0 + in_, H.y1 - in_, H.z0 + in_, H.z1 - in_, 0);
  put(LOCK.x0, LOCK.x1, H.y0 + in_, H.y1 - in_, H.z0 + in_, LOCK.z0, 0); // under the lock's floor
  put(LOCK.x0, LOCK.x1, H.y0 + in_, H.y1 - in_, LOCK.z1, H.z1 - in_, 15); // its roof
  put(LOCK.x0, LOCK.x1, LOCK.y1, H.y1 - in_, LOCK.z0, LOCK.z1, 15); // its back wall
  // inside the lock: a ribbed wall either side, a grab bar, one small lamp
  for (let y = 14.8; y < 16.9; y += 0.55) {
    put(LOCK.x0, LOCK.x0 + 0.05, y, y + 0.12, 2, LOCK.z1, 14);
    put(LOCK.x1 - 0.05, LOCK.x1, y, y + 0.12, 2, LOCK.z1, 14);
  }
  put(18.2, 18.8, 16.9, 16.98, 2.45, 2.5, 13);
  put(18.4, 18.6, 16.95, 17, 2.82, 2.9, 20);
  // ---- her plates: the north side (the one you walk along) finely, the others coarser ----
  const cut = (u0, u1, v0, v1) => {
    // the hatch's mouth
    if (u1 <= LOCK.x0 || u0 >= LOCK.x1 || v0 >= LOCK.z1) return [[u0, u1, v0, v1]];
    const out = [];
    if (u0 < LOCK.x0) out.push([u0, LOCK.x0, v0, v1]);
    if (u1 > LOCK.x1) out.push([LOCK.x1, u1, v0, v1]);
    if (v1 > LOCK.z1) out.push([Math.max(u0, LOCK.x0), Math.min(u1, LOCK.x1), LOCK.z1, v1]);
    return out;
  };
  skin(1, H.y0, -1, H.x0, H.x1, [H.z0, 2.02, 2.62, 3.4, 3.95, H.z1], 1.7, 1, cut);
  skin(1, H.y1, 1, H.x0, H.x1, [H.z0, 2.5, 3.45, H.z1], 6, 2);
  skin(2, H.z1, 1, H.x0, H.x1, [H.y0, 15.4], 2.6, 3); // (the spine covers the middle)
  skin(2, H.z1, 1, H.x0, H.x1, [17.6, H.y1], 3.4, 4);
  // her belly and her pods': one plate each, seen only from under (on their deck)
  put(H.x0, H.x1, H.y0, H.y1, H.z0 - 0.02, H.z0 + 0.06, 15);
  // her stern face, round the middle drive
  skin(1, H.y0 + 0.02, -1, H.x0, H.x0 + 0.05, [H.z0, 2.6, 3.5, H.z1], 1, 5);
  for (const [y0, y1] of [
    [14.46, 15.34],
    [17.66, 18.54],
  ]) {
    put(14.9, 15.02, y0, y1, 1.7, 2.72, 14);
    put(14.92, 15.02, y0, y1, 2.76, 4.28, 15);
  }
  put(14.9, 15.02, 15.4, 17.6, 3.85, 4.28, 14);
  // the step down to her nose, and the nose
  for (const [x0, x1, y0, y1, z0, z1, k] of [
    [28.45, 33.7, 14.93, 18.07, 1.98, 4, 11],
    [33.7, 37.08, 15.6, 17.4, 2.35, 3.55, 17],
  ]) {
    put(x0, x1 - 0.05, y0 + 0.05, y1 - 0.05, z0 + 0.05, z1 - 0.05, 0);
    skin(1, y0, -1, x0, x1, [z0, (z0 + z1) / 2, z1], 2.4, k);
    skin(1, y1, 1, x0, x1, [z0, (z0 + z1) / 2, z1], 3, k + 1);
    skin(2, z1, 1, x0, x1, [y0, MID[1], y1], 2.4, k + 2);
  }
  put(37.08, 38, 16.28, 16.72, 2.72, 3.03, 15);
  // the cockpit: a heavy frame round dark blue glass; through it the back of the seat and the console's teal glow, reflections across
  put(28.45, 32.2, 15.36, 17.64, 4, 4.32, 14); // the sill it stands on
  put(27, 32.2, 15.45, 17.55, 4.32, 4.66, 9); // the glass, stepped like a bubble, the windscreen falling to the nose
  put(27.2, 31.4, 15.5, 17.5, 4.66, 5.02, 9);
  put(31.4, 31.85, 15.55, 17.45, 4.66, 4.86, 10);
  for (const [x0, x1, z0, z1, c] of [
    [28.0, 28.55, 4.36, 4.82, 0], // the seat, and its headrest
    [28.1, 28.42, 4.82, 4.98, 0],
    [28.55, 28.85, 4.36, 4.5, 15],
    [29.95, 31.2, 4.36, 4.6, 0], // the console
    [30.0, 30.55, 4.62, 4.74, 23],
    [30.65, 31.15, 4.62, 4.74, 23],
    [30.3, 30.95, 4.8, 4.86, 23],
  ])
    put(x0, x1, c === 23 ? 15.41 : 15.425, 15.5, z0, z1, c);
  for (const [x, z, n, c] of [
    [27.45, 4.5, 4, 11],
    [29.75, 4.44, 5, 12],
  ])
    for (let i = 0; i < n; i++) put(x + i * 0.16, x + i * 0.16 + 0.18, 15.4, 15.5, z + i * 0.1, z + i * 0.1 + 0.05, c); // reflections
  put(28.3, 29.1, 15.8, 16.1, 5.02, 5.035, 11); // and on the roof
  put(29.7, 30.9, 16.6, 16.8, 5.02, 5.035, 10);
  for (const x of [26.76, 29.28, 31.3]) {
    both(x, x + 0.22, 15.34, 15.5, 4.22, 5.04, 14); // three hoops
    put(x, x + 0.22, 15.34, 17.66, 5.02, 5.14, 13);
  }
  put(32.15, 32.3, 15.38, 17.62, 4.3, 4.7, 13);
  put(27, 31.4, 16.45, 16.55, 5.04, 5.11, 14);
  both(26.8, 32.3, 15.34, 15.5, 4.22, 4.4, 13);
  // the spine along her back, the keel under her
  for (let x = 16.1, i = 0; x < 26.7; i++) {
    const x1 = Math.min(26.7, x + 1.5 + rnd(i, 31));
    put(x, x1 - 0.05, 15.4, 17.6, 4.3, 4.82 + rnd(i, 32) * 0.1, i % 3 === 1 ? 15 : 14);
    x = x1;
  }
  put(17.95, 27.7, 15.4, 17.6, 1.22, 1.68, 15);
  // the tall fin, in three leaves of plate with their ribs, a red light at its head; the whip aerial
  for (const [x0, x1, z0, z1] of [
    [15.3, 19.8, 4.9, 5.7],
    [15.3, 19.4, 5.74, 6.6],
    [15.3, 19, 6.64, 7.38],
  ]) {
    put(x0, x1, 16.34, 16.66, z0, z1, 14);
    put(x0 + 0.6, x0 + 0.75, 16.3, 16.7, z0, z1, 15);
    put(x1 - 0.18, x1, 16.3, 16.7, z0, z1, 13);
  }
  put(15.3, 19, 16.36, 16.64, 5.68, 6.66, 0);
  for (const [y0, y1, dir] of [
    [16.29, 16.34, 1],
    [16.66, 16.71, -1],
  ]) {
    put(16.6, 18.1, y0, y1, 6.55, 6.78, 12);
    for (let i = 0; i < 5; i++) {
      const x = (dir > 0 ? 16.6 : 17.7) + dir * i * 0.17; // (read from either side: the stem goes down toward the middle)
      put(x, x + 0.34, y0, y1, 6.33 - i * 0.22, 6.55 - i * 0.22, 12);
    }
  }
  put(18.9, 19.6, 16.28, 16.72, 7.2, 7.55, 19, "blink");
  put(24.7, 24.88, 16.97, 17.15, 4.8, 6.66, 15);
  // ---- the drives: round bells, three stepped rings that narrow inward, a cold pilot light deep in each ----
  // one ring of eight sides round (cy, cz), `r` out and `t` thick (0.13 r or more), from x0 to x1; `gap` [j, k]: the slanted side
  // toward that corner is missing; `c` a colour, or a colour for each of the eight sides: (j, k) => colour, j across and k up (-1, 0, 1)
  const ring = (x0, x1, cy, cz, r, t, c, gap) => {
    const tone = typeof c === "function" ? c : () => c;
    const s = r * 0.5;
    for (const k of [-1, 1]) {
      put(x0, x1, cy - s, cy + s, cz + (k < 0 ? -r : r - t), cz + (k < 0 ? t - r : r), tone(0, k));
      put(x0, x1, cy + (k < 0 ? -r : r - t), cy + (k < 0 ? t - r : r), cz - s, cz + s, tone(k, 0));
    }
    // the slanted sides: two boxes each, mirrored into the four corners
    for (const j of [-1, 1])
      for (const k of [-1, 1])
        if (!gap || j !== gap[0] || k !== gap[1])
          for (const [u0, u1, v0, v1] of [
            [0.48, 0.72, 0.7, 0.9],
            [0.7, 0.9, 0.48, 0.72],
          ])
            put(x0, x1, cy + Math.min(j * u0, j * u1) * r, cy + Math.max(j * u0, j * u1) * r, cz + Math.min(k * v0, k * v1) * r, cz + Math.max(k * v0, k * v1) * r, tone(j, k)); // prettier-ignore
  };
  // a drive with its mouth at x, round (cy, cz): a burnt and chipped lip, rings stepping in and back with a rib down each
  // side, the black throat, the cold pilot light a long way in; `gap` [j, k]: a plate is gone from that corner and its ribs show
  const bell = (x, cy, cz, r, gap) => {
    const burn = (j, k) => [14, 13, 13, 13, 0, 13, 13, 13, 14][(k + 1) * 3 + j + 1]; // worn steel, darker at two corners
    ring(x, x + 0.26, cy, cz, r, r * 0.16, burn, gap); // the lip
    for (const [u, v, c] of [
      [0.3, 0.87, 0], // bites out of the edge, raw rust where it flaked
      [-1, 0.14, 0],
      [-0.2, -0.95, 3],
    ])
      put(x - 0.015, x, cy + u * r, cy + (u + 0.12) * r, cz + v * r, cz + (v + 0.12) * r, c);
    ring(x + 0.24, x + 0.62, cy, cz, r * 0.86, r * 0.15, 1, gap); // heat-stained brown
    ring(x + 0.58, x + 0.95, cy, cz, r * 0.73, r * 0.14, 15);
    ring(x + 0.9, x + 1.3, cy, cz, r * 0.6, r * 0.13, 8);
    ring(x + 0.26, x + 1.6, cy, cz, r * 0.95, r * 0.13, 15, gap); // the casing, back into the pod
    for (const [u, v] of [
      [1, 0.45],
      [0.45, 1],
      [0.78, 0.78],
    ])
      put(x + 1.28, x + 1.36, cy - u * r * 0.5, cy + u * r * 0.5, cz - v * r * 0.5, cz + v * r * 0.5, 0);
    // the ribs, stepping down the throat
    for (const [j, k] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ])
      for (const [d0, d1, out] of [
        [0.27, 0.6, 0.73],
        [0.6, 0.93, 0.6],
        [0.93, 1.28, 0.46],
      ]) {
        const u = j * r * (out - 0.04),
          v = k * r * (out - 0.04);
        put(x + d0, x + d1, cy + u - (j ? 0.05 : 0.035), cy + u + (j ? 0.05 : 0.035), cz + v - (k ? 0.05 : 0.035), cz + v + (k ? 0.05 : 0.035), 13); // prettier-ignore
      }
    ring(x + 1.2, x + 1.27, cy, cz, r * 0.33, r * 0.09, 23); // the cold pilot light, a long way in
    put(x + 1.22, x + 1.27, cy - 0.06, cy + 0.06, cz - 0.06, cz + 0.06, 26);
    if (!gap) return;
    const [j, k] = gap;
    for (const [u, v] of [
      [0.45, 0.82],
      [0.66, 0.66],
      [0.82, 0.45],
    ])
      put(x + 0.04, x + 1.85, cy + j * u * r - 0.05, cy + j * u * r + 0.05, cz + k * v * r - 0.05, cz + k * v * r + 0.05, 13); // prettier-ignore
  };
  // two struts from a drive's lip, on the slant, back up to the hull behind it
  const rods = (x, cy, cz, r) => {
    for (const j of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const y = cy + j * (r * 0.8 + i * 0.07),
          z = cz + r * 0.7 + i * 0.11;
        put(x + 0.14 + i * 0.36, x + 0.54 + i * 0.36, y - 0.05, y + 0.05, z - 0.05, z + 0.05, i ? 14 : 13);
      }
    }
  };
  bell(14.1, 16.5, 2.99, 1.04);
  rods(14.1, 16.5, 2.99, 1.04);
  // a tail lamp red and one white, and a feed pipe looping into the middle drive
  put(14.86, 14.9, 15.5, 15.68, 4.02, 4.16, 18, "blink");
  put(14.86, 14.9, 17.34, 17.5, 4.02, 4.16, 28);
  put(14.6, 14.72, 15.2, 15.32, 2.2, 3.9, 13);
  put(14.6, 15, 15.2, 15.32, 3.9, 4.02, 13);
  put(14.6, 14.72, 15.2, 15.6, 2.1, 2.2, 13);
  // the stern's north quarter, close at the gangway's start: plates of two tones round a seam, a louvre, a small hatch with its
  // handle over a worn step, a drain pipe and the stain under it, a pale corner
  for (const [y0, y1, z0, z1, c, d = 0.02] of [
    [14.5, 15.3, 2.78, 2.98, 13],
    [14.5, 14.86, 3.72, 4.22, 14],
    [14.9, 15.3, 3.72, 4.22, 13],
    [14.5, 15.3, 2.72, 2.76, 0, 0.025],
    [14.56, 15.14, 2.04, 2.68, 0, 0.012], // the hatch: its dark gap, the lid proud of it
    [14.59, 15.11, 2.07, 2.65, 13, 0.035],
    [14.66, 14.9, 2.36, 2.41, 4, 0.08], // the handle
    [15.09, 15.13, 2.12, 2.24, 0, 0.05], // hinges
    [15.09, 15.13, 2.48, 2.6, 0, 0.05],
    [15.2, 15.29, 2.9, 4.28, 14, 0.1], // the pipe, its clip and the run under its mouth
    [15.18, 15.31, 3.4, 3.48, 13, 0.12],
    [15.21, 15.28, 2.1, 2.9, 1, 0.008],
    [15.23, 15.26, 1.75, 2.1, 1, 0.008],
    [14.56, 15.14, 1.86, 1.93, 14, 0.16], // the step, worn bright in the middle
    [14.68, 15.0, 1.93, 1.945, 12, 0.14],
  ])
    put(14.9 - d, 14.9, y0, y1, z0, z1, c);
  put(14.87, 14.9, 14.6, 15.14, 3.04, 3.62, 0);
  for (const z of [3.1, 3.28, 3.46]) put(14.84, 14.87, 14.63, 15.11, z, z + 0.09, 13);
  put(14.86, 14.92, 14.42, 14.48, 1.7, 4.28, 13);
  // her number on the stern plate, pale stencil
  for (const [y, z, w, h] of [
    [15.6, 4.18, 0.22, 0.05],
    [15.6, 3.94, 0.05, 0.24],
    [15.9, 3.94, 0.05, 0.29],
    [16.02, 3.94, 0.05, 0.29],
    [16.2, 4.04, 0.2, 0.05],
  ])
    put(14.88, 14.9, y, y + w, z, z + h, 12);
  // ---- the engine pods on their pylons ----
  const P = { x0: 13.45, x1: 21.7, y0: 10.31, y1: 12.94, z0: 1.675, z1: 3.9 };
  // all boxes made since the n-th are this part's
  const tag = (n, name) => boxes.slice(n).forEach(b => (b[7] = b[7] || name));
  for (const [y0, y1, out, k] of [
    [P.y0, P.y1, -1, 41],
    [2 * MID[1] - P.y1, 2 * MID[1] - P.y0, 1, 61],
  ]) {
    const n = boxes.length;
    put(P.x0 + 1.35, P.x1, y0 + 0.06, y1 - 0.06, P.z0 + 0.06, P.z1 - 0.06, 0);
    skin(1, y0, -1, P.x0 + 0.55, P.x1, [P.z0, 2.35, 3.25, P.z1], out < 0 ? 2.2 : 1.7, k);
    skin(1, y1, 1, P.x0 + 0.55, P.x1, [P.z0, 2.35, 3.25, P.z1], out < 0 ? 1.7 : 5, k + 2);
    skin(2, P.z1, 1, P.x0 + 0.55, P.x1, [y0, y0 + 0.9, y1 - 0.9, y1], 2.6, k + 4);
    put(P.x0 + 0.55, P.x1, y0, y1, P.z0 - 0.02, P.z0 + 0.06, 15);
    // the intake's dark mouth and its lip, the drive's collar, an orange saddle worn through
    put(21.7, 22.4, y0 + 0.26, y1 - 0.26, 1.95, 3.62, 0);
    for (const [a, b, c, d] of [
      [y0 + 0.1, y1 - 0.1, 3.62, 3.8],
      [y0 + 0.1, y1 - 0.1, 1.8, 1.95],
      [y0 + 0.1, y0 + 0.26, 1.95, 3.62],
      [y1 - 0.26, y1 - 0.1, 1.95, 3.62],
    ])
      put(21.7, 22.5, a, b, c, d, 13);
    for (let y = y0 + 0.6; y < y1 - 0.4; y += 0.48) put(22.38, 22.45, y, y + 0.08, 1.95, 3.62, 15);
    put(14.2, 14.95, y0 - 0.09, y1 + 0.09, 3.84, 4.02, 15); // the collar, round her drive
    put(14.2, 14.95, y0 - 0.09, y1 + 0.09, 1.57, 1.75, 14);
    put(14.2, 14.95, y0 - 0.09, y0 + 0.08, 1.75, 3.84, 14);
    put(14.2, 14.95, y1 - 0.08, y1 + 0.09, 1.75, 3.84, 14);
    put(17.4, 18.6, y0 - 0.02, y1 + 0.02, 3.9, 4.02, 3);
    bell(13, (y0 + y1) / 2, 2.8, 1.17, out < 0 && [1, 1]);
    // the fuel pipe off her drive: out of the collar below, along and into the casing
    put(13.5, 14.2, y1 - 0.34, y1 - 0.24, 1.6, 1.7, 3);
    put(13.5, 13.6, y1 - 0.34, y1 - 0.24, 1.7, 2.06, 3);
    rods(13, (y0 + y1) / 2, 2.8, 1.17);
    // soot behind the drive
    put(14.96, 15.9, y0 - 0.065, y0 - 0.05, 2.1, 3.5, 0);
    put(14.96, 16.3, y0 + 0.4, y1 - 0.5, 3.955, 3.965, 0);
    tag(n, out < 0 ? "podN" : "podS");
  }
  // ---- the pylons and the wings, over your head ----
  both(16.45, 20.2, 12.9, 14.46, 3.34, 3.78, 15);
  both(16.9, 17.3, 12.9, 14.46, 3.28, 3.84, 14);
  both(19.3, 19.7, 12.9, 14.46, 3.28, 3.84, 14);
  both(20.2, 25.8, 12, 14.46, 3.27, 3.76, 14); // the wing root
  for (let x = 20.6; x < 25.6; x += 1.15) both(x, x + 0.16, 12.04, 14.42, 3.2, 3.28, 15); // its ribs, from under
  both(17.57, 20.2, 12, 12.9, 3.3, 3.72, 14);
  both(16.6, 23.4, 9.37, 12, 3.37, 3.74, 14);
  for (let x = 17.4; x < 23; x += 1.4) put(x, x + 0.14, 9.4, 11.96, 3.31, 3.37, 15);
  both(15.7, 20.95, 6.94, 9.37, 3.42, 3.71, 14);
  both(19.45, 21.3, 7.85, 12, 3.74, 3.82, 3);
  both(20.95, 21.15, 6.94, 9.4, 3.4, 3.73, 13);
  put(20.2, 20.95, 6.68, 6.94, 3.45, 3.68, 18, "blink");
  put(20.2, 20.95, 26.06, 26.32, 3.45, 3.68, 22, "blink");
  // the guns, slung under the wings
  const guns = boxes.length;
  both(22.45, 28.45, 12.06, 12.94, 2.18, 2.8, 15);
  both(23.4, 24, 12.3, 12.7, 2.78, 3.28, 14);
  both(26.6, 27.1, 12.3, 12.7, 2.78, 3.28, 14);
  both(28.45, 31.45, 12.3, 12.62, 2.35, 2.61, 14);
  both(31.2, 31.45, 12.24, 12.68, 2.3, 2.66, 0);
  for (const b of boxes.slice(guns)) b[7] = b[2] < 0 ? "gunN" : "gunS";
  // the blocks on her back over the drives
  both(16.45, 18.7, 17.63, 18.4, 4.3, 4.68, 15);
  // the orange band along her flanks, worn through
  for (const [x0, x1] of [
    [15.7, 16.9],
    [19.75, 21.9],
    [22.3, 23.2],
    [23.9, 28.1],
  ]) {
    put(x0, x1, 14.365, 14.4, 2.93, 3.3, 3);
    put(x0 + 0.1, x1 - 0.3, 18.6, 18.64, 2.93, 3.3, 3);
  }
  // ---- what you see from a metre off: the north side of her hull ----
  const F = H.y0 - 0.062; // just proud of the plates
  bolts(15.2, 17.4, 1.48, F, 2.08, -1);
  bolts(19.9, 27.9, 2.6, F, 2.08, -1);
  bolts(15.3, 28, 3.1, F, 3.46, -1);
  bolts(20.4, 24.5, 2, F, 2.68, -1, 14);
  // weld seams gone to rust, and runs of it under them
  for (const [x, z0, z1] of [
    [16.35, 1.72, 4.25],
    [21.15, 1.72, 2.6],
    [25.4, 2.65, 4.25],
  ])
    put(x, x + 0.035, F - 0.012, F, z0, z1, 1);
  for (const [x, z0, z1] of [
    [15.6, 1.8, 2.45],
    [20.7, 2.1, 2.92],
    [22.45, 1.75, 2.9],
    [26.2, 2.3, 3.38],
  ])
    put(x, x + 0.06, F - 0.008, F, z0, z1, 1);
  // a vent with slats, forward of the hatch
  put(21.5, 22.8, F - 0.02, F, 2.35, 3.05, 0);
  for (let z = 2.42; z < 3; z += 0.14) put(21.56, 22.74, F - 0.07, F - 0.02, z, z + 0.055, 13);
  put(21.44, 21.52, F - 0.08, F, 2.3, 3.1, 15);
  put(22.78, 22.86, F - 0.08, F, 2.3, 3.1, 15);
  // an access hatch hanging open, its cables looping out
  put(16.55, 17.45, F - 0.02, F, 2.15, 2.85, 0);
  put(16.55, 17.45, F - 0.12, F - 0.06, 1.55, 2.14, 14); // the lid, hung from its lower edge
  put(16.62, 17.38, F - 0.135, F - 0.12, 1.62, 2.06, 15);
  put(16.7, 16.78, F - 0.07, F - 0.02, 2.2, 2.75, 13);
  for (const [x, y, z, x1, y1, z1, c] of [
    [16.9, F - 0.1, 2.3, 16.96, F - 0.02, 2.72, 2],
    [16.9, F - 0.16, 2.3, 17.24, F - 0.1, 2.36, 2],
    [17.18, F - 0.16, 1.9, 17.24, F - 0.1, 2.3, 2],
    [17.05, F - 0.08, 2.0, 17.11, F - 0.02, 2.6, 4],
    [17.05, F - 0.2, 2.0, 17.11, F - 0.08, 2.06, 4],
    [17.3, F - 0.06, 2.45, 17.36, F, 2.8, 15],
  ])
    put(x, x1, y, y1, z, z1, c);
  // hoses from the gangway up into her side
  for (const [x, c] of [
    [15.55, 15],
    [15.85, 0],
  ]) {
    put(x, x + 0.13, 13.96, 14.12, 1.6, 2.04, c);
    put(x, x + 0.13, 14.06, 14.26, 2.0, 2.18, c);
    put(x, x + 0.13, 14.2, 14.36, 2.14, 2.6, c);
    put(x - 0.03, x + 0.16, 14.22, F, 2.55, 2.78, 13); // the coupling
  }
  // ---- the hatch: a yellow frame, its hazard flanks, a grab rail, the leaf with its wheel and port ----
  const Y = 4;
  for (const [x0, x1, z0, z1] of [
    [17.74, 18.02, 1.98, 2.34], // (a hair into the opening: the wall of a level it is built into ends right there)
    [17.74, 18.02, 2.36, 2.9],
    [17.74, 18.02, 2.92, 3.3],
    [18.98, 19.26, 1.98, 2.62],
    [18.98, 19.26, 2.64, 3.3],
    [18, 18.55, 3.09, 3.3],
    [18.57, 19, 3.09, 3.3],
  ])
    put(x0, x1, 14.3, 14.5, z0, z1, Y);
  put(17.74, 17.9, 14.29, 14.3, 2.36, 2.5, 14);
  put(19.12, 19.26, 14.29, 14.3, 3.02, 3.14, 15);
  for (const x of [17.79, 19.11]) for (let z = 2.14; z < 3.2; z += 0.48) put(x + 0.03, x + 0.07, 14.28, 14.3, z, z + 0.035, 15); // its bolts
  put(17.74, 19.26, 14.28, 14.5, 1.9, 1.98, 13); // the sill
  for (const x0 of [17.1, 19.62])
    for (let i = 0; i < 5; i++)
      put(x0 + (i % 2) * 0.06, x0 + 0.3 + (i % 2) * 0.06, F - 0.015, F, 1.98 + i * 0.26, 2.1 + i * 0.26, i === 3 ? 14 : Y);
  put(18.3, 18.7, 14.27, 14.3, 3.17, 3.23, 20); // the little amber light over it
  // the grab rail
  put(17.5, 17.57, 14.2, 14.27, 2.3, 3.15, 13);
  for (const z of [2.3, 3.08]) put(17.5, 17.57, 14.2, F + 0.02, z, z + 0.07, 14);
  // the leaf (tagged: it swings out on its forward edge)
  const H_ = "hatch";
  put(18.01, 18.99, 14.4, 14.5, 1.99, 3.09, 15, H_);
  for (const z of [2.08, 2.92]) put(18.06, 18.94, 14.385, 14.4, z, z + 0.06, 13, H_);
  put(18.34, 18.66, 14.375, 14.4, 2.66, 2.88, 13, H_); // the port's rim
  put(18.38, 18.62, 14.36, 14.375, 2.7, 2.84, 0, H_);
  // the wheel: a ring with its corners cut, two spokes
  for (const [dx, dz, w, h] of [
    [-0.09, 0.13, 0.18, 0.035],
    [-0.09, -0.165, 0.18, 0.035],
    [0.13, -0.09, 0.035, 0.18],
    [-0.165, -0.09, 0.035, 0.18],
  ]) {
    put(18.5 + dx, 18.5 + dx + w, 14.3, 14.34, 2.34 + dz, 2.34 + dz + h, 13, H_);
  }
  for (const u of [-0.135, 0.085])
    for (const v of [-0.135, 0.085]) put(18.5 + u, 18.55 + u, 14.3, 14.34, 2.34 + v, 2.39 + v, 13, H_);
  put(18.37, 18.63, 14.31, 14.33, 2.328, 2.352, 14, H_);
  put(18.488, 18.512, 14.31, 14.33, 2.21, 2.47, 14, H_);
  put(18.46, 18.54, 14.34, 14.4, 2.32, 2.4, 15, H_);
  // a hand-painted 7 beside it (read from the north: its right hand is the lower x)
  put(19.32, 19.56, F - 0.022, F - 0.015, 2.86, 2.91, 12);
  for (let i = 0; i < 6; i++)
    put(19.34 + i * 0.026, 19.39 + i * 0.026, F - 0.022, F - 0.015, 2.8 - i * 0.055, 2.86 - i * 0.055, 12);
  // ---- the pods' inner sides, at your left shoulder on the gangway ----
  const Q = P.y1 + 0.062,
    side = boxes.length;
  bolts(15.2, 21.4, 1.68, Q, 2.3, 1);
  bolts(15.4, 21.4, 2.32, Q, 3.28, 1);
  put(17.9, 18.95, Q, Q + 0.015, 2.5, 3.1, 0); // a vent
  for (let z = 2.57; z < 3.05; z += 0.13) put(17.96, 18.89, Q + 0.015, Q + 0.055, z, z + 0.05, 13);
  put(15.6, 16.5, Q, Q + 0.03, 2.42, 3.02, 13); // a newer plate
  for (const u of [15.65, 16.4]) for (const v of [2.47, 2.92]) put(u, u + 0.05, Q + 0.03, Q + 0.055, v, v + 0.05, 14);
  put(19.6, 20.9, Q, Q + 0.012, 2.6, 2.95, 3); // what is left of the band
  put(20.15, 20.35, Q + 0.012, Q + 0.016, 2.6, 2.95, 14);
  put(16.85, 16.89, Q, Q + 0.014, 1.72, 3.85, 1); // a rusty seam
  put(19.25, 19.31, Q, Q + 0.008, 1.8, 2.65, 1);
  put(14.96, 17.3, Q, Q + 0.006, 2.95, 3.55, 0); // soot off the drive
  // a pipe clipped along its belly edge
  put(15, 21.5, Q + 0.02, Q + 0.1, 2.02, 2.1, 15);
  for (let x = 15.5; x < 21.5; x += 1.3) put(x, x + 0.1, Q, Q + 0.12, 2, 2.12, 13);
  // stiffeners up its side and a feed pipe along the top
  for (const x of [15.95, 17.6, 19.4]) put(x, x + 0.11, Q, Q + 0.05, 1.7, 3.88, x > 17 && x < 18 ? 13 : 15);
  put(15, 19.6, Q + 0.05, Q + 0.13, 3.46, 3.56, 14);
  put(14.96, 15.9, Q, Q + 0.008, 3.62, 3.86, 4); // a worn warning flash
  // the drive collar's flank, right at your shoulder where the gangway starts: a seam, bolts round its rims, a data plate
  const C = P.y1 + 0.09;
  put(14.5, 14.54, C, C + 0.008, 1.75, 3.84, 0);
  for (const z of [2.2, 3.1]) bolts(14.3, 14.9, 0.45, C, z, 1);
  put(14.6, 14.86, C, C + 0.02, 2.48, 2.8, 13);
  put(14.22, 14.45, C, C + 0.03, 2.35, 2.95, 15);
  // and its lower plate darker, under a seam
  put(14.2, 14.95, C, C + 0.012, 1.78, 2.28, 15);
  put(14.2, 14.95, C, C + 0.016, 3.34, 3.38, 0);
  tag(side, "podN");
  // ---- what is left on her where the north engine and the north gun were torn off: the pylon's end burnt black, bent ribs,
  // pipes cut short, cables and a flap of her own skin hanging, the skin round the hole scorched. It hangs over the way out of her
  // hatch (x 18 to 19): over there nothing comes lower than the pylon itself, the long pieces hang to both sides ----
  const torn = boxes.length;
  // a line of boxes `w` thick from point to point, straight along one axis at a time: a rib, a pipe, a cable
  const line = (w, c, ...at) => {
    for (let i = 1; i < at.length; i++) {
      const p = at[i - 1],
        q = at[i];
      put(...[0, 1, 2].flatMap(a => [Math.min(p[a], q[a]) - w / 2, Math.max(p[a], q[a]) + w / 2]), c);
    }
  };
  put(16.5, 20.15, 12.84, 12.92, 3.26, 3.86, 0); // the end of the pylon, black
  for (const [x, y, z] of [
    [16.6, 12.15, 3.05],
    [17.3, 11.95, 3.82],
    [18.15, 12.35, 3.46],
    [19.05, 11.85, 3.84],
    [20.0, 12.3, 2.95],
  ])
    line(0.12, 14, [x, 12.9, 3.65], [x, y, 3.65], [x, y, z]); // a rib, torn out and bent
  for (const [x, z, y, c] of [
    [16.95, 3.42, 12.25, 3],
    [17.75, 3.4, 12.5, 7],
    [18.6, 3.52, 12.2, 13],
    [19.45, 3.4, 12.45, 4],
  ]) {
    line(0.16, c, [x, 12.9, z], [x, y, z]); // a pipe, cut short
    put(x - 0.05, x + 0.05, y - 0.1, y - 0.08, z - 0.05, z + 0.05, 0);
  }
  line(0.08, 2, [16.35, 13.2, 3.6], [16.35, 12.6, 3.6], [16.35, 12.6, 2.35], [16.1, 12.6, 2.35], [16.1, 12.6, 1.5]); // cables, hanging
  line(0.07, 13, [16.75, 12.9, 3.6], [16.75, 12.7, 3.6], [16.75, 12.7, 2.2]);
  line(0.06, 15, [20.35, 13.2, 3.6], [20.35, 12.4, 3.6], [20.35, 12.4, 2.05], [20.6, 12.4, 2.05], [20.6, 12.4, 1.7]);
  for (const [x0, x1, z0, z1, c] of [
    [20.75, 21.65, 2.7, 3.3, 14], // a flap of the pod's own skin, hanging by a corner
    [21.0, 21.9, 2.15, 2.7, 14],
    [21.3, 22.05, 1.75, 2.15, 15],
    [21.05, 21.8, 2.42, 2.62, 3],
  ])
    put(x0, x1, c === 3 ? 12.02 : 12.05, c === 3 ? 12.11 : 12.12, z0, z1, c);
  line(0.1, 15, [20.1, 12.9, 3.7], [21.2, 12.9, 3.7], [21.2, 12.09, 3.7], [21.2, 12.09, 3.25]); // what the flap hangs by
  // scorched skin round the hole, burnt through the orange band, raw rust at its ragged rim
  for (const [x0, x1, z0, z1, c] of [
    [16.45, 17.25, 2.55, 4.2, 0],
    [17.25, 17.72, 3.05, 3.95, 0],
    [17.7, 19.3, 3.36, 3.8, 0],
    [19.3, 20.35, 2.4, 4.05, 0],
    [16.2, 16.45, 2.9, 3.7, 1],
    [20.35, 20.7, 2.7, 3.6, 1],
    [19.55, 20.1, 2.15, 2.4, 1],
  ])
    put(x0, x1, H.y0 - 0.1, H.y0 - 0.09, z0, z1, c);
  tag(torn, "stub:engineR");
  const spar = boxes.length;
  put(22.6, 25.8, 11.95, 13.0, 3.22, 3.27, 0); // the wing's underside, burnt
  line(0.22, 14, [23.65, 12.5, 3.25], [23.65, 12.5, 2.7], [24.2, 12.5, 2.7]); // the mounts, wrenched
  line(0.22, 14, [25.6, 12.5, 3.25], [25.6, 12.5, 2.95], [25.6, 12.05, 2.95], [25.6, 12.05, 2.4]);
  line(0.07, 2, [24.6, 12.4, 3.25], [24.6, 12.4, 2.0], [25.1, 12.4, 2.0], [25.1, 12.4, 1.6]);
  line(0.07, 13, [25.7, 12.6, 3.25], [25.7, 12.6, 2.35]);
  line(0.14, 4, [24.2, 12.5, 2.7], [24.2, 12.5, 2.2], [24.45, 12.5, 2.2], [24.45, 12.5, 1.45]); // the feed belt
  tag(spar, "stub:gunR");
  // ---- her patches: plates that don't belong together, where the balcony, the catwalk and the gangway look ----
  // the hull's back and the spine
  patch(2, 4.36, 1, 20.8, 23.4, 14.55, 15.3, 13);
  patch(2, 4.9, 1, 22.2, 24.6, 15.55, 17.45, 7);
  patch(2, 4.9, 1, 16.9, 18.4, 15.6, 16.9, 12);
  // the wings: mustard to port, another owner's stripes and a red one to starboard
  patch(2, 3.71, 1, 16.0, 18.9, 7.2, 9.2, 4);
  patch(2, 3.71, 1, 16.2, 19.4, 23.85, 25.85, 9);
  for (const x of [16.6, 17.55, 18.5]) put(x, x + 0.4, 23.9, 25.8, 3.755, 3.765, 12);
  patch(2, 3.76, 1, 20.4, 23.4, 19.0, 20.8, 2);
  // the north flank, over the gangway, and one on her stern
  patch(1, H.y0 - 0.06, -1, 20.05, 21.0, 2.1, 2.75, 13, 0.07);
  patch(1, H.y0 - 0.06, -1, 24.1, 26.2, 3.45, 4.15, 2, 0.1);
  patch(1, H.y0 - 0.06, -1, 16.3, 17.7, 3.45, 4.15, 7, 0.1);
  patch(1, H.y0 - 0.06, -1, 26.4, 27.8, 2.2, 3.05, 4, 0.1);
  patch(0, 14.9, -1, 17.75, 18.45, 3.0, 3.95, 2, 0.09);
  // on the pods, gone with them
  const onN = boxes.length;
  patch(2, 3.96, 1, 19.6, 21.4, 12.3, 13.0, 2);
  // her 7, tall and worn and pale on a dark field: its head forward, so it stands up seen from astern
  put(15.0, 19.4, 10.4, 12.2, 3.96, 4.05, 0);
  put(18.55, 19.2, 10.55, 12.05, 4.05, 4.075, 12);
  for (let i = 0; i < 7; i++) {
    const x = 18.55 - (i + 1) * 0.47,
      y = 11.6 - i * 0.14;
    put(x, x + (i === 3 ? 0.4 : 0.47), y, y + 0.45, 4.05, 4.075, i === 3 ? 13 : 12);
  }
  tag(onN, "podN");
  const onS = boxes.length;
  patch(2, 3.96, 1, 14.9, 16.9, 20.7, 22.4, 7);
  patch(2, 3.96, 1, 19.3, 21.0, 20.2, 21.6, 12);
  tag(onS, "podS");
  // ---- her back, seen from the catwalk: a radiator, a hatch with its wheel, pipes, the folded aerial, walk strips ----
  put(17.0, 20.2, 14.55, 15.3, 4.36, 4.39, 0);
  for (let x = 17.15; x < 20; x += 0.42) put(x, x + 0.2, 14.6, 15.25, 4.39, 4.47, 13);
  put(23.9, 25.1, 14.5, 15.36, 4.36, 4.45, 15);
  for (const y of [14.66, 15.12]) put(24.2, 24.8, y, y + 0.08, 4.45, 4.52, 13);
  for (const x of [24.2, 24.72]) put(x, x + 0.08, 14.74, 15.12, 4.45, 4.52, 13);
  put(24.3, 24.7, 14.9, 14.96, 4.45, 4.5, 12);
  put(25.6, 28.2, 14.75, 14.95, 4.36, 4.39, 4); // the walk strip
  put(18.6, 22, 15.55, 15.72, 4.9, 5.02, 13);
  put(18.6, 26.4, 17.2, 17.34, 4.9, 4.99, 15);
  for (const x of [19.4, 21.2]) put(x, x + 0.14, 15.5, 17.4, 4.88, 4.95, 0); // breaks in the plating
  put(24.9, 26.6, 16.0, 16.07, 4.86, 4.95, 12); // the aerial, folded down
  for (const x of [25.2, 25.8, 26.4]) put(x, x + 0.05, 15.75, 16.32, 4.86, 4.92, 13);
  // ---- her nose: a sensor block, two dark landing lamps, a scrape ----
  put(34.2, 35.3, 16.05, 16.95, 3.55, 3.85, 15);
  put(35.3, 35.36, 16.25, 16.75, 3.62, 3.78, 7);
  for (const y of [15.75, 16.95]) put(37.06, 37.14, y, y + 0.3, 2.5, 2.8, 12);
  put(34.9, 36.9, 15.53, 15.54, 2.9, 2.93, 12);
  // ---- pale edges that catch the light, so her shape reads against the hall ----
  put(15.68, 15.8, 6.96, 9.37, 3.71, 3.76, 12);
  put(16.56, 16.68, 9.37, 10.3, 3.74, 3.79, 12);
  put(15.68, 15.8, 23.63, 26.04, 3.71, 3.76, 13);
  const edgeN = boxes.length;
  put(14.0, 21.7, 10.29, 10.4, 3.9, 3.98, 13);
  tag(edgeN, "podN");
  const edgeS = boxes.length;
  put(14.0, 21.7, 22.6, 22.71, 3.9, 3.98, 13);
  tag(edgeS, "podS");
  // ---- the ladder up to the canopy, on the north side of the step ----
  for (let z = 2.1; z < 4.2; z += 0.27) put(29.55, 30.05, 14.76, 14.82, z, z + 0.05, 13);
  for (const x of [29.55, 30]) {
    put(x, x + 0.05, 14.76, 14.93, 2.1, 2.2, 14);
    put(x, x + 0.05, 14.76, 14.93, 3.9, 4, 14);
    put(x, x + 0.05, 14.76, 14.82, 2.1, 4.25, 14);
  }
  // soot round the tail and the guns
  put(14.98, 15.9, H.y0 - 0.072, H.y0 - 0.062, 2.3, 3.9, 0);
  put(14.98, 16.6, 15.5, 17.4, H.z1 + 0.066, H.z1 + 0.076, 0);
  NEAR_SHIPS.runner = {
    scale: S,
    mid: MID,
    boxes,
    parts: { engineR: "podN", engineL: "podS", gunR: "gunN", gunL: "gunS" },
    anim: { hatch: { p: [(19 - MID[0]) / S, (14.45 - MID[1]) / S, 0], ax: [0, 0, 1], key: "hatch" } },
  };
})();

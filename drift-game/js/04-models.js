// ===== models for props: fitting, building, crates, wall dressing, the bar and neon =====
// give a placed prop its model and footprint (half-widths along world x and y for how it's turned, and height);
// false if the model doesn't exist
function fitProp(p) {
  const M = PROP_M[p.m];
  if (!M) return false;
  const a = Math.abs(Math.sin(p.fa)) > 0.7;
  p.mm = M;
  p.h = M.Z * M.s;
  p.hx = ((a ? M.X : M.Y) * M.s) / 2;
  p.hy = ((a ? M.Y : M.X) * M.s) / 2;
  if (M.thru) p.hx = p.hy = -1; // a wall fitting or a rug (04e `thru`): no footprint, it blocks no one
  return true;
}
// furniture and clutter at 1/32 of a tile, sculpted with a small kit so things read as shaped objects, not blocks.
// x across, y front-to-back with the front at y=Y-1 (the side you walk up to), z up; colours >=16 glow
function model(X, Y, Z, fn, res, flat) {
  const g = new Uint8Array(X * Y * Z).fill(255),
    E = 255;
  const box = (x0, x1, y0, y1, z0, z1, c) => {
    for (let z = Math.max(0, z0); z <= Math.min(Z - 1, z1); z++)
      for (let y = Math.max(0, y0); y <= Math.min(Y - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(X - 1, x1); x++) g[(z * Y + y) * X + x] = c;
  };
  const paint = (x0, x1, y0, y1, z0, z1, c) => {
    for (let z = Math.max(0, z0); z <= Math.min(Z - 1, z1); z++)
      for (let y = Math.max(0, y0); y <= Math.min(Y - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(X - 1, x1); x++) {
          const i = (z * Y + y) * X + x;
          if (g[i] !== E) {
            const v = typeof c === "function" ? c(x, y, z) : c;
            if (v !== undefined) g[i] = v;
          }
        }
  };
  // a box with chamfered vertical edges and top rim (e voxels deep)
  const bev = (x0, x1, y0, y1, z0, z1, c, e = 1) => {
    box(x0, x1, y0, y1, z0, z1, c);
    for (let k = 0; k < e; k++)
      for (let j = 0; j < e - k; j++)
        for (const x of [x0 + k, x1 - k]) for (const y of [y0 + j, y1 - j]) box(x, x, y, y, z0, z1, E);
    for (let k = 0; k < e; k++) {
      const z = z1 - k,
        w = e - 1 - k;
      box(x0, x0 + w, y0, y1, z, z, E);
      box(x1 - w, x1, y0, y1, z, z, E);
      box(x0, x1, y0, y0 + w, z, z, E);
      box(x0, x1, y1 - w, y1, z, z, E);
    }
  };
  // upright elliptical cylinder; r may be a function of z for tapers and bulges
  const ell = (cx, cy, rx, ry, z0, z1, c) => {
    for (let z = Math.max(0, z0); z <= Math.min(Z - 1, z1); z++) {
      const k = typeof rx === "function" ? rx(z) : 1,
        ax = typeof rx === "function" ? k : rx,
        ay = typeof rx === "function" ? k * (ry || 1) : ry;
      for (let y = 0; y < Y; y++)
        for (let x = 0; x < X; x++) if (((x + 0.5 - cx) / ax) ** 2 + ((y + 0.5 - cy) / ay) ** 2 <= 1) g[(z * Y + y) * X + x] = c;
    }
  };
  const cyl = (cx, cy, r, z0, z1, c) => (typeof r === "function" ? ell(cx, cy, r, 1, z0, z1, c) : ell(cx, cy, r, r, z0, z1, c));
  const ring = (cx, cy, r0, r1, z0, z1, c) => {
    for (let z = Math.max(0, z0); z <= Math.min(Z - 1, z1); z++)
      for (let y = 0; y < Y; y++)
        for (let x = 0; x < X; x++) {
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
          if (d >= r0 && d <= r1) g[(z * Y + y) * X + x] = c;
        }
  };
  const cylX = (cy, cz, r, x0, x1, c) => {
    for (let x = Math.max(0, x0); x <= Math.min(X - 1, x1); x++)
      for (let z = 0; z < Z; z++)
        for (let y = 0; y < Y; y++) if ((y + 0.5 - cy) ** 2 + (z + 0.5 - cz) ** 2 <= r * r) g[(z * Y + y) * X + x] = c;
  };
  const cylY = (cx, cz, r, y0, y1, c) => {
    for (let y = Math.max(0, y0); y <= Math.min(Y - 1, y1); y++)
      for (let z = 0; z < Z; z++)
        for (let x = 0; x < X; x++) if ((x + 0.5 - cx) ** 2 + (z + 0.5 - cz) ** 2 <= r * r) g[(z * Y + y) * X + x] = c;
  };
  const ball = (cx, cy, cz, rx, ry, rz, c) => {
    for (let z = Math.max(0, Math.floor(cz - rz)); z <= Math.min(Z - 1, Math.ceil(cz + rz)); z++)
      for (let y = 0; y < Y; y++)
        for (let x = 0; x < X; x++)
          if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + ((z + 0.5 - cz) / rz) ** 2 <= 1)
            g[(z * Y + y) * X + x] = c;
  };
  fn({ X, Y, Z, box, paint, bev, ell, cyl, ring, cylX, cylY, ball, E });
  const up = !flat && UP && (res || 32) < 64;
  return vmodel(g, X, Y, Z, 1 / (res || 32), { grid: { g, X, Y, Z, s: 1 / (res || 32), up } }, up); // the grid: for breaking (13p)
}
const stripes = (a, b) => (x, y, z) => (((x + z) >> 1) & 1 ? a : b); // hazard paint
// the gear closet (16 across, 14 deep, 31 tall): its hollow body, and/or its louvred door across the front (y = 13)
function closetModel(body, door) {
  return model(16, 14, 31, k => {
    if (body) {
      k.bev(0, 15, 0, 12, 0, 30, 15, 1);
      k.box(1, 14, 1, 12, 1, 29, k.E); // hollow: room to stand in
      k.paint(1, 14, 0, 0, 1, 29, 0); // the dark back
      k.box(1, 14, 3, 3, 26, 26, 13); // a hanging rail
      k.box(0, 15, 0, 13, 30, 30, 14);
      k.box(0, 15, 12, 13, 0, 1, 14); // the sill
      k.paint(0, 15, 12, 12, 0, 1, stripes(2, 15));
    }
    if (door) {
      k.box(1, 14, 13, 13, 2, 29, 14);
      for (let z = 6; z <= 25; z += 3) k.box(3, 12, 13, 13, z, z, k.E); // the louvres: gaps to see out through
      k.box(1, 14, 13, 13, 17, 17, 15);
      k.box(12, 13, 13, 13, 14, 16, 13); // the handle
      k.box(3, 6, 13, 13, 27, 28, 12); // a stencilled number plate
    }
  });
}
// a crate: recessed boards with grooves, a heavy frame on every edge and a cross brace on each side
// a crate with real relief: a frame of beams on every edge, raised planks with dark gaps between them, diagonal braces
// on two sides, a planked lid, steel corner caps and a stencilled mark
// a crate at fine scale (64 voxels to a metre-ish cell): thin planks with hairline grooves, a slim frame on every edge,
// one diagonal brace, small steel corner caps with bolts, a paper label and worn paint along the edges
function crate(k, x0, y0, z0, n, h, c, d, st) {
  const x1 = x0 + n - 1,
    y1 = y0 + n - 1,
    z1 = z0 + h - 1,
    g = DK[2][c],
    c2 = DK[1][c],
    H = (a, b) => hsh(a + x0 * 7, b + z0 * 3, c * 13 + n);
  k.box(x0 + 1, x1 - 1, y0 + 1, y1 - 1, z0 + 1, z1 - 1, g);
  // planks: alternate tones, a hairline groove between each
  for (let z = z0 + 3, i = 0; z <= z1 - 3; z += 6, i++) {
    const pc = H(i, 1) < 0.35 ? c2 : c,
      zt = Math.min(z + 4, z1 - 3);
    k.box(x0, x1, y0, y1, z, zt, pc);
    k.box(x0 + 1, x1 - 1, y0 + 1, y1 - 1, z, zt, g);
  }
  for (let x = x0 + 3; x <= x1 - 3; x += 7) k.box(x, Math.min(x + 5, x1 - 3), y0 + 2, y1 - 2, z1, z1, H(x, 2) < 0.4 ? c2 : c); // lid boards
  // frame: slim beams on all twelve edges
  const e = (ax, bx, ay, by, az, bz) => k.box(ax, bx, ay, by, az, bz, d);
  for (const y of [y0, y1 - 1]) for (const z of [z0, z1 - 1]) e(x0, x1, y, y + 1, z, z + 1);
  for (const x of [x0, x1 - 1]) for (const z of [z0, z1 - 1]) e(x, x + 1, y0, y1, z, z + 1);
  for (const x of [x0, x1 - 1]) for (const y of [y0, y1 - 1]) e(x, x + 1, y, y + 1, z0, z1);
  // one diagonal brace on the two long faces
  for (let t = 0; t < h - 6; t++) {
    const z = z0 + 3 + t,
      x = x0 + 3 + Math.round((t * (n - 8)) / Math.max(1, h - 7));
    for (const y of [y0 - 0, y1]) k.box(x, x + 1, y, y, z, z, d);
  }
  // steel corner caps with a bolt on each
  for (const x of [x0, x1 - 3])
    for (const y of [y0, y1 - 3])
      for (const z of [z0, z1 - 3]) {
        k.box(x, x + 3, y, y + 3, z, z + 3, 15);
        k.box(x + 1, x + 2, y === y0 ? y : y + 3, y === y0 ? y : y + 3, z + 1, z + 2, 13);
      }
  for (const x of [x0 + 6, x1 - 6]) for (const y of [y0, y1]) for (const z of [z0 + 1, z1 - 1]) k.box(x, x, y, y, z, z, 13);
  // a paper label with two lines of print, and a stencilled code
  const lx = x0 + (n >> 1) - 6,
    lz = z0 + (h >> 1) - 1;
  k.box(lx, lx + 8, y1, y1, lz, lz + 6, 13);
  for (let x = lx + 1; x <= lx + 7; x++) {
    if (H(x, 3) < 0.7) k.box(x, x, y1, y1, lz + 4, lz + 4, 0);
    if (H(x, 4) < 0.55) k.box(x, x, y1, y1, lz + 2, lz + 2, 0);
  }
  for (let i = 0; i < 5; i++) if (H(i, 5) < 0.7) k.box(x0 + 5 + i * 2, x0 + 5 + i * 2, y0, y0, z1 - 8, z1 - 6, st);
  // worn paint: specks of bare wood along the frame edges
  k.paint(x0, x1, y0, y1, z0, z1, (x, y, z) => {
    const edge = (x === x0 || x === x1) + (y === y0 || y === y1) + (z === z0 || z === z1);
    return edge >= 2 && H(x * 3 + y, z) < 0.12 ? DK[0][c] : undefined;
  });
}
// things that stand out from a wall, so no wall is a flat picture: columns, pipe bundles, ducts, wall units, junction boxes
const WALLDRESS = {
  pilaster: model(14, 7, 32, k => {
    k.bev(1, 12, 0, 5, 0, 31, 15, 1);
    k.box(0, 13, 0, 6, 0, 2, 14);
    k.box(0, 13, 0, 6, 28, 31, 14);
    k.box(4, 9, 5, 6, 6, 24, 13);
    k.box(5, 8, 6, 6, 8, 22, 0);
    k.box(6, 7, 6, 6, 9, 21, 27);
  }),
  pipes2: model(14, 7, 32, k => {
    k.cyl(3, 3, 2.2, 0, 31, 13);
    k.cyl(8, 3, 1.6, 0, 31, 15);
    k.cyl(11.5, 3.5, 1.2, 0, 31, 7);
    for (const z of [5, 18, 29]) k.box(0, 13, 0, 1, z, z + 1, 14);
    k.ring(3, 3, 2.4, 3.2, 11, 12, 2);
    k.box(2, 4, 5, 6, 11, 12, 2);
  }),
  duct: model(30, 8, 32, k => {
    k.bev(0, 29, 0, 7, 22, 30, 14, 1);
    for (let x = 3; x < 29; x += 6) k.box(x, x, 0, 7, 22, 30, 15);
    k.box(4, 5, 0, 2, 0, 22, 15);
    k.box(24, 25, 0, 2, 0, 22, 15);
    k.box(12, 17, 7, 7, 25, 27, 0);
  }),
  acunit: model(18, 10, 32, k => {
    k.bev(0, 17, 0, 9, 12, 26, 13, 1);
    k.ring(9, 9, 1.2, 4.8, 15, 23, 15);
    k.cyl(9, 9, 1.2, 15, 23, 14);
    k.box(2, 15, 0, 1, 10, 11, 15);
    k.box(3, 4, 0, 9, 10, 11, 15);
    k.box(13, 14, 0, 9, 10, 11, 15);
    k.box(15, 16, 9, 9, 24, 25, 21);
    k.box(8, 9, 0, 2, 0, 12, 15);
  }),
  jbox: model(12, 6, 32, k => {
    k.box(1, 10, 0, 4, 10, 22, 15);
    k.box(2, 9, 4, 5, 11, 21, 14);
    k.box(3, 4, 5, 5, 18, 19, 20);
    k.box(7, 8, 5, 5, 18, 19, 21);
    k.box(5, 6, 0, 2, 22, 31, 13);
    k.box(5, 6, 0, 2, 0, 10, 13);
  }),
};
// put wall dressing along the walls of a map: on floor cells next to a plain wall, facing into the room, spaced apart
function dressWalls(map, props, W, H, prob, skip) {
  const near = (x, y) => props.some(p => Math.abs(p.x - x) < 1.3 && Math.abs(p.y - y) < 1.3),
    keys = Object.keys(WALLDRESS);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      if (map[y][x] !== "." || (skip && skip(x, y)) || rnd() > prob) continue;
      const sides = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ].filter(([dx, dy]) => map[y + dy][x + dx] === "#");
      if (!sides.length) continue;
      let door = false;
      for (let v = -1; v <= 1; v++)
        for (let u = -1; u <= 1; u++) {
          const t = map[y + v] && map[y + v][x + u];
          if (t && "DELHTW".includes(t)) door = true;
        }
      if (door || near(x + 0.5, y + 0.5)) continue;
      const [dx, dy] = sides[(rnd() * sides.length) | 0],
        m = keys[(rnd() * keys.length) | 0],
        M = WALLDRESS[m],
        dep = M.Y / 32;
      props.push({
        m,
        x: x + 0.5 + dx * (0.5 - dep / 2 - 0.02),
        y: y + 0.5 + dy * (0.5 - dep / 2 - 0.02),
        fa: Math.atan2(-dy, -dx),
      });
    }
}
// a stretch of the runners' bar: a cabinet of old hull plate, a worn top that overhangs the customers' side (knees go
// under it) with an elbow-polished front edge, a foot rail, and what's left on it (k: 0 a glass, 1 a cup and a ration
// tin, 2 the cell reader, 3 nothing but rings). 32 wide, the customers at the front (y = 19)
function barCounter(k, items) {
  k.bev(0, 31, 0, 12, 0, 12, 15, 1);
  k.box(1, 30, 1, 12, 0, 1, 0); // kick plate
  for (const [a, b] of [
    [1, 14],
    [17, 30],
  ]) {
    k.box(a, b, 12, 12, 2, 11, 14);
    k.box(a + 1, b - 1, 12, 12, 3, 10, 15); // inset plates
    for (const [x, z] of [
      [a + 1, 3],
      [b - 1, 3],
      [a + 1, 10],
      [b - 1, 10],
    ])
      k.box(x, x, 12, 12, z, z, 13); // rivets
  }
  k.box(15, 16, 12, 12, 1, 12, 0); // the seam between plates
  if (items === 1) k.bev(4, 9, 12, 13, 4, 8, 15, 1); // a welded patch
  k.cylX(15.5, 3.5, 0.9, 0, 31, 13); // the foot rail
  for (const x of [5, 26]) k.box(x, x, 12, 15, 3, 3, 15);
  for (const x of [3, 28]) k.box(x, x, 13, 18, 11, 12, 15); // brackets under the overhang
  k.box(0, 31, 0, 19, 13, 14, 15); // the top: old dark plate
  k.paint(0, 31, 0, 19, 14, 14, (x, y) => (x === 10 || x === 22 ? 0 : hsh(x >> 1, y >> 1, 91 + items) < 0.12 ? 14 : undefined)); // seams and wear
  k.box(0, 31, 19, 19, 13, 14, 13); // the front edge, polished by elbows
  k.box(0, 31, 0, 0, 15, 15, 15); // a lip on the far side
  k.ring(items === 3 ? 9 : 24, 13, 1.4, 2.1, 14, 14, 15); // rings left by cups
  if (items === 0) {
    k.cyl(9, 14, 1.6, 15, 18, 13); // a squat glass, dregs in it
    k.cyl(9, 14, 1.1, 18, 18, 0);
    k.cyl(9, 14, 1.1, 15, 15, 3);
  } else if (items === 1) {
    k.cyl(6, 13, 1.5, 15, 17, 14);
    k.box(7, 7, 13, 13, 16, 16, 15); // a tin cup
    k.bev(18, 21, 11, 14, 15, 16, 14, 1); // a ration tin
    k.box(18, 21, 12, 12, 16, 16, 13);
  } else if (items === 2) {
    k.bev(20, 25, 6, 9, 15, 17, 15, 1); // the cell reader, for paying
    k.box(21, 24, 9, 9, 16, 16, 26);
    k.box(22, 23, 7, 8, 17, 17, 13);
  }
}
// a made-up cursive word for a neon sign (no real script): pen strokes from a small invented alphabet, joined along a
// baseline and run through smooth curves, laid as glowing tube (colour c) on the front of a model (y), from x0 along
// width w, baseline z0, letters h high; a swash under it. seed picks the letters
const NEON_GLYPHS = [
  "0,.2 .15,1.15 .45,1.3 .42,.6 .2,0 .5,.3 .8,.62 1,.1", // the big first letter
  "0,0 .1,.45 .35,.55 .6,.4 .7,0 1,.05",
  "0,.5 .1,.1 .4,0 .8,.15 .9,.5 .95,.05 1,0",
  "0,0 .4,.6 .55,1 .35,1.05 .3,.6 .4,.05 1,.1",
  "0,.3 .3,.5 .7,.45 .8,.15 .5,0 .25,.2 .5,.45 1,.4",
  "0,.45 .3,.1 .5,-.4 .35,-.55 .2,-.3 .6,.05 1,.15",
].map(g => g.split(" ").map(p => p.split(",").map(Number)));
// a word of glowing tubes in the made-up script, from seed0 (a sign's lettering)
function neonScript(k, seed0, x0, w, z0, h, y, c) {
  seed = seed0;
  const word = [NEON_GLYPHS[0]];
  for (let i = 0, n = 4 + ((rnd() * 2) | 0); i < n; i++) word.push(NEON_GLYPHS[1 + ((rnd() * (NEON_GLYPHS.length - 1)) | 0)]);
  const gw = w / (word.length + 0.6),
    pts = [];
  word.forEach((g, i) => {
    const wide = i ? gw : gw * 1.6,
      at = i ? gw * (i + 0.6) : 0;
    for (const [u, v] of g) pts.push([x0 + at + u * wide, z0 + v * h]);
  });
  pts.push([x0 + w * 0.98, z0 - h * 0.2], [x0 + w * 0.5, z0 - h * 0.32], [x0 + w * 0.1, z0 - h * 0.18]); // the swash back under it
  neonTube(k, pts, y, c);
}
// a glowing tube along points (x, z), smoothed through them (Catmull-Rom), two voxels wide
function neonTube(k, pts, y, c) {
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)],
      p1 = pts[i],
      p2 = pts[i + 1],
      p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let t = 0; t < 1; t += 0.05) {
      const f = (a, b, c2, d) =>
          0.5 * (2 * b + (c2 - a) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (3 * b - a - 3 * c2 + d) * t * t * t),
        x = Math.round(f(p0[0], p1[0], p2[0], p3[0])),
        z = Math.round(f(p0[1], p1[1], p2[1], p3[1]));
      k.box(x, x + 1, y, y, z, z, c);
    }
  }
}
// a round club table on one foot (top at 10/32, sitting height), what's left on it: items 0 a little shaded lamp and
// two glasses, 1 a bottle, a glass and an ashtray with a cigarette smouldering
function clubTable(k, items) {
  k.cyl(10, 10, 4, 0, 0, 15);
  k.cyl(10, 10, 1.2, 1, 8, 14);
  k.cyl(10, 10, 9.6, 9, 9, 15);
  k.cyl(10, 10, 9.2, 10, 10, 14);
  k.ring(10, 10, 8.6, 9.6, 10, 10, 15);
  if (items === 0) {
    k.cyl(8, 9, 1.4, 11, 11, 15); // the lamp: a foot, a stem and a low shade glowing through
    k.cyl(8, 9, 0.6, 12, 14, 0);
    k.cyl(8, 9, 2.6, 15, 16, 2);
    k.cyl(8, 9, 2, 14, 14, 20);
    for (const [x, y] of [
      [13, 12],
      [6, 14],
    ]) {
      k.cyl(x, y, 1.1, 11, 13, 13);
      k.cyl(x, y, 0.8, 11, 12, 3);
    }
  } else {
    k.cyl(12, 7, 1.5, 11, 16, 7); // a bottle, its neck, a cap
    k.cyl(12, 7, 0.7, 17, 18, 7);
    k.cyl(12, 7, 0.7, 19, 19, 2);
    k.cyl(7, 12, 1.1, 11, 13, 13);
    k.cyl(7, 12, 0.8, 11, 12, 3);
    k.ring(13, 13, 1, 2, 11, 11, 15); // the ashtray
    k.box(14, 15, 13, 13, 11, 11, 12);
    k.box(15, 15, 13, 13, 11, 11, 19);
  }
}

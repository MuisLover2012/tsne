// ===== the nave: what the inside of the raiders' ship is built of (content/levels/their-ship.js) =====
// Builders for the level's `yard` (13v-yard; the other ones are 13w-yardkit). They all take the hall's measures `g` (SHIP_GEO): the first
// and the last cell along it, the lines of its terraces across it, the heights of its floors, of the vault over it and where its ribs stand.
// A bay is the stretch from one rib to the next.
// ----- what is painted on the terraces' faces: the cells the families sleep in, two floors of them under each gallery -----
// one sleeping cell of a face, u 0..1 across it and v 0..1 up it, k its number: [colour, shade]
function naveBunk(u, v, k, lit) {
  const R = i => hsh(k, i, 1709);
  if (u < 0.06 || u > 0.94) return [13, u < 0.03 || u > 0.97 ? 0.9 : 0.35]; // a post
  if (v > 0.93) return [14, 0.15];
  if (v > 0.88) return [0, 0.4];
  if (v < 0.16) return [15, v > 0.13 ? 0 : 0.5]; // the sill
  const kind = R(1),
    warm = R(2) < lit;
  if (kind < 0.16) return (v * 16) % 1 < 0.25 ? [15, 0.9] : [14, 0.7]; // shuttered
  const lx = 0.3 + R(6) * 0.45,
    h = Math.hypot((u - lx) * 1.1, v - 0.7),
    G = warm ? 16 : 0; // (what a lamp stands behind glows by itself)
  if (kind < 0.62) {
    // a curtain, drawn part of the way; the light comes through it
    const edge = 0.3 + R(3) * 0.62,
      c = [2, 7, 3, 3, 9, 4][(R(4) * 6) | 0];
    if (u < edge) return [c + G, (warm ? 1.5 + h * 1.6 : 1.3) + Math.sin(u * 46 + R(5) * 9) * 0.3];
  }
  // the room behind: a lamp, a shelf, a bunk with somebody's blanket
  if (!warm) return v < 0.36 && v > 0.24 ? [15, 1.7] : [0, 0.6 + (v > 0.7 ? 0 : 0.2)];
  if (h < 0.07) return [20, 0];
  if (v < 0.38) return v > 0.33 ? [28, 1.2 + h * 3] : [[18, 23, 19, 25][(R(7) * 4) | 0], 1.1 + h * 3]; // the bunk
  if (Math.abs(v - 0.56) < 0.02) return [0, 0.4];
  if (v > 0.58 && v < 0.68 && (u * 11 + R(8)) % 1 < 0.6 && hsh((u * 11) | 0, k, 5) < 0.6) return [0, 0.2];
  return [h < 0.3 ? 20 : 19, 0.7 + h * 3.6];
}
// a whole face of them: u along the hall, z over the foot of the face, `high` of it, in `rows` floors
const naveBunks =
  ({ high, rows, wide = 1.6, seed, lit }) =>
  (u, z) => {
    const f = Math.min(rows - 1, Math.floor((z / high) * rows)),
      v = (z / high) * rows - f,
      col = Math.floor(u / wide),
      k = col * 31 + f * 7 + seed * 101,
      stain = Math.max(0, vnz(u * 2.4, z * 0.35, seed + 60, 6) - 0.55) * 1.7,
      dead = hsh(Math.floor(u / 8), f, seed + 3) < 0.22, // a stretch where nobody lives any more
      [c, s] = naveBunk(u / wide - col, v, k, dead ? 0.04 : lit);
    return [c, c >= 16 ? s : s + stain];
  };
// the plates of the wall over the galleries and of the great bulkhead: big worn sheets, seams, streaks, a few dark vents
function navePlate(u, z, k) {
  const row = Math.floor(z / 1.7),
    off = hsh(row, k, 71) * 3,
    w = 2 + hsh(row, k, 72) * 1.6,
    col = Math.floor((u + off) / w),
    du = u + off - col * w,
    dz = z - row * 1.7,
    kind = hsh(col, row, 73 + k),
    streak = Math.max(0, vnz(u * 2, z * 0.28, 74 + k, 6) - 0.52) * 2;
  if (dz < 0.07 || du < 0.06) return [0, 0.35];
  if (dz > 1.6) return [13, 0.6];
  if (kind < 0.09) return [13, 0.7 + streak];
  if (kind > 0.9 && dz > 0.4 && dz < 1.2 && du > 0.4 && du < w - 0.4) return (dz * 6) % 1 < 0.45 ? [0, 0.4] : [15, 0.2];
  if ((du < 0.2 || du > w - 0.14) && (dz * 3) % 1 < 0.14) return [13, 0.5];
  return [kind > 0.55 ? 15 : 14, 0.35 + (kind - 0.5) * 0.4 + streak];
}
// the great door in the far bulkhead, u from its middle and z up: two leaves of ribs meeting under a round eye, ringed with marker lights
function naveGate(u, z, half, high) {
  const m = Math.abs(u),
    r = Math.hypot(u, z - high * 0.62);
  if (r < 2.35 && r > 2.1) return [13, 0.2];
  if (r < 2.1)
    return Math.abs(r - 1.5) < 0.09 || Math.abs(u) < 0.06 || Math.abs(z - high * 0.62) < 0.06
      ? [15, 0.2]
      : r < 0.35
        ? [18, 0]
        : [0, 0.3];
  if (m > half - 0.35 || z > high - 0.35) return [13, 0.45 + Math.max(0, vnz(u * 3, z * 2, 81, 6) - 0.5)];
  if (m < 0.08) return [0, 0.4];
  if (m < 0.75)
    return (((m + z) / 0.55) | 0) & 1 ? [0, 0.5] : [vnz(u * 5, z * 5, 82, 6) > 0.62 ? 14 : 4, 1 + vnz(u * 4, z * 4, 83, 6)];
  if (z % 1.5 < 0.13) return [13, 0.4];
  if (z % 1.5 < 0.3) return [0, 0.5];
  if (m % 1.9 < 0.16) return [13, 0.65];
  return navePlate(u + 30, z, 5);
}
// a cloth on a line: how it hangs, its colour, a stripe or a patch
const NAVE_CLOTH = [2, 13, 7, 3, 12, 9, 15, 14];
Object.assign(YARD_KIT, {
  // the ribs of the vault: on each pair of piers a pointed arch of lattice with a pale edge, struts to the roof, and purlins from rib to rib
  naveribs({ g, broken = [] }) {
    const B = [],
      [y0, y1] = g.vault,
      mid = (y0 + y1) / 2,
      half = (y1 - y0) / 2,
      N = 10,
      zAt = k => g.spring + (g.roof - 0.9 - g.spring) * Math.pow(1 - Math.pow(1 - k, 2.1), 0.8); // k: 0 at the pier, 1 at the ridge
    for (const rx of g.ribs)
      for (const s of [-1, 1])
        for (let i = 0; i < N; i++) {
          if (broken.some(b => b[0] === rx && b[1] === s && i / N >= b[2] / 14)) continue;
          const a = i / N,
            b = (i + 1) / N,
            z0 = zAt(a),
            z1 = zAt(b),
            ya = mid + s * half * (1 - a),
            yb = mid + s * half * (1 - b),
            [lo, hi] = [Math.min(ya, yb), Math.max(ya, yb)];
          B.push([rx + 0.18, rx + 0.82, lo, hi, z0 - 0.75, z1 + 0.05, 14, "plate", 1.6]);
          B.push([rx + 0.06, rx + 0.94, lo, hi, z0 - 0.95, z0 - 0.75, 13, "plate", 1.6]);
        }
    for (const k of [0.36, 0.7])
      for (const s of [-1, 1]) {
        const y = mid + s * half * (1 - k);
        B.push([g.x0, g.x1 + 1, y - 0.14, y + 0.14, zAt(k) + 0.25, zAt(k) + 0.75, 15, "truss", 0.5]);
      }
    B.push([g.x0, g.x1 + 1, mid - 0.5, mid + 0.5, g.roof - 1, g.roof - 0.15, 14, "truss", 0.85]);
    return B;
  },
  // the long faces of the terraces: `faces`: [y, which way (1: looks north to south), x0, x1, z0, z1, floors of cells, seed, how many lit]
  navefaces({ faces }) {
    return faces.flatMap(([y, s, x0, x1, z0, z1, rows, seed, lit]) => {
      const B = [
          [
            x0,
            x1,
            s > 0 ? y : y - 0.05,
            s > 0 ? y + 0.05 : y,
            z0,
            z1 - 0.12,
            14,
            "plate",
            2,
            { d: 1, s, px: 14, paint: (u, z) => naveBunks({ high: z1 - z0, rows, seed, lit })(u, z - z0) },
          ],
        ],
        out = d => (s > 0 ? [y, y + d] : [y - d, y]);
      // a ledge before every floor of cells, on brackets, and the thick edge of the terrace itself
      for (let f = 1; f < rows; f++)
        B.push([x0, x1, ...out(0.34), z0 + ((z1 - z0) * f) / rows - 0.07, z0 + ((z1 - z0) * f) / rows, 13, "grate", 2]);
      B.push([x0, x1, ...out(0.16), z1 - 0.34, z1 - 0.02, 14, "plate", 1.4]);
      for (let x = x0 + 1.6; x < x1 - 0.5; x += 3.2) B.push([x - 0.06, x + 0.06, ...out(0.24), z0, z1 - 0.34, 15, "plate", 1]);
      return B;
    });
  },
  // the same faces with every light in them out, over the stretch x0 to x1: laid over them when that bay of the hall fails (18zg)
  navedark({ faces, from, to }) {
    return faces.flatMap(([y, s, a, b, z0, z1, rows, seed]) => {
      const x0 = Math.max(a, from),
        x1 = Math.min(b, to),
        paint = naveBunks({ high: z1 - z0, rows, seed, lit: 0 });
      return x0 < x1
        ? [
            [
              x0,
              x1,
              s > 0 ? y + 0.05 : y - 0.07,
              s > 0 ? y + 0.07 : y - 0.05,
              z0,
              z1 - 0.12,
              14,
              "plate",
              2,
              { d: 1, s, px: 14, paint: (u, z) => paint(u, z - z0) },
            ],
          ]
        : [];
    });
  },
  // the wall over the galleries, between their low roof and the vault: plates, and in every bay a tall slot with cold light behind it
  navewall({ g, y, s, slots }) {
    const mid = (g.aisle + g.roof) / 2;
    return [
      [
        g.x0,
        g.x1 + 1,
        s > 0 ? y : y - 0.05,
        s > 0 ? y + 0.05 : y,
        g.aisle,
        g.roof,
        14,
        "plate",
        2,
        {
          d: 1,
          s,
          px: 10,
          paint: (u, z) => {
            const bay = Math.floor((u - g.ribs[0]) / g.bay),
              f = ((((u - g.ribs[0]) % g.bay) + g.bay) % g.bay) - 0.5,
              n = Math.abs(f - g.bay / 2),
              on = slots[((bay % slots.length) + slots.length) % slots.length];
            for (const o of [0, 1.5]) {
              const m = Math.abs(n - o);
              if (m < 0.42 && Math.abs(z - mid) < 1.7 - o * 0.4)
                return m > 0.33 ? [13, 0.5] : (z * 1.6) % 1 < 0.12 ? [15, 0.2] : on === 2 ? [27, 0] : on ? [10, 0.8] : [0, 0.4];
            }
            return navePlate(u, z, s + 3);
          },
        },
      ],
    ];
  },
  // the ship's old reactor: a drum as high as the galleries, hooped, its last light low in a few slots; pipes from its crown to the roof
  navedrum({ r, high, roof }) {
    const B = [],
      ring = (rr, z0, z1, c, look, sc) => {
        const a = rr * 0.42,
          b = rr * 0.76;
        B.push([-rr, rr, -a, a, z0, z1, c, look, sc], [-b, b, -b, b, z0, z1, c, look, sc], [-a, a, -rr, rr, z0, z1, c, look, sc]);
      };
    ring(r + 0.35, 0, 0.5, 15, "plate", 1.6);
    ring(r, 0.5, high - 1.4, 14, "tank", 2.2);
    for (const z of [2.6, 5.4, 8.2]) ring(r + 0.16, z, z + 0.4, 13, "plate", 1.2);
    ring(r + 0.5, 4.45, 4.55, 13, "grate", 1.4); // a round of grating, where they used to walk
    ring(r * 0.8, high - 1.4, high - 0.5, 15, "plate", 2);
    ring(r * 0.5, high - 0.5, high + 0.5, 14, "tank", 1.6);
    // its light: tall slots on all four sides, the lowest third still lit
    for (const s of [-1, 1])
      for (const o of [-1.15, 0, 1.15])
        for (const [z0, z1, c] of [
          [0.9, 2.3, 20],
          [3.3, 5.1, 19],
          [5.95, 7.9, o ? 3 : 19],
          [8.8, high - 1.9, o ? 0 : 3],
        ]) {
          const e = r + 0.02,
            w = 0.16;
          B.push([
            Math.min(s * e, s * (e - 0.05)),
            Math.max(s * e, s * (e - 0.05)),
            o - w,
            o + w,
            z0,
            z1,
            c,
            c >= 16 ? "reactor 1" : "plate",
          ]);
          B.push([
            o - w,
            o + w,
            Math.min(s * e, s * (e - 0.05)),
            Math.max(s * e, s * (e - 0.05)),
            z0,
            z1,
            c,
            c >= 16 ? "reactor 1" : "plate",
          ]);
        }
    for (const [x, y, w] of [
      [0, 0, 0.55],
      [-1.5, 1, 0.26],
      [1.4, -1.2, 0.3],
      [1.1, 1.5, 0.18],
    ])
      B.push([x - w, x + w, y - w, y + w, high - 0.6, roof, 15, "tank", 1.4]);
    return B;
  },
  // a bridge along y from one gallery to the other: a grated floor between lattice girders, hand rails, a few boards where the grating is gone
  navebridge({ len, w = 2, h = 0.7 }) {
    const B = [
      [0, w, 0, len, -0.14, 0, 14, "grate", 2],
      [-0.12, 0, 0, len, -h, 0.05, 13, "truss", h],
      [w, w + 0.12, 0, len, -h, 0.05, 13, "truss", h],
      [w / 2 - 0.14, w / 2 + 0.14, 0, len, -h + 0.05, -0.2, 15, "tank", 1],
    ];
    for (const x of [-0.08, w]) {
      for (let y = 0; y <= len; y += len / Math.round(len / 1.5)) B.push([x, x + 0.08, y - 0.04, y + 0.04, 0, 0.46, 14]);
      for (const z of [0.24, 0.42]) B.push([x + 0.02, x + 0.06, 0, len, z, z + 0.05, 13]);
    }
    for (let y = 2.4; y < len - 1; y += 5.1) B.push([0.12, w - 0.12, y, y + 0.7, 0, 0.035, 3, "rib", 0.7]);
    return B;
  },
  // washing lines from one side to the other: [x, y0, y1, z, seed]; clothes, blankets, a child's things
  navelines({ lines }) {
    const B = [];
    for (const [x, y0, y1, z, n] of lines) {
      B.push([x - 0.012, x + 0.012, y0, y1, z, z + 0.025, 15]);
      for (let y = y0 + 0.4 + hsh(n, 1, 9); y < y1 - 1; ) {
        const i = Math.round(y * 10),
          w = 0.35 + hsh(i, n, 11) * 0.65,
          l = 0.4 + hsh(i, n, 12) * 0.85;
        if (hsh(i, n, 13) < 0.72)
          B.push([x - 0.02, x + 0.02, y, y + w, z - l, z, NAVE_CLOTH[(hsh(i, n, 14) * 8) | 0], "rib", 1.1]);
        y += w + 0.12 + hsh(i, n, 15) * 0.7;
      }
    }
    return B;
  },
  // rails along an edge: [x0, x1, y, z] along the hall, or [x, y0, y1, z] with `across`: thin posts and two bars, here and there a cloth over them
  naverails({ along = [], across = [] }) {
    const B = [];
    const rail = (a0, a1, at, z, ax) => {
      const box = (p0, p1, q0, q1, z0, z1, c, look) =>
        B.push(ax ? [q0, q1, p0, p1, z0, z1, c, look, 1] : [p0, p1, q0, q1, z0, z1, c, look, 1]);
      const n = Math.max(1, Math.round((a1 - a0) / 1.6));
      for (let i = 0; i <= n; i++) {
        const p = a0 + ((a1 - a0) * i) / n;
        box(Math.max(a0, p - 0.03), Math.min(a1, p + 0.03), at - 0.03, at + 0.03, z - 0.1, z + 0.45, 14);
      }
      for (const h of [0.22, 0.43]) box(a0, a1, at - 0.014, at + 0.014, z + h, z + h + 0.028, 13);
      box(a0, a1, at - 0.014, at + 0.014, z, z + 0.05, 15);
      for (let i = 0; i < n; i++) {
        const k = hsh(i, Math.round(at * 7 + z), 33);
        if (k < 0.2)
          box(
            a0 + ((a1 - a0) * i) / n + 0.3,
            a0 + ((a1 - a0) * i) / n + 0.3 + 0.4 + k * 3,
            at - 0.045,
            at + 0.045,
            z + 0.02 + k * 0.6,
            z + 0.485,
            NAVE_CLOTH[(k * 40) | 0],
            "rib",
          );
      }
    };
    for (const [a, b, y, z] of along) rail(a, b, y, z, false);
    for (const [x, a, b, z] of across) rail(a, b, x, z, true);
    return B;
  },
  // the leaf in the foot of the great door: w wide, h high; it winds up into the steel over it
  naveleaf({ w, h }) {
    const B = [[-0.09, 0.09, 0.02, w - 0.02, 0, h, 13, "plate", 1.2]];
    for (const z of [0, h * 0.48, h - 0.14])
      B.push([-0.13, 0.13, 0.02, w - 0.02, z, z + 0.14, z ? 14 : 4, z ? "rib" : "hazard", 0.6]);
    return B;
  },
  // a grating over a low way, w wide, that slides off to one side
  navegrate({ w, h = 0.8 }) {
    const B = [[0, w, -0.03, 0.03, 0, 0.05, 14], [0, w, -0.03, 0.03, h - 0.05, h, 14]]; // prettier-ignore
    for (let x = 0; x < w; x += 0.125) B.push([x, x + 0.045, -0.02, 0.02, 0.04, h - 0.04, 15]);
    return B;
  },
  // the far bulkhead over the way to the hangar: the great door that has not moved in a lifetime, with a small one let into its foot
  navebulk({ y0, y1, high, half, door, roof }) {
    const face = (a, b, z0, z1, paint, more = 0) => [
        -0.05 - more,
        0,
        a,
        b,
        z0,
        z1,
        14,
        "plate",
        2,
        { d: 0, s: -1, px: 12, paint },
      ],
      [d0, d1, dz] = door;
    return [
      face(y0, -half, 0, roof, (u, z) => navePlate(u, z, 1)),
      face(half, y1, 0, roof, (u, z) => navePlate(u, z, 1)),
      face(-half, half, high, roof, (u, z) => navePlate(u, z, 1)),
      face(-half, d0, 0, high, (u, z) => naveGate(u, z, half, high), 0.1),
      face(d1, half, 0, high, (u, z) => naveGate(u, z, half, high), 0.1),
      face(d0, d1, dz, high, (u, z) => naveGate(u, z, half, high), 0.1),
      [-0.75, -0.1, -half - 0.7, -half, 0, high + 0.7, 14, "plate", 1.4],
      [-0.75, -0.1, half, half + 0.7, 0, high + 0.7, 14, "plate", 1.4],
      [-0.75, -0.1, -half, half, high, high + 0.7, 14, "plate", 1.4],
      [-0.5, -0.1, d0 - 0.35, d0, 0, dz + 0.3, 4, "hazard", 0.6],
      [-0.5, -0.1, d1, d1 + 0.35, 0, dz + 0.3, 4, "hazard", 0.6],
      [-0.5, -0.1, d0, d1, dz, dz + 0.3, 4, "hazard", 0.6],
    ];
  },
});
// ----- the shafts of cold light that fall in through the slots high in the walls (level key `shafts`: [from, to, how much wider with every
// cell, how strong, the bay it falls into]), seen in the dust of the hall; a shaft sinks and comes back as something passes outside -----
on("draw", () => {
  if (!LEVEL.shafts) return;
  deckDraw(() => {
    let n = 0;
    for (const [a, b, wide, k] of LEVEL.shafts) {
      const far = Math.hypot((a[0] + b[0]) / 2 - CX, (a[1] + b[1]) / 2 - CY);
      if (far < 7 || far > 42 || (b[0] - CX) * DX + (b[1] - CY) * DY < 0 || n++ > 1) continue; // (two at most: close by they fill the picture for nothing)
      const d = a.map((v, i) => b[i] - v),
        pulse = 0.82 + 0.18 * Math.sin(TIME * 0.31 + a[0]);
      beamDraw(a, norm3(d), Math.hypot(...d), wide, k * pulse);
    }
  });
});

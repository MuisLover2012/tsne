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
const NAVE_CLOTH = [2, 13, 7, 3, 12, 9, 13, 3];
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
      for (const s of [-1, 1]) {
        const seen = { only: s > 0 ? "x+x-y-z-" : "x+x-y+z-" }; // (their backs and tops are against the roof)
        for (let i = 0; i < N; i++) {
          if (broken.some(b => b[0] === rx && b[1] === s && i / N >= b[2] / 14)) continue;
          const a = i / N,
            b = (i + 1) / N,
            z0 = zAt(a),
            z1 = zAt(b),
            ya = mid + s * half * (1 - a),
            yb = mid + s * half * (1 - b),
            [lo, hi] = [Math.min(ya, yb), Math.max(ya, yb)];
          B.push([rx + 0.18, rx + 0.82, lo, hi, z0 - 0.75, z1 + 0.05, 14, "plate", 1.6, seen]);
          B.push([rx + 0.06, rx + 0.94, lo, hi, z0 - 0.95, z0 - 0.75, 13, "plate", 1.6, seen]);
        }
      }
    for (const k of [0.36, 0.7])
      for (const s of [-1, 1]) {
        const y = mid + s * half * (1 - k);
        B.push([g.x0, g.x1 + 1, y - 0.14, y + 0.14, zAt(k) + 0.25, zAt(k) + 0.75, 15, "truss", 0.5]);
      }
    B.push([g.x0, g.x1 + 1, mid - 0.5, mid + 0.5, g.roof - 1, g.roof - 0.15, 14, "truss", 0.85]);
    return B;
  },
  // a length of rib torn out of the vault, hanging from its top end (0, 0, 0): its two flanges, the web between, a torn foot, a stub of cable
  navebeam({ len }) {
    const B = [
      [-0.4, 0.4, -0.3, -0.18, -len, 0, 13, "plate", 1.4],
      [-0.4, 0.4, 0.18, 0.3, -len + 0.5, 0, 13, "plate", 1.4],
      [-0.12, 0.12, -0.18, 0.18, -len + 0.25, 0, 14, "truss", 0.6],
      [-0.3, 0.3, -0.22, 0.22, -0.3, 0.12, 15, "plate", 1],
      [-0.3, -0.1, 0.18, 0.28, -len - 0.1, -len + 0.5, 15, "plate", 1],
      [0.2, 0.24, -0.1, -0.06, -len - 1.1, -len + 0.4, 0, "plate", 1],
    ];
    for (let z = -len + 1; z < -0.4; z += 1.3) B.push([-0.44, 0.44, -0.33, 0.33, z, z + 0.14, 15, "plate", 1]);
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
  // the ship's old reactor: a round drum as high as the galleries, built of 16 staves set in a ring (each a model of its own, turned round its middle).
  // One stave: its wall painted in worn plates, broad hoops, a round of grating where they used to walk, a stepped crown; every other one has its tall
  // slots in a deep frame, the lowest still lit
  navestave({ r, high, k }) {
    const B = [],
      half = q => q * Math.tan(Math.PI / 16) + 0.004,
      slot = k % 2 === 0,
      SLOTS = [
        [0.95, 2.35, 20],
        [3.4, 5, k % 4 ? 19 : 20],
        [5.95, 7.9, k % 4 ? 3 : 19],
        [8.8, high - 2, k % 8 ? 0 : 3],
      ],
      HOOPS = [2.7, 5.4, 8.25, high - 1.75],
      band = (q0, q1, z0, z1, c, look, sc = 1.2, only = "x+z+z-") =>
        B.push([q0, q1, -half(q1), half(q1), z0, z1, c, look, sc, { only }]);
    band(r - 0.3, r + 0.4, 0, 0.22, 13, "plate", 0.8, "x+z+");
    band(r - 0.3, r + 0.2, 0.22, 0.55, 15, "plate", 1, "x+z+");
    const paint = (u, z) => {
      const m = Math.abs(u),
        hoop = HOOPS.find(h => z < h),
        run = Math.max(0, vnz((u + k * 3) * 5, z * 0.35, 95, 6) - 0.45) * 2.4 * (hoop ? Math.max(0, 1 - (hoop - z) / 1.7) : 0.4), // run-off under each hoop
        old = vnz((u + k * 2) * 1.3, z * 0.8, 96, 6);
      if (half(r) - m < 0.035) return [0, 0.5]; // the seam between two staves
      if (half(r) - m < 0.1) return [15, (z * 3.2) % 1 < 0.2 ? -0.5 : 0.1]; // and its rivets
      if (slot)
        for (const [a, b] of SLOTS)
          if (m < 0.4 && z > a - 0.22 && z < b + 0.22) return m > 0.33 || z < a - 0.14 || z > b + 0.14 ? [13, 0.3] : [0, 0.2];
      if (z % 0.92 < 0.05) return [0, 0.6];
      if (!slot && m < 0.3 && z % 2.76 > 1.4 && z % 2.76 < 2.5) return (z * 5) % 1 < 0.4 ? [0, 0.5] : [15, 0.1]; // vents
      return run > 0.75 ? [3, 2.2 + run * 0.4] : [(Math.floor(z / 0.92) + k) % 3 ? 14 : 15, 0.2 + run + (old - 0.5) * 1.3];
    };
    B.push([r - 0.01, r, -half(r), half(r), 0.5, high - 1.4, 14, "plate", 2, { d: 0, s: 1, px: 14, paint, only: "x+" }]);
    for (const h of HOOPS) band(r - 0.05, r + 0.17, h, h + 0.34, 13, "plate", 0.9);
    band(r, r + 0.75, 5.86, 5.92, 14, "grate", 1);
    B.push([r + 0.7, r + 0.73, -half(r + 0.7), half(r + 0.7), 6.28, 6.32, 13, "plate", 1, { only: "x+x-" }]); // its rail
    band(r * 0.7, r * 0.86, high - 1.4, high - 0.7, 15, "plate", 1.2, "x+z+");
    band(r * 0.2, r * 0.6, high - 0.7, high + 0.3, 14, "tank", 1.2, "x+z+");
    if (slot)
      for (const [z0, z1, c] of SLOTS)
        B.push([r, r + 0.012, -0.15, 0.15, z0, z1, c, c >= 16 ? "reactor 1" : "plate", 1, { only: "x+" }]);
    return B;
  },
  // the pipes from the drum's crown up to the roof
  navecrown({ high, roof }) {
    return [
      [0, 0, 0.55],
      [-1.5, 1, 0.26],
      [1.4, -1.2, 0.3],
      [1.1, 1.5, 0.18],
    ].map(([x, y, w]) => [x - w, x + w, y - w, y + w, high - 0.6, roof, 15, "tank", 1.4, { only: "x+x-y+y-" }]);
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
      B.push([x - 0.012, x + 0.012, y0, y1, z, z + 0.025, 15, "plate", 1, { only: "x+x-" }]);
      for (let y = y0 + 0.4 + hsh(n, 1, 9); y < y1 - 1; ) {
        const i = Math.round(y * 10),
          w = 0.35 + hsh(i, n, 11) * 0.65,
          l = 0.4 + hsh(i, n, 12) * 0.85;
        if (hsh(i, n, 13) < 0.72)
          B.push([x - 0.02, x + 0.02, y, y + w, z - l, z, NAVE_CLOTH[(hsh(i, n, 14) * 8) | 0], "cloth", 1.1, { only: "x+x-" }]);
        y += w + 0.12 + hsh(i, n, 15) * 0.7;
      }
    }
    return B;
  },
  // rails along an edge: [x0, x1, y, z] along the hall, or [x, y0, y1, z] with `across`: thin posts and two bars, here and there a cloth over them
  naverails({ along = [], across = [] }) {
    const B = [];
    const rail = (a0, a1, at, z, ax) => {
      const flat = { only: ax ? "x+x-" : "y+y-" }, // (thin things: their two broad sides are all you make out)
        box = (p0, p1, q0, q1, z0, z1, c, look, only) =>
          B.push(ax ? [q0, q1, p0, p1, z0, z1, c, look, 1, only] : [p0, p1, q0, q1, z0, z1, c, look, 1, only]);
      const n = Math.max(1, Math.round((a1 - a0) / 1.6));
      for (let i = 0; i <= n; i++) {
        const p = a0 + ((a1 - a0) * i) / n;
        box(Math.max(a0, p - 0.03), Math.min(a1, p + 0.03), at - 0.03, at + 0.03, z - 0.1, z + 0.45, 14, "plate", {
          only: "x+x-y+y-",
        });
      }
      for (const h of [0.22, 0.43])
        box(a0, a1, at - 0.014, at + 0.014, z + h, z + h + 0.028, 13, "plate", h > 0.4 ? undefined : flat);
      box(a0, a1, at - 0.014, at + 0.014, z, z + 0.05, 15, "plate", flat);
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
            "cloth",
          );
      }
    };
    for (const [a, b, y, z] of along) rail(a, b, y, z, false);
    for (const [x, a, b, z] of across) rail(a, b, x, z, true);
    return B;
  },
  // what lies on the hall's floor: `plates`, sheets laid end to end where everybody walks ([x0, y0, x1, y1] each run, along x or along y); `hoses` over
  // the floor (corner points, how thick, a colour), under a kick plate where they cross the way; `grates` over the pump way ([x, y, how long, how wide]),
  // lit from under; `poles` that hold the lines over the way: [x, y, how high]
  navefloor({ plates = [], hoses = [], grates = [], poles = [] }) {
    const B = [],
      top = { only: "z+" };
    for (const [n, [x0, y0, x1, y1]] of plates.entries()) {
      const lies = x1 - x0 > y1 - y0,
        [a0, a1, w] = lies ? [x0, x1, y1 - y0] : [y0, y1, x1 - x0];
      for (let a = a0, i = 0; a < a1 - 0.3; i++) {
        const l = Math.min(a1 - a, 1.5 + hsh(i, n, 21) * 1.3),
          off = (hsh(i, n, 22) - 0.5) * 0.24,
          r = hsh(i, n, 23),
          half = r < 0.4 ? 0.5 : 1, // two narrow sheets side by side, or one
          c = r < 0.3 ? 13 : 14;
        for (let k = 0; k < 1; k += half) {
          const [b0, b1] = [k * w + off + 0.02, (k + half) * w + off - 0.02],
            o = k ? 0.1 : 0,
            z = 0.012 + (i % 2) * 0.006;
          if (hsh(i, n, 24 + k) < 0.06) continue; // one is missing
          B.push(lies ? [a + o, a + l - 0.03, y0 + b0, y0 + b1, 0, z, k ? 14 : c, r > 0.12 ? "plate" : "grate", 1.2, top] : [x0 + b0, x0 + b1, a + o, a + l - 0.03, 0, z, k ? 14 : c, r > 0.12 ? "plate" : "grate", 1.2, top]); // prettier-ignore
        }
        a += l;
      }
    }
    for (const [pts, t, c] of hoses)
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = [pts[i - 1], pts[i]],
          x = [Math.min(a[0], b[0]), Math.max(a[0], b[0])],
          y = [Math.min(a[1], b[1]), Math.max(a[1], b[1])];
        B.push([x[0] - t / 2, x[1] + t / 2, y[0] - t / 2, y[1] + t / 2, 0, t * 0.8, c, "tank", 0.6]);
        if (y[1] - y[0] > 3 && y[0] < 23 && y[1] > 25)
          B.push([x[0] - 0.22, x[1] + 0.22, 23, 25, 0, t * 0.8 + 0.015, 15, "plate", 0.6]);
      }
    for (const [x, y, l, w] of grates) {
      B.push([x, x + l, y, y + w, 0, 0.02, 19, "grateglow", 1, top]);
      for (let i = 0; i < l / 0.2; i++) B.push([x + i * 0.2, x + i * 0.2 + 0.11, y, y + w, 0, 0.024, 0, "plate", 1, top]);
      B.push([x, x + l, y + w / 2 - 0.03, y + w / 2 + 0.03, 0, 0.027, 15, "plate", 1, top]);
      for (const q of [y - 0.1, y + w]) B.push([x - 0.1, x + l + 0.1, q, q + 0.1, 0, 0.03, 13, "plate", 0.6]);
      for (const q of [x - 0.1, x + l]) B.push([q, q + 0.1, y, y + w, 0, 0.03, 13, "plate", 0.6]);
    }
    for (const [x, y, h] of poles) B.push([x - 0.05, x + 0.05, y - 0.05, y + 0.05, 0, h, 15, "tank", 1], [x - 0.18, x + 0.18, y - 0.18, y + 0.18, 0, 0.05, 14, "plate", 0.5]); // prettier-ignore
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
      if (far < 7 || far > 42 || (b[0] - CX) * DX + (b[1] - CY) * DY < 0 || n++) continue; // (one at a time: close by they fill the picture for nothing)
      const d = a.map((v, i) => b[i] - v),
        pulse = 0.82 + 0.18 * Math.sin(TIME * 0.31 + a[0]);
      beamDraw(a, norm3(d), Math.hypot(...d), wide, k * pulse);
    }
  });
});

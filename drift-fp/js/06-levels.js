// ===== levels: Concord Spire (your skiff docks below it) and the districts around the great shaft, each its own map =====
function snapLevel(L) {
  Object.assign(L, { MW, MH, MAP, FLR, CFL, CCL, DOORS, PROPS, LAMPS, LMW, LMH, LMS, LMF, LM, DUST, NPCS, region });
  return L;
}
function useLevel(L) {
  if (CUR === L) return;
  if (CUR) {
    const pg = ENEMIES.some(e => e.purge && !e.dead);
    CUR.enemies = ENEMIES.filter(e => !e.purge);
    CUR.loot = LOOT;
    if (pg) {
      HOSTILE = false;
      setTimeout(() => toast("You lost the purge squad. For now.", 2.5), 300);
    }
  }
  ({ MW, MH, MAP, FLR, CFL, CCL, DOORS, PROPS, LAMPS, LMW, LMH, LMS, LMF, LM, DUST, NPCS, region } = L);
  WCACHE.length = 0;
  CUR = L;
  LM[0] = -9;
  ENEMIES = L.enemies || [];
  LOOT = L.loot || [];
  BOLTS = [];
  DECALS = [];
  WPARTS = [];
}
const LEVELS = { spire: snapLevel({ id: "spire", n: "Concord Spire", tram: { x: 22.5, y: 9.5, a: -Math.PI / 2 } }) };
CUR = LEVELS.spire;
const shopfront = k => (x, y) => {
  const [a, b] = [
    [2, 12],
    [9, 12],
    [6, 4],
    [1, 4],
    [7, 13],
  ][k % 5];
  if (y >= 3 && y <= 7) return [(x >> 2) & 1 ? a : b, (y - 3) * 0.08];
  if (y === 8) return [0, 0];
  if (y >= 9 && y <= 11) {
    if (x >= 6 && x <= 25 && hsh(x, y, k + 40) < 0.5) return [16 + [4, 11, 12, 3][k % 4], 0];
    return [0, 0];
  }
  if (y >= 12 && y <= 23) {
    if (x <= 2 || x >= 29 || y === 12 || y === 23) return [15, 0];
    if ((x + y) % 11 === 0) return [10, 0];
    const g = hsh(x >> 1, y >> 1, k + 41);
    return g < 0.14 ? [[3, 4, 6, 2, 12][((g * 36) | 0) % 5], 0] : [8, 0.15];
  }
  return [15, 0.1];
};
const rust = k => (x, y) => {
  const c = [3, 2, 15, 14, 1, 3][(hsh(x >> 3, y >> 3, k) * 6) | 0];
  if ((x & 7) === 0 || (y & 7) === 0) return [0, 0.1];
  if ((x & 7) === 1 && (y & 7) === 1) return [13, 0];
  if (hsh(k, 0, 9) < 0.6 && Math.abs(y - 17 - Math.sin(x * 0.6 + k) * 2.5) < 1) return [[5, 11, 4, 12, 2][k % 5], 0];
  return [c, (vnz(x / 3, y / 5, k, 11) - 0.5) * 0.6];
};
const neon = k => (x, y) => {
  const tube = 16 + [1, 11, 2, 4][k % 4],
    tube2 = 16 + [11, 1, 4, 2][k % 4];
  if (y === 5 || y === 25) return [tube, 0];
  if (x >= 7 && x <= 24 && y >= 9 && y <= 20) {
    if (x === 7 || x === 24 || y === 9 || y === 20) return [tube2, 0];
    return hsh(x, y, k + 50) < 0.3 ? [tube, 0] : [0, 0];
  }
  return [(x & 7) === 0 ? 0 : 1, (y / 31) * 0.4];
};
const stone = k => (x, y) => {
  const row = (y / 6) | 0,
    bx = ((x + (row & 1) * 4) / 8) | 0;
  if (y % 6 === 0 || (x + (row & 1) * 4) % 8 === 0) return [15, 0.1];
  return [hsh(bx, row, k) < 0.5 ? 13 : 14, (vnz(x / 2, y / 2, k, 16) - 0.5) * 0.4];
};
const vines = k => (x, y) => {
  if (y >= 3 && y <= 4) return [21, 0];
  const v = vnz(x / 3, y / 3, k, 11);
  if (v > 0.72) return [5, 0];
  if (v > 0.55) return [6, v - 0.55];
  return [7, (x & 7) === 0 ? 0.2 : 0];
};
const crowd = k => (x, y) => {
  const r = ((y - 3) / 4) | 0,
    yy = (y - 3) & 3;
  if (yy === 0) return [15, 0.2];
  const p = (x / 3) | 0;
  if (yy === 1) return x % 3 === 1 ? [[3, 4, 2, 12][(hsh(p, r, k) * 4) | 0], 0] : [0, 0.2];
  return [[2, 9, 6, 3, 4, 12, 10, 1][(hsh(p, r, k + 1) * 8) | 0], yy === 3 ? 0.2 : 0];
};
const shelves = k => (x, y) => {
  if (y % 7 === 3) return [15, 0];
  if (x <= 1 || x >= 30) return [1, 0.2];
  const sh = (y / 7) | 0,
    sp = hsh(x >> 1, sh, k);
  if (sp < 0.12) return [0, 0.3];
  if (y % 7 < 1 + ((sp * 3) | 0)) return [0, 0.2];
  return [[2, 1, 9, 7, 3, 4, 13][((sp * 7 * 7) | 0) % 7], (x & 1) * 0.15];
};
// --- floors and ceilings ---
const pave = k =>
  mk((x, y) => {
    if ((x & 15) === 0 || (y & 15) === 0) return [0, 0.15];
    return [hsh((x >> 4) + k, y >> 4, 62) < 0.5 ? 14 : 15, fbase(x, y, 63 + k)];
  });
const DFL = {
  pave: [pave(0), pave(1)],
  grass: [
    mk((x, y) => {
      if ((x & 15) === 0 || (y & 15) === 0) return [0, 0.2];
      if ((x & 15) === 8 && (y & 15) === 8) return [23, 0];
      const b = hsh(x, y, 64);
      return [b < 0.1 ? 5 : b < 0.5 ? 6 : 7, 0.3 + (b - 0.5) * 0.3];
    }),
    mk((x, y) => {
      if ((x & 15) === 0 || (y & 15) === 0) return [0, 0.2];
      const b = hsh(x, y, 65);
      return [b < 0.06 ? 11 : b < 0.6 ? 7 : 6, 0.35 + (b - 0.5) * 0.3];
    }),
  ], // synth-turf in panels, lit drains
  pitchA: [mk((x, y) => [6, fbase(x, y, 66) * 0.6])],
  pitchB: [mk((x, y) => [5, -0.2 + fbase(x, y, 67) * 0.6])],
  lineV: [mk((x, y) => (x === 15 || x === 16 ? [12, 0] : [6, fbase(x, y, 66) * 0.6]))],
  lineH: [mk((x, y) => (y === 15 || y === 16 ? [12, 0] : [6, fbase(x, y, 66) * 0.6]))],
  rust: [
    mk((x, y) => {
      const v = vnz(x / 5, y / 5, 68, 7);
      if ((x & 15) === 0 || (y & 15) === 0) return [0, 0.2];
      return [v > 0.7 ? 1 : 15, (v - 0.5) * 0.5];
    }),
    mk((x, y) => {
      if ((x & 15) === 0 || (y & 15) === 0) return [0, 0.2];
      if ((y & 15) === 8 && (x & 15) > 4 && (x & 15) < 12) return [x & 1 ? 0 : 15, 0.1];
      return [hsh(x >> 4, y >> 4, 69) < 0.4 ? 15 : 14, fbase(x, y, 69) + (hsh(x >> 1, y >> 1, 70) < 0.06 ? 0.35 : 0)];
    }),
  ],
  neon: [
    mk((x, y) => {
      const h = hsh(x >> 2, y, 70);
      if (h < 0.03) return [27, 0];
      if (h < 0.05) return [17, 0];
      return [0, (vnz(x / 4, y / 2, 71, 8) - 0.5) * 0.4];
    }),
  ],
  stone: [
    mk((x, y) => {
      if ((x & 15) === 0 || (y & 15) === 0) return [15, 0.1];
      return [((x >> 4) + (y >> 4)) & 1 ? 13 : 14, fbase(x, y, 72)];
    }),
  ],
  wood: [
    mk((x, y) => {
      if ((y & 7) === 0) return [0, 0.1];
      return [(y >> 3) & 1 ? 2 : 3, (vnz(x / 8, y / 2, 73, 4) - 0.5) * 0.5];
    }),
  ],
};
const DCEIL = {
  high: mk((x, y) => {
    const h = hsh(x, y, 74);
    if (h < 0.004) return [28, 0];
    if (h < 0.01) return [20, 0];
    return [0, 0.4 + (vnz(x / 6, y / 6, 75, 5) - 0.5) * 0.3];
  }),
  grow: mk((x, y) =>
    x >= 4 && x <= 27 && (y === 8 || y === 9 || y === 22 || y === 23) ? [21, 0] : x === 0 || y === 0 ? [0, 0] : [7, 0.3],
  ),
  flood: mk((x, y) => {
    const d = Math.hypot(x - 15.5, y - 15.5);
    if (d < 5) return [28, 0];
    if (d < 7) return [13, 0];
    return [0, 0.5];
  }),
};
// --- new props for the districts ---
Object.assign(PROP_M, {
  stall: model(24, 20, 30, k => {
    k.bev(0, 23, 8, 19, 0, 12, 15, 1);
    k.paint(0, 23, 8, 8, 4, 10, (x, y, z) => (hsh(x, z, 9) < 0.4 ? 27 : 0));
    k.paint(0, 23, 8, 19, 12, 12, 14);
    k.box(1, 1, 2, 2, 0, 27, 15);
    k.box(22, 22, 2, 2, 0, 27, 15);
    k.box(0, 23, 0, 12, 26, 27, 15);
    k.box(0, 23, 0, 0, 25, 25, 26);
    for (let x = 3; x <= 20; x += 4) k.box(x, x + 2, 12, 15, 13, 15, [13, 14, 9, 7][x % 4]);
    k.box(9, 14, 1, 1, 19, 24, 0);
    k.paint(9, 14, 1, 1, 20, 23, (x, y, z) => ((x + z) & 1 ? 18 : 0));
  }),
  tree: model(20, 20, 32, k => {
    k.cyl(10, 10, 7, 0, 5, 15);
    k.cyl(10, 10, 6, 5, 5, 3);
    k.cyl(10, 10, 1.4, 6, 18, 2);
    for (const [x, y, z, r] of [
      [10, 10, 24, 7],
      [6, 8, 20, 5],
      [14, 12, 21, 5],
      [10, 14, 27, 4],
    ])
      k.ball(x, y, z, r, r, r, 6);
    k.paint(0, 19, 0, 19, 26, 31, 5);
  }),
  post: model(8, 8, 32, k => {
    k.cyl(4, 4, 2, 0, 1, 15);
    k.cyl(4, 4, 1, 2, 26, 14);
    k.box(2, 5, 2, 5, 27, 29, 15);
    k.box(3, 4, 3, 4, 26, 26, 28);
  }),
  goal: model(8, 40, 26, k => {
    k.box(0, 1, 0, 1, 0, 25, 12);
    k.box(0, 1, 38, 39, 0, 25, 12);
    k.box(0, 1, 0, 39, 24, 25, 12);
    for (let y = 2; y < 38; y += 3) for (let z = 0; z < 24; z += 3) k.box(6, 6, y, y, z, z, 13);
    k.box(2, 7, 0, 39, 24, 24, 13);
  }),
  ball: model(6, 6, 6, k => {
    k.ball(3, 3, 3, 3, 3, 3, 12);
    k.paint(0, 5, 0, 5, 2, 3, 0);
  }),
  shack: model(30, 24, 30, k => {
    k.box(0, 29, 0, 23, 0, 22, 3);
    k.paint(0, 29, 0, 23, 0, 22, (x, y, z) => (((x >> 3) + (z >> 3)) & 1 ? 2 : 3));
    k.box(-1, 30, -1, 24, 23, 24, 14);
    k.box(10, 18, 23, 23, 0, 16, 0);
    k.box(22, 26, 23, 23, 10, 15, 20);
  }),
  tub: model(16, 16, 12, k => {
    k.cyl(8, 8, 8, 0, 11, 14);
    k.cyl(8, 8, 6.5, 2, 11, 255);
    k.cyl(8, 8, 6.5, 1, 1, 15);
  }),
});
// --- people: random looks, shared between several citizens so the voxel builds stay cheap ---
const LOOKS = [];
function citizenLook(i) {
  if (!LOOKS[i]) {
    const s0 = seed;
    seed = 900 + i * 13;
    const pk = a => a[(rnd() * a.length) | 0];
    const o = {
      skin: pk([4, 3, 2, 1]),
      hs: pk([0, 1, 1, 2]),
      chin: pk(["pointed", "round", "square", "strong"]),
      style: pk(HAIRS)[0],
      hair: pk([0, 1, 2, 3, 4, 12, 13, 9]),
      suit: pk([9, 8, 7, 6, 2, 1, 14, 15, 12, 3, 5, 10]),
      acc: pk([4, 11, 5, 3, 12, 2, 10]),
      dark: pk([8, 15, 1, 0, 7, 14]),
      coat: rnd() < 0.3,
      mouth: pk([1, 2, 3]),
    };
    if (rnd() < 0.25) o.beard = o.hair;
    if (rnd() < 0.03) o.cy = { [pk(["arms", "legs", "spine"])]: 1 };
    LOOKS[i] = {
      look: o,
      vox: { idle: voxPerson(o, "idle"), a: voxPerson(o, "a"), b: voxPerson(o, "b"), work: voxPerson(o, "work") },
    };
    seed = s0;
  }
  return LOOKS[i];
}
// guards in armour and helmets: white and cyan for the Council, gunmetal and red for the Concord Guard
const GLOOKS = {};
let TRAM = null;
// the ride: the far side of the shaft slides past the windows
function renderTram() {
  const off = (TRAM ? TRAM.t : 0) * 70,
    k = Math.min(1, (TRAM ? TRAM.t : 0) / 0.6);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const sx = ((x * 1.2 + off) | 0) % 512,
        sy = clamp((y * 0.9 + 20) | 0, 0, 179);
      FB[y * W + x] = SHAFT[sy * 512 + sx];
    }
  const r = (x0, y0, x1, y1, c) => {
    for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) FB.fill(c, y * W + Math.max(0, x0), y * W + Math.min(W, x1));
  };
  r(0, 0, W, 26, 15);
  r(0, 24, W, 26, 13);
  for (let x = 40; x < W; x += 120) r(x, 8, x + 40, 12, 12); // ceiling and its light strips
  for (let x = -((off * 0.0) | 0); x < W; x += 106) r(x, 26, x + 12, 128, 15); // window pillars
  r(0, 128, W, H, 15);
  r(0, 128, W, 131, 13);
  for (let x = 10; x < W; x += 53) {
    r(x, 138, x + 34, 160, 9);
    r(x, 134, x + 34, 140, 8);
  } // seats
  if (k < 1) for (let i = 0; i < W * H; i++) if (((i * 7) & 15) > k * 16) FB[i] = 0;
}
const portraitTram = grid(
  [
    "kkkkkkkkkkkk",
    "k9999999999k",
    "k9bbbbbbbb9k",
    "k9bbbbbbbb9k",
    "k9999999999k",
    "k9444444449k",
    "k9999999999k",
    "k99kk99kk99k",
    "kkkkkkkkkkkk",
    "..k......k..",
    "..kk....kk..",
    "............",
  ],
  { k: 0, 9: 9, b: 11, 4: 4 },
);

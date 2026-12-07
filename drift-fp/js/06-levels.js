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
// ===== the districts around the great shaft =====
// Every district is generated from a seed (streets, buildings, rooms, a landmark, props, lamps and people), so the ring
// can hold many of them without a hand-drawn map each. The near edge of every district is the tram platform, with
// windows down into the shaft.
// --- surfaces for the districts' walls ---
const facade = k => (x, y) => {
  const base = [14, 7, 8, 1, 15][k % 5];
  if (x === 0) return [0, 0];
  if (x === 1) return [13, 0.1];
  for (const wx of [5, 18])
    if (x >= wx && x <= wx + 8 && y >= 5 && y <= 14) {
      if (x === wx || y === 5) return [0, 0];
      if (x === wx + 8 || y === 14) return [13, 0];
      const on = hsh(k * 7 + wx, y >> 3, 31) < 0.6;
      if (x === wx + 4 || y === 9) return [15, 0];
      return on ? [hsh(k, wx, 32) < 0.5 ? 20 : 19, 0] : [8, 0.2];
    }
  if (y === 16) return [13, -0.1];
  if (y === 17 && (x & 3) === 0) return [13, 0];
  if (y === 18) return [0, 0.2];
  return [base, (x & 15) < 2 ? 0.2 : -0.1 + (y / 31) * 0.3];
};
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
const scoreboard = (x, y) => {
  if (y < 3 || y > 26 || x < 1 || x > 30) return [0, 0];
  if (x === 1 || x === 30 || y === 3 || y === 26) return [13, 0];
  const dg = [
    [1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1],
  ];
  for (const [ox, d] of [
    [6, 0],
    [19, 1],
  ]) {
    const gx = ((x - ox) / 2) | 0,
      gy = ((y - 8) / 2) | 0;
    if (gx >= 0 && gx < 3 && gy >= 0 && gy < 5) return dg[d][gy * 3 + gx] ? [20, 0] : [0, 0];
  }
  if (y === 22 && x > 4 && x < 27) return [x < 16 ? 19 : 21, 0];
  return [0, 0];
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
function guardLook(rich) {
  const k = rich ? 1 : 0;
  if (!GLOOKS[k]) {
    const o = Object.assign(
      {},
      citizenLook(k ? 7 : 11).look,
      rich
        ? { suit: 12, dark: 13, acc: 11, belt: 15, helmet: 12, visor: 11, coat: false }
        : { suit: 15, dark: 14, acc: 2, belt: 0, helmet: 14, visor: 2, coat: false },
    );
    GLOOKS[k] = {
      look: o,
      vox: { idle: voxPerson(o, "idle"), a: voxPerson(o, "a"), b: voxPerson(o, "b"), work: voxPerson(o, "work") },
    };
  }
  return GLOOKS[k];
}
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
// ===== the Concord: the fleet's hub ship =====
// A loading bay at the bottom with room for thousands of ships, the Core with its reactor ring in the middle, and two
// great arms of city running out from it in different directions. Each arm is planned like a real city: a tram line in
// its own walled cutting with a station for every district, a tree-lined promenade down the middle, a grid of streets,
// and blocks built to their zone (courtyard housing, towers on podiums, market halls, factories, shanties). Tall
// buildings stand near the stations and the promenade, low ones at the back; the arena sits at the far end with its
// own grounds. Everything is generated from a seed the first time you go there.
// --- tower facades: one storey per texture ---
// win: rect (two windows), arch (two arched windows), tall (a glass curtain), small (cottage windows with shutters)
// Building materials say how well people live. The rich build in black glass and chrome with light running along every
// floor; the middle lives in ferrocrete hab-stacks with air units bolted on and cages for balconies; the poor in
// corrugated scrap, patched and rusting, with stolen power lines strung between.
const TSTY = {
  gilded: { b: 0, b2: 8, tr: 11, gl: 8, lit: [27, 26, 28, 20], win: "grid", strip: 27, tier: 3 }, // corporate spire: black glass, cyan light lines
  curtain: { b: 8, b2: 0, tr: 10, gl: 9, lit: [26, 27, 28], win: "grid", strip: 26, tier: 3 }, // blue glass
  ornate: { b: 13, b2: 14, tr: 12, gl: 0, lit: [28, 20, 27], win: "band", strip: 20, tier: 3 }, // civic chrome, an amber band
  clean: { b: 12, b2: 13, tr: 14, gl: 8, lit: [28, 27, 26], win: "band", strip: 26, tier: 2 }, // white composite
  jade: { b: 7, b2: 15, tr: 4, gl: 0, lit: [20, 23], win: "slit", strip: 20, glyph: 1, tier: 2 }, // the faith: dark teal, gold glyphs
  grey: { b: 14, b2: 15, tr: 13, gl: 0, lit: [20, 19, 28, 27], win: "capsule", ac: 1, tier: 1 }, // ferrocrete hab-stack
  terrace: { b: 15, b2: 14, tr: 13, gl: 0, lit: [20, 19, 28, 17], win: "capsule", cage: 1, ac: 1, tier: 1 },
  brick: { b: 15, b2: 0, tr: 14, gl: 8, lit: [20, 19, 27, 17], win: "rect", panel: 1, ac: 1, ads: 1, tier: 1 }, // riveted plate
  timber: { b: 14, b2: 15, tr: 3, gl: 0, lit: [19, 20], win: "capsule", corr: 1, tier: 0 }, // corrugated sheds
  stone: { b: 15, b2: 0, tr: 2, gl: 0, lit: [18, 19], win: "slit", haz: 1, tier: 1 }, // armoured ferrocrete, hazard bands
  neon: { b: 0, b2: 1, tr: 1, gl: 0, lit: [17, 27, 18, 20, 26], win: "rect", ads: 1, tier: 1 },
  rust: { b: 15, b2: 3, tr: 14, gl: 0, lit: [19, 20, 18], win: "rect", corr: 1, ac: 1, tier: 0 },
  slum: { b: 14, b2: 2, tr: 3, gl: 0, lit: [19, 20], win: "small", corr: 1, patch: 1, tier: 0 },
  glass: { b: 1, b2: 0, tr: 13, gl: 17, lit: [17, 21, 17], win: "tall", tier: 2 },
}; // grow-light glass, pink inside
function facPix(S, m, k, x, y) {
  const base = () => {
    if (S.corr) {
      const rid = (x & 3) < 2;
      if (S.patch && hsh(x >> 3, y >> 3, k + 3) < 0.22)
        return [[2, 3, 14, 7][(hsh(x >> 3, y >> 3, k + 4) * 4) | 0], rid ? 0.1 : 0.3];
      return [
        rid ? S.b : S.b2,
        (rid ? 0.05 : 0.3) + (hsh(x, y >> 1, k) < 0.05 ? 0.3 : 0) + (y > 20 && hsh(x, 1, k + 5) < 0.3 ? 0.25 : 0),
      ];
    } // ridges, rust running down
    if (S.panel) {
      if ((x & 7) === 0 || y % 10 === 3) return [S.b2, 0.15];
      if ((x & 7) === 1 && y % 10 === 5) return [13, -0.1];
      return [S.b, (hsh(x >> 3, ((y - 3) / 10) | 0, k) - 0.5) * 0.3];
    }
    return [
      S.b,
      (vnz(x / 3, y / 3, k, 11) - 0.5) * (S.tier >= 2 ? 0.15 : 0.35) +
        ((x & 15) === 0 ? 0.15 : 0) +
        (S.tier === 1 && y > 22 && hsh(x, 2, k) < 0.25 ? 0.25 : 0),
    ];
  };
  if (y <= 1) return [S.tr, y ? -0.1 : 0.15];
  if (y === 2) return S.strip && S.tier >= 3 ? [S.strip, 0] : [0, 0];
  const lit = w => (m >> w) & 1,
    glow = w => S.lit[(hsh(k, w, 5) * S.lit.length) | 0];
  const pane = (w, x0, y0) => (lit(w) ? [glow(w), 0] : [S.gl, (y - y0) * 0.03 + (x - x0 < 3 && y < y0 + 6 ? -0.3 : 0.15)]);
  // a neon sign hung down the edge of the building
  if (S.ads && hsh(k, 3, 9) < 0.5 && x >= 27 && x <= 30) {
    if (x === 27 || x === 30) return [15, 0.1];
    return hsh(x, y >> 1, k) < 0.5 ? [16 + [2, 11, 4, 1, 10][((k + y) >> 3) % 5], 0] : [0, 0.2];
  }
  if (S.ac && x >= 29 && x <= 30) return [14, x === 30 ? 0.3 : 0]; // a pipe down the side
  if (S.win === "grid") {
    if (x % 8 === 0) return [S.tr, 0.2];
    if (y === 3) return [S.b2, 0];
    return pane(x >> 4, (x >> 3) << 3, 4);
  }
  if (S.win === "band") {
    if (y >= 8 && y <= 21) {
      if (y === 8 || y === 21 || x % 6 === 0) return [S.tr, 0];
      return pane(x >> 4, 0, 8);
    }
    if (y === 25) return [S.strip, 0];
    if (y === 24 || y === 26) return [S.b2, 0];
    return base();
  }
  if (S.win === "tall") {
    if (x >= 3 && x <= 28 && y >= 4 && y <= 27) {
      if (y === 4 || y === 27 || (x - 3) % 5 === 0) return [S.tr, 0];
      return pane((x / 16) | 0, 3, 4);
    }
    return base();
  }
  if (S.win === "slit") {
    for (const [a, w] of [
      [5, 0],
      [14, 1],
      [23, 1],
    ])
      if (x >= a && x <= a + 3 && y >= 6 && y <= 23) return x === a || x === a + 3 ? [S.tr, 0] : pane(w, a, 6);
    if (S.haz && y >= 26 && y <= 28) return ((x + y) >> 1) & 1 ? [4, 0] : [0, 0.1];
    if (S.glyph && y === 26 && x % 4 !== 3) return [hsh(x, k, 7) < 0.5 ? 20 : 4, 0];
    return base();
  }
  if (S.win === "capsule") {
    for (let w = 0; w < 3; w++) {
      const x0 = 2 + w * 9,
        x1 = x0 + 6;
      if (x >= x0 && x <= x1 && y >= 7 && y <= 15) {
        if (x === x0 || x === x1 || y === 7 || y === 15) return [S.tr, 0];
        return pane(w >> 1, x0, 8);
      }
      if (S.ac && x >= x0 + 1 && x <= x1 - 1 && y >= 17 && y <= 20 && hsh(k, w, 12) < 0.6) {
        if (y === 17) return [13, 0];
        return (x + y) & 1 ? [14, 0.2] : [15, 0.3];
      }
    }
    if (S.cage && y >= 21 && y <= 27) {
      if (y === 21 || y === 27) return [13, 0.1];
      if ((x & 1) === 0) return [14, 0.2];
      if (y < 25 && hsh(x, y, k + 9) < 0.25) return [[2, 9, 4, 12, 6][(hsh(x, y, k) * 5) | 0], 0];
      return [0, 0.4];
    } // a cage balcony with washing
    return base();
  }
  for (let w = 0; w < 2; w++) {
    if (S.win === "small") {
      const x0 = w ? 18 : 5,
        x1 = w ? 24 : 11;
      if (x < x0 || x > x1 || y < 10 || y > 19) continue;
      if (x === x0 || x === x1 || y === 10 || y === 19) return [S.tr, 0];
      if (hsh(k, w, 13) < 0.3) return [14, 0.2 + ((x + y) & 1) * 0.2];
      return pane(w, x0, 10);
    }
    const x0 = w ? 17 : 4,
      x1 = w ? 26 : 13;
    if (x < x0 || x > x1 || y < 7 || y > 22) continue;
    if (x === x0 || x === x1 || y === 7 || y === 22) return [0, 0];
    return pane(w, x0, 7);
  }
  if (y === 25) return [S.tr, 0];
  if (y === 26) return [S.b2, 0.2];
  return base();
}
const facTex = (S, m, k) => mk((x, y) => facPix(S, m, k, x, y));
const FAC = {},
  CROWN = {},
  ENT = {},
  GRD = {};
for (const [n, S] of Object.entries(TSTY)) {
  FAC[n] = [0, 1, 2, 3].map(m => [facTex(S, m, m * 3 + 1), facTex(S, m, m * 3 + 2)]);
  CROWN[n] = mk((x, y) => {
    if (y <= 1) return [S.tr, 0];
    if (y >= 20 && y <= 22) return S.strip && S.tier >= 2 ? [S.strip, 0] : [S.tr, -0.1];
    if (y > 22) return [S.b, 0.1 + (y - 22) * 0.05];
    if (S.gold && y >= 8 && y <= 16) {
      const d = Math.hypot((x % 16) - 7.5, y - 12);
      if (d < 3) return [4, 0];
      if (d < 4) return [S.tr, 0.1];
    } // a medallion under the cornice
    if (y >= 4 && y <= 5 && (x === 15 || x === 16)) return [18, 0];
    return [S.b, (vnz(x / 3, y / 3, 9, 11) - 0.5) * 0.3];
  });
  ENT[n] = mk((x, y) => {
    if (y <= 1) return [S.tr, 0];
    if (y >= 3 && y <= 6 && x >= 6 && x <= 25) return y === 3 || y === 6 ? [S.tr, 0] : [16 + [4, 11, 12, 3][n.length % 4], 0]; // the sign over the door
    if (S.win === "arch" && y >= 8 && y <= 14) {
      const d = Math.hypot(x - 15.5, (y - 14) * 1.3);
      if (d > 8.5) return [S.b, 0.1];
      if (d > 7.3) return [S.gold ? 4 : S.tr, 0];
      if (y < 12) return [20, 0];
    }
    if (x >= 8 && x <= 23 && y >= 9) {
      if (x === 8 || x === 23 || y === 9) return [S.tr, -0.1];
      return y < 12 ? [20, 0] : [0, (y - 12) * -0.02];
    } // the doorway, lit inside
    return [S.b, (vnz(x / 3, y / 3, 13, 11) - 0.5) * 0.3];
  });
  GRD[n] = [
    mk((x, y) => {
      if (y <= 1) return [S.tr, 0];
      if (y >= 5 && y <= 28 && x >= 2 && x <= 29) {
        if (x === 2 || x === 29 || y === 5 || (x & 7) === 2) return [S.tr, 0];
        return hsh(x >> 3, y >> 2, n.length) < 0.5 ? [S.lit[0], 0] : [S.gl, 0.1];
      }
      return [S.b, 0.1];
    }),
  ];
}
GRD.grey.push(wall(shopfront(0), { k: 141 }), wall(shopfront(1), { k: 142 }));
GRD.clean.push(wall(shopfront(2), { k: 143 }));
GRD.neon = [wall(neon(0), { k: 144 }), wall(neon(1), { k: 145 }), wall(neon(2), { k: 146 }), wall(shopfront(3), { k: 147 })];
GRD.slum = [wall(rust(0), { k: 148, dirt: 1.6 }), wall(rust(1), { k: 149, dirt: 1.6 })];
GRD.rust = [wall(pipes, { k: 150, dirt: 1.4 }), wall(hazard, { k: 151, dirt: 1.4 }), wall(vent, { k: 152 })];
GRD.stone = [wall(hazard, { k: 153 }), wall(vent, { k: 154 })];
GRD.glass = [wall(vines(0), { k: 155 }), wall(vines(1), { k: 156 })];
GRD.brick.push(wall(shopfront(1), { k: 160 }), wall(shopfront(4), { k: 161 }), wall(neon(2), { k: 164 }));
GRD.terrace.push(wall(shopfront(2), { k: 162 }), wall(neon(0), { k: 165 }));
GRD.timber = [wall(rust(0), { k: 163, dirt: 1.4 }), wall(shopfront(0), { k: 166 }), wall(pipes, { k: 167, dirt: 1.2 })];
// shared surfaces
const HULLT = mk((x, y) => {
  if ((x & 15) === 0 || (y & 15) === 0) return [0, 0];
  if ((x & 15) === 1 || (y & 15) === 1) return [14, -0.1];
  if (y % 16 === 8 && (x & 15) > 3 && (x & 15) < 12) return [7, 0];
  return [15, (vnz(x / 4, y / 4, 21, 8) - 0.5) * 0.4];
});
const COLT = mk((x, y) => {
  if (x <= 1 || x >= 30) return [0, 0];
  if (x === 2 || x === 29) return [14, 0];
  return [(x >> 2) & 1 ? 13 : 12, (Math.abs(x - 15.5) / 15) * 0.6 - 0.2];
});
const PILLAR = mk((x, y) => {
  if (x <= 1 || x >= 30) return [14, 0.3];
  if (y <= 2) return [0, 0.1];
  if (x === 2 || x === 29 || x === 15 || x === 16) return [13, -0.1];
  if ((y & 7) === 4 && x > 4 && x < 27) return [27, 0];
  return [12, (Math.abs(x - 15.5) / 15) * 0.5 - 0.15 + (vnz(x / 3, y / 3, 31, 11) - 0.5) * 0.2];
});
const RAILT = mk((x, y) => {
  if (y <= 2) return [12, -0.1];
  if (y <= 4) return [14, 0];
  if ((x & 7) < 2) return [14, 0.2];
  return [0, 0.4];
});
const VIADUCT = mk((x, y) => {
  if (y <= 2) return [13, -0.1];
  if (y === 3) return [27, 0];
  if (y >= 5 && y <= 8) return ((x + y) >> 1) & 1 ? [4, 0] : [0, 0.1]; // the cutting wall: ferrocrete, a light line and a hazard band
  if ((x & 15) === 0 || y % 12 === 9) return [0, 0.2];
  if (y >= 14 && y <= 16 && (x & 15) > 3 && (x & 15) < 12)
    return hsh(x >> 4, 1, 4) < 0.4 ? [16 + [2, 11, 4][(x >> 4) & 1], 0] : [14, 0.2];
  return [15, (hsh(x >> 4, (y / 12) | 0, 4) - 0.5) * 0.3 + (hsh(x, y >> 2, 5) < 0.08 ? 0.3 : 0)];
});
const BRIDGET = mk((x, y) => {
  if (y <= 3 || y >= 28) return [14, y <= 3 ? -0.1 : 0.2];
  if (y === 4 || y === 27) return [0, 0];
  if ((x & 7) === 0) return [15, 0];
  return hsh(x >> 3, y >> 3, 8) < 0.6 ? [y < 9 ? 28 : 27, 0] : [9, 0.2];
});
const GATEF = mk((x, y) => {
  if (y <= 4 || y >= 27) return ((x + y) >> 1) & 1 ? [4, 0] : [0, 0.1];
  if (y === 5 || y === 26) return [0, 0];
  if (y >= 12 && y <= 19) {
    const d = Math.abs(x - 15.5);
    if (d < 10) return y === 12 || y === 19 ? [0, 0] : [(x >> 1) % 3 ? 18 : 26, 0];
  } // a checkpoint: hazard bands and a red scanner
  return [15, (vnz(x / 3, y / 3, 35, 11) - 0.5) * 0.3 + ((x & 7) === 0 ? 0.2 : 0)];
});
const AWNF = [2, 9, 7, 1].map(c =>
  mk((x, y) => {
    if (y <= 1) return [c, -0.1];
    if (y === 2) return [16 + [11, 1, 4, 11][[2, 9, 7, 1].indexOf(c)], 0];
    if (y <= 6) return [c, 0.2 + (hsh(x >> 2, y, c) < 0.2 ? 0.2 : 0)];
    return [255, 0];
  }),
); // the edge of a tarp, with a light strip
const ROOFF = mk((x, y) => {
  if (y <= 2) return [13, -0.1];
  if (y <= 5) return [14, 0];
  return [15, 0.2];
});
// what you see when you look up at a roof, an archway or a skyway
const SOFFIT = mk((x, y) => {
  if ((x & 15) === 0 || (y & 15) === 0) return [15, 0.2];
  if (x % 16 >= 6 && x % 16 <= 9 && y % 16 >= 6 && y % 16 <= 9) return [20, 0];
  return [14, (vnz(x / 3, y / 3, 36, 11) - 0.5) * 0.3];
});
const STROOF = mk((x, y) => {
  if (y >= 12 && y <= 19) return (x & 3) === 0 ? [13, 0] : [27, 0];
  if ((x & 7) === 0) return [13, 0.1];
  return [12, (vnz(x / 4, y / 4, 37, 8) - 0.5) * 0.2];
}); // glass skylight down the middle
const AWNU = [2, 9, 7, 1].map(c =>
  mk((x, y) => ((x & 15) === 0 ? [0, 0.2] : [c, 0.3 + (y / 32) * 0.2 + (vnz(x / 4, y / 4, c, 8) - 0.5) * 0.3])),
);
const BRIDGEU = mk((x, y) => {
  if ((y & 7) === 0) return [0, 0.2];
  return [14, 0.2 + (vnz(x / 4, y / 4, 38, 8) - 0.5) * 0.3];
});
const GROWU = mk((x, y) => {
  if ((x & 7) === 0 || (y & 7) === 0) return [0, 0.2];
  if ((x & 7) === 4) return [(y & 15) < 8 ? 17 : 21, 0];
  return [15, 0.3];
}); // the grow-light lattice over a park
const UNDER = [null, STROOF, ...AWNU, BRIDGEU, SOFFIT, GROWU];
const REACT = mk((x, y) => {
  if ((x & 15) === 0) return [15, 0];
  if (y % 8 < 2) return [28, 0];
  return [(x + y * 3) % 7 < 2 ? 26 : 27, 0];
});
const TIER = [0, 1, 2].map(k => wall(crowd(k), { k: 157 + k }));
const MOUTHT = mk((x, y) => (hsh(x, y, 88) < 0.012 ? [27, 0] : [255, 0]));
const HICEIL = mk((x, y) => {
  if ((x & 15) === 0 || (y & 15) === 0) return [0, 0];
  const h = hsh(x, y, 74);
  if (h < 0.035) return [[20, 19, 27, 28][((h * 114) | 0) % 4], 0];
  if ((y & 15) === 8 && (x & 15) > 2) return [14, 0.1];
  return [15, 0.3 + (vnz(x / 5, y / 5, 75, 6) - 0.5) * 0.5];
});
// what fills the bay mouth: space crowded with waiting ships
const BAYSKY = new Uint8Array(512 * 180);
(function () {
  seed = 58;
  for (let y = 0; y < 180; y++)
    for (let x = 0; x < 512; x++) {
      const near = Math.max(0, 1 - Math.abs(y - 84) / 70);
      BAYSKY[y * 512 + x] = rnd() < 0.012 ? 13 : rnd() < near * near * 0.22 ? [4, 11, 12, 3, 13, 10][(rnd() * 6) | 0] : 0;
    }
  for (let i = 0; i < 7; i++) {
    const x0 = (rnd() * 512) | 0,
      w = (40 + rnd() * 90) | 0,
      y = (40 + rnd() * 80) | 0,
      h = (2 + rnd() * 5) | 0;
    for (let yy = y; yy < y + h; yy++) for (let x = x0; x < x0 + w; x++) BAYSKY[yy * 512 + (x % 512)] = (x + yy) % 5 ? 15 : 4;
  }
})();
// floors
const RAILF = mk((x, y) => {
  if (y === 11 || y === 20) return [13, -0.2];
  if (y === 10 || y === 21) return [0, 0.2];
  if (y >= 8 && y <= 23 && (x & 7) < 2) return [15, 0.3];
  return [14, fbase(x, y, 76)];
});
const railRow = r =>
  mk((x, y) => {
    if (Math.abs(y - r) < 1) return [13, -0.25];
    if (Math.abs(y - r - 1.5) < 1) return [0, 0.2];
    if ((x & 7) < 3) return [3, 0.45];
    return [15, (hsh(x, y, 77) - 0.5) * 0.5];
  }); // a rail on gravel with sleepers
const GRAVEL = mk((x, y) => ((x & 7) < 3 && y > 12 ? [3, 0.45] : [15, (hsh(x, y, 78) - 0.5) * 0.6]));
const RAILS = { a: railRow(24), b: railRow(6), g: GRAVEL };
const SANDF = [
  mk((x, y) => [3, (vnz(x / 2, y / 2, 77, 16) - 0.5) * 0.6 + (hsh(x, y, 78) < 0.05 ? 0.4 : 0)]),
  mk((x, y) => [3, (vnz(x / 3, y / 3, 79, 11) - 0.5) * 0.7]),
];
const PADF = ["n", "s", "w", "e"].map(d =>
  mk((x, y) => {
    const e = d === "n" ? y : d === "s" ? 31 - y : d === "w" ? x : 31 - x;
    if (e < 5) return ((x + y) >> 2) & 1 ? [4, 0] : [0, 0.1];
    return [14, fbase(x, y, 80)];
  }),
);
const COBBLE = [0, 1].map(k =>
  mk((x, y) => {
    if ((x & 15) === 0 || (y & 15) === 0) return [0, 0.2];
    if ((x & 15) === 8 && (y & 3) === 0) return [15, 0.1];
    return [
      hsh(x >> 4, y >> 4, 81 + k) < 0.5 ? 14 : 15,
      (hsh(x >> 4, y >> 4, 82 + k) - 0.5) * 0.3 + (hsh(x, y, 83) < 0.04 ? 0.35 : 0) + fbase(x, y, 84) * 0.6,
    ];
  }),
); // ferrocrete plates, stained
const SLABF = [0, 1].map(k =>
  mk((x, y) => {
    if ((x & 15) === 0 || (y & 15) === 0) return [0, 0.1];
    if (k && (y & 15) === 8 && (x & 3) === 1) return [27, 0];
    return [((x >> 4) + (y >> 4) + k) & 1 ? 14 : 13, fbase(x, y, 83 + k) * 0.7 + 0.2];
  }),
);
const MOSAIC = [0, 1, 2].map(k =>
  mk((x, y) => {
    const d = Math.max(Math.abs(x - 15.5), Math.abs(y - 15.5));
    if (d > 14) return [0, 0.1];
    if (d > 13) return [[20, 18, 27][k], 0];
    if ((x & 7) === 0 || (y & 7) === 0) return [15, 0.1];
    return [13, fbase(x, y, 85) * 0.6 + 0.25];
  }),
); // polished plate with a light line round each square
const platfn = (x, y) => {
  if (y <= 1) return [0, 0.1];
  if (y <= 3) return [27, 0];
  if (y === 4) return [0, 0.1];
  if (y <= 10) return (x & 3) === 1 && (y & 3) === 2 ? [12, 0.35] : [14, 0.1];
  if ((x & 15) === 0) return [0, 0.1];
  return [13, fbase(x, y, 86) * 0.5 + 0.2];
};
const PLATF = mk(platfn),
  PLATFS = mk((x, y) => platfn(x, 31 - y)); // the lit edge faces the guideway: north (PLATF) or south (PLATFS)
const MAGE = mk((x, y) => {
  if ((x & 15) === 0 || y === 0 || y === 31) return [0, 0.1];
  if ((x & 15) === 8 && (y === 15 || y === 16)) return [26, 0];
  return [15, fbase(x, y, 76) * 0.5 - 0.1];
}); // the guideway deck
const MAGB = mk((x, y) => {
  if (y < 7 || y > 24) return [0, (hsh(x, y, 77) - 0.5) * 0.2];
  if (y === 7 || y === 24) return [13, 0.3];
  if (y === 15 || y === 16) return [27, 0];
  if (y === 14 || y === 17) return [9, 0.2];
  return [14, fbase(x, y, 78) * 0.4 + 0.1];
}); // the maglev beam with its light
const MARBLE = mk((x, y) => {
  if ((x & 15) === 0 || (y & 15) === 0) return [0, 0.1];
  const v = vnz(x / 5, y / 5, 87, 6);
  return [((x >> 4) + (y >> 4)) & 1 ? 13 : 14, (v - 0.5) * 0.3 + 0.2];
}); // polished black-and-steel tiles
const SOILF = mk((x, y) => {
  const r = y & 15;
  if (r < 2) return [0, 0.2];
  if (r === 2 || r === 15) return [14, 0];
  if (r === 8) return [11, 0.2];
  return hsh(x, y, 88) < 0.6 ? [(x + y) % 5 ? 6 : 5, 0.1] : [1, 0.3];
}); // hydroponic trays
const PATHF = mk((x, y) => ((x & 3) === 0 || (y & 3) === 0 ? [0, 0.3] : [14, 0.1 + (hsh(x >> 2, y >> 2, 90) - 0.5) * 0.3])); // steel grating
// --- props for the city: things big and small to fill the streets ---
const bigM = (X, Y, Z, s, fn) => {
  const m = model(X, Y, Z, fn);
  m.s = s;
  return m;
};
const leaves = (k, cx, cy, cz, r, cols, sd) => {
  seed = sd;
  for (let i = 0; i < 7; i++) {
    const a = rnd() * 6.283,
      d = rnd() * r * 0.5;
    k.ball(
      cx + Math.cos(a) * d,
      cy + Math.sin(a) * d,
      cz + (rnd() - 0.4) * r * 0.5,
      r * 0.7,
      r * 0.7,
      r * 0.6,
      cols[i % cols.length],
    );
  }
};
Object.assign(PROP_M, {
  freighter: bigM(56, 22, 18, 1 / 7, k => {
    k.bev(4, 50, 3, 18, 2, 12, 15, 2);
    k.paint(4, 50, 3, 18, 11, 12, 14);
    k.box(50, 55, 6, 15, 3, 9, 14);
    k.box(51, 55, 7, 14, 7, 8, 26);
    k.box(8, 20, 5, 16, 13, 17, 14);
    k.box(10, 18, 5, 5, 14, 15, 20);
    k.box(10, 18, 16, 16, 14, 15, 20);
    k.cylX(7, 7, 3, 0, 4, 14);
    k.cylX(15, 7, 3, 0, 4, 14);
    k.box(0, 0, 5, 9, 5, 9, 19);
    k.box(0, 0, 13, 17, 5, 9, 19);
    k.paint(4, 50, 3, 3, 6, 7, 2);
    k.paint(4, 50, 18, 18, 6, 7, 2);
    for (const x of [10, 40]) for (const y of [4, 16]) k.box(x, x + 1, y, y + 1, 0, 2, 0);
    k.box(30, 30, 3, 3, 11, 11, 18);
    k.box(30, 30, 18, 18, 11, 11, 22);
  }),
  hauler: bigM(40, 30, 20, 1 / 6, k => {
    k.bev(4, 36, 2, 27, 3, 15, 14, 2);
    for (let i = 0; i < 3; i++) k.box(6 + i * 10, 14 + i * 10, 4, 25, 16, 19, [3, 9, 6][i]);
    k.box(36, 39, 10, 19, 6, 12, 15);
    k.box(39, 39, 12, 17, 9, 11, 27);
    k.box(0, 3, 6, 11, 6, 11, 15);
    k.box(0, 3, 18, 23, 6, 11, 15);
    k.box(0, 0, 7, 10, 7, 10, 19);
    k.box(0, 0, 19, 22, 7, 10, 19);
    for (const x of [8, 30]) for (const y of [4, 24]) k.box(x, x + 1, y, y + 1, 0, 3, 0);
  }),
  lander: bigM(30, 18, 12, 1 / 8, k => {
    k.bev(3, 26, 3, 14, 2, 8, 13, 2);
    k.box(26, 29, 6, 11, 3, 6, 13);
    k.box(28, 29, 7, 10, 5, 6, 26);
    k.box(10, 18, 0, 17, 4, 5, 14);
    k.box(0, 2, 5, 12, 3, 7, 15);
    k.box(0, 0, 6, 11, 4, 6, 19);
    k.paint(3, 26, 3, 14, 8, 8, 2);
  }),
  skiffx: bigM(36, 40, 14, 1 / 8, k => {
    k.bev(6, 30, 13, 26, 3, 10, 14, 2);
    k.box(30, 35, 15, 24, 4, 8, 13);
    k.box(20, 27, 15, 24, 10, 12, 26);
    k.box(10, 22, 0, 39, 5, 6, 15);
    k.box(10, 22, 0, 1, 5, 7, 2);
    k.box(10, 22, 38, 39, 5, 7, 2);
    k.box(2, 14, 8, 12, 3, 8, 15);
    k.box(2, 14, 27, 31, 3, 8, 15);
    k.box(2, 2, 9, 11, 4, 7, 19);
    k.box(2, 2, 28, 30, 4, 7, 19);
    k.box(8, 14, 19, 20, 10, 13, 15);
    k.box(16, 24, 26, 28, 0, 3, 14);
    k.paint(6, 30, 13, 26, 3, 3, 4);
  }),
  cont: bigM(32, 14, 28, 1 / 10, k => {
    for (let j = 0; j < 2; j++) {
      const c = [3, 9, 2, 6, 14][(j * 3 + 1) % 5];
      k.box(0, 31, 0, 13, j * 14, j * 14 + 13, c);
      for (let x = 1; x < 31; x += 3)
        (k.paint(x, x, 0, 0, j * 14 + 1, j * 14 + 12, 15), k.paint(x, x, 13, 13, j * 14 + 1, j * 14 + 12, 15));
      k.paint(0, 31, 0, 13, j * 14 + 13, j * 14 + 13, 15);
    }
  }),
  cont2: bigM(32, 14, 14, 1 / 10, k => {
    k.box(0, 31, 0, 13, 0, 13, 7);
    for (let x = 1; x < 31; x += 3) k.paint(x, x, 0, 13, 1, 12, 15);
    k.paint(0, 31, 0, 13, 13, 13, 15);
  }),
  // the Spine Line's trams: three cars, blue and gold, lit windows
  tram2: bigM(96, 26, 30, 1 / 12, k => {
    for (const [a, b] of [
      [1, 30],
      [33, 62],
      [65, 94],
    ]) {
      k.bev(a, b, 1, 24, 4, 27, 13, 3);
      k.paint(a, b, 1, 24, 4, 8, 15);
      k.paint(a, b, 1, 24, 9, 9, 27);
      k.paint(a, b, 1, 24, 25, 27, 12);
      for (const y of [1, 24]) {
        k.box(a + 2, b - 2, y, y, 13, 22, 8);
        k.box(a + 2, b - 2, y, y, 21, 21, 28);
        for (let x = a + 4; x <= b - 4; x += 7) k.box(x, x, y, y, 13, 22, 15);
        k.box(a + 12, a + 17, y, y, 5, 22, 14);
        k.box(a + 12, a + 17, y, y, 13, 20, 9);
        k.box(a + 11, a + 11, y, y, 5, 22, 27);
        k.box(a + 18, a + 18, y, y, 5, 22, 27);
      }
      k.box(a + 3, b - 3, 5, 20, 2, 3, 27);
    }
    for (const x of [31, 32, 63, 64]) k.box(x, x, 5, 20, 6, 24, 15);
    for (let i = 0; i < 7; i++) {
      const zc = Math.round(27 - (7 - i) * 2.6);
      k.box(1 + i, 1 + i, 1, 24, zc, 29, 255);
      k.box(94 - i, 94 - i, 1, 24, zc, 29, 255);
    }
    k.paint(1, 7, 3, 22, 14, 24, 27);
    k.paint(88, 94, 3, 22, 14, 24, 26);
    for (const y of [3, 4, 21, 22]) {
      k.box(1, 1, y, y, 10, 11, 28);
      k.box(94, 94, y, y, 10, 11, 18);
    }
  }),
  // a founder in robes on a pedestal, one arm raised
  statue: bigM(24, 24, 64, 1 / 16, k => {
    k.bev(2, 21, 2, 21, 0, 11, 15, 2);
    k.ring(12, 12, 9, 10.5, 11, 12, 27);
    k.box(1, 22, 1, 22, 0, 1, 0);
    k.cyl(12, 12, z => 7.5 - (z - 13) * 0.1, 13, 42, 14);
    k.paint(0, 23, 0, 23, 13, 42, (x, y, z) => (z % 6 === 0 ? 13 : 14));
    k.cyl(12, 12, 4.5, 40, 45, 13);
    k.ball(12, 12, 50, 3.6, 3.6, 4.4, 13);
    k.box(9, 15, 8, 8, 50, 51, 26);
    k.box(15, 17, 11, 13, 36, 46, 14);
    k.box(7, 9, 11, 13, 30, 42, 14);
    k.box(16, 17, 10, 14, 46, 47, 15);
    k.ring(12, 12, 6, 7, 57, 57, 27);
  }),
  colossus: bigM(32, 32, 96, 1 / 12, k => {
    k.bev(2, 29, 2, 29, 0, 15, 15, 2);
    k.box(1, 30, 1, 30, 0, 2, 0);
    k.paint(2, 29, 2, 29, 6, 7, 27);
    k.cyl(16, 16, z => 9.5 - (z - 16) * 0.07, 16, 64, 14);
    k.paint(0, 31, 0, 31, 16, 64, (x, y, z) => (z % 8 === 0 ? 13 : (x + z) % 11 === 0 ? 15 : 14));
    k.cyl(16, 16, 6, 64, 68, 13);
    k.ball(16, 16, 74, 5, 5, 6, 13);
    k.box(12, 20, 10, 10, 74, 75, 18);
    k.box(20, 23, 14, 17, 60, 84, 14);
    k.box(19, 24, 13, 18, 84, 85, 15);
    k.cyl(21.5, 15.5, 1, 85, 95, 27);
    k.box(8, 11, 14, 17, 48, 64, 14);
    k.box(5, 8, 14, 17, 22, 48, 14);
    k.ring(16, 16, 11, 12, 90, 91, 27);
  }),
  fountain: bigM(48, 48, 24, 1 / 16, k => {
    k.ring(24, 24, 19, 23.5, 0, 6, 15);
    k.ring(24, 24, 21.5, 23.5, 6, 6, 14);
    k.cyl(24, 24, 19, 0, 4, 11);
    k.paint(0, 47, 0, 47, 4, 4, (x, y) => (hsh(x, y, 3) < 0.12 ? 27 : 11));
    k.ring(24, 24, 22, 22.6, 5, 5, 27);
    k.cyl(24, 24, 3, 0, 13, 15);
    k.ring(24, 24, 4, 8, 12, 14, 14);
    k.cyl(24, 24, 4, 12, 13, 27);
    k.cyl(24, 24, 1.2, 14, 21, 27);
    k.ball(24, 24, 22, 2.5, 2.5, 2, 26);
  }),
  lantern: model(10, 10, 84, k => {
    k.cyl(3, 5, 2.6, 0, 4, 15);
    k.cyl(3, 5, 1.2, 4, 76, 15);
    k.ring(3, 5, 1, 1.8, 30, 31, 14);
    k.box(3, 9, 4, 5, 76, 77, 15);
    k.box(7, 9, 4, 5, 50, 75, 27);
    k.box(6, 6, 4, 5, 50, 75, 15);
    k.box(7, 8, 4, 5, 46, 49, 15);
  }),
  obelisk: bigM(12, 12, 64, 1 / 16, k => {
    k.bev(0, 11, 0, 11, 0, 5, 14, 1);
    k.ell(6, 6, z => Math.max(1, 4.8 - (z - 6) * 0.06), 1, 6, 58, 13);
    k.cyl(6, 6, 1, 58, 62, 4);
    for (let z = 12; z < 54; z += 7) k.paint(0, 11, 0, 11, z, z + 1, 27);
  }),
  oak: bigM(40, 40, 48, 1 / 16, k => {
    k.ring(20, 20, 6, 8, 0, 5, 14);
    k.cyl(20, 20, 6, 0, 4, 0);
    k.paint(0, 39, 0, 39, 5, 5, (x, y) => (Math.hypot(x - 19.5, y - 19.5) > 7.3 ? 27 : 14));
    k.cyl(20, 20, 2.2, 0, 26, 15);
    leaves(k, 20, 20, 32, 12, [7, 8, 7, 23], 301);
  }),
  cypress: bigM(16, 16, 64, 1 / 16, k => {
    k.ring(8, 8, 5, 6.5, 0, 6, 14);
    k.cyl(8, 8, 1.5, 0, 8, 15);
    k.ell(8, 8, z => (z < 8 ? 0 : z > 58 ? 1 : Math.min(6, (z - 6) * 0.5, (62 - z) * 0.25)), 1, 8, 62, 7);
    k.paint(0, 15, 0, 15, 8, 62, (x, y, z) => (hsh(x, y + z, 5) < 0.12 ? 27 : hsh(x, y + z, 6) < 0.4 ? 8 : 7));
  }),
  blossom: bigM(40, 40, 44, 1 / 16, k => {
    k.ring(20, 20, 6, 8, 0, 5, 14);
    k.paint(0, 39, 0, 39, 5, 5, (x, y) => (Math.hypot(x - 19.5, y - 19.5) > 7.3 ? 17 : 14));
    k.cyl(20, 20, 2.2, 0, 22, 15);
    leaves(k, 20, 20, 28, 11, [1, 1, 0, 1], 302);
    k.paint(0, 39, 0, 39, 20, 44, (x, y, z) => (hsh(x, y + z, 6) < 0.14 ? 17 : hsh(x, y + z, 7) < 0.3 ? 8 : 1));
  }),
  lanterntree: bigM(40, 40, 52, 1 / 16, k => {
    k.ring(20, 20, 6, 8, 0, 5, 14);
    k.cyl(20, 20, 2.4, 0, 26, 15);
    leaves(k, 20, 20, 34, 12, [8, 0, 8, 7], 303);
    k.paint(0, 39, 0, 39, 22, 52, (x, y, z) => (hsh(x, y + z, 8) < 0.1 ? 27 : hsh(x, y + z, 9) < 0.05 ? 17 : 8));
    seed = 304;
    for (let i = 0; i < 9; i++) {
      const a = rnd() * 6.28,
        r = 8 + rnd() * 4;
      k.box(
        (20 + Math.cos(a) * r) | 0,
        (20 + Math.cos(a) * r) | 0,
        (20 + Math.sin(a) * r) | 0,
        (20 + Math.sin(a) * r) | 0,
        (22 + rnd() * 10) | 0,
        (26 + rnd() * 10) | 0,
        26,
      );
    }
  }),
  greattree: bigM(64, 64, 96, 1 / 10, k => {
    k.cyl(32, 32, z => (z < 10 ? 12 - z * 0.5 : 6), 0, 58, 1);
    for (const a of [0, 2.1, 4.2]) {
      for (let t = 0; t < 14; t++) k.ball(32 + Math.cos(a) * (6 + t), 32 + Math.sin(a) * (6 + t), 46 + t * 0.8, 3, 3, 3, 1);
    }
    leaves(k, 32, 32, 72, 24, [6, 7, 6, 5, 7], 305);
    seed = 306;
    for (let i = 0; i < 30; i++) {
      const a = rnd() * 6.28,
        r = 10 + rnd() * 14;
      k.ball(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, 58 + rnd() * 26, 1.2, 1.2, 1.4, [20, 21, 27][i % 3]);
    }
    for (const a of [0.5, 2.6, 4.7]) k.ball(32 + Math.cos(a) * 13, 32 + Math.sin(a) * 13, 2, 5, 5, 3, 1);
  }),
  flowerbed: model(32, 16, 24, k => {
    k.box(0, 31, 0, 15, 0, 5, 15);
    k.box(1, 30, 1, 14, 5, 5, 0);
    k.paint(0, 31, 0, 15, 2, 2, 27);
    seed = 307;
    for (let i = 0; i < 40; i++) {
      const x = (2 + rnd() * 28) | 0,
        y = (2 + rnd() * 12) | 0;
      k.box(x, x, y, y, 6, 7 + ((rnd() * 3) | 0), rnd() < 0.5 ? 6 : 7);
    }
    for (const x of [1, 30]) k.box(x, x, 7, 8, 6, 21, 14);
    k.box(1, 30, 7, 8, 21, 22, 14);
    k.box(3, 28, 7, 8, 20, 20, 17);
  }),
  kiosk: model(28, 28, 52, k => {
    k.bev(3, 24, 3, 24, 0, 34, 15, 2);
    k.box(4, 23, 24, 24, 12, 24, 0);
    k.paint(4, 23, 24, 24, 13, 23, (x, y, z) => (z % 3 === 0 ? 0 : (x + z) % 5 ? 27 : 26));
    k.box(4, 23, 25, 25, 10, 11, 14);
    k.box(1, 26, 1, 26, 35, 37, 14);
    k.ring(14, 14, 12, 13, 36, 36, 26);
    k.cyl(14, 14, 1, 37, 48, 15);
    k.ball(14, 14, 49, 1.5, 1.5, 1.5, 18);
    k.box(24, 24, 6, 10, 16, 30, 17);
  }),
  foodcart: model(30, 18, 44, k => {
    k.bev(2, 27, 2, 15, 6, 18, 14, 1);
    k.paint(2, 27, 15, 15, 9, 15, (x, y, z) => ((x + z) & 3 ? 0 : 18));
    k.box(8, 22, 15, 15, 10, 13, 20);
    k.cylY(7, 5, 5, 0, 1, 15);
    k.cylY(7, 5, 5, 16, 17, 15);
    k.box(26, 29, 7, 8, 14, 15, 15);
    for (const x of [3, 26]) k.box(x, x, 3, 3, 18, 34, 15);
    k.box(1, 28, 1, 16, 34, 35, 15);
    k.box(1, 28, 16, 16, 33, 33, 27);
    k.box(6, 10, 6, 10, 19, 21, 13);
    k.box(7, 9, 7, 9, 22, 26, 13);
    k.box(12, 17, 6, 11, 19, 20, 0);
    k.box(13, 16, 7, 10, 21, 21, 3);
  }),
  playground: bigM(48, 32, 40, 1 / 16, k => {
    k.box(0, 47, 0, 31, 0, 1, 15);
    k.paint(0, 47, 0, 31, 1, 1, (x, y) => (((x >> 2) + (y >> 2)) & 1 ? 7 : 8));
    for (const x of [2, 24]) for (const y of [2, 14]) k.box(x, x + 1, y, y + 1, 0, 30, 15);
    k.box(2, 25, 2, 15, 30, 31, 14);
    k.paint(2, 25, 2, 2, 30, 30, 27);
    for (const x of [8, 17]) {
      k.box(x, x, 8, 8, 14, 29, 15);
      k.box(x, x, 9, 9, 14, 29, 15);
      k.box(x - 2, x + 2, 7, 10, 12, 13, 9);
    }
    k.box(32, 45, 10, 22, 2, 3, 7);
    k.ring(38.5, 16, 4, 5, 4, 20, 14);
    k.paint(32, 45, 10, 22, 4, 20, (x, y, z) => (z % 4 === 0 ? 27 : 14));
    k.cyl(38.5, 16, 2, 22, 26, 26);
  }),
  banner_r: model(8, 8, 96, k => {
    k.cyl(4, 4, 1, 0, 92, 15);
    k.box(1, 7, 4, 4, 90, 91, 14);
    k.box(1, 7, 3, 5, 44, 88, 18);
    k.box(2, 6, 4, 4, 50, 82, 20);
    for (let z = 46; z < 88; z += 4) k.box(2, 6, 3, 3, z, z, 0);
    k.box(1, 7, 3, 5, 40, 43, 15);
  }),
  banner_b: model(8, 8, 96, k => {
    k.cyl(4, 4, 1, 0, 92, 15);
    k.box(1, 7, 4, 4, 90, 91, 14);
    k.box(1, 7, 3, 5, 44, 88, 25);
    k.box(2, 6, 4, 4, 50, 82, 27);
    for (let z = 46; z < 88; z += 4) k.box(2, 6, 3, 3, z, z, 0);
    k.box(1, 7, 3, 5, 40, 43, 15);
  }),
  banner_g: model(8, 8, 96, k => {
    k.cyl(4, 4, 1, 0, 92, 15);
    k.box(1, 7, 4, 4, 90, 91, 14);
    k.box(1, 7, 3, 5, 44, 88, 22);
    k.box(2, 6, 4, 4, 50, 82, 28);
    for (let z = 46; z < 88; z += 4) k.box(2, 6, 3, 3, z, z, 0);
    k.box(1, 7, 3, 5, 40, 43, 15);
  }),
  banner_p: model(8, 8, 96, k => {
    k.cyl(4, 4, 1, 0, 92, 15);
    k.box(1, 7, 4, 4, 90, 91, 14);
    k.box(1, 7, 3, 5, 44, 88, 17);
    k.box(2, 6, 4, 4, 50, 82, 27);
    for (let z = 46; z < 88; z += 4) k.box(2, 6, 3, 3, z, z, 0);
    k.box(1, 7, 3, 5, 40, 43, 15);
  }),
  crystal: model(24, 24, 48, k => {
    k.ball(12, 12, 2, 10, 9, 5, 15);
    for (const [x, y, h, r] of [
      [12, 12, 44, 3.2],
      [7, 10, 28, 2.2],
      [16, 15, 32, 2.4],
      [10, 16, 22, 1.8],
      [17, 8, 20, 1.6],
    ])
      k.cyl(x, y, z => Math.max(0.6, r * (1 - (z - 3) / h)), 3, 3 + h, 27);
    k.paint(0, 23, 0, 23, 3, 47, (x, y, z) => ((x + z) % 5 ? 27 : 28));
  }),
  well: model(26, 26, 48, k => {
    k.ring(13, 13, 7.5, 11, 0, 10, 15);
    k.ring(13, 13, 10, 11, 10, 10, 14);
    k.cyl(13, 13, 7.5, 0, 6, 8);
    k.paint(0, 25, 0, 25, 6, 6, (x, y) => (hsh(x, y, 5) < 0.2 ? 27 : 8));
    for (const x of [2, 23]) k.box(x, x + 1, 12, 13, 10, 36, 14);
    k.box(2, 24, 12, 13, 30, 30, 15);
    k.box(12, 13, 12, 13, 22, 30, 15);
    k.box(11, 14, 11, 14, 18, 22, 14);
    k.box(11, 14, 14, 14, 19, 20, 18);
    for (let z = 34; z < 44; z++) {
      const w = (44 - z) * 1.3;
      k.box((13 - w) | 0, (13 + w) | 0, 6, 19, z, z, z & 1 ? 14 : 15);
    }
  }),
  shrine: model(22, 16, 40, k => {
    k.bev(1, 20, 1, 14, 0, 8, 15, 1);
    k.box(3, 18, 2, 13, 8, 26, 14);
    k.box(5, 16, 13, 13, 10, 22, 0);
    k.box(9, 12, 13, 13, 11, 15, 20);
    for (const x of [6, 15]) k.box(x, x, 12, 12, 10, 11, 20);
    for (let z = 26; z < 36; z++) {
      const w = (36 - z) * 1.1;
      k.box((10.5 - w) | 0, (10.5 + w) | 0, 0, 15, z, z, 15);
    }
    k.box(10, 11, 6, 9, 36, 39, 20);
  }),
  signpost: model(14, 14, 72, k => {
    k.cyl(7, 7, 1, 0, 66, 15);
    k.box(1, 13, 6, 7, 58, 62, 27);
    k.box(13, 13, 5, 8, 58, 62, 26);
    k.box(6, 7, 1, 13, 48, 52, 20);
    k.box(6, 7, 13, 13, 47, 53, 20);
    k.box(1, 13, 6, 7, 38, 42, 18);
  }),
  crops: model(32, 32, 12, k => {
    for (let y = 2; y < 32; y += 6) {
      k.box(0, 31, y, y + 2, 0, 1, 1);
      for (let x = 1; x < 31; x += 3) k.ball(x, y + 1, 5, 1.6, 1.6, 4, (x * 3 + y) % 7 ? 6 : 5);
    }
  }),
  bigtank: bigM(32, 32, 48, 1 / 12, k => {
    k.cyl(16, 16, 14, 0, 40, 13);
    k.ell(16, 16, z => Math.max(1, 14 - (z - 40) * 1.6), 1, 40, 47, 13);
    for (const z of [10, 20, 30]) k.ring(16, 16, 14, 15, z, z + 1, 14);
    k.paint(0, 31, 0, 31, 4, 6, stripes(4, 0));
    for (let z = 2; z < 40; z += 3) k.box(30, 31, 15, 16, z, z, 15);
    k.box(30, 30, 14, 14, 0, 40, 15);
    k.box(30, 30, 17, 17, 0, 40, 15);
  }),
  loot: model(12, 12, 10, k => {
    k.bev(1, 10, 2, 9, 0, 4, 15, 1);
    k.box(2, 9, 3, 8, 5, 5, 14);
    k.box(6, 7, 4, 5, 6, 7, 20);
    k.box(3, 4, 6, 7, 5, 6, 27);
    k.box(9, 10, 8, 9, 0, 1, 13);
  }),
  jobboard: model(32, 8, 72, k => {
    for (const x of [3, 27]) k.box(x, x + 1, 3, 4, 0, 40, 15);
    k.bev(0, 31, 2, 5, 36, 68, 0, 1);
    k.paint(1, 30, 2, 2, 38, 66, (x, y, z) =>
      z >= 60
        ? x % 8 < 6
          ? 20
          : 0
        : z % 5 === 0
          ? 0
          : hsh(x >> 3, (z / 5) | 0, 71) < 0.6
            ? x % 8 === 0
              ? 0
              : hsh(x, z, 72) < 0.5
                ? 27
                : 26
            : 0,
    );
    k.box(0, 31, 1, 6, 69, 70, 14);
    k.box(2, 29, 2, 2, 69, 69, 20);
  }),
  drone: model(24, 24, 12, k => {
    k.bev(7, 16, 7, 16, 4, 9, 15, 1);
    k.box(9, 14, 6, 6, 5, 7, 18);
    for (const [x, y] of [
      [2, 2],
      [18, 2],
      [2, 18],
      [18, 18],
    ]) {
      k.ring(x + 2, y + 2, 2, 3, 8, 8, 14);
      k.box(x + 1, x + 2, y + 1, y + 2, 6, 8, 15);
    }
    k.box(11, 12, 11, 12, 1, 3, 0);
    k.box(11, 12, 11, 12, 0, 0, 18);
  }),
  pylon: bigM(16, 16, 96, 1 / 12, k => {
    k.bev(1, 14, 1, 14, 0, 6, 15, 1);
    k.cyl(8, 8, z => Math.max(1.6, 5 - z * 0.04), 6, 90, 14);
    for (let z = 14; z < 86; z += 12) {
      k.ring(8, 8, 3.5, 6.5, z, z + 2, 15);
      k.ring(8, 8, 4.5, 5.5, z + 1, z + 1, 27);
    }
    k.ball(8, 8, 92, 2.5, 2.5, 2.5, 26);
    k.paint(0, 15, 0, 15, 3, 4, stripes(4, 0));
  }),
  adboard: bigM(48, 8, 72, 1 / 12, k => {
    for (const x of [6, 40]) k.box(x, x + 2, 3, 4, 0, 40, 15);
    k.box(1, 46, 2, 5, 38, 70, 0);
    k.paint(1, 46, 2, 2, 40, 68, (x, y, z) => {
      const b = ((x / 12) | 0) + ((z / 8) | 0) * 3;
      return hsh(b, 1, 61) < 0.5 ? 16 + [2, 11, 4, 1, 10, 9][(b * 7) % 6] : (x + z) & 3 ? 0 : 15;
    });
    k.paint(1, 46, 5, 5, 40, 68, (x, y, z) => ((x + z) & 7 ? 0 : 26));
    k.box(1, 46, 2, 5, 70, 71, 14);
  }),
  hologram: model(16, 16, 64, k => {
    k.cyl(8, 8, 6, 0, 3, 15);
    k.ring(8, 8, 5, 6, 3, 3, 27);
    k.cyl(8, 8, z => (z < 40 ? 3 + Math.sin(z * 0.2) * 0.8 : Math.max(1, 3 - (z - 40) * 0.2)), 6, 54, 255);
    k.ell(
      8,
      8,
      z => (z < 14 ? 3.2 - (z - 6) * 0.1 : z < 36 ? 2.4 : z < 46 ? 2.8 : Math.max(0.5, 2.8 - (z - 46) * 0.4)),
      1,
      6,
      54,
      27,
    );
    k.paint(0, 15, 0, 15, 6, 54, (x, y, z) => (z % 4 === 0 ? 28 : 27));
  }),
  psd: model(32, 4, 30, k => {
    k.box(0, 1, 0, 3, 0, 27, 15);
    k.box(30, 31, 0, 3, 0, 27, 15);
    k.box(0, 1, 1, 2, 25, 26, 27);
    k.box(30, 31, 1, 2, 25, 26, 27);
    k.box(2, 29, 1, 2, 0, 2, 14);
    k.box(2, 29, 0, 3, 21, 23, 14);
    k.box(2, 29, 0, 3, 22, 22, 27);
    for (const x of [2, 29]) k.box(x, x, 1, 2, 3, 20, 10);
    for (let i = 0; i < 4; i++) k.box(5 + i, 5 + i, 1, 2, 17 - i, 17 - i, 12);
  }),
  stationsign: model(40, 6, 64, k => {
    for (const x of [2, 37]) k.box(x, x + 1, 2, 3, 0, 48, 15);
    k.bev(0, 39, 1, 4, 46, 60, 9, 1);
    k.box(2, 37, 4, 4, 48, 58, 26);
    k.paint(4, 35, 4, 4, 51, 55, (x, y, z) => (x % 5 < 3 && z !== 53 ? 28 : 26));
    k.box(0, 39, 1, 4, 61, 62, 4);
  }),
  dummy: model(14, 14, 48, k => {
    k.box(5, 8, 5, 8, 0, 4, 15);
    k.box(6, 7, 6, 7, 4, 26, 14);
    k.bev(2, 11, 4, 9, 22, 36, 15, 1);
    k.paint(2, 11, 4, 4, 28, 32, (x, y, z) => (hsh(x, z, 3) < 0.3 ? 3 : 14));
    k.box(4, 9, 5, 8, 37, 44, 14);
    k.box(5, 8, 4, 4, 40, 41, 18);
    k.box(0, 1, 6, 7, 24, 32, 14);
    k.box(12, 13, 6, 7, 24, 32, 14);
  }),
  rack: model(32, 10, 36, k => {
    for (const x of [1, 30]) k.box(x, x + 1, 2, 3, 0, 34, 1);
    k.box(1, 31, 2, 3, 32, 34, 1);
    k.box(1, 31, 2, 3, 4, 5, 1);
    for (let x = 5; x < 29; x += 5) {
      k.box(x, x, 4, 4, 6, 30, 13);
      k.box(x - 1, x + 1, 4, 4, 26, 30, 12);
    }
  }),
  haybale: model(24, 20, 18, k => {
    for (const [x, y, z] of [
      [1, 1, 0],
      [12, 2, 0],
      [6, 9, 0],
      [7, 4, 7],
    ]) {
      k.ell(x + 5, y + 4, z0 => 5 - Math.max(0, z0 - z - 4) * 0.8, 0.8, z, z + 6, 13);
      k.box(x + 3, x + 7, y + 4, y + 4, z + 2, z + 3, 20);
    }
  }),
});
const SHIPS = ["freighter", "hauler", "lander", "lander", "hauler"];
const TREES = ["oak", "oak", "cypress", "blossom", "lanterntree"];
// --- the zones: what each district is, who lives there and how it is built ---
const ZK = {
  upper: {
    st: "stone",
    crowd: 46,
    who: ["Clerk", "Aide", "Delegate", "Guard", "Courier", "Herald"],
    lamp: 1.05,
    banner: "banner_b",
    sty: ["gilded", "ornate", "clean", "curtain"],
    names: [
      "Meridian Tower",
      "Concord Exchange",
      "Delegates' Residence",
      "Ministry of Air",
      "Ministry of Water",
      "Orun Building",
      "The Ledger",
      "Halvard Holdings",
      "Bureau of Seals",
      "Starwright Tower",
      "Tower of Oaths",
    ],
  },
  market: {
    st: "pave",
    crowd: 56,
    who: ["Shopper", "Trader", "Porter", "Hawker", "Spice seller", "Tinker"],
    lamp: 1,
    banner: "banner_r",
    sty: ["brick", "clean", "terrace", "grey"],
    names: [
      "Credit Exchange",
      "Grid Bazaar",
      "Union Stores",
      "Synth Arcade",
      "Lamp Stalls",
      "Filter Depot",
      "Chipworks",
      "Ration Mart",
    ],
  },
  res: {
    st: "pave",
    crowd: 58,
    who: ["Resident", "Parent", "Kid", "Commuter", "Pensioner", "Student"],
    lamp: 0.95,
    banner: "banner_g",
    sty: ["terrace", "grey", "brick", "terrace"],
    names: null,
  },
  garden: {
    st: "grass",
    crowd: 32,
    who: ["Tray tech", "Picker", "Ark worker", "Nutrient mixer", "Ration clerk"],
    lamp: 1.1,
    banner: "banner_g",
    sty: ["timber", "glass"],
    names: ["Grow Hall", "Nutrient Plant", "Seed Vault"],
  },
  slum: {
    st: "rust",
    crowd: 52,
    who: ["Squatter", "Scavenger", "Kid", "Unvoted", "Rag picker"],
    lamp: 0.7,
    flick: 0.4,
    banner: "banner_p",
    sty: ["slum", "rust"],
    names: ["Stack"],
  },
  night: {
    st: "neon",
    crowd: 52,
    night: 1,
    who: ["Reveller", "Bouncer", "Hustler", "Syndicate runner", "Dancer", "Fortune teller"],
    lamp: 0.65,
    banner: "banner_p",
    sty: ["neon", "neon", "curtain"],
    names: [
      "The Lantern",
      "Blue Hour",
      "Neon Rose",
      "Velvet Room",
      "The Drip",
      "Hotel Halcyon",
      "Club Zero",
      "The Moth",
      "Seventh Veil",
    ],
  },
  industry: {
    st: "rust",
    crowd: 34,
    who: ["Machinist", "Welder", "Hauler", "Union steward", "Smith"],
    lamp: 0.85,
    flick: 0.2,
    banner: "banner_r",
    sty: ["rust", "grey", "brick"],
    names: ["Recycler", "Smelter", "Pump hall", "Water works", "Air plant", "Press shop", "Forge", "Foundry"],
  },
  open: { st: "pave", crowd: 0, who: ["Surveyor"], lamp: 1, banner: "banner_g", sty: ["grey"], names: null },
  arena: {
    st: "stone",
    crowd: 44,
    who: ["Fight fan", "Bookie's runner", "Gladiator", "Drunk", "Noodle seller"],
    lamp: 0.95,
    banner: "banner_r",
    sty: ["stone", "timber", "rust"],
    names: ["The Rusted Chip", "Last Stand", "The Coolant Cup", "Sand Rat", "Blood Credit"],
  },
};
// The two arms are left empty for now, to be planned by hand. The old district plan is kept in backup/planned-city.html.
const ARMS = {
  sun: {
    n: "Sunward Arm",
    seed: 31,
    zones: [
      {
        id: "sunward",
        n: "Sunward Arm",
        kind: "open",
        fac: "commons",
        tag: "open deck, not yet built",
        d: "One of the two great tubes of the Concord, running sunward from the Core. Empty deck, waiting to be built.",
      },
    ],
  },
  dark: {
    n: "Darkward Arm",
    seed: 47,
    zones: [
      {
        id: "darkward",
        n: "Darkward Arm",
        kind: "open",
        fac: "commons",
        tag: "open deck, not yet built",
        d: "The other great tube, running darkward from the Core. Empty deck, waiting to be built.",
      },
    ],
  },
};
const ZBAY = {
  id: "bay",
  n: "Loading Bay",
  kind: "bay",
  fac: "guard",
  tag: "docks, your skiff",
  d: "The loading bay under the Concord: thousands of ships, customs drones, and yours among them.",
};
const ZCORE = {
  id: "core",
  n: "The Core",
  kind: "core",
  fac: "faith",
  tag: "reactor, temple, archive",
  d: "The reactor that powers the whole fleet. Whoever holds the Core holds the Concord.",
};
const STOPS = [
  { ...ZBAY, lvl: "bay" },
  { ...ZCORE, lvl: "core" },
].concat(...Object.entries(ARMS).map(([a, A]) => A.zones.map(z => ({ ...z, lvl: a, arm: A.n }))));
const ZONEDEF = Object.fromEntries(STOPS.map(s => [s.id, s]));
// --- shared generator pieces ---
function lvlBase(Wd, Hd, CE) {
  const N = Wd * Hd,
    map = [];
  for (let y = 0; y < Hd; y++) map.push(Array(Wd).fill("#"));
  const G = {
    Wd,
    Hd,
    CE,
    map,
    hgt: new Uint8Array(N).fill(CE),
    brg: new Float32Array(N),
    brt: new Float32Array(N),
    utex: new Uint8Array(N),
    ftex: new Uint8Array(N),
    nowalk: new Uint8Array(N),
    bix: new Int16Array(N).fill(-1),
    cat: Array(N).fill(""),
    rn: Array(N).fill(""),
    props: [],
    lamps: [],
    npcs: [],
    blds: [],
    stops: {},
    plazas: {},
    vox: [],
    nodes: [],
    extra: [],
  };
  G.open = (x, y, c, name) => {
    if (x < 1 || y < 1 || x >= Wd - 1 || y >= Hd - 1) return;
    const i = y * Wd + x;
    map[y][x] = ".";
    G.cat[i] = c;
    if (name != null) G.rn[i] = name;
    G.bix[i] = -1;
    G.hgt[i] = 0;
    G.brg[i] = 0;
    G.brt[i] = 0;
  };
  G.rect = (x0, y0, x1, y1, c, name) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G.open(x, y, c, name);
  };
  G.solid = (x, y, h, b, t) => {
    if (x < 1 || y < 1 || x >= Wd - 1 || y >= Hd - 1) return;
    const i = y * Wd + x;
    map[y][x] = t || "#";
    G.cat[i] = "";
    G.hgt[i] = h;
    G.bix[i] = b;
    G.brg[i] = 0;
    G.brt[i] = 0;
  };
  G.isOpen = (x, y) => x >= 0 && y >= 0 && x < Wd && y < Hd && map[y][x] === ".";
  G.slab = (x, y, z0, z1, u, f) => {
    const i = y * Wd + x;
    G.brg[i] = z0;
    G.brt[i] = z1;
    G.utex[i] = u || 0;
    G.ftex[i] = f || 0;
  };
  // a way in: a wall cell of the building next to open ground, the best kind of ground it can find
  const PREF = [
    "arcade",
    "portico",
    "boulevard",
    "square",
    "station",
    "avenue",
    "street",
    "plaza",
    "market",
    "grounds",
    "yard",
    "garden",
    "alley",
    "park",
    "path",
    "fields",
  ];
  G.door = b => {
    let best = [],
      bs = 99;
    for (let y = b.y0; y <= b.y1; y++)
      for (let x = b.x0; x <= b.x1; x++) {
        if (map[y][x] === "." || G.bix[y * Wd + x] !== b.id) continue;
        for (const [dx, dy] of [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ]) {
          if (!G.isOpen(x + dx, y + dy)) continue;
          const c = G.cat[(y + dy) * Wd + x + dx];
          let s = PREF.indexOf(c);
          if (s < 0) s = 50;
          const corner = (x === b.x0 || x === b.x1) && (y === b.y0 || y === b.y1);
          if (corner) s += 0.5;
          if (s < bs) {
            bs = s;
            best = [];
          }
          if (s === bs) best.push([x, y, dx, dy]);
        }
      }
    if (!best.length) return null;
    const e = best[(rnd() * best.length) | 0];
    map[e[1]][e[0]] = "E";
    b.ent = { x: e[0], y: e[1], dx: e[2], dy: e[3] };
    return b.ent;
  };
  G.bld = (x0, y0, x1, y1, o) => {
    const b = Object.assign({ id: G.blds.length, x0, y0, x1, y1 }, o);
    G.blds.push(b);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G.solid(x, y, b.h, b.id);
    if (b.enter !== false && !b.later) G.door(b);
    return b;
  };
  G.canopy = (x0, y0, x1, y1, z) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) if (G.isOpen(x, y) && (x % 3 === 0 || y % 4 === 0)) G.slab(x, y, z, z + 0.25, 8, 1);
  };
  G.prop = (m, x, y, fa, keep) => {
    G.props.push({ m, x, y, fa: fa || 0, keep: keep ? 1 : 0 });
  };
  G.lamp = (x, y, r, i, fl) => G.lamps.push({ x, y, r: r || 4.5, i: i || 1, fl: fl || 0 });
  // props against walls, facing out, on a share of the open cells of the given categories
  G.wallProps = (cats, share, list, sd, lit) => {
    for (let y = 1; y < Hd - 1; y++)
      for (let x = 1; x < Wd - 1; x++) {
        const c = G.cat[y * Wd + x];
        if (!cats.includes(c) || hsh(x, y, sd) > share) continue;
        for (const [dx, dy] of [
          [0, -1],
          [0, 1],
          [-1, 0],
          [1, 0],
        ]) {
          if (map[y + dy][x + dx] !== "#") continue;
          const m = list(x, y),
            M = PROP_M[m],
            dep = M.Y * M.s;
          const p = {
            m,
            x: x + 0.5 + dx * (0.5 - dep / 2 - 0.04),
            y: y + 0.5 + dy * (0.5 - dep / 2 - 0.04),
            fa: Math.atan2(-dy, -dx),
          };
          G.props.push(p);
          if (lit && m === "lantern") G.lamps.push({ x: p.x, y: p.y, r: 4.5, i: lit(x) });
          break;
        }
      }
  };
  // the graph people walk: crossings of the given lanes, joined along clear lines
  G.graph = (xs, ys) => {
    const N = G.nodes;
    for (const y of ys) for (const x of xs) if (G.isOpen(x | 0, y | 0)) N.push({ x, y, n: [] });
    for (const [x, y] of G.extra) if (G.isOpen(x | 0, y | 0)) N.push({ x, y, n: [] });
    const clear = (a, b) => {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2);
      for (let i = 1; i < n; i++) {
        const t = i / n,
          x = (a.x + (b.x - a.x) * t) | 0,
          y = (a.y + (b.y - a.y) * t) | 0;
        if (!G.isOpen(x, y) || G.nowalk[y * Wd + x]) return false;
      }
      return true;
    };
    for (const a of N) {
      let best = {};
      for (const b of N) {
        if (a === b) continue;
        const dx = b.x - a.x,
          dy = b.y - a.y;
        let k = null;
        if (Math.abs(dy) < 0.1) k = dx > 0 ? "e" : "w";
        else if (Math.abs(dx) < 0.1) k = dy > 0 ? "s" : "n";
        if (!k) continue;
        const d = Math.abs(dx) + Math.abs(dy);
        if (!best[k] || d < best[k].d) best[k] = { b, d };
      }
      for (const k in best) if (clear(a, best[k].b)) a.n.push(best[k].b);
    }
  };
  // people walking the graph: out and back along a random path
  G.walkers = (n, idp, where, who, sp) => {
    const N = G.nodes.filter(where);
    for (let i = 0; i < n && N.length; i++) {
      let a = N[(rnd() * N.length) | 0];
      if (!a.n.length) continue;
      const path = [a];
      let prev = null;
      for (let k = 0; k < 6 + ((rnd() * 10) | 0); k++) {
        const nx = a.n.filter(b => b !== prev);
        const b = nx.length ? nx[(rnd() * nx.length) | 0] : prev;
        if (!b) break;
        prev = a;
        a = b;
        path.push(a);
      }
      const off = (rnd() - 0.5) * 1.0,
        route = [];
      for (const q of path.concat(path.slice(1, -1).reverse())) {
        route.push({ to: [q.x + off, q.y + off] });
        if (rnd() < 0.12) route.push({ wait: 3 + rnd() * 6, face: rnd() * 6.28 });
      }
      const w = who(a),
        li = citizenLook((i * 7 + idp.length * 3) % 24),
        p0 = route[0].to;
      G.npcs.push({
        id: idp + i,
        cit: 1,
        name: w.n,
        zone: w.z,
        x: p0[0],
        y: p0[1],
        fa: 0,
        att: "busy",
        sp: sp || 0.55 + rnd() * 0.5,
        look: li.look,
        vox: li.vox,
        route: route.slice(1).concat([route[0]]),
        night: w.night,
      });
    }
  };
  G.post = (id, name, zone, x, y, fa, li) => {
    const v = typeof li === "object" ? li : citizenLook(li);
    G.npcs.push({
      id,
      cit: 1,
      name,
      zone,
      x,
      y,
      fa,
      att: "busy",
      sp: 0,
      look: v.look,
      vox: v.vox,
      route: [
        { wait: 1e9, face: fa },
        { wait: 6, face: fa + 0.6 },
        { wait: 1e9, face: fa },
      ],
      night: 0,
    });
  };
  G.tram = (id, x, y, fa, ax, ay, aa) => {
    G.props.push({ m: "tram2", x, y, fa, stop: id, keep: 1 });
    G.stops[id] = { x: ax, y: ay, a: aa };
  };
  G.finish = o => {
    const { Wd, Hd, map } = G;
    // the edge of the map: more buildings beyond, so the city doesn't end in a bare hull wall
    if (o.edge) {
      const ph = {};
      for (let y = 0; y < Hd; y++)
        for (let x = 0; x < Wd; x++) {
          const i = y * Wd + x;
          if (map[y][x] !== "#" || G.bix[i] !== -1) continue;
          if (x > 0 && y > 0 && x < Wd - 1 && y < Hd - 1) continue;
          const st = o.edge(x, y);
          if (!st) continue;
          if (!ph[st])
            ph[st] =
              G.blds.push({
                id: G.blds.length,
                h: G.CE,
                sty: st,
                kind: "edge",
                name: "",
                enter: false,
                x0: 0,
                y0: 0,
                x1: 0,
                y1: 0,
              }) - 1;
          G.bix[i] = ph[st];
        }
    }
    dressWalls(map, G.props, Wd, Hd, 0.07, (x, y) => {
      const c = G.cat[y * Wd + x];
      return c === "rail" || c === "platform" || c === "station" || (G.nowalk && G.nowalk[y * Wd + x]);
    });
    for (const p of G.props) {
      const M = PROP_M[p.m];
      if (!M) continue;
      const a = Math.abs(Math.sin(p.fa)) > 0.7;
      p.mm = M;
      p.h = M.Z * M.s;
      p.hx = ((a ? M.X : M.Y) * M.s) / 2;
      p.hy = ((a ? M.Y : M.X) * M.s) / 2;
    }
    const P2 = [];
    for (const p of G.props) {
      if (!p.mm) continue;
      if (!p.keep) {
        if (!G.isOpen(p.x | 0, p.y | 0)) continue;
        let bad = false;
        for (let y = (p.y | 0) - 1; y <= (p.y | 0) + 1 && !bad; y++)
          for (let x = (p.x | 0) - 1; x <= (p.x | 0) + 1; x++) if (map[y] && (map[y][x] === "E" || map[y][x] === "D")) bad = true;
        if (bad) continue;
        if (P2.some(q => Math.abs(q.x - p.x) < q.hx + p.hx + 0.05 && Math.abs(q.y - p.y) < q.hy + p.hy + 0.05)) continue;
        if (G.nodes.some(n => Math.abs(n.x - p.x) < p.hx + 0.45 && Math.abs(n.y - p.y) < p.hy + 0.45)) continue;
      }
      P2.push(p);
    }
    for (const n of G.npcs) {
      n.spr = n.vox.idle.por;
      n.pose = "idle";
      n.si = 0;
      n.t = rnd() * 4;
      n.attnT = 0;
      n.barkT = 2 + rnd() * 10;
      n.phase = 0;
      n.bub = null;
    }
    const rn = G.rn,
      bix = G.bix,
      blds = G.blds,
      CE = G.CE,
      ftex = G.ftex,
      utex = G.utex;
    // a building's wall: the door, the ground floor, the crown under the roof, and lit or dark windows in between
    const face = (t, B, mx, my, side, f, h) => {
      if (t === "E" && f === 0) return ENT[B.sty];
      if (f === 0) return GRD[B.sty][(mx * 3 + my * 5 + side) % GRD[B.sty].length];
      if (f === h - 1 && h > 2 && h < CE) return CROWN[B.sty];
      const zk = ZONEDEF[B.zone] && ZONEDEF[B.zone].kind,
        cut = S && (zk === "res" || zk === "slum") && B.id % 4 === ((S.clock / 60) | 0) % 4,
        P = cut ? 0.02 : S && isNight() ? 0.5 : 0.24,
        r1 = hsh(mx * 2 + side, my * 64 + f, B.id + 1),
        r2 = hsh(mx * 2 + side, my * 64 + f, B.id + 501);
      return FAC[B.sty][(r1 < P ? 1 : 0) | (r2 < P ? 2 : 0)][f & 1];
    };
    return Object.assign(
      {
        MW: Wd,
        MH: Hd,
        MAP: map,
        FLR: new Uint8Array(Wd * Hd),
        PROPS: P2,
        LAMPS: G.lamps,
        NPCS: G.npcs,
        HGT: G.hgt,
        BRG: G.brg,
        BRT: G.brt,
        nowalk: G.nowalk,
        ceil: CE,
        fog: 0.032,
        hiceil: HICEIL,
        fcat: G.cat,
        bix,
        blds,
        stops: G.stops,
        plazas: G.plazas,
        nodes: G.nodes,
        vox: G.vox,
        outdoor: 1,
        underTex: (mx, my) => {
          const i = my * Wd + mx,
            u = utex[i];
          return u ? UNDER[u] : bix[i] >= 0 ? SOFFIT : BRIDGEU;
        },
        tallTex: (t, mx, my, side, st, f, h) => {
          const i = my * Wd + mx,
            b = bix[i];
          if (t === "=") {
            const k = ftex[i];
            if (k === 1) return ROOFF;
            if (k >= 2 && k <= 5) return AWNF[k - 2];
            if (k === 6) return GATEF;
            if (b >= 0) return face("#", blds[b], mx, my, side, f, h);
            return BRIDGET;
          }
          if (t === "X") return b === -5 ? PILLAR : f === 0 && h <= 1 ? RAILT : COLT;
          if (t === "M") return MOUTHT;
          if (b === -2) return TIER[(mx * 7 + my * 3) % 3];
          if (b === -3) return REACT;
          if (b === -4) return VIADUCT;
          if (b < 0) return HULLT;
          return face(t, blds[b], mx, my, side, f, h);
        },
        region: (x, y) => {
          const i = clamp(y | 0, 0, Hd - 1) * Wd + clamp(x | 0, 0, Wd - 1),
            z = o.zoneAt(x, y),
            a = [];
          if (z.n !== o.n) a.push(z.n);
          if (rn[i]) a.push(rn[i]);
          return a.join(" · ") || o.n;
        },
      },
      o,
    );
  };
  return G;
}
// an arm: one great tube off the Core. The maglev runs in its cutting along the north wall with one station at the Core end;
// everything else is open deck under a ceiling forty-eight storeys up, with hull ribs every 24 tiles and survey marks every 8
const DECKF = [0, 1].map(k =>
  mk((x, y) => {
    if (x === 0 || y === 0) return [0, 0.12];
    if (k && ((x === 16 && Math.abs(y - 16) < 4) || (y === 16 && Math.abs(x - 16) < 4))) return [27, 0];
    return [14, fbase(x, y, 90 + k) * 0.5];
  }),
);
function genArm(aid) {
  const A = ARMS[aid],
    Z = A.zones[0];
  seed = A.seed * 131;
  const G = lvlBase(214, 64, 48),
    { Wd, Hd } = G,
    I = (x, y) => y * Wd + x;
  G.rect(1, 1, Wd - 2, 6, "rail", "The Spine Line");
  for (let y = 1; y <= 6; y++) for (let x = 1; x < Wd - 1; x++) G.nowalk[I(x, y)] = 1;
  for (let y = 7; y <= 8; y++) for (let x = 1; x < Wd - 1; x++) G.solid(x, y, 4, -4);
  G.rect(2, 9, Wd - 3, Hd - 3, "deck", "Open deck");
  // hull ribs: a pair of buttresses on each side wall every 24 tiles, lit at the foot
  for (let x = 12; x < Wd - 4; x += 24) {
    for (const y of [9, Hd - 3]) G.solid(x, y, 48, -5, "X");
    G.lamp(x + 0.5, 10, 6, 0.9);
    G.lamp(x + 0.5, Hd - 4, 6, 0.9);
  }
  // floodlights from the ceiling, on a wide grid
  for (let x = 8; x < Wd - 4; x += 12) for (let y = 18; y < Hd - 5; y += 12) G.lamp(x + 0.5, y + 0.5, 8, 1);
  // the station at the Core end: a platform with screen doors, open onto the deck
  const x0 = 4,
    x1 = 20,
    cx = (x0 + x1 + 1) / 2;
  G.rect(x0, 7, x1, 8, "platform", A.n + " Station · platform");
  G.rect(x0, 9, x1, 13, "station", A.n + " Station");
  G.rect(x0, 7, x1, 8, "platform", "Platform");
  for (let y = 7; y <= 13; y++) for (let x = x0; x <= x1; x++) G.slab(x, y, 6.4, 7, 1, 1);
  for (const x of [x0, x1]) G.solid(x, 13, 7, -5, "X");
  G.tram(Z.id, cx, 5.5, -PI / 2, cx - 2.5, 8.1, -PI / 2);
  for (let x = x0; x <= x1; x++) if ((x - x0) % 4 !== 2) G.props.push({ m: "psd", x: x + 0.5, y: 7.06, fa: PI / 2, keep: 1 });
  G.prop("stationsign", cx + 3.5, 7.4, PI / 2, 1);
  for (const x of [x0 + 2, x1 - 2]) G.prop("bench", x + 0.5, 8.5, -PI / 2, 1);
  for (let x = x0 + 1; x <= x1; x += 4) G.lamp(x + 0.5, 8, 4.5, 1.15);
  for (let k = 0; k < 3; k++) G.vox.push({ m: PROP_M.tram2, x: (k * Wd) / 3, y: 2.5, z: 0, fa: -PI / 2, sp: 7 });
  G.graph([10, 40, 70, 100, 130, 160, 190], [11, 30, 50]);
  const fl = [];
  for (let y = 0; y < Hd; y++)
    for (let x = 0; x < Wd; x++) {
      const c = G.cat[I(x, y)];
      fl.push(
        c === "rail"
          ? [null, MAGE, MAGB, MAGE, MAGE, MAGB, MAGE][y]
          : c === "platform"
            ? y === 7
              ? PLATF
              : MARBLE
            : c === "station"
              ? MARBLE
              : DECKF[x % 8 === 4 && y % 8 === 4 ? 1 : 0],
      );
    }
  const L = G.finish({
    id: aid,
    n: A.n,
    kind: "arm",
    CFL: fl,
    CCL: fl,
    zoneAt: () => Z,
    def: null,
    tick: dt => {
      for (const v of L.vox) {
        v.x += v.sp * dt;
        if (v.x > Wd + 8) v.x = -8;
      }
    },
  });
  return L;
}
// --- the loading bay: docking pads under a ceiling forty storeys up, open to space along one side; the tram terminal walled off behind ---
function genBay() {
  const ri = (a, b) => a + ((rnd() * (b - a + 1)) | 0),
    rpk = a => a[(rnd() * a.length) | 0];
  seed = 4242;
  const G = lvlBase(112, 66, 40),
    { Wd, Hd, CE, map } = G,
    I = (x, y) => y * Wd + x;
  G.rect(1, 2, Wd - 2, 52, "deck", "Docking deck");
  for (let x = 1; x < Wd - 1; x++) G.solid(x, 1, CE, -1, x % 12 === 6 ? "X" : "M");
  const pads = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 9; c++) {
      const x0 = 4 + c * 12,
        y0 = 6 + r * 13;
      if (r === 2 && c === 0) continue;
      pads.push({ x0, y0, x1: x0 + 6, y1: y0 + 6, n: "Pad " + (r * 9 + c + 11) });
    }
  pads.push({ x0: 6, y0: 45, x1: 12, y1: 51, n: "Pad 7 · your skiff", mine: 1 });
  for (const p of pads) {
    for (let y = p.y0; y <= p.y1; y++)
      for (let x = p.x0; x <= p.x1; x++) {
        G.cat[I(x, y)] = y === p.y0 ? "padn" : y === p.y1 ? "pads" : x === p.x0 ? "padw" : x === p.x1 ? "pade" : "pad";
        G.rn[I(x, y)] = p.n;
      }
    const cx = (p.x0 + p.x1 + 1) / 2,
      cy = (p.y0 + p.y1 + 1) / 2;
    for (const [dx, dy] of [
      [-3.3, -3.3],
      [3.3, -3.3],
      [-3.3, 3.3],
      [3.3, 3.3],
    ])
      G.lamp(cx + dx, cy + dy, 5, 1.2);
    G.lamp(cx, cy, 6, 1);
    if (p.mine) G.prop("skiffx", cx, cy, PI / 2, 1);
    else if (rnd() < 0.82) G.prop(rpk(SHIPS), cx, cy, rpk([0, PI / 2, PI, -PI / 2]), 1);
  }
  G.bld(4, 32, 10, 37, { h: 9, sty: "rust", kind: "chrome", name: "The Scratched Door", zone: "bay" });
  G.lamp(10.5, 31.5, 2.5, 0.7); // Sable's hidden workshop behind an unmarked rust door, where pad 7's row has a gap
  // gantry pillars between the pads, walkways strung between them high up
  for (let r = 0; r < 3; r++)
    for (let c = 0; c <= 9; c++) {
      const x = c * 12 + 1,
        y = 9 + r * 13;
      if (x < 1 || x > Wd - 3) continue;
      G.solid(x, y, CE, -1, "X");
      G.solid(x + 1, y, CE, -1, "X");
    }
  for (let r = 0; r < 3; r++) {
    const y = 9 + r * 13;
    for (let x = 2; x < Wd - 2; x++) if (G.isOpen(x, y)) G.slab(x, y, 18 + r * 4, 18.6 + r * 4, 6);
  }
  for (let k = 0; k < 26; k++) {
    const x = ri(16, Wd - 4),
      y = ri(44, 51);
    G.prop(rpk(["cont", "cont", "cont2", "crate", "stack"]), x + 0.5, y + 0.5, rpk([0, PI / 2]));
  }
  // the Spine Line terminal: a wall with two great gates, a concourse under a roof, the platform and the tracks
  const T = G.bld(1, 53, Wd - 2, 53, { h: 14, sty: "ornate", kind: "station", name: "Spine Line Terminal", enter: false });
  for (const gx of [15, 58])
    for (let x = gx; x <= gx + 2; x++) {
      G.open(x, 53, "gate", "Terminal gate");
      G.bix[I(x, 53)] = T.id;
      G.slab(x, 53, 4.5, 14, 7);
      G.lamp(x + 0.5, 52.3, 3.5, 1.2);
    }
  G.rect(2, 54, Wd - 3, 58, "station", "Spine Line Terminal");
  G.rect(2, 59, Wd - 3, 60, "platform", "Spine Line Terminal · platform");
  G.rect(2, 61, Wd - 3, 64, "rail", "The Spine Line");
  for (let y = 61; y <= 64; y++) for (let x = 1; x < Wd - 1; x++) G.nowalk[I(x, y)] = 1;
  for (let y = 54; y <= 64; y++) for (let x = 2; x <= Wd - 3; x++) G.slab(x, y, 10.4, 11, 1, 1);
  for (let x = 8; x < Wd - 6; x += 10) for (const y of [56]) G.solid(x, y, 11, -5, "X");
  G.tram("bay", 40, 62.5, -PI / 2, 36.5, 60.2, PI / 2);
  for (let x = 3; x <= Wd - 4; x++) if (x % 4 !== 2) G.props.push({ m: "psd", x: x + 0.5, y: 60.94, fa: -PI / 2, keep: 1 });
  for (let t = 0, k = 0; t < 900 && k < 8; t++) {
    const x = 2 + ((hsh(t, 5, 11) * (Wd - 4)) | 0),
      y = 2 + ((hsh(t, 6, 11) * 50) | 0);
    if (G.isOpen(x, y) && G.cat[I(x, y)] === "deck")
      (G.props.push({ m: "loot", x: x + 0.5, y: y + 0.5, fa: t, key: "bay:" + x + ":" + y }), k++);
  }
  G.prop("jobboard", 20, 54.6, -PI / 2, 1);
  G.prop("stationsign", 44, 59.4, PI / 2, 1);
  G.prop("statue", 30, 56, PI / 2, 1);
  G.prop("fountain", 75, 56.5, 0, 1);
  for (const x of [20, 50, 68, 90]) G.prop("bench", x + 0.5, 58.5, PI / 2);
  for (const x of [24, 64, 96]) G.prop("kiosk", x + 0.5, 55, 0);
  for (const x of [12, 46, 84]) G.prop("console", x + 0.5, 54.4, PI / 2);
  for (let x = 6; x < Wd - 4; x += 8) G.lamp(x + 0.5, 57, 5, 1.15);
  for (let x = 6; x < Wd - 6; x += 10) G.lamp(x + 0.5, 3.5, 6, 0.8);
  for (let k = 0; k < 9; k++) {
    const m = PROP_M[rpk(["lander", "lander", "hauler", "freighter"])];
    G.vox.push({
      m,
      x: 6 + k * 12 + rnd() * 4,
      y: rnd() * 40,
      z: 8 + rnd() * 20,
      fa: 0,
      dir: rnd() < 0.5 ? 1 : -1,
      sp: 2 + rnd() * 3,
      y0: -8,
      y1: 30 + rnd() * 12,
    });
  }
  G.vox.push({ m: PROP_M.tram2, x: 0, y: 64.5, z: 0, fa: -PI / 2, sp: 6, tram: 1 });
  for (let k = 0; k < 6; k++)
    G.vox.push({
      m: PROP_M.drone,
      x: 8 + k * 17,
      y: 4 + rnd() * 40,
      z: 4 + rnd() * 4,
      fa: 0,
      dir: rnd() < 0.5 ? 1 : -1,
      sp: 1.5 + rnd() * 1.5,
      y0: 3,
      y1: 50,
    });
  const xs = [];
  for (let c = 0; c <= 9; c++) xs.push(c * 12 + 2.5);
  const ys = [4, 16, 29, 42, 51.5, 56];
  G.extra.push([16, 53.5], [59, 53.5]);
  G.graph(xs.filter(x => x < Wd - 2).concat([16, 59]), ys);
  G.walkers(
    46,
    "bay-",
    () => true,
    () => ({ n: rpk(["Dock worker", "Pilot", "Customs officer", "Traveller", "Cargo hand", "Guard"]), z: "bay", night: 0 }),
  );
  const fl = [];
  for (let y = 0; y < Hd; y++)
    for (let x = 0; x < Wd; x++) {
      const c = G.cat[I(x, y)],
        h = hsh(x, y, 61);
      fl.push(
        c === "padn"
          ? PADF[0]
          : c === "pads"
            ? PADF[1]
            : c === "padw"
              ? PADF[2]
              : c === "pade"
                ? PADF[3]
                : c === "station" || c === "gate"
                  ? MARBLE
                  : c === "platform"
                    ? y === 60
                      ? PLATFS
                      : MARBLE
                    : c === "rail"
                      ? [MAGE, MAGB, MAGE, MAGB][y - 61]
                      : FLT[0][(h * 4) | 0],
      );
    }
  // the platform edge faces the tracks to the south: flip it
  const L = G.finish({
    id: "bay",
    n: "Loading Bay",
    kind: "bay",
    CFL: fl,
    CCL: fl,
    skyp: BAYSKY,
    zoneAt: () => ZBAY,
    def: null,
    edge: (x, y) => (y > 53 ? "ornate" : null),
    skiff: { x: 9.5, y: 48.5, ex: 14.4, ey: 48.5, ea: 0 },
    tick: dt => {
      for (const v of L.vox) {
        if (v.tram) {
          v.x += v.sp * dt;
          if (v.x > Wd + 8) v.x = -8;
          continue;
        }
        v.y += v.dir * v.sp * dt;
        if (v.y > v.y1) {
          v.y = v.y1;
          v.dir = -1;
        }
        if (v.y < v.y0) {
          v.y = v.y0;
          v.dir = 1;
        }
        v.fa = v.dir > 0 ? 0 : PI;
      }
    },
  });
  L.plazas.bay = { x: 20, y: 50 };
  return L;
}
// --- the Core: the reactor column in a round hall, rings of walkway around it, the temple and the archive ---
function genCore() {
  const rpk = a => a[(rnd() * a.length) | 0];
  seed = 777;
  const G = lvlBase(72, 76, 36),
    { Wd, Hd, CE } = G,
    cx = 36,
    cy = 34,
    I = (x, y) => y * Wd + x;
  for (let y = 1; y < Hd - 1; y++)
    for (let x = 1; x < Wd - 1; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d < 6.4) G.solid(x, y, CE, -3);
      else if (d < 9) G.open(x, y, "walk", "Reactor walk");
      else if (d < 9.7 && !(Math.abs(x + 0.5 - cx) < 1.5 || Math.abs(y + 0.5 - cy) < 1.5)) G.solid(x, y, 1, -1, "X");
      else if (d < 31) G.open(x, y, "hall", "Core hall");
    }
  G.bld(28, 4, 44, 9, { h: 14, sty: "jade", kind: "temple", name: "The Quiet Hall", zone: "core" });
  G.bld(5, 28, 10, 40, { h: 12, sty: "ornate", kind: "archive", name: "The Fleet Archive", zone: "core" });
  G.bld(61, 28, 66, 40, { h: 18, sty: "clean", kind: "office", name: "Reactor Control", zone: "core" });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * PI * 2 + PI / 8,
      x = (cx + Math.cos(a) * 16) | 0,
      y = (cy + Math.sin(a) * 16) | 0;
    G.solid(x, y, CE, -5, "X");
  }
  for (let y = 1; y < Hd - 1; y++)
    for (let x = 1; x < Wd - 1; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (!G.isOpen(x, y)) continue;
      if (d >= 12 && d < 13) G.slab(x, y, 10, 10.6, 6);
      if (d >= 19 && d < 20) G.slab(x, y, 20, 20.6, 6);
    }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * PI * 2;
    G.prop("crystal", cx + Math.cos(a) * 10.6, cy + Math.sin(a) * 10.6, a);
    G.prop(k % 2 ? "statue" : "obelisk", cx + Math.cos(a + 0.5) * 24, cy + Math.sin(a + 0.5) * 24, a + PI, 1);
  }
  // the station, on the south side of the hall
  G.rect(24, 62, 48, 66, "station", "Core Station");
  G.rect(24, 67, 48, 68, "platform", "Core Station · platform");
  G.rect(1, 69, Wd - 2, 72, "rail", "The Spine Line");
  for (let y = 69; y <= 72; y++) for (let x = 1; x < Wd - 1; x++) G.nowalk[I(x, y)] = 1;
  for (let y = 62; y <= 72; y++) for (let x = 24; x <= 48; x++) if (G.isOpen(x, y)) G.slab(x, y, 8.4, 9, 1, 1);
  for (const x of [28, 44]) G.solid(x, 64, 9, -5, "X");
  G.tram("core", 36, 70.5, -PI / 2, 33, 68.2, PI / 2);
  for (let x = 25; x <= 47; x++) if (x % 4 !== 2) G.props.push({ m: "psd", x: x + 0.5, y: 68.94, fa: -PI / 2, keep: 1 });
  for (let t = 0, k = 0; t < 900 && k < 5; t++) {
    const x = 2 + ((hsh(t, 5, 12) * (Wd - 4)) | 0),
      y = 2 + ((hsh(t, 6, 12) * 60) | 0);
    if (G.isOpen(x, y) && G.cat[I(x, y)] === "hall")
      (G.props.push({ m: "loot", x: x + 0.5, y: y + 0.5, fa: t, key: "core:" + x + ":" + y }), k++);
  }
  G.prop("jobboard", 30, 62.6, -PI / 2, 1);
  G.prop("stationsign", 40, 67.4, PI / 2, 1);
  for (const x of [26, 46]) G.prop("bench", x + 0.5, 66.5, PI / 2);
  G.vox.push({ m: PROP_M.tram2, x: 0, y: 72.5, z: 0, fa: -PI / 2, sp: 6, tram: 1 });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * PI * 2;
    G.lamp(cx + Math.cos(a) * 7.7, cy + Math.sin(a) * 7.7, 4, 1.3);
    G.lamp(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 6, 0.9);
  }
  for (let x = 26; x <= 46; x += 5) G.lamp(x + 0.5, 65, 4.5, 1.1);
  const xs = [],
    ys = [];
  for (let v = 5.5; v < 70; v += 6) {
    xs.push(v);
    ys.push(v - 2);
  }
  ys.push(65);
  G.graph(xs, ys);
  G.walkers(
    34,
    "core-",
    () => true,
    () => ({ n: rpk(["Engineer", "Earthbound monk", "Pilgrim", "Archivist", "Traveller", "Guard"]), z: "core", night: 0 }),
    0.45,
  );
  const fl = [];
  for (let y = 0; y < Hd; y++)
    for (let x = 0; x < Wd; x++) {
      const c = G.cat[I(x, y)],
        h = hsh(x, y, 62);
      fl.push(
        c === "walk"
          ? FLT[1][0]
          : c === "station"
            ? MARBLE
            : c === "platform"
              ? y === 68
                ? PLATFS
                : MARBLE
              : c === "rail"
                ? [MAGE, MAGB, MAGE, MAGB][y - 69]
                : (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) | 0) % 6 === 0
                  ? MOSAIC[2]
                  : FLT[0][(h * 4) | 0],
      );
    }
  const L = G.finish({
    id: "core",
    n: "The Core",
    kind: "core",
    CFL: fl,
    CCL: fl,
    zoneAt: () => ZCORE,
    def: null,
    tick: dt => {
      for (const v of L.vox) {
        v.x += v.sp * dt;
        if (v.x > Wd + 8) v.x = -8;
      }
    },
  });
  L.plazas.core = { x: cx + 12, y: cy };
  return L;
}
// --- your skiff: the old spire map, cut down to just the ship ---
function genSkiff() {
  const L0 = LEVELS.spire;
  const map = L0.MAP.map((r, y) => (y < 18 ? Array.from(r).map(() => "#") : Array.from(r)));
  return {
    id: "skiff",
    n: "Your skiff",
    kind: "skiff",
    MW: L0.MW,
    MH: L0.MH,
    MAP: map,
    FLR: L0.FLR,
    CFL: L0.CFL,
    CCL: L0.CCL,
    PROPS: L0.PROPS.filter(p => p.y >= 18),
    LAMPS: L0.LAMPS.filter(l => l.y >= 17.5),
    NPCS: [],
    region: () => "Your skiff",
  };
}
// build a place the first time you go there: map, light and dust
function getLevel(id) {
  if (LEVELS[id]) return LEVELS[id];
  const L =
    id === "wreck"
      ? genWreck()
      : id === "vigil"
        ? genVigil()
        : id === "skiff"
          ? genSkiff()
          : id === "bay"
            ? genBay()
            : id === "core"
              ? genCore()
              : ARMS[id]
                ? genArm(id)
                : genInside(id);
  const keep = { MW, MH, MAP, FLR, CFL, CCL, DOORS, PROPS, LAMPS, LMW, LMH, LMS, LMF, LM, DUST, NPCS, region };
  ({ MW, MH, MAP, PROPS, LAMPS } = L);
  DOORS = {};
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === "D") DOORS[y * MW + x] = { x, y, open: 0 };
  L.DOORS = DOORS;
  bakeLight();
  Object.assign(L, { LMW, LMH, LMS, LMF, LM });
  seed = id.length * 31 + 7;
  makeDust(L.kind === "arm" ? 260 : L.kind === "skiff" ? 40 : 120);
  L.DUST = DUST;
  ({ MW, MH, MAP, FLR, CFL, CCL, DOORS, PROPS, LAMPS, LMW, LMH, LMS, LMF, LM, DUST, NPCS, region } = keep);
  // interiors are cheap to rebuild: keep only the last few
  if (id.startsWith("in:")) {
    const ins = Object.keys(LEVELS).filter(k => k.startsWith("in:") && LEVELS[k] !== CUR);
    while (ins.length > 8) delete LEVELS[ins.shift()];
  }
  return (LEVELS[id] = L);
}
// --- the Spine Line: one tram line from the bay through the Core and out along both arms ---
const tramNear = () =>
  PROPS.find(
    p => (p.m === "tram" || p.m === "tram2") && p.stop && Math.abs(P.x - p.x) < p.hx + 2.6 && Math.abs(P.y - p.y) < p.hy + 2.4,
  );
function openTram() {
  const t = tramNear(),
    here = t && t.stop;
  say(
    { name: "Spine Line", spr: portraitTram },
    "The Spine Line runs from the Loading Bay up through the Core and out along both arms. Where to?",
    STOPS.filter(s => s.id !== here)
      .map(s => ({
        t: (s.arm && s.arm !== s.n ? s.arm.split(" ")[0] + " · " : "") + s.n + " · " + s.tag,
        act: () => {
          close();
          rideTram(s.id);
        },
      }))
      .concat([bye("Stay here.")]),
  );
}
function rideTram(id) {
  const s = ZONEDEF[id];
  MODE = "tram";
  TRAM = { to: s, t: 0, skip: 0, dur: s.lvl === CUR.id ? 2 : 3.6 };
  setPrompt(null);
  snd("door");
  $("zcap").style.display = "block";
  $("zcap").textContent = "SPINE LINE · NEXT STOP: " + s.n.toUpperCase();
}
function updTram(dt) {
  TRAM.t += dt;
  if (keys.KeyE || keys.Space || keys.Enter) TRAM.skip = 1;
  if (TRAM.t < TRAM.dur && !(TRAM.skip && TRAM.t > 0.4)) return;
  const s = TRAM.to,
    L = getLevel(s.lvl),
    p = L.stops[s.id];
  TRAM = null;
  $("zcap").style.display = "none";
  useLevel(L);
  goWalk(p.x, p.y, p.a);
  S.clock += s.lvl === CUR.id ? 4 : 10;
  snd("door");
  toast(s.n + "<br><small>" + s.d + "</small>", 3.5);
}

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

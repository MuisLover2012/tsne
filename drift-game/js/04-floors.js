// ===== floor and ceiling textures: FLT, FLOOR_TEX, CEILS, ceiling lamps =====
// floors: deck plates, gratings and hatches in grey; a patterned carpet in the council; oil-stained plates in the hangar
const fbase = (x, y, k) => (vnz(x / 4, y / 4, k, 8) - 0.5) * 0.35;
const tread = (x, y, b, v) => {
  const a = x & 7,
    c = y & 7,
    o = ((x >> 3) + (y >> 3)) & 1;
  if (o ? a === c && a > 1 && a < 6 : a + c === 7 && a > 1 && a < 6) return v - 0.3;
  if (o ? a === c - 1 && a > 0 && a < 5 : a + c === 8 && a > 2 && a < 7) return v + 0.18;
  return null;
};
const FLT = [
  [
    mk(
      (x, y) => {
        if (x === 0 || y === 0) return [0, 0.2];
        if (x === 1 || y === 1) return [14, 0];
        if ((x === 4 || x === 27) && (y === 4 || y === 27)) return [14, 0];
        return [15, fbase(x, y, 40)];
      },
      { hi: tread },
    ),
    mk(
      (x, y) => {
        const a = x & 15,
          b = y & 15;
        if (a === 0 || b === 0) return [0, 0.2];
        if (a === 1 || b === 1) return [14, 0];
        return [15, fbase(x, y, 41) + (b / 15) * 0.15];
      },
      { hi: (x, y, b, v) => (b === 15 && ((x >> 4) + (y >> 4)) & 1 ? tread(x, y, b, v) : null) },
    ),
    mk((x, y) => {
      if (x <= 2 || y <= 2 || x >= 29 || y >= 29) return x === 0 || y === 0 ? [0, 0.2] : [15, fbase(x, y, 42)];
      return (y & 3) < 2 ? [0, 0.15] : [14, 0.05];
    }),
    mk((x, y) => {
      if (x === 0 || y === 0) return [0, 0.2];
      if (x >= 6 && x <= 25 && y >= 6 && y <= 25) {
        if (x === 6 || y === 6 || x === 25 || y === 25) return [0, 0];
        const c = Math.min(x - 7, y - 7, 24 - x, 24 - y);
        if (c <= 0 && (x < 10 || x > 21) && (y < 10 || y > 21)) return [3, 0.45];
        return [15, -0.05 + fbase(x, y, 43)];
      }
      return [15, fbase(x, y, 44)];
    }),
  ],
  [
    mk((x, y) => {
      const d = Math.abs(((x + 16) % 32) - 15.5) + Math.abs(((y + 16) % 32) - 15.5),
        d2 = Math.abs(x - 15.5) + Math.abs(y - 15.5);
      if (d < 1.6) return [4, 0.3];
      if (d >= 14 && d < 16) return [2, 0.15];
      if (d2 < 4) return [2, 0.1];
      return [1, fbase(x, y, 45) * 0.8];
    }),
  ],
  [
    mk((x, y) => {
      if (x === 15 || x === 16) return [4, vnz(x / 4, y / 4, 46, 8) > 0.62 ? 0.4 : 0];
      if (x === 0 || y === 0) return [15, 0.1];
      if (x === 1 || y === 1) return [13, 0];
      return [14, (vnz(x / 6, y / 6, 47, 8) > 0.6 ? 0.45 : 0) + fbase(x, y, 48)];
    }),
    mk((x, y) => {
      if (x === 15 || x === 16) return [4, 0];
      if (x === 0 || y === 0) return [15, 0.1];
      if (x === 1 || y === 1) return [13, 0];
      if ((x === 5 || x === 26) && (y === 5 || y === 26)) return [13, 0];
      return [14, fbase(x, y, 49) + 0.05];
    }),
  ],
];
// floors that sound different get their own look (02b-acoustics: FLOORS). dirt: packed earth with grit, stones and a few
// tufts; wood: worn boards; mat: ribbed rubber matting; grate: the open grating plate
const FLOOR_TEX = {
  dirt: [46, 47, 48].map(k =>
    mk(
      (x, y) => {
        const n = vnz(x / 5, y / 5, k, 8),
          sp = hsh(x, y, k + 9);
        if (sp < 0.025) return [6, 0.1]; // a tuft
        if (sp > 0.965) return [15, 0.2]; // a stone
        if (n > 0.64) return [0, 0.25]; // a damp patch
        return [1, -0.4 + (n - 0.5) * 0.5 + (hsh(x, y, k + 3) - 0.5) * 0.3];
      },
      { wear: 0, grain: 0.35, ht: { 1: 0.5, 2: 0.45, 6: 0.7, 15: 0.8 } },
    ),
  ),
  wood: [53, 54].map(k =>
    mk(
      (x, y) => {
        const row = y >> 3,
          off = (row * 11 + k) % 32,
          xb = (x + off) & 31;
        if ((y & 7) === 0) return [0, 0.2]; // the gap between boards
        if (xb === 0) return [1, 0]; // a board's end
        const g = Math.sin((xb + row * 7) * 0.9 + (y & 7) * 0.3 + vnz(xb / 4, row, k, 8) * 4);
        return [g > 0.9 ? 3 : 2, -0.3 + g * 0.08 + (hsh(row, (x + off) >> 5, k) - 0.5) * 0.3];
      },
      { wear: 0.5, grain: 0.12 },
    ),
  ),
  mat: [
    mk((x, y) => ((x & 3) === 0 ? [0, 0.1] : [15, -0.05 + (hsh(x >> 2, y >> 4, 55) - 0.5) * 0.15]), { wear: 0.3, grain: 0.1 }),
  ],
  grate: [FLT[0][2]],
};
// ceilings: beams at the cell edges, with pipes or vents between them
const beams = (x, y, f) => {
  if (x === 0 || y === 0) return [0, 0];
  if (x <= 2 || y <= 2) return [15, -0.1];
  return f(x, y);
};
const CEILS = [
  mk((x, y) => beams(x, y, (x, y) => (x % 8 === 4 ? [0, 0.2] : [15, 0.1 + fbase(x, y, 50)]))),
  mk((x, y) =>
    beams(x, y, (x, y) => {
      if (y >= 13 && y <= 18) {
        const d = (y - 15.5) / 2.5;
        return [14, -0.3 + (d + 0.3) * (d + 0.3) * 0.8];
      }
      return [15, 0.15 + fbase(x, y, 51)];
    }),
  ),
  mk((x, y) =>
    beams(x, y, (x, y) =>
      x >= 8 && x <= 23 && y >= 8 && y <= 23
        ? x === 8 || y === 8
          ? [0, 0]
          : y & 1
            ? [0, 0.1]
            : [14, 0.1]
        : [15, 0.1 + fbase(x, y, 52)],
    ),
  ),
];
const CEIL_LAMP = mk((x, y) =>
  beams(x, y, (x, y) => {
    if (x >= 12 && x <= 19 && y >= 9 && y <= 22) return [28, 0];
    if (x >= 10 && x <= 21 && y >= 7 && y <= 24) return [13, -0.2];
    const d = Math.max(Math.abs(x - 15.5), Math.abs(y - 15.5));
    return [14, (d - 10) * 0.08];
  }),
);
// a dead lamp's fitting (a level lamp with `dead: true`): the same housing round a dark, dusty lens
const CEIL_LAMP_DEAD = mk(
  (x, y) =>
    beams(x, y, (x, y) => {
      if (x >= 12 && x <= 19 && y >= 9 && y <= 22) return [15, 0.1 + (vnz(x / 3, y / 3, 93) - 0.5) * 0.3];
      if (x >= 10 && x <= 21 && y >= 7 && y <= 24) return [13, -0.2];
      const d = Math.max(Math.abs(x - 15.5), Math.abs(y - 15.5));
      return [14, (d - 10) * 0.08];
    }),
  { seed: 930 },
);

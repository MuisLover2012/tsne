// ===== plates: more than one look for the plain walls and floors of the Well and the docks =====
// The hull plate (WTEX.w), the docks' hallway bands (dG, dX) and the poured concrete are one texture each, so a long wall was
// the same metre over and over. Here each gets a family: the plain one most of the time, now and then one with something on it
// (a hatch, a louvre, a loom of cables, dials, a stencil, ribs; on the floor a crack, a drain, a tie-down, a patch). A cell
// always picks the same one (wallTex for WV sets, `alts` for a wall tile's key, buildRoom for floors). Painted on the 64 grid
// over a copy of the plain texture, so all of them join on to it
{
  // a copy of texture t with paint(put, box) laid over it. put as in texelPut (04-surfaces); box(x0, y0, x1, y1, col, ds): a raised plate
  // with a lit top and left edge, a dark lower and right one and a soft shadow under it (`sunk`: the other way round)
  const fitted = (t, paint) => {
    const c = t.c.slice(),
      s = t.s.slice(),
      h = t.h ? t.h.slice() : null,
      put = texelPut(c, s, h),
      box = (x0, y0, x1, y1, col = -1, ds = 0, sunk = false) => {
        const up = sunk ? -5 : 5;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, col, ds, -1);
        for (let x = x0; x <= x1; x++) (put(x, y0, -1, up, -1), put(x, y1, -1, -up, -1), sunk || put(x, y1 + 1, -1, -4, -1));
        for (let y = y0 + 1; y < y1; y++) (put(x0, y, -1, up * 0.6, -1), put(x1, y, -1, -up * 0.6, -1));
      };
    paint(put, box);
    return { ...t, c, s, h, ...shrink(c, s), alts: null };
  };
  const bolt = (put, x, y) => (
    put(x, y, 13, 5, -1),
    put(x + 1, y, 13, 0, -1),
    put(x, y + 1, 14, -2, -1),
    put(x + 1, y + 1, 15, -4, -1)
  );
  const bolts = (put, x0, y0, x1, y1) => [x0, x1].forEach(x => [y0, y1].forEach(y => bolt(put, x, y)));
  // the stencil marks: small blocks of a script of this world's own, k picks which
  const mark = (put, x0, y0, k, col, n = 3) => {
    for (let g = 0; g < n; g++)
      for (let y = 0; y < 10; y++)
        for (let x = 0; x < 6; x++) {
          const on = (hsh(x >> 1, y >> 1, k + g * 7) < 0.55 && x < 5) || (y >> 1 === (k + g) % 5 && x < 5);
          if (on && hsh(x + g * 9, y, k + 50) > 0.16) put(x0 + g * 8 + x, y0 + y, col, 0, -1);
        }
  };
  // what may be on a wall plate, drawn in its lower half (y 34..61), under the conduit run
  const FITTINGS = {
    // a service hatch: a plate on four bolts with a sunk handle and a tag
    hatch: (put, box) => {
      box(12, 36, 51, 60, 14, 2);
      bolts(put, 14, 38, 48, 57);
      box(42, 45, 46, 52, 15, -2, true);
      for (let x = 18; x < 27; x++) for (let y = 41; y < 44; y++) put(x, y, 4, -3, -1);
      for (let y = 47; y < 55; y += 3) for (let x = 18; x < 36 - (y % 2) * 5; x++) put(x, y, 15, 2, -1);
    },
    // a louvre: a sunk frame of slats, the dirt it breathed out below it
    louvre: (put, box) => {
      box(9, 35, 54, 56, 15, 0, true);
      for (let y = 37; y < 55; y += 3)
        for (let x = 11; x < 53; x++) (put(x, y, 13, -3, -1), put(x, y + 1, 14, -5, -1), put(x, y + 2, 0, 0, -1));
      for (let x = 11; x < 53; x++) for (let y = 58; y < 63; y++) put(x, y, -1, -5 * vnz(x / 5, y / 9, 4201), -1);
    },
    // three cables down from the conduit into a junction box with its lamps lit
    loom: (put, box) => {
      for (const [x, col] of [
        [24, 0],
        [28, 2],
        [32, 15],
      ])
        for (let y = 19; y < 44; y++) {
          const o = x + Math.round(Math.sin((y - 19) / 8 + x) * 1.6);
          (put(o, y, col, 3, -1), put(o + 1, y, col, -4, -1), put(o + 2, y, -1, -5, -1));
        }
      box(18, 43, 42, 59, 15, 3);
      box(21, 46, 33, 56, 14, -2, true);
      (put(37, 47, 21, 0, -1), put(38, 47, 21, 0, -1), put(37, 51, 18, 0, -1), put(38, 51, 18, 0, -1));
    },
    // two dials on a backing plate and a red valve wheel under a pipe
    dials: (put, box) => {
      box(9, 37, 36, 52, 14, 1);
      for (const cx of [16, 28])
        for (let y = -5; y <= 5; y++)
          for (let x = -5; x <= 5; x++) {
            const d = Math.hypot(x, y);
            if (d < 4) put(cx + x, 44 + y, 12, -8 - (y > 1 ? 4 : 0), -1);
            else if (d < 5.2) put(cx + x, 44 + y, 0, 0, -1);
            if (d < 4 && Math.abs(x * 0.6 + y * (cx === 16 ? 1 : -0.4)) < 0.6 && y < 1) put(cx + x, 44 + y, 2, 0, -1);
          }
      for (let y = 20; y < 63; y++)
        (put(47, y, 13, 2, -1), put(48, y, 14, 2, -1), put(49, y, 15, -1, -1), put(50, y, -1, -6, -1));
      for (let y = -7; y <= 7; y++)
        for (let x = -7; x <= 7; x++) {
          const d = Math.hypot(x, y);
          if ((d > 5 && d < 7.2) || (d < 5 && (Math.abs(x) < 1 || Math.abs(y) < 1))) put(48 + x, 45 + y, 2, y < 0 ? 5 : -3, -1);
        }
    },
    // a stencilled bay mark over a band of worn hazard paint
    stencil: put => {
      mark(put, 12, 38, 4211, 13);
      mark(put, 40, 38, 4215, 4, 1);
      for (let y = 53; y < 60; y++)
        for (let x = 6; x < 62; x++) if (vnz(x / 5, y / 3, 4216) < 0.62) put(x, y, ((x + y) >> 3) & 1 ? 4 : 0, -5, -1);
    },
    // two upright ribs pressed into the plate, a row of bolts between
    ribs: (put, box) => {
      for (const x of [14, 42]) box(x, 34, x + 7, 62, -1, 2);
      for (let y = 37; y < 62; y += 6) (bolt(put, 27, y), bolt(put, 35, y));
    },
  };
  const looks = (t, names) =>
    names.map(n =>
      Object.assign(
        fitted(t, FITTINGS[n]),
        t.wa ? { wa: true } : null,
        t.up ? { up: t.up } : null,
        n === "louvre" || n === "ribs" ? null : { low: true }, // something at hand height: never on the storeys over it
      ),
    );
  const all = ["hatch", "louvre", "loom", "dials", "stencil", "ribs"];
  WV.well.push(WTEX.w, WTEX.w, WTEX.w, ...looks(WTEX.w, [...all, "ribs"]));
  // the hallway's bands run through the plate's middle: only what sits below them
  for (const k of ["dG", "dX"]) {
    const t = WTEX[k];
    t.alts = [t, t, t, t, t, ...looks(t, ["hatch", "stencil", "ribs", "louvre", "dials"])];
  }
  // ----- the floor: the same slab, now and then with something in it -----
  const FLOOR_BITS = {
    // a crack across the slab with a crumbled lip
    crack: put => {
      let y = 14;
      for (let x = 3; x < 64; x++) {
        y += (hsh(x >> 1, 3, 4231) - 0.42) * 2.4;
        (put(x, y, 15, -7, 60), put(x, y + 1, -1, 5, -1));
        if (hsh(x, 5, 4231) < 0.18) (put(x, y - 1, 15, -4, 90), put(x + 1, y - 2, -1, -4, -1));
      }
    },
    // a drain: a sunk square of bars in a steel rim
    drain: (put, box) => {
      box(18, 18, 45, 45, 13, -6);
      for (let y = 21; y < 43; y++)
        for (let x = 21; x < 43; x++) put(x, y, x % 4 < 2 ? 15 : 14, x % 4 < 2 ? -9 : 1, x % 4 < 2 ? 10 : -1);
      for (let y = 10; y < 54; y++)
        for (let x = 10; x < 54; x++) {
          const d = Math.max(Math.abs(x - 31.5), Math.abs(y - 31.5));
          if (d > 14) put(x, y, -1, -4 * (1 - (d - 14) / 8), -1);
        }
    },
    // a tie-down: a round recess with a steel ring folded into it
    ring: put => {
      for (let y = -7; y <= 7; y++)
        for (let x = -7; x <= 7; x++) {
          const d = Math.hypot(x, y);
          if (d < 7) put(32 + x, 32 + y, 15, d > 5.8 ? (y > 0 ? 6 : -4) : 1, 90);
          if (Math.abs(Math.hypot(x, y - 1) - 3.6) < 0.8) put(32 + x, 32 + y, 14, y < 0 ? 5 : -1, 120);
        }
    },
    // a square cut out and poured again, darker and smoother
    patch: (put, box) => {
      box(9, 13, 49, 47, -1, -5, true);
      for (let y = 15; y < 46; y++) for (let x = 11; x < 48; x++) put(x, y, -1, (vnz(x / 7, y / 7, 4241) - 0.5) * 4, -1);
    },
    // the slab's middle joint, sealed with tar that has run
    joint: put => {
      for (let y = 0; y < 64; y++) {
        const w = 1 + vnz(1, y / 5, 4245, 13) * 2;
        for (let x = 0; x < w; x++) put(31 + x, y, 15, -3, 110);
      }
    },
  };
  const bits = (t, names) => names.map(n => fitted(t, FLOOR_BITS[n]));
  const [g0, g1, g2] = FLOOR_TEX.dockG;
  FLOOR_TEX.dockG = [
    g0,
    g1,
    g2,
    g0,
    g1,
    g2,
    g0,
    ...bits(g0, ["crack", "patch", "ring"]),
    ...bits(g1, ["joint", "drain", "crack"]),
  ];
  const [cf] = FLOOR_TEX.concF;
  FLOOR_TEX.concF = [cf, cf, cf, cf, cf, cf, cf, ...bits(cf, ["crack", "patch", "ring", "joint", "drain"])];
}

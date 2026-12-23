// ===== the docks' own wall looks (content/levels/docks.js): the glass wall, an airlock collar, a bridge's girder side =====
// Tile keys as in content/README.md: `f` the dock's glass (clear texels show the level's view, 13q-window), `a` an airlock
// collar (a berth's hatch under a lit boarding bar), `j` the lattice girder under a gangway bridge and `y` the gulf's plated side (`faces` looks).
{
  const post = x => (x <= 1 || x >= 30 ? [x === 0 || x === 31 ? 0 : 15, x === 1 || x === 30 ? -0.15 : 0.2] : null);
  // the glass wall: a pane a cell wide between steel posts over a low sill; above the first storey only a thin transom a cell
  WTEX.f = Object.assign(
    mk(
      (x, y) => (y >= 27 ? [y === 27 ? 13 : 15, y === 27 ? -0.2 : 0.1 + (y - 27) * 0.04] : y === 26 ? [0, 0.2] : post(x) || 255),
      { wear: 0 },
    ),
    { up: mk((x, y) => (y >= 30 ? [15, y === 30 ? -0.1 : 0.2] : post(x) || 255), { wear: 0 }) },
  );
  // an airlock collar: a heavy hatch leaf with a small dark port and a hazard sill, under an amber bar (lit: boarding); above
  // it the glass wall goes on
  const hatch = (x, y) => {
    if (y <= 4) return x >= 2 && x <= 29 && y >= 1 && y <= 3 ? [20, 0] : [0, 0]; // the boarding bar
    if (x === 0 || x === 31) return [0, 0];
    if (x <= 2 || x >= 29) return [13, 0.3]; // the frame
    if (y >= 26) return ((x + y) >> 2) & 1 ? [4, 0] : [0, 0]; // the hazard sill
    if (x >= 12 && x <= 19 && y >= 9 && y <= 14) return x === 12 || x === 19 || y === 9 || y === 14 ? [13, 0.2] : [0, 0.3]; // the port
    if (x === 15 || x === 16) return [0, 0.1]; // the seam between its two leaves
    if (y % 7 === 6) return [0, 0.1];
    if (y % 7 === 0) return [13, 0.25];
    return [14, 0.1 + (y / 31) * 0.15];
  };
  WTEX.a = Object.assign(mk(hatch, { wear: 0, grain: 0.06, flat: true }), { up: WTEX.f.up });
  // a bridge's side: a lattice girder, a chord along the top of every panel, posts at the cell edges and two braces crossing;
  // between them it is black (the dark under the bridge)
  const girder = (x, y) => {
    if (y <= 2) return [13, y === 0 ? -0.1 : 0.25];
    if (x <= 1 || x >= 30) return [14, 0.2];
    if (Math.abs(x - y) <= 1 || Math.abs(31 - x - y) <= 1) return [14, 0.35];
    return [0, 1.2];
  };
  WTEX.j = mk(girder, { wear: 0, grain: 0.04, flat: true });
  WTEX.j.up = WTEX.j;
  // the gulf's side under the quay and the berth heads: plate between ribs, a fender rail across it, a small amber marker
  // lamp on every rib (lit: a row of them at each level shows how deep the trench is)
  const trench = (x, y) => {
    if (x <= 1 || x >= 30) return x >= 30 && y >= 5 && y <= 6 ? [20, 0] : [13, 0.3];
    if (y >= 13 && y <= 16) return [14, y === 13 ? 0 : 0.3];
    if (y === 0 || y === 31) return [0, 0.4];
    return [14, 0.5];
  };
  WTEX.y = mk(trench, { wear: 0.3, grain: 0.05, flat: true });
  WTEX.y.up = WTEX.y;
}
// ===== the docks' rot (DISARRAY.md): dirty copies of the hallway's and the bay's walls and floors, and a few broken fittings =====
// Walls (tile keys for `tiles`): `dG` the hallway's banded wall, grimy; `dX` the same with its lit line dead; `dS` a leak's
// streak down it; `dP` a welded patch plate over the band (each with an `h` behind it for the upper hall); `wS` and `wP` the bay's hull plate with a
// leak's streak and with a patch. Floors (`acoustics.zones`): `dockG` grimy concrete, `dockO` an oil stain, `dockR` damp
// run-off, `dockM` a mismatched steel plate let into the floor, `dockL` the teal lane worn and dead, `dockLh` half of it lit.
{
  // (x, y): the plate's own texel; v: the row counted from the top of the storey that stands on the floor before it (see hallOf)
  const band = (x, y, v) =>
      v >= 12 && v <= 16 ? (v === 14 ? [27, 0] : [7, v === 12 || v === 16 ? 0.25 : 0.05]) : wellBody(x, y),
    deadBand = (x, y, v) =>
      v >= 12 && v <= 16 ? (v === 14 ? [0, 0.1] : [15, v === 12 || v === 16 ? 0.3 : 0.12]) : wellBody(x, y),
    lit = c => c >= 16,
    // dirt that gathers low on a wall, with a wavy tide line, and large soft blotches (no speckle)
    grime = (x, y, k) =>
      Math.max(0, (y - 19 + (vnz(x / 5, 1, k, 6) - 0.5) * 6) / 12) * 0.45 + Math.max(0, vnz(x / 9, y / 9, k + 1, 4) - 0.55) * 0.9,
    dirty =
      (base, k) =>
      (x, y, v = y) => {
        const [c, s] = base(x, y, v);
        return lit(c) ? [c, s] : [c, s + grime(x, v, k)];
      },
    // a leak's streak: a soft dark run from the storey line down, widest at its head, a black wet core
    streak =
      (base, k, cx) =>
      (x, y, v = y) => {
        const [c, s] = dirty(base, k)(x, y, v),
          w = 5.5 - v * 0.08 + (vnz(v / 4, 2, k, 8) - 0.5) * 2,
          d = Math.abs(x - cx - (vnz(v / 6, 3, k, 5) - 0.5) * 3);
        if (d > w) return [c, s];
        if (lit(c)) return [15, 0.3]; // the line is out where the water runs over it
        return d < w * 0.25 ? [0, 0.25] : [c, s + 0.6 * (1 - d / w)];
      },
    // a patch: a newer, paler plate welded over a hole, a dark seam round it, a bolt in each corner, a scorch above it
    patch =
      (base, k, x0, y0, x1, y1) =>
      (x, y, v = y) => {
        const [c, s] = dirty(base, k)(x, y, v);
        if (x < x0 || x > x1 || v < y0 || v > y1)
          return v < y0 && v >= y0 - 5 && x > x0 && x < x1 && !lit(c) ? [c, s + (0.3 * (v - y0 + 6)) / 6] : [c, s];
        if (x === x0 || x === x1 || v === y0 || v === y1) return [0, 0.15]; // the weld's dark seam
        if ((x === x0 + 2 || x === x1 - 2) && (v === y0 + 2 || v === y1 - 2)) return [15, 0.1];
        return [13, 0.5 + (vnz(x / 5, v / 5, k + 2, 5) - 0.5) * 0.25 + (v - y0) * 0.012]; // newer plate, paler than the wall
      },
    wallOf = (fn, seed) => Object.assign(mk(fn, { wear: 0, grain: 0.06, flat: true, seed }), { wa: true }),
    // a look of the hallway's wall, once, with plain plates over it: `key` for the lower hall, `key`h for the upper one, whose floor lies
    // half a storey up: there the look sits half a plate higher, so the line is at your chest and the plates still line up down the hall
    hallOf = (key, fn) => {
      const half = (d, seed) => wallOf((x, y) => (y + d >= 0 && y + d < 32 ? fn(x, y, y + d) : wellBody(x, y)), seed);
      WTEX[key] = Object.assign(wallOf(fn), { up: WTEX.w });
      WTEX[key + "h"] = Object.assign({}, WTEX.w, { tall: { 5: half(16, 9031), 6: half(-16, 9032) } });
    };
  hallOf("dG", dirty(band, 801));
  hallOf("dX", dirty(deadBand, 803));
  hallOf("dS", streak(deadBand, 805, 15));
  hallOf("dP", patch(band, 807, 5, 7, 25, 23));
  WTEX.wS = wallOf(streak(wellBody, 809, 18));
  WTEX.wP = wallOf(patch(wellBody, 811, 6, 18, 24, 30));
  WTEX.wP.up = WTEX.wS.up = WTEX.w; // a patch, a leak: on the first storey only
  // floors: the Well's concrete (one slab a cell, a joint on its edges), dirtier
  const slab = k => (x, y) =>
      x <= 1 || y <= 1 ? [15, 0.1] : [14, -0.02 + fbase(x, y, 116) * 0.8 + Math.max(0, vnz(x / 8, y / 8, k, 4) - 0.42) * 1.0],
    lane = (base, on) => (x, y) =>
      y >= 14 && y <= 17
        ? on(x)
          ? y === 14 || y === 17
            ? [7, 0.1]
            : [27, 0]
          : y === 14 || y === 17
            ? [15, 0.2]
            : [0, 0.15]
        : base(x, y),
    blob = (x, y, k, r) => Math.max(0, 1 - Math.hypot(x - 16, y - 16) / (r + (vnz(x / 5, y / 5, k, 6) - 0.5) * 9)),
    stain = (k, col, deep) => (x, y) => {
      const [c, s] = slab(k)(x, y),
        b = blob(x, y, k + 1, 12);
      return b > 0.55 && col != null ? [col, deep] : [c, s + Math.min(0.5, b * 1.2)];
    },
    plate = (x, y) => {
      if (x < 3 || x > 28 || y < 4 || y > 27) return slab(821)(x, y);
      if (x === 3 || x === 28 || y === 4 || y === 27) return [0, 0.1];
      if ((x === 5 || x === 26) && (y === 6 || y === 25)) return [13, 0];
      return [15, -0.1 + (((x + y) >> 2) & 1) * 0.12 + (vnz(x / 6, y / 6, 822, 5) - 0.5) * 0.25];
    },
    floorOf = fns => fns.map(fn => mk(fn, { wear: 0, grain: 0.06 }));
  FLOOR_TEX.dockG = floorOf([slab(813), slab(814), slab(815)]);
  FLOOR_TEX.dockO = floorOf([stain(816, 0, 0.35)]);
  FLOOR_TEX.dockR = floorOf([stain(818)]);
  FLOOR_TEX.dockM = floorOf([plate]);
  FLOOR_TEX.dockL = floorOf([lane(slab(823), () => false)]);
  FLOOR_TEX.dockLh = floorOf([lane(slab(824), x => x < 13)]);
  const conc = { name: "concrete", key: "clank", carry: 1.1 };
  Object.assign(FLOORS, {
    dockG: conc,
    dockO: conc,
    dockR: conc,
    dockM: { name: "steel plate", key: "clank", carry: 1.2 },
    dockL: conc,
    dockLh: conc,
  });
  // broken fittings: a lamp post and a wall lamp gone dark, a bundle of cables hanging out of the ceiling, a wall panel left
  // open with its wiring out, a drum on its side
  Object.assign(PROP_M, {
    dockPostDead: Object.assign(wellPost(0), { noShadow: true }),
    hoodLampDead: Object.assign(hoodLamp(0), { thru: true, noShadow: true }),
    // three cables hanging out of a ceiling tray, different lengths, one looped back up; hang it with `z`
    dockCables: Object.assign(
      model(22, 6, 26, k => {
        k.box(0, 21, 1, 4, 24, 25, 15); // the open tray
        k.box(4, 4, 2, 2, 3, 23, 0);
        k.box(4, 4, 2, 2, 2, 2, 19);
        k.box(9, 9, 3, 3, 10, 23, 0);
        k.box(9, 16, 3, 3, 9, 9, 0); // a loop back up
        k.box(16, 16, 3, 3, 10, 23, 0);
        k.box(13, 13, 2, 2, 14, 23, 15);
        k.box(13, 13, 2, 2, 13, 13, 4);
      }),
      { thru: true, noShadow: true },
    ),
    // a service panel left open: a dark recess in a frame, its door swung out to the left, wires hanging out of it
    dockPanel: Object.assign(
      model(18, 8, 16, k => {
        k.box(4, 17, 0, 1, 0, 15, 15);
        k.box(5, 16, 1, 1, 1, 14, 0);
        k.box(4, 4, 2, 7, 0, 15, 14); // the door, edge on
        k.box(7, 7, 2, 2, 2, 12, 2);
        k.box(10, 10, 2, 3, 0, 10, 4);
        k.box(13, 13, 2, 2, 5, 13, 0);
        k.box(8, 9, 1, 1, 11, 12, 19); // one lamp still lit inside
      }),
      { thru: true, noShadow: true },
    ),
    // standing water: a small dark pool with a paler edge and one glint (flat: you walk through it)
    dockPool: Object.assign(
      model(
        24,
        16,
        1,
        k => {
          k.ell(10, 8, 9.5, 6.5, 0, 0, 15);
          k.ell(17, 9, 6.5, 5, 0, 0, 15);
          k.ell(10, 8, 8, 5, 0, 0, 0);
          k.ell(17, 9, 5, 3.6, 0, 0, 0);
          k.box(6, 10, 6, 6, 0, 0, 14);
        },
        32,
        true,
      ),
      { soft: true, noShadow: true },
    ),
    // a fuel drum tipped on its side, its bung out
    dockDrum: model(22, 14, 14, k => {
      k.cylX(7, 7, 6.6, 1, 20, 14);
      for (const x of [1, 10, 20]) k.cylX(7, 7, 7, x, x + 1, 15);
      k.cylX(7, 7, 4.5, 0, 0, 0);
      k.box(4, 8, 6, 8, 12, 13, 4); // what is left of its label
    }),
  });
}

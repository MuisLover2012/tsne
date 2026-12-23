// ===== grime: a level's wear and neglect painted into its walls and floors as data (`grime` in a level file) =====
// Stains run down under pipes, rust blooms, scorch marks, cracks (taped or not), patched plates with weld seams, worn-off
// warning stripes, dirt at the foot of a wall, and on the floor puddles of water and oil. Each entry is painted once into
// a copy of the texture of the cells it touches: a wall face's copy goes in WEAR (04-surfaces wornTex, under any scars
// rounds make later), a floor cell's replaces its tile in CFL. Nothing is drawn per pixel, and the far copies (shrink)
// come from the painted texture, so the wear fades out with distance like the rest of the wall instead of shimmering.
// A wall entry: { k, wall: [x, y, "n" | "s" | "e" | "w"], u, z, s, w, h, c, seed }: on the wall that open cell (x, y) looks
// at that way, u across it (0 its left edge to 1 its right, as you face it; past 1 runs on along the next cells), z cells
// up from the floor. A floor entry: { k, at: [x, y], s, ... } at a point of the deck (it may spread over a few cells).
// s scales it (default 1); w and h are a width and height in cells for the kinds that take them; c a colour of PAL.

// the walls an open cell looks at: the wall cell (dx, dy from the open one), the next cell to the right as you face it
// (sx, sy) and the face the renderer draws there (13-walkview drawWalls: side * 2 + 1 for a ray going +x or +y)
const GRIME_WALL = {
  n: { dx: 0, dy: -1, sx: 1, sy: 0, face: 2 },
  s: { dx: 0, dy: 1, sx: -1, sy: 0, face: 3 },
  e: { dx: 1, dy: 0, sx: 0, sy: 1, face: 1 },
  w: { dx: -1, dy: 0, sx: 0, sy: -1, face: 0 },
};
// the paint kinds: box(g, fl) is how far the paint reaches round its point in texels (64 to a cell; x right, y down; on a
// floor x east, y south) as [x0, x1, y0, y1]; paint(g, P, fl) lays it down with P(x, y, colour or -1, lighter by, height or
// -1, flat). fl: on a floor
const GRIME_K = {
  // a stain running down from a leak or a pipe joint: the wall's own colour darker, a near-black wet core (c: another colour
  // for the core), in uneven runs.
  // On a floor: a dried blotch with a darker tide line
  stain: {
    box: (g, fl) => {
      const S = g.s ?? 1;
      return fl ? [-30 * S, 30 * S, -30 * S, 30 * S] : [-(g.w ?? 0.3 * S) * 32, (g.w ?? 0.3 * S) * 32, -2, (g.h ?? 0.6 * S) * 64];
    },
    paint: (g, P, fl) => {
      const S = g.s ?? 1,
        sd = g.seed;
      if (fl) {
        const R = 22 * S;
        for (let y = -30 * S; y <= 30 * S; y++)
          for (let x = -30 * S; x <= 30 * S; x++) {
            const d = ragged(x, y, R, R * 0.8, sd, 0.6);
            if (d < 1) P(x, y, -1, -(1 - d) * 16 - (d > 0.82 ? 10 : 6), -1);
          }
        return;
      }
      const hw = (g.w ?? 0.3 * S) * 32,
        H = (g.h ?? 0.6 * S) * 64;
      for (let x = -hw; x <= hw; x++) {
        const e = 1 - (x / hw) ** 2,
          L = H * (0.3 + 0.7 * vnz(x / 3, 0, sd)) * (0.4 + 0.6 * e);
        for (let y = -2; y < L; y++) {
          const k = 1 - Math.max(0, y) / L,
            v = e * (0.55 + 0.45 * k) * (0.75 + 0.25 * vnz(x / 2, y / 10, sd + 1));
          P(x, y, v > 0.62 ? (g.c ?? 0) : -1, -(10 + 34 * v), -1);
        }
      }
    },
  },
  // rust bloom round a weeping joint: the surface's own colour darkened, a near-black wet core (the palette has no brown: a
  // red would read as blood; c gives one anyway); on a wall three-texel runs drip down from it
  rust: {
    box: (g, fl) => {
      const R = 12 * (g.s ?? 1);
      return [-R - 2, R + 2, -R - 2, fl ? R + 2 : R * 3];
    },
    paint: (g, P, fl) => {
      const R = 12 * (g.s ?? 1),
        sd = g.seed;
      for (let y = -R - 2; y <= R + 2; y++)
        for (let x = -R - 2; x <= R + 2; x++) {
          const d = ragged(x, y, R, R * 0.85, sd, 0.7);
          if (d >= 1.05) continue;
          if (d < 0.4) P(x, y, 0, -16, -1);
          else P(x, y, d < 0.75 && g.c != null ? g.c : -1, -10 - (1 - d) * 26, -1);
        }
      if (fl) return;
      for (let j = 0; j < 4; j++) {
        const x = Math.round((hsh(j, sd, 4) - 0.5) * R * 1.2),
          L = R * (1 + hsh(j, sd, 5) * 2);
        for (let y = R * 0.6; y < L; y++)
          for (let w = 0; w < 3; w++) P(x + w - 1, y, -1, (-20 * (1 - y / L) - 4) * (w === 1 ? 1 : 0.6), -1);
      }
    },
  },
  // soot from a fire or a shorted panel: black at the burn, a plume fanning up the wall; on a floor a round burn
  scorch: {
    box: (g, fl) => {
      const R = 20 * (g.s ?? 1);
      return fl ? [-R, R, -R, R] : [-R, R, -R * 2.2, R * 0.4];
    },
    paint: (g, P, fl) => {
      const R = 20 * (g.s ?? 1),
        sd = g.seed;
      for (let y = fl ? -R : -R * 2.2; y <= (fl ? R : R * 0.4); y++)
        for (let x = -R; x <= R; x++) {
          const up = fl ? 1 : 0.35 + 0.65 * Math.min(1, -y / (R * 1.6)),
            d = fl ? ragged(x, y, R, R, sd, 0.6) : ragged(x, y < 0 ? y / 2.2 : y * 2.5, R * Math.max(0.3, up), R, sd, 0.6);
          if (d >= 1) continue;
          P(x, y, d < 0.3 ? 0 : -1, -(1 - d) * 46, -1);
        }
    },
  },
  // a crack in a plate or the deck, branching; `tape: true` strips of pale tape across it, a bodged repair
  crack: {
    box: g => {
      const L = 22 * (g.s ?? 1) + 6;
      return [-L, L, -L, L];
    },
    paint: (g, P) => {
      const S = g.s ?? 1,
        sd = g.seed,
        n = 3 + ((hsh(sd, 1, 6) * 2) | 0);
      for (let j = 0; j < n; j++) {
        let x = 0,
          y = 0,
          a = hsh(j, sd, 7) * Math.PI * 2;
        const L = (6 + hsh(j, sd, 8) * 9) * S;
        for (let k = 0; k < L; k++) {
          a += (hsh(k, j, sd + 9) - 0.5) * 1.1;
          x += Math.cos(a);
          y += Math.sin(a);
          P(x, y, 0, -30, 10);
          P(x, y + 1, -1, 14, -1);
          if (g.tape && k % 7 === 3) {
            const across = Math.abs(Math.cos(a)) < 0.7; // a crack running up and down gets tape across it
            for (let t = -4; t <= 4; t++)
              for (let q = -1; q <= 1; q++) P(across ? x + t : x + q, across ? y + q : y + t, 13, q ? 2 : 8, -1);
          }
        }
      }
    },
  },
  // a patch plate welded over a hole: paler and newer than the wall (c, default pale steel 13), lit and shadowed edges, a dark
  // weld seam all round with soot outside it, a bolt in each corner. w, h: its size in cells (0.4 x 0.3)
  patch: {
    box: g => {
      const S = g.s ?? 1,
        hw = (g.w ?? 0.4 * S) * 32 + 4,
        hh = (g.h ?? 0.3 * S) * 32 + 4;
      return [-hw, hw, -hh, hh];
    },
    paint: (g, P) => {
      const S = g.s ?? 1,
        hw = Math.round((g.w ?? 0.4 * S) * 32),
        hh = Math.round((g.h ?? 0.3 * S) * 32),
        c = g.c ?? 13,
        sd = g.seed;
      for (let y = -hh - 3; y <= hh + 3; y++)
        for (let x = -hw - 3; x <= hw + 3; x++) {
          const ex = Math.max(Math.abs(x) - hw, Math.abs(y) - hh); // > 0 outside the plate
          if (ex <= 0) {
            const lit = x === -hw || y === -hh ? 14 : x === hw || y === hh ? -14 : 8 + (vnz(x / 5, y / 5, sd) - 0.5) * 6;
            P(x, y, c, lit, 250, true);
          } else if (ex === 1)
            P(x, y, 0, (x + y) % 3 === 0 ? -4 : -12, 235, true); // the dark weld seam, rippled
          else P(x, y, -1, ex === 2 ? -14 : -6, -1); // soot from the welding
        }
      for (const [x, y] of [
        [-hw + 3, -hh + 3],
        [hw - 3, -hh + 3],
        [-hw + 3, hh - 3],
        [hw - 3, hh - 3],
      ]) {
        P(x, y, 13, 12, -1);
        P(x + 1, y, 13, 6, -1);
        P(x, y + 1, -1, -14, -1);
        P(x + 1, y + 1, -1, -14, -1);
      }
    },
  },
  // a warning band of yellow and black stripes with most of the paint worn off (worn: 0 like new .. 1 nearly gone, default
  // 0.55), heaviest where boots and trolleys rub. w: its length in cells (1), h: its height (0.12)
  stripe: {
    box: g => {
      const S = g.s ?? 1;
      return [-(g.w ?? 1) * 32, (g.w ?? 1) * 32, -(g.h ?? 0.12 * S) * 32 - 1, (g.h ?? 0.12 * S) * 32 + 1];
    },
    paint: (g, P) => {
      const S = g.s ?? 1,
        hw = (g.w ?? 1) * 32,
        hh = Math.round((g.h ?? 0.12 * S) * 32),
        worn = g.worn ?? 0.55,
        sd = g.seed;
      for (let y = -hh - 1; y <= hh + 1; y++)
        for (let x = -hw; x < hw; x++) {
          if (Math.abs(y) > hh) {
            P(x, y, -1, -10, -1); // a dirty line along each edge
            continue;
          }
          const rub = vnz(x / 6, y / 3, sd) * 0.8 + vnz(x / 2, y / 2, sd + 1) * 0.2 + (y / hh) * 0.15;
          if (rub < worn)
            P(x, y, -1, -5, -1); // bare metal where the paint is gone
          else P(x, y, ((x + y + 64) & 15) < 8 ? 4 : 0, 10 + (rub - worn) * 8, -1); // lit: shade turns yellow down the ramp to red
        }
    },
  },
  // dirt worked into the foot of a wall: darkest at the floor, cloudy. w: its length in cells (1), h: how high (0.25); z is
  // where its foot is (0); fade: how many texels its ends fade over (8; 0: square ends, for a run of cells). On a floor or a
  // ceiling: a soft cloud of ground-in dirt, no edge to it (s: its size, 0.85 cells across at 1)
  dirt: {
    box: (g, fl) => {
      const S = g.s ?? 1;
      return fl ? [-28 * S, 28 * S, -28 * S, 28 * S] : [-(g.w ?? 1) * 32, (g.w ?? 1) * 32, -(g.h ?? 0.25 * S) * 64, 0];
    },
    paint: (g, P, fl) => {
      if (fl) return void cloud(g, P);
      const S = g.s ?? 1,
        hw = (g.w ?? 1) * 32,
        H = (g.h ?? 0.25 * S) * 64,
        sd = g.seed;
      for (let y = -H; y <= 0; y++)
        for (let x = -hw; x < hw; x++) {
          const k =
            (1 + y / H) ** 1.6 *
            (0.55 + 0.45 * vnz(x / 7, y / 5, sd)) *
            (g.fade === 0 ? 1 : Math.min(1, (hw - Math.abs(x)) / (g.fade ?? 8)));
          if (k > 0.04) P(x, y, -1, -k * 30, -1);
        }
    },
  },
  // a dent knocked into a plate: a shallow hollow, dark under its upper lip, its lower lip catching the light, the paint
  // scraped off across it. s: size (0.4 cells across at 1)
  dent: {
    box: g => {
      const R = 14 * (g.s ?? 1) + 2;
      return [-R * 1.4, R * 1.4, -R, R];
    },
    paint: (g, P) => {
      const R = 14 * (g.s ?? 1),
        sd = g.seed;
      for (let y = -R - 2; y <= R + 2; y++)
        for (let x = -R * 1.4; x <= R * 1.4; x++) {
          const d = ragged(x, y, R * 1.4, R, sd, 0.3);
          if (d >= 1) continue;
          const lip = y < 0 ? -(1 - d) * 26 * (-y / R) : (1 - d) * 10 * (y / R); // shadow under the top, light on the bottom
          P(x, y, Math.abs(y - x * 0.3) < 1.2 && d < 0.7 ? 13 : -1, lip - 6, 255 - (1 - d) * 90, true);
        }
    },
  },
  // a dark corner where two walls meet: grime gathered up the joint, darkest at the foot. Put u at the face's edge (0 or 1);
  // w: how far it spreads each way (0.2), h: how high (1), n: how dark (1)
  corner: {
    box: g => [-(g.w ?? 0.2) * 64, (g.w ?? 0.2) * 64, -(g.h ?? 1) * 64, 0],
    paint: (g, P) => {
      const hw = (g.w ?? 0.2) * 64,
        H = (g.h ?? 1) * 64,
        n = g.n ?? 1,
        sd = g.seed;
      for (let y = -H; y <= 0; y++)
        for (let x = -hw; x <= hw; x++) {
          const b = (1 - Math.abs(x) / hw) ** 2 * (0.3 + 0.7 * (1 + y / H) ** 2) * (0.7 + 0.3 * vnz(x / 5, y / 9, sd));
          if (b > 0.03) P(x, y, -1, -b * 34 * n, -1);
        }
    },
  },
  // on a floor or a ceiling, one cell: dirt (or soot) gathered along its walls, darker in a corner where two meet. sides:
  // which edges have a wall ("nesw" letters, north is up); w: how far in, in cells (0.25); n: how dark (1). Its ends match
  // the next cell's, so a run of cells shows one band
  edge: {
    box: () => [-32, 31.9, -32, 31.9],
    paint: (g, P) => {
      const W = Math.ceil((g.w ?? 0.25) * 64),
        n = g.n ?? 1,
        sd = g.seed,
        T = GRIME_SUM.fill(0),
        NZ = grimeNoise(sd, 9, 6);
      for (const k of g.sides || "")
        for (let d = 0; d < W; d++)
          for (let a = -32; a < 32; a++) {
            const m = 0.8 + (NZ[d * 64 + a + 32] - 0.6) * Math.sin((Math.PI * (a + 32)) / 64),
              x = k === "w" ? d : k === "e" ? 63 - d : a + 32,
              y = k === "n" ? d : k === "s" ? 63 - d : a + 32;
            T[y * 64 + x] += (1 - d / W) ** 1.6 * m;
          }
      for (let i = 0; i < 4096; i++) if (T[i] > 0.03) P((i & 63) - 32, (i >> 6) - 32, -1, -Math.min(1.4, T[i]) * 34 * n, -1);
    },
  },
  // a walk line worn into a floor, one cell: a broad scuffed lane where feet go, from the cell's middle out to each side in
  // dirs ("nesw" letters, north is up: "ew" runs straight across, "ns" down, "es" turns); w: its width in cells (0.5); n: how
  // worn (1). Its ends match the next cell's, so a run of cells shows one line
  lane: {
    box: () => [-32, 31.9, -32, 31.9],
    paint: (g, P) => {
      const hw = (g.w ?? 0.5) * 32,
        n = g.n ?? 1,
        sd = g.seed,
        dirs = g.dirs || "ew";
      const NZ = grimeNoise(sd, 7, 4),
        has = k => dirs.includes(k),
        r = Math.ceil(hw);
      for (let y = has("n") ? -32 : -r; y < (has("s") ? 32 : r + 1); y++)
        for (let x = has("w") ? -32 : -r; x < (has("e") ? 32 : r + 1); x++) {
          let b = 0;
          for (const k of dirs) {
            const ax = k === "e" || k === "w",
              a = ax ? x : y, // along the lane
              out = k === "e" || k === "s" ? a >= 0 : a <= 0,
              d = out ? Math.abs(ax ? y : x) : Math.hypot(x, y),
              v = 1 - (d / hw) ** 2;
            if (v > 0)
              b = Math.max(b, v * (0.75 + (NZ[(d | 0) * 64 + a + 32] - 0.5) * 0.6 * Math.sin((Math.PI * (a + 32)) / 64)));
          }
          if (b > 0.03) P(x, y, -1, -b * 26 * n, -1);
        }
    },
  },
  // run-off down a big wall from a roof line, a stringer or a gallery's edge: a curtain of soft dark streaks w cells long
  // (1; it may run over many cells) hanging from z, the longest h cells (1), no hard core: the wall's own colour, darker
  streaks: {
    box: g => [-(g.w ?? 1) * 32, (g.w ?? 1) * 32, -1, (g.h ?? 1) * 64],
    paint: (g, P) => {
      const hw = (g.w ?? 1) * 32,
        H = (g.h ?? 1) * 64,
        sd = g.seed;
      for (let x = -hw; x < hw; x++) {
        const n = vnz(x / 26, 0, sd), // broad sheets of wet
          L = H * (0.3 + 0.7 * n) * Math.min(1, (hw - Math.abs(x)) / 12);
        for (let y = -1; y < L; y++)
          P(x, y, -1, -(10 + 26 * n) * (1 - Math.max(0, y) / L) ** 1.3 * (0.5 + 0.5 * vnz(x / 4, y / 40, sd + 2)), -1); // and runs inside them
      }
    },
  },
  // a line worn by feet across the deck from `at` to `to`: the plate rubbed clean down its middle, the dirt trodden out
  // into a dark shoulder either side that fades off; h: how wide the clean line is, in cells (0.5)
  walk: {
    box: g => {
      const dx = (g.to[0] - g.at[0]) * 64,
        dy = (g.to[1] - g.at[1]) * 64,
        r = (g.h ?? 0.5) * 32 * 2.6 + 4;
      return [Math.min(0, dx) - r, Math.max(0, dx) + r, Math.min(0, dy) - r, Math.max(0, dy) + r];
    },
    paint: (g, P) => {
      const dx = (g.to[0] - g.at[0]) * 64,
        dy = (g.to[1] - g.at[1]) * 64,
        L = Math.hypot(dx, dy) || 1,
        r = (g.h ?? 0.5) * 32,
        sd = g.seed,
        [x0, x1, y0, y1] = GRIME_K.walk.box(g);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const t = (x * dx + y * dy) / (L * L);
          if (t < 0 || t > 1) continue;
          const d = Math.abs(x * dy - y * dx) / L / (r * (0.8 + 0.4 * vnz((t * L) / 40, 3, sd))), // across the line, 1 at its edge
            end = Math.min(1, (t * L) / 30, ((1 - t) * L) / 30);
          if (d < 0.8) P(x, y, -1, 16 * (1 - d / 0.8) * end, -1);
          else if (d < 2.4)
            P(
              x,
              y,
              -1,
              -44 * Math.min(1, (d - 0.8) / 0.25) * (1 - (d - 0.8) / 1.6) * end * (0.7 + 0.3 * vnz(x / 14, y / 14, sd + 1)),
              -1,
            );
        }
    },
  },
  // standing water on the deck: a dark, flat pool, a dull rim and one pale glint where the light catches it. s: size (0.35
  // cells across at 1); e: how long it is across x against y (1.4)
  puddle: {
    box: g => {
      const R = 22 * (g.s ?? 1) * Math.max(1, g.e ?? 1.4) + 4;
      return [-R, R, -R, R];
    },
    paint: (g, P) => liquid(g, P, 0, 15, 13),
  },
  // spilled oil: a dark slick (the deck's darkest slate, not black), its rim a shade darker and a faint cold sheen
  oil: {
    box: g => {
      const R = 22 * (g.s ?? 1) * Math.max(1, g.e ?? 1.4) + 4;
      return [-R, R, -R, R];
    },
    paint: (g, P) => liquid(g, P, 15, 15, 8),
  },
};
// a seed's slow noise on a 64 x 64 grid, cached: [d * 64 + a + 32] is vnz(a / sa, d / sd) (the edge and lane kinds' wobble)
const GRIME_NZ = new Map();
function grimeNoise(seed, sa, sd) {
  const k = seed + "," + sa + "," + sd;
  let t = GRIME_NZ.get(k);
  if (!t) {
    t = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) t[i] = vnz(((i & 63) - 32) / sa, (i >> 6) / sd, seed);
    GRIME_NZ.set(k, t);
  }
  return t;
}
// a soft cloud of dirt on a floor or a ceiling (dirt's plane form): darkest in the middle, no edge
function cloud(g, P) {
  const R = 28 * (g.s ?? 1),
    sd = g.seed;
  for (let y = -R; y <= R; y++)
    for (let x = -R; x <= R; x++) {
      const d = ragged(x, y, R, R * 0.8, sd, 0.5);
      if (d < 1) P(x, y, -1, -((1 - d) ** 1.5) * 30 * (0.7 + 0.3 * vnz(x / 5, y / 5, sd + 2)), -1);
    }
}
// a soft, ragged edge: a point's distance out from the middle of a blob (1 at its rim), the rim wandering by `rag`
function ragged(dx, dy, rx, ry, seed, rag = 0.5) {
  return Math.hypot(dx / rx, dy / ry) + (vnz(dx / 6, dy / 6, seed) - 0.5) * rag;
}
// a pool on the deck (puddle, oil): core colour, rim colour and glint colour; flat, so the plate's relief doesn't show
// through it
function liquid(g, P, core, rim, glint) {
  const R = 22 * (g.s ?? 1),
    ex = g.e ?? 1.4,
    sd = g.seed,
    B = R * Math.max(1, ex) + 4;
  for (let y = -B; y <= B; y++)
    for (let x = -B; x <= B; x++) {
      const d = Math.hypot(x / (R * ex), y / R) + (vnz(x / 12, y / 12, sd) - 0.5) * 0.4;
      if (d >= 1) continue;
      if (d > 0.9) P(x, y, rim, -4, 240, true);
      else if (d > 0.55 && d < 0.68 && x < -R * 0.3 && y < -R * 0.1) P(x, y, glint, 4, 240, true);
      else P(x, y, core, -6 - (1 - d) * 6, 240, true);
    }
}
// how strongly grime shows (part of every entry's paint): darker by `gain` (never past `floor`, so a core stays soft), and where a mark is darker than `dark` its
// texels take the next darker colour of their ramp (two steps past `dark2`), so stains still read under a dim lamp, where
// the shade alone runs out of steps. The colour changes in whole soft blobs, never texel by texel, so far copies stay calm
const GRIME_ON = { gain: 1.5, floor: -50, dark: 34, dark2: 70 };
// a painter that applies GRIME_ON's strength to a kind's paint
// (a: an entry's own strength on top, `a` in a grime entry: 1; a big wall seen from across a hall may want 1.5)
function grimeStrong(P, a = 1) {
  return (x, y, c, ds, ht, flat) => {
    if (ds < 0) ds *= a;
    P(
      x,
      y,
      c === -1 && ds < -GRIME_ON.dark ? (ds < -GRIME_ON.dark2 ? -3 : -2) : c,
      ds < 0 ? Math.max(GRIME_ON.floor * a, ds * GRIME_ON.gain) : ds,
      ht,
      flat,
    );
  };
}
// paint one wall mark (a cell face's share of a level's grime entry) through the face texture's own painter (wearMarks):
// only the rows of the mark that fall in this storey; a world-aligned texture (`wa`) counts its rows from whole heights
function grimeMark(m, put, t) {
  const wa = !!t.wa;
  GRIME_K[m.g.k].paint(
    m.g,
    grimeStrong((x, y, c, ds, ht, flat) => {
      if (y < m.ya || y >= m.yb) return;
      put(m.ou - x, wa ? (((m.ow + y) % 64) + 64) % 64 : m.ov + y, c, ds, ht, flat);
    }, m.g.a),
    false,
  );
}
// a face's painted copy, shared by every face with the same texture and the same marks (a level's `wear` repeats a few)
const GRIME_TEX = new Map(),
  GRIME_SUM = new Float32Array(4096); // (a cell's summed edge dirt, edge)
let GRIME_ID = 0;
// the texture t with a face's grime marks painted on (04-surfaces wornTex, when no rounds have scarred it)
// null: not painted yet, and this frame has no room for it (03 inRoom)
function grimeTex(t, grime) {
  const key = (t.gid ||= ++GRIME_ID) + "|" + grime.map(m => m.sig).join(";");
  let tex = GRIME_TEX.get(key);
  if (!tex) {
    if (GRIME_TEX.size > 4000) GRIME_TEX.clear();
    if (!inRoom(() => (tex = wearMarks(t, [], false, grime)))) return null;
    GRIME_TEX.set(key, tex);
  }
  return tex;
}
// lay a level's grime (its `grime` list and what its `wear` adds, 04h-wear) into the walls and the faces of raised floors
// (WEAR), the floor tiles (CFL) and the ceiling tiles (CCL); run by buildRoom (06-level)
function applyGrime(L) {
  const fl = {}, // marks on each floor cell and each ceiling cell, by cell index: [entry, x, y] (painted at the end, shared)
    cl = {},
    FH = L.floorh ? (x, y) => L.floorh[y]?.[x] ?? 0 : () => 0,
    ground = groundOn(L) ? [] : null; // the floor's soft wear field (04j-ground) takes the walk lines, spills and dirt
  GROUND_Q = null; // (a ride's floor cells still unpainted belong to the level before)
  [...(L.grime || []), ...wearGrime(L)].forEach((g0, n) => {
    const K = GRIME_K[g0.k];
    if (!K) return;
    const g = { seed: n * 7 + 3, ...g0 },
      fl0 = !!(g.at || g.ceil),
      [x0, x1, y0, y1] = K.box(g, fl0);
    if (g.at && ground && FLOOR_DIRT_K.has(g.k)) ground.push({ g, x: g.at[0], y: g.at[1] });
    else if (g.at) planeGrime(g, g.at, x0, x1, y0, y1, fl);
    else if (g.ceil) planeGrime(g, g.ceil, x0, x1, y0, y1, cl);
    else wallGrime(g, x0, x1, y0, y1, L, FH);
  });
  if (ground) {
    // the floor's field first, each cell's stamped marks (oil, puddles, patches) on top of it as it's painted
    const stamps = {};
    for (const i of Object.keys(fl)) if (MAP[(i / MW) | 0][i % MW] === ".") ((stamps[i] = fl[i]), delete fl[i]);
    paintGround(L, ground, stamps);
  }
  paintPlanes(CFL, fl);
  paintPlanes(CCL, cl);
}
// a grime entry on a wall: one mark for each cell face and storey its box reaches (wornTex paints them as they are seen).
// The face is a wall cell's, or a raised floor cell's edge down to the open cell (x, y) (a gallery's or a unit's front, a
// step's riser); z counts from the floor of (x, y). A storey of a face starts at that floor (a step's riser is hung from its
// top: its storey starts a cell under the higher floor), as 13-walkview drawWalls counts it
function wallGrime(g, x0, x1, y0, y1, L, FH) {
  const D = GRIME_WALL[g.wall[2]],
    gu = (g.u ?? 0.5) * 64;
  for (let k = Math.floor((gu + x0) / 64); k <= Math.floor((gu + x1) / 64); k++) {
    const vx = g.wall[0] + k * D.sx,
      vy = g.wall[1] + k * D.sy,
      cx = vx + D.dx,
      cy = vy + D.dy;
    if (cx < 0 || cy < 0 || cx >= MW || cy >= MH || MAP[cy][cx] === "D") continue;
    const fv = FH(vx, vy),
      ft = FH(cx, cy),
      open = MAP[cy][cx] === ".",
      step = open && L.step && ft - fv < 0.3;
    if (open && ft - fv <= 0.04) continue; // no face: the floor runs on
    const b0 = step ? ft - 1 : fv, // where the face's texture starts
      off = step ? Math.floor(b0 - fv + 0.01) : 0, // its storeys' number as drawWalls keys them
      za = fv + (g.z ?? 0.5), // the mark's point, in the level's heights
      zr = (za - b0) * 64; // and in texels up from the texture's start
    for (let f = Math.max(0, Math.floor((zr - y1) / 64)); f <= Math.floor((zr - y0) / 64); f++) {
      const ou = 63 + 64 * k - gu,
        ov = 64 + 64 * f - zr,
        ow = (((64 - za * 64) % 64) + 64) % 64,
        ya = -ov,
        yb = 64 - ov;
      if (step && f > 0) continue; // (a riser is one storey)
      const wr = (WEAR[cy * MW + cx] ||= { marks: [], ver: 0, hot: false });
      (wr.grime ||= []).push({ face: D.face, f: f + off, g, ou, ov, ow, ya, yb, sig: grimeSig(g) + "@" + [ou, ov, ow] });
      wr.ver++;
    }
  }
}
// what a grime entry paints, without where (two entries alike but for their place paint the same)
function grimeSig(g) {
  return JSON.stringify(g, (k, v) => (k === "wall" || k === "at" || k === "ceil" ? undefined : v));
}
// a grime entry on the floor (at) or the ceiling (ceil): noted on each cell it reaches, for paintPlanes
function planeGrime(g, [ax, ay], x0, x1, y0, y1, cells) {
  for (let cy = Math.floor(ay + y0 / 64); cy <= Math.floor(ay + y1 / 64); cy++)
    for (let cx = Math.floor(ax + x0 / 64); cx <= Math.floor(ax + x1 / 64); cx++) {
      if (cx < 0 || cy < 0 || cx >= MW || cy >= MH) continue;
      (cells[cy * MW + cx] ||= []).push([g, (ax - cx) * 64, (ay - cy) * 64]);
    }
}
// paint each noted floor or ceiling cell's marks into a copy of its tile (tiles: CFL or CCL); a cell with the same tile and
// the same marks as another shares its copy
function paintPlanes(tiles, cells) {
  for (const [i, list] of Object.entries(cells)) {
    const t0 = tiles[i],
      key = "p" + (t0.gid ||= ++GRIME_ID) + "|" + list.map(([g, x, y]) => grimeSig(g) + "@" + x + "," + y).join(";");
    let t = GRIME_TEX.get(key);
    if (!t) {
      t = { ...t0, c: t0.c.slice(), s: t0.s.slice(), h: t0.h ? t0.h.slice() : null, gid: 0 };
      const put = texelPut(t.c, t.s, t.h);
      for (const [g, ox, oy] of list)
        GRIME_K[g.k].paint(
          g,
          grimeStrong((x, y, c, ds, ht, flat) => put(ox + x, oy + y, c, ds, ht, flat), g.a),
          true,
        );
      Object.assign(t, shrink(t.c, t.s));
      if (GRIME_TEX.size > 4000) GRIME_TEX.clear();
      GRIME_TEX.set(key, t);
    }
    tiles[i] = t;
  }
}

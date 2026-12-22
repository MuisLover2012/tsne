// ===== your runner from the inside: her hull's coves and ribs, the roof trunk, the glass bubble, the hatch (content/levels/runner.js) =====
// The level's walls stop at the height of the bridge deck (its `high`): from there up she is made here, of the same numbers as her
// outside (content/ships/runner-near.js, moved by RUNNER_GEO.shift), so the frames, the hoops of the canopy and the hatch stand inside
// where they stand outside. Everything is a list of the yard's boxes (13v): [x0, x1, y0, y1, z0, z1, colour, look, cells to a repeat].
// Which of them stand in her, and how they lie: `runnerYard` in content/levels/runner.js.

// a pane that has been wiped with a sleeve for years: next to nothing, but dust in its corners and scratches (13v draws a texel by its cover)
YTEX.pane = [0, 1, 2, 3].map(v => {
  const c = new Uint8Array(4096).fill(12),
    s = new Float32Array(4096).fill(1.6),
    a = new Float32Array(4096);
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      const edge = Math.min(x, y, 63 - x, 63 - y);
      a[y * 64 + x] = edge < 9 ? 0.13 * (1 - edge / 9) * (0.4 + hsh(x >> 2, y >> 2, 911 + v)) : 0;
    }
  for (let i = 0; i < 5; i++) {
    const x0 = hsh(i, v, 912) * 60,
      y0 = hsh(i, v, 913) * 60,
      run = 0.4 + hsh(i, v, 914) * 1.2;
    for (let t = 0; t < 9; t++) a[Math.min(63, (y0 + t * run) | 0) * 64 + Math.min(63, (x0 + t) | 0)] = 0.16;
  }
  return yardMips(c, s, a);
});
// a box of her outside (content/ships/runner-near.js, in the ship's units) in the cells of her inside
function runnerBox(b) {
  const k = 3.75,
    mid = [24.7, 16.5, 3.1].map((v, i) => v - RUNNER_GEO.shift[i]);
  return [...b.slice(0, 6).map((v, i) => v * k + mid[i >> 1]), ...b.slice(6)];
}
// where her frames stand, stern to bridge: the outside's weld seams, pylon frames and the canopy's first hoop
const RUNNER_RIBS = [8.12, 10.1, 12.12, 14.15, 16.3, 18.3];
Object.assign(YARD_KIT, {
  // the hull round the decks: the sides over the walls, the roof beside the spine, the trunk under it, posts, beams, pipes and lamps
  runnerHull() {
    const G = RUNNER_GEO,
      x1 = G.glass.x[0],
      B = [];
    // both sides of her at once: a box with y counted in from the wall (0 the wall's face, out to her middle at 1.5)
    const both = (a, b, v0, v1, z0, z1, ...look) =>
      B.push([a, b, 5 + v0, 5 + v1, z0, z1, ...look], [a, b, 8 - v1, 8 - v0, z0, z1, ...look]);
    both(7.9, G.glass.x[1], -0.08, 0, 1.95, G.roof, 15); // the side behind the cove
    both(7.9, x1 - 0.1, 0.36, 0.42, G.roof - 0.02, G.spine + 0.06, 15, "plate", 1); // the trunk's sides
    B.push([7.9, 8.02, 4.9, 8.1, 1.95, G.spine + 0.06, 14, "plate", 1.4]); // the stern
    // the ribs: a post up the wall, a beam under the trunk with a bracket at each end (their slants: `runnerCove`)
    for (const x of RUNNER_RIBS) {
      both(x, x + 0.16, 0, 0.09, 0, 1.78, 15, "plate", 0.8);
      both(x - 0.03, x + 0.19, 0, 0.12, 0, 0.12, 14, "plate", 1); // its foot
      B.push([x, x + 0.16, 5.36, 7.64, G.spine - 0.13, G.spine + 0.02, 15, "plate", 0.8]);
      both(x + 0.03, x + 0.13, 0.42, 0.62, G.spine - 0.27, G.spine - 0.12, 14);
    }
    // pipes along the trunk, a cable tray, their clips; a strip of light between two frames, the next one dead
    B.push([8, x1 - 0.2, 5.5, 5.62, 2.62, 2.74, 13, "tank", 1], [8, x1 - 0.2, 5.68, 5.75, 2.68, 2.75, 3, "tank", 1]);
    B.push(
      [8, x1 - 0.2, 7.2, 7.5, 2.66, 2.7, 15, "grate", 1],
      [8, x1 - 0.2, 7.26, 7.32, 2.7, 2.76, 0],
      [8, x1 - 0.2, 7.36, 7.44, 2.7, 2.77, 2],
    );
    for (let x = 9; x < x1 - 0.4; x += 1.05)
      B.push([x, x + 0.06, 5.48, 5.78, 2.6, 2.86, 15], [x + 0.4, x + 0.44, 7.18, 7.52, 2.64, 2.86, 15]);
    for (const [i, x] of [10.55, 12.7, 14.75, 16.85].entries()) {
      B.push([x, x + 1, 6.36, 6.64, 2.78, 2.86, 15]);
      B.push([x + 0.06, x + 0.94, 6.42, 6.58, 2.765, 2.78, i === 1 ? 8 : 28]);
    }
    // a pipe low along each wall, and the kick plate
    both(8, 17, 0, 0.05, 0, 0.1, 15);
    B.push([12.2, 16.9, 5.0, 5.07, 1.5, 1.57, 13, "tank", 1], [12.2, 16.9, 5.0, 5.05, 1.62, 1.66, 2]);
    // the wall beside the stair (its steps cut the level's own wall open): plates, a handrail's strip of amber light along the treads
    B.push([16.98, 21.02, 7.95, 8.05, 0, 2, 14, "plate", 1.3]);
    for (let i = 0; i < 4; i++) B.push([17.1 + i, 17.72 + i, 7.92, 7.95, 0.52 + i * 0.4, 0.55 + i * 0.4, 19]);
    // the last courier's marks, cut into the frame at the foot of the bunk: runs flown, in fives, and the row that stops at three
    for (let i = 0; i < 28; i++) {
      const g = (i / 5) | 0,
        x = 14.17 + (g % 2) * 0.068 + (i % 5) * 0.012,
        z = 0.9 - (g >> 1) * 0.085;
      if (i % 5 < 4) B.push([x, x + 0.009, 5.08, 5.094, z, z + 0.05 + hsh(i, 5, 77) * 0.012, 12]);
      else B.push([x - 0.052, x - 0.002, 5.08, 5.095, z + 0.024, z + 0.031, 12]);
    }
    // where the drive room ends: a frame across the ship, a warning edge along its lintel
    B.push([10.92, 11.06, 5, 8, 2.05, 2.86, 15, "plate", 1], [10.9, 11.08, 5.9, 8, 1.98, 2.06, 4, "hazard", 0.6]);
    B.push([10.92, 11.06, 7.78, 8, 0, 2.05, 15, "plate", 1], [10.9, 11.08, 7.74, 7.79, 0, 2, 4, "hazard", 0.6]);
    return B;
  },
  // one side's cove, laid on the slant from the wall's top to the trunk (the model is turned): its plates, the ribs over them, a seam of lamps
  runnerCove({ gap }) {
    const B = [];
    let x = 7.95;
    for (const r of [...RUNNER_RIBS, 19.7]) {
      if (r - x > 0.1) B.push([x, r, 0, 0.74, 0, 0.05, 14, "plate", 0.9]);
      B.push([r, r + 0.16, -0.02, 0.76, -0.09, 0, 15, "plate", 0.8]);
      B.push([r + 0.05, r + 0.11, 0.08, 0.66, -0.1, -0.09, 13]);
      x = r;
    }
    B.push([12.4, 16.2, 0.1, 0.17, -0.05, 0, gap ? 15 : 14, "tank", 1]);
    return B;
  },
  // the round casing of her middle drive, coming through the stern (its bell is outside, round y 6.5, z 1.03): rings, bolts, the pilot light
  runnerDrive() {
    const B = [],
      cy = 6.5,
      cz = 1.06;
    for (const [d0, d1, r, t, c] of [
      [0, 0.22, 0.95, 0.2, 14],
      [0, 0.26, 0.77, 0.07, 3],
      [0, 0.18, 0.68, 0.16, 15],
      [0, 0.16, 0.42, 0.08, 1],
      [0, 0.12, 0.28, 0.05, 23],
    ])
      // an eight-sided ring: four straight sides and two steps in each corner
      for (const [u, v, a, b] of [
        [0, 1, 0.5, 0],
        [1, 0, 0, 0.5],
        [0.62, 0.8, 0.14, 0.12],
        [0.8, 0.62, 0.12, 0.14],
      ])
        for (const j of u ? [-1, 1] : [1])
          for (const k of v ? [-1, 1] : [1]) {
            const y = cy + j * u * (r - t / 2),
              z = cz + k * v * (r - t / 2),
              hy = Math.max(a * r, t / 2),
              hz = Math.max(b * r, t / 2);
            B.push([8 + d0, 8 + d1, y - hy, y + hy, z - hz, z + hz, c]);
          }
    B.push([8, 8.06, 6.05, 6.95, 0.6, 1.5, 0], [8, 8.1, 6.42, 6.58, 0.98, 1.14, 26]);
    for (const [y, z] of [
      [6.5, 1.52],
      [6.5, 0.6],
      [6.04, 1.06],
      [6.96, 1.06],
    ])
      B.push([8, 8.14, y - 0.05, y + 0.05, z - 0.05, z + 0.05, 13]);
    // the pipes that feed it, hot: up the stern and over to the tank and the machine
    for (const y of [5.35, 7.55])
      B.push([8.02, 8.16, y - 0.07, y + 0.07, 0, 2.3, 1, "tank", 1], [8.0, 8.2, y - 0.1, y + 0.1, 1.2, 1.32, 15]);
    B.push([8.03, 8.15, 5.4, 7.5, 2.16, 2.28, 1, "tank", 1]);
    return B;
  },
  // the bridge's edge: its nosing, a low rail along it and up the stair's open side is `runnerRail`'s
  // (torn: the rail's middle is gone where he went through it, its ends bent out over the hold)
  runnerBridge({ torn = false }) {
    const B = [];
    B.push([20.94, 21.06, 5, 7, 1.9, 2.02, 4, "hazard", 0.5]);
    for (const y of torn ? [5.42, 6.96] : [5.42, 6.2, 6.96]) B.push([20.97, 21.03, y - 0.02, y + 0.02, 2, 2.4, 13]);
    for (const [y0, y1] of torn ? [[5.38, 5.66], [6.9, 7.02]] : [[5.38, 7.02]]) // prettier-ignore
      B.push([20.975, 21.025, y0, y1, 2.395, 2.42, 13], [20.985, 21.015, y0, y1, 2.2, 2.215, 13]);
    if (torn)
      B.push(
        [20.86, 20.98, 5.66, 5.72, 2.34, 2.365, 13],
        [20.7, 20.87, 5.7, 5.76, 2.27, 2.3, 13],
        [20.88, 20.99, 5.66, 5.71, 2.16, 2.175, 13],
        [20.97, 21.03, 6.18, 6.22, 2, 2.09, 13],
        [20.8, 20.99, 6.17, 6.21, 2.07, 2.1, 13],
        [20.84, 20.98, 6.84, 6.9, 2.35, 2.375, 13],
      );
    else B.push([20.97, 21.03, 5.9, 6.45, 2.39, 2.425, 4]);
    // the bulkhead under the deck: seams of light round the lockers, a hand-painted 7 like the one on her side
    B.push([20.9, 21, 5, 5.06, 0, 1.9, 15], [20.9, 21, 6.94, 7.02, 0, 1.9, 15], [20.93, 21, 5, 7, 1.5, 1.56, 15]);
    B.push([20.985, 21, 6.3, 6.72, 1.72, 1.8, 12]);
    for (let i = 0; i < 6; i++) B.push([20.985, 21, 6.62 - i * 0.045, 6.72 - i * 0.045, 1.66 - i * 0.1, 1.76 - i * 0.1, 12]);
    // the deck before the seat, under the dash, and the sill round it
    B.push([24, 25.2, 5.36, 7.64, 1.9, 2.02, 15, "plate", 1], [25.1, 25.2, 5.36, 7.64, 1.98, 2.36, 14, "plate", 1]);
    for (const y of [5.36, 7.55]) {
      B.push([24.02, 25.2, y, y + 0.09, 1.98, 2.36, 14, "plate", 1]);
      B.push([19.9, y > 7 ? 22.07 : 21, y, y + 0.09, 2.2, 2.36, 14, "plate", 1]);
    }
    B.push([21, 22.07, 7.94, 8.05, 1.98, 2.36, 14, "plate", 1], [19.9, 22.07, 7.6, 8.05, 2.33, 2.4, 15, "plate", 1]); // the corner at the head of the stair
    // the bar he holds on to, along the sill on the right
    B.push([22.3, 23.5, 7.4, 7.44, 2.42, 2.46, 4]);
    for (const x of [22.34, 23.4]) B.push([x, x + 0.05, 7.4, 7.6, 2.42, 2.46, 13]);
    // the roof's end, the hoops of the bubble and the bar along its top, where the outside has them; a lamp rail and straps in it
    B.push(
      [19.7, 19.8, 5.36, 7.64, 2.84, 3.1, 15, "plate", 1],
      [19.8, 19.86, 5.5, 6.3, 2.9, 2.98, 3, "tank", 1],
      [19.8, 19.84, 6.7, 7.4, 2.88, 3.0, 4, "hazard", 0.5],
    );
    for (const x of [19.76, 22.28, 24.3]) {
      for (const y of [5.36, 7.5]) B.push([x, x + 0.2, y, y + 0.14, 2.3, 3.08, 14], [x + 0.06, x + 0.14, y === 7.5 ? 7.49 : 5.5, y === 7.5 ? 7.5 : 5.51, 2.4, 3, 13]); // prettier-ignore
      B.push([x, x + 0.2, 5.36, 7.64, 3.03, 3.14, 13]);
    }
    B.push(
      [20, 24.4, 6.44, 6.56, 3.04, 3.12, 14],
      [25.1, 25.25, 5.38, 7.62, 2.34, 2.4, 13],
      [24.4, 25.2, 6.46, 6.54, 2.68, 2.74, 14],
    );
    B.push([25.14, 25.22, 5.38, 7.62, 2.68, 2.74, 14]);
    for (const y of [5.38, 7.54]) B.push([24.4, 25.2, y, y + 0.08, 2.68, 2.74, 14], [25.14, 25.22, y, y + 0.08, 2.4, 2.68, 14]);
    B.push([20.9, 21.5, 6.4, 6.6, 2.99, 3.04, 15], [20.98, 21.42, 6.46, 6.54, 2.98, 2.99, 18]); // the red night lamp over the bridge
    // the panes
    for (const [a, b] of [
      [19.96, 22.28],
      [22.48, 24.3],
    ])
      B.push([a, b, 5.44, 5.45, 2.36, 3.04, 12, "pane", 1.2], [a, b, 7.55, 7.56, 2.36, 3.04, 12, "pane", 1.2]);
    B.push([25.2, 25.21, 5.45, 6.46, 2.36, 2.7, 12, "pane", 1.2], [25.2, 25.21, 6.54, 7.55, 2.36, 2.7, 12, "pane", 1.2]);
    return B;
  },
  // the rail up the stair's open side, on the slant (the model is turned)
  runnerRail({ len }) {
    const B = [[0, len, -0.03, 0.03, 0.4, 0.45, 4]];
    for (let x = 0.1; x < len; x += 0.86) B.push([x, x + 0.05, -0.02, 0.02, -0.12, 0.4, 13]);
    B.push([0, len, -0.012, 0.012, 0.2, 0.23, 13], [0, len, -0.05, 0.02, -0.14, -0.02, 15]);
    return B;
  },
  // the way in: the outer hatch's frame as it is outside, seen from within, and the inner door's yellow frame and housing
  runnerLock() {
    const L = RUNNER_GEO.lock,
      x = L.x,
      B = [];
    // the hull's cut edge round the opening, painted the same yellow
    B.push(
      [x - 0.02, x + 0.1, 4.38, 4.5, 0, 1.13, 4],
      [x + 0.9, x + 1.02, 4.38, 4.5, 0, 1.13, 4],
      [x, x + 1, 4.38, 4.5, 1.03, 1.14, 4],
    );
    B.push([x, x + 1, 4.36, 4.52, 0, 0.02, 4, "hazard", 0.4]);
    // ribs down both walls, a grab bar, the small lamp
    B.push(
      [x, x + 0.05, 4.86, 4.96, 0, 1.14, 14],
      [x + 0.95, x + 1, 4.86, 4.96, 0, 1.14, 14],
      [x + 0.95, x + 1, 4.62, 4.7, 0, 1.14, 14],
    );
    B.push([x + 0.92, x + 0.95, 4.6, 4.98, 0.5, 0.54, 13], [x + 0.35, x + 0.65, 4.56, 4.66, 1.1, 1.14, 20]);
    // the housing's sides in the hold and the drive room, and the frame of its door
    B.push([x - 0.02, x, 5, 6, 0, 2, 14, "rib", 1], [x + 1, x + 1.02, 5, 6, 0, 2, 14, "rib", 1]);
    for (const [a, b] of [
      [x - 0.04, x + 0.07],
      [x + 0.93, x + 1.04],
    ])
      B.push([a, b, 5.98, 6.05, 0, 1.08, 4], [a + 0.03, b - 0.03, 6.05, 6.06, 0.3, 0.42, 15]);
    B.push([x - 0.04, x + 1.04, 5.98, 6.05, 0.99, 1.09, 4], [x + 0.3, x + 0.7, 6.04, 6.07, 1.02, 1.06, 18]);
    B.push([x + 1.02, x + 1.05, 5.3, 5.7, 1.25, 1.75, 0], [x + 0.2, x + 0.8, 6.0, 6.03, 1.25, 1.7, 13, "mark", 1]); // what is painted over the door
    return B;
  },
  // the leaf of the outer hatch from within: the outside's own leaf, turned round (its wheel and its port are the same ones)
  runnerHatch() {
    return NEAR_SHIPS.runner.boxes
      .filter(b => b[7] === "hatch")
      .map(b => runnerBox(b))
      .map(b => [b[0], b[1], 8.9 - b[3], 8.9 - b[2], b[4], b[5], b[6] === 15 ? 4 : b[6]]);
  },
  // what you see of her through her own glass: her nose, her back, the fin, the wings and the pods
  runnerOut({ torn }) {
    return nearBoxes({ near: "runner", less: "hatch", torn })
      .map(runnerBox)
      .filter(([x0, x1, y0, y1, z0, z1]) => {
        const in_ = y1 > 5.2 && y0 < 7.8 && x1 > 19.7 && x0 < 25.3 && z1 > 2.3, // (the glass itself, its frame and what is in it are made above)
          big = (x1 - x0) * (y1 - y0) + (y1 - y0) * (z1 - z0) + (x1 - x0) * (z1 - z0);
        if (y1 > 5.3 && y0 < 7.7 && x0 < 19.8 && x1 > 7.9 && z0 < 2.9) return false; // (the spine: its trunk is made above)
        return !in_ && big > 2 && z1 > (y1 > 4.4 && y0 < 8.6 ? (x0 > 21 ? 1.9 : 2.3) : 1.5);
      });
  },
});

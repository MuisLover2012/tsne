// ===== the yard's kit: builders of what stands in a level's yard (13v-yard), each a list of boxes in its own space =====
// Every builder takes its settings as one object and gives [x0, x1, y0, y1, z0, z1, colour, look, cells to a repeat]. A ship
// starts at x 0 with her nose and runs on to x `len`, on the middle line y 0 with her middle at z 0. Colours: 12 white, 13
// light steel, 14 steel, 15 dark steel, 0 black, 4 yellow, 3 orange, 2 red, 7 teal; + 16: lit.
const YARD_KIT = {
  // a pier out from the dock: a grated walk between lattice girders, posts with lamps' arms, a cable trunk under it
  finger({ len = 44, w = 1.7, step = 7 }) {
    const B = [
      [0, len, -w / 2, w / 2, -0.12, 0, 14, "grate", 2],
      [0, len, -w / 2 - 0.16, -w / 2, -0.9, 0.12, 13, "truss", 1.02],
      [0, len, w / 2, w / 2 + 0.16, -0.9, 0.12, 13, "truss", 1.02],
      [0, len, -0.3, 0.3, -0.75, -0.3, 15, "tank", 1],
    ];
    for (let x = step / 2; x < len; x += step) {
      B.push([x - 0.09, x + 0.09, w / 2 - 0.1, w / 2 + 0.08, 0, 2.3, 14, "plate", 2]); // a lamp post, its arm over the walk
      B.push([x - 0.06, x + 0.06, -0.1, w / 2, 2.2, 2.3, 14, "plate", 2]);
      B.push([x + step / 2 - 0.35, x + step / 2 + 0.35, -w / 2 - 0.3, w / 2 + 0.3, -1.15, -0.85, 15, "plate", 2]); // a cross beam
    }
    B.push([len - 0.5, len, -w / 2 - 0.2, w / 2 + 0.2, -1, 0.5, 4, "hazard", 1]);
    return B;
  },
  // a frame over the berths: a leg between each pair of ships and a lattice beam across them (y0 to y1, `legs` at these y)
  portal({ y0, y1, top, foot = -8, legs, w = 1.5 }) {
    const B = [[-w / 2, w / 2, y0, y1, top - 1.7, top, 14, "truss", 1.7], [-w / 2, w / 2, y0, y1, top, top + 0.2, 14, "plate", 2]]; // prettier-ignore
    for (const y of legs) {
      B.push([-w / 2, w / 2, y - 0.6, y + 0.6, foot, top - 1.7, 14, "truss", 1.2]);
      B.push([-w / 2 - 0.15, w / 2 + 0.15, y - 0.8, y + 0.8, top - 2.1, top - 1.6, 15, "plate", 2], [-w / 2 - 0.1, w / 2 + 0.1, y - 0.7, y + 0.7, -0.4, 0.5, 4, "hazard", 1]); // prettier-ignore
    }
    return B;
  },
  // a crane's trolley under a beam: its cab, two cables and a container on them
  hoist({ drop = 4, c = 3 }) {
    return [
      [-0.9, 0.9, -0.7, 0.7, -0.5, 0, 4, "hazard", 1],
      [-0.4, 0.5, -0.5, 0.4, -1.1, -0.5, 14, "win", 2],
      [-0.84, -0.8, -0.02, 0.02, -drop, -0.4, 0],
      [0.8, 0.84, -0.02, 0.02, -drop, -0.4, 0],
      [-1.1, 1.1, -0.25, 0.25, -drop - 0.15, -drop, 4, "hazard", 1],
      [-1.7, 1.7, -0.7, 0.7, -drop - 1.55, -drop - 0.15, c, "rib", 1.4],
    ];
  },
  // the closed way from a berth's collar to the ship's hatch: a ribbed square tube on struts
  gangway({ len = 5, w = 2.6, h = 2.1 }) {
    const B = [[0, len, -w / 2, w / 2, 0, h, 14, "plate", 1.4]];
    for (let x = 0.3; x < len; x += 0.9) B.push([x, x + 0.25, -w / 2 - 0.15, w / 2 + 0.15, -0.15, h + 0.15, 15, "plate", 2]);
    B.push([len - 0.5, len, -w / 2 - 0.25, w / 2 + 0.25, -0.25, h + 0.25, 4, "hazard", 1]);
    B.push([0.6, len - 0.8, -w / 2 - 0.02, w / 2 + 0.02, h * 0.55, h * 0.75, 20]); // a lit strip of window down each side
    return B;
  },
  // stacked containers: rows along x (n), across y (m) and up to `high`, the top ones missing here and there
  stack({ n = 2, m = 2, high = 3, seed = 1, l = 3.4, w = 1.5, h = 1.4 }) {
    const B = [],
      cols = [3, 7, 14, 13, 2, 15, 9];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const up = Math.max(1, high - ((hsh(i, j, seed) * 2.4) | 0));
        for (let k = 0; k < up; k++) {
          const sh = (hsh(i * 3 + k, j, seed + 5) - 0.5) * 0.16;
          B.push([i * (l + 0.15) + sh, i * (l + 0.15) + l + sh, j * (w + 0.1), j * (w + 0.1) + w, k * h, (k + 1) * h - 0.03, cols[(hsh(i + k * 7, j + k, seed + 9) * 7) | 0], "rib", 1.4]); // prettier-ignore
        }
      }
    return B;
  },
  // a long lattice rail or roof beam along x
  beam({ len, w = 0.5, h = 0.8, c = 14 }) {
    return [
      [0, len, -w / 2, w / 2, 0, h, c, "truss", h],
      [0, len, -w / 2 - 0.05, w / 2 + 0.05, h, h + 0.08, c, "plate", 2],
      [0, len, -w / 2 - 0.05, w / 2 + 0.05, -0.08, 0, c, "plate", 2],
    ];
  },
  // a working ship of the fleet, patched and mismatched; what she carries: "box" (containers), "tank" or "hold" (a closed hull)
  hauler({ len = 36, seed = 1, w = 6, h = 5.2, load = "box", trim = 4, tank = 12 }) {
    const B = [],
      R = k => hsh(seed, k, 517),
      tone = k => [14, 13, 14, 15][(R(k) * 4) | 0],
      add = (x0, x1, hw, z0, z1, c, look, sc) => B.push([x0, x1, -hw, hw, z0, z1, c, look, sc]),
      both = (x0, x1, y0, y1, z0, z1, c, look, sc) => B.push([x0, x1, y0, y1, z0, z1, c, look, sc], [x0, x1, -y1, -y0, z0, z1, c, look, sc]); // prettier-ignore
    const W2 = w / 2,
      H2 = h / 2;
    // the head: a blunt nose in steps, a visor of lit windows, a collar for the gangway, cheeks with thrusters
    add(0, 1.2, W2 * 0.45, -H2 * 0.55, H2 * 0.3, 15, "plate", 2);
    add(-0.12, 0, W2 * 0.4, -H2 * 0.5, -H2 * 0.36, 4, "hazard", 1);
    both(0.55, 0.72, W2 * 0.5, W2 * 0.68, -H2 * 0.1, H2 * 0.06, 28); // head lamps
    both(0.6, 0.72, W2 * 0.47, W2 * 0.71, -H2 * 0.16, H2 * 0.12, 0);
    B.push(
      [0.62, 0.72, -W2 * 0.4, W2 * 0.4, H2 * 0.33, H2 * 0.5, 0],
      [0.56, 0.7, -W2 * 0.36, W2 * 0.12, H2 * 0.37, H2 * 0.46, 20],
    );
    both(2.05, 2.2, W2 * 0.5, W2 * 0.9, H2 * 0.2, H2 * 0.75, 13, "mark", H2 * 0.55);
    add(0.7, 2.6, W2 * 0.72, -H2 * 0.8, H2 * 0.55, tone(1), "plate", 2.4);
    add(2.2, 8, W2 * 0.92, -H2, H2 * 0.8, tone(2), "plate", 2.6);
    add(3.6, 7.4, W2 * 0.7, H2 * 0.8, H2 * 1.35, tone(3), "win", 2);
    for (let i = -3; i <= 3; i++)
      if (R(80 + i) > 0.25) B.push([3.5, 3.7, i * W2 * 0.18 - 0.16, i * W2 * 0.18 + 0.16, H2 * 0.98, H2 * 1.12, 20]); // the bridge's panes
    add(4.4, 6.4, W2 * 0.4, H2 * 1.35, H2 * 1.6, 15, "plate", 1.4);
    B.push([5.3, 5.4, -0.05, 0.05, H2 * 1.6, H2 * 1.6 + 2.2, 13], [5.25, 5.45, -0.1, 0.1, H2 * 1.6 + 2.2, H2 * 1.6 + 2.4, 18]);
    both(2.6, 4.6, W2 * 0.92, W2 * 1.12, -H2 * 0.5, H2 * 0.1, 15, "plate", 1.4);
    both(1.4, 2.4, W2 * 0.72, W2 * 0.74, -H2 * 0.3, H2 * 0.25, trim, "hazard", 1);
    both(5, 7.8, W2 * 0.92, W2 * 0.97, -H2 * 0.7, H2 * 0.45, tone(4), "win", 2);
    add(7.6, 8.2, W2 * 1.04, -H2 * 1.05, H2 * 0.9, 15, "plate", 2);
    // the back: engines in a block, cones, radiators standing out
    const e0 = len - 7;
    add(e0, len - 1.6, W2 * 0.95, -H2 * 0.95, H2, tone(5), "plate", 2.6);
    add(e0 - 0.3, e0 + 0.3, W2 * 1.06, -H2 * 1.05, H2 * 1.1, 15, "plate", 2);
    both(len - 1.6, len, W2 * 0.2, W2 * 0.8, -H2 * 0.7, H2 * 0.6, 15, "tank", 1.4);
    both(e0 + 1, len - 2.4, W2 * 0.95, W2 * 1.9, 0.1, 0.25, 2, "rib", 1.6);
    add(e0 + 1.5, e0 + 4, W2 * 0.5, H2, H2 * 1.5, tone(6), "win", 2);
    // the middle
    const m0 = 8.2,
      m1 = e0 - 0.3;
    if (load === "hold") {
      const n = Math.max(2, Math.round((m1 - m0) / 5));
      for (let i = 0; i < n; i++) {
        const x0 = m0 + ((m1 - m0) * i) / n,
          x1 = m0 + ((m1 - m0) * (i + 1)) / n - 0.35;
        add(
          x0,
          x1,
          W2 * (0.94 + R(20 + i) * 0.08),
          -H2 * 0.95,
          H2 * (0.8 + R(30 + i) * 0.2),
          tone(40 + i),
          i % 2 ? "win" : "plate",
          2.6,
        );
        add(x1, x1 + 0.35, W2 * 0.8, -H2 * 0.8, H2 * 0.7, 15, "plate", 2);
        if (R(50 + i) < 0.6) both(x0 + 0.8, x0 + 2.6, W2, W2 * 1.1, -H2 * 0.4, H2 * 0.3, R(60 + i) < 0.4 ? 3 : 13, "plate", 1.6);
        add(x0 + 0.6, x0 + 2.2, W2 * 0.3, H2 * 0.8, H2 * 1.15, 15, "plate", 1.4);
      }
      return B;
    }
    // an open spine: a lattice keel with ribs, and the load clamped to it on both sides
    add(m0, m1, W2 * 0.22, -H2 * 0.28, H2 * 0.28, 13, "truss", H2 * 0.56);
    add(m0, m1, W2 * 0.1, -H2 * 0.12, H2 * 0.12, 15, "tank", 1);
    const bay = load === "tank" ? 5 : 3.7,
      n = Math.floor((m1 - m0) / bay);
    for (let i = 0; i < n; i++) {
      const x0 = m0 + ((m1 - m0) * i) / n + 0.2,
        x1 = x0 + (m1 - m0) / n - 0.4;
      add(x0 - 0.3, x0 - 0.1, W2 * 1.02, -H2 * 0.95, H2 * 0.95, 15, "truss", 1.5);
      if (load === "tank") {
        // a round tank out of three boxes, straps over it
        both(x0, x1, W2 * 0.24, W2 * 0.96, -H2 * 0.5, H2 * 0.5, tank, "tank", 2.4);
        both(x0 + 0.25, x1 - 0.25, W2 * 0.4, W2 * 0.82, -H2 * 0.78, H2 * 0.78, tank, "tank", 2.4);
        both(x0 + 1.6, x0 + 1.9, W2 * 0.96, W2, -H2 * 0.5, H2 * 0.5, trim, "hazard", 1);
      } else {
        const cols = [3, 7, 14, 13, 2, 15, 9];
        for (const [j, z] of [-H2 * 0.96, -H2 * 0.32, H2 * 0.32].entries())
          for (const s of [-1, 1]) {
            if (R(100 + i * 9 + j * 3 + s) < 0.16) continue; // an empty clamp
            const c = cols[(R(200 + i * 9 + j * 3 + s) * 7) | 0],
              a = s * W2 * 0.26,
              b = s * W2 * 0.98;
            B.push([x0, x1, Math.min(a, b), Math.max(a, b), z, z + H2 * 0.62, c, "rib", 1.5]);
          }
      }
    }
    return B;
  },
};

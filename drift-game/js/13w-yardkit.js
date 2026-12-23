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
  // containers lashed down on a deck, on whole cells of the level (its `yardFloor`): each block [x0, y0, x1, y1 (cells), how many high];
  // a small one is containers side by side, a big one is built of wide ones with only its outside made; a sixth number: how high its foot is. h: how high one stands, base: the
  // deck's height, cols: the paints
  cargo({ blocks, base = 1, h = 1.2, cols = [15, 14, 15, 2, 3, 14, 7, 15, 13] }) {
    const B = [];
    for (const [n, [x0, y0, x1, y1, high, up = 0]] of blocks.entries()) {
      const w = x1 + 1 - x0,
        l = y1 + 1 - y0,
        along = w >= l, // the long way of the containers
        [A, C] = along ? [w, l] : [l, w],
        wide = C > 2 ? 2 : 1,
        lanes = Math.max(1, Math.round(C / wide)),
        nose = Math.max(1, Math.round(A / 5));
      for (let k = 0; k < high; k++)
        for (let j = 0; j < lanes; j++)
          for (let i = 0; i < nose; i++) {
            if (j > 0 && j < lanes - 1 && i > 0 && i < nose - 1 && k < high - 1) continue; // (nobody sees it)
            const a0 = (i * A) / nose + 0.02,
              a1 = ((i + 1) * A) / nose - 0.02,
              c0 = (j * C) / lanes + 0.015,
              c1 = ((j + 1) * C) / lanes - 0.015,
              z = base + up + k * h,
              c = cols[(hsh(n * 7 + i, j * 5 + k, 1471) * cols.length) | 0];
            B.push([...(along ? [x0 + a0, x0 + a1, y0 + c0, y0 + c1] : [x0 + c0, x0 + c1, y0 + a0, y0 + a1]), z, z + h - 0.02, c, "rib", 1.2]); // prettier-ignore
          }
    }
    return B;
  },
  // a cage gate that goes up between two walls: x 0 on its near side, `cells` its place [x0, y0, x1, y1], `high`: the whole of it. Bars and a frame, a heavy
  // foot, plates low down so that nobody crawls under
  cagegate({ cells: [, y0, , y1], high }) {
    const w = y1 + 1 - y0,
      top = high - 0.15,
      B = [
        [0.44, 0.6, 0.02, w - 0.02, 0, 0.16, 4, "hazard", 0.8],
        [0.47, 0.57, 0.02, w - 0.02, 0.16, 0.52, 14, "plate", 1],
        ...[1.05, 1.6, 2.15].map(z => [0.47, 0.57, 0.02, w - 0.02, z, z + 0.07, 14]),
        [0.44, 0.6, 0.02, w - 0.02, top - 0.1, top, 13, "plate", 1],
      ];
    for (let y = 0.05; y < w - 0.05; y += 0.24) B.push([0.49, 0.55, y, y + 0.055, 0.5, top, y % 0.96 < 0.24 ? 13 : 14]);
    return B;
  },
  // what it hangs in: two posts with guides, a beam with the drum over it, chains; a lamp's bracket on either tower and the housing of the winch
  gatehouse({ cells: [gx, y0, , y1], high, wheel: { at } }) {
    const w = y1 + 1 - y0,
      B = [
        [0.3, 0.75, 0, 0.12, 0, high + 1.3, 15, "plate", 1],
        [0.3, 0.75, w - 0.12, w, 0, high + 1.3, 15, "plate", 1],
        [0.2, 0.9, 0, w, high + 1.3, high + 1.9, 14, "truss", 0.6],
        [0.35, 0.7, 0.4, w - 0.4, high + 0.75, high + 1.1, 13, "tank", 0.8],
        [-0.06, 0.02, 0.1, w - 0.1, high + 1.35, high + 1.75, 4, "hazard", 1],
      ];
    // bars that stay, from the top of the shut gate to the beam: no way over it
    for (let y = 0.2; y < w - 0.1; y += 0.32) B.push([0.24, 0.29, y, y + 0.05, high - 0.02, high + 1.32, 13]);
    B.push([0.22, 0.31, 0.1, w - 0.1, high - 0.05, high + 0.03, 14]);
    for (const y of [0.55, w - 0.6]) B.push([0.5, 0.54, y, y + 0.05, high - 0.2, high + 0.9, 0]);
    // the winch by the south tower: a plate, its housing (the wheel is a model of its own), a pipe up to the beam
    const [u, v, z] = [at[0] - gx, at[1] - y0, at[2] - 1];
    B.push([u + 0.03, u + 0.09, v - 0.32, v + 0.32, z - 0.5, z + 0.4, 14, "plate", 0.8], [u + 0.02, u + 0.05, v - 0.08, v + 0.08, z - 0.08, z + 0.08, 13], [u + 0.01, u + 0.03, v - 0.3, v + 0.3, z - 0.46, z - 0.38, 4, "hazard", 0.5], [u + 0.02, u + 0.08, v - 0.27, v - 0.21, z + 0.4, high + 1.4, 13]); // prettier-ignore
    return B;
  },
  // the inside of an open container you walk through, `len` cells along x, one cell wide: liner, ribs, sill, its doors standing open at both ends
  throughbox({ len, high, burnt }) {
    const c = burnt ? 0 : 15,
      B = [
        [0, len, 0, 0.03, 0, high, c, "rib", 0.8],
        [0, len, 0.97, 1, 0, high, c, "rib", 0.8],
        [0, len, 0, 1, high, high + 0.06, c, "rib", 0.8],
        [0, len, 0.03, 0.97, 0, 0.015, burnt ? 0 : 14, "plate", 1],
      ];
    for (const x of [0, len]) {
      const s = x ? 1 : -1,
        on = (a, b) => (s > 0 ? [x + a, x + b] : [x - b, x - a]);
      B.push([...on(-0.08, 0.05), 0, 0.08, 0, high, 3, "plate", 1], [...on(-0.08, 0.05), 0.92, 1, 0, high, 3, "plate", 1], [...on(-0.08, 0.05), 0, 1, high - 0.08, high + 0.04, 3, "plate", 1]); // prettier-ignore
      B.push([...on(0.02, 0.5), -0.05, 0, 0.02, high - 0.02, burnt ? 15 : 3, "rib", 0.8], [...on(0.02, 0.5), 1, 1.05, 0.02, high - 0.02, burnt ? 15 : 3, "rib", 0.8]); // prettier-ignore
    }
    return B;
  },
  // what they hold a gap with: breastworks of plates and crates (`stands`: [cells, how high]; the low ones are steps to fire from), and a gun on
  // three legs at `gun` [x, y, z], its muzzle west
  barricade({ stands, gun: [gx, gy, gz] }) {
    const B = [];
    for (const [n, [[x0, y0, x1, y1], h]] of stands.entries()) {
      if (h < 0.45) {
        B.push([x0 + 0.02, x1 + 0.98, y0 + 0.02, y1 + 0.98, 0, h, 14, "grate", 1]);
        continue;
      }
      for (let y = y0; y <= y1; y++) {
        const r = hsh(n, y, 91);
        B.push([x0 + 0.1, x1 + 0.9, y + 0.01, y + 0.99, 0, h, [15, 14, 2, 14, 3][(r * 5) | 0], r > 0.5 ? "rib" : "plate", 0.8]);
        B.push([x0 - 0.02, x0 + 0.1, y + 0.04 + r * 0.1, y + 0.96, 0, h + 0.05 + r * 0.05, r > 0.7 ? 4 : 13, r > 0.7 ? "hazard" : "plate", 0.7]); // prettier-ignore
      }
    }
    B.push([gx - 0.62, gx - 0.1, gy - 0.025, gy + 0.025, gz - 0.025, gz + 0.025, 0], [gx - 0.68, gx - 0.6, gy - 0.04, gy + 0.04, gz - 0.04, gz + 0.04, 15], [gx - 0.16, gx + 0.2, gy - 0.07, gy + 0.07, gz - 0.07, gz + 0.09, 15, "plate", 0.4], [gx - 0.05, gx + 0.08, gy + 0.07, gy + 0.2, gz - 0.1, gz + 0.05, 2]); // prettier-ignore
    B.push([gx - 0.03, gx + 0.03, gy - 0.03, gy + 0.03, 0.25, gz, 13], [gx - 0.3, gx + 0.2, gy - 0.02, gy + 0.02, 0.25, 0.3, 13], [gx - 0.03, gx + 0.03, gy - 0.25, gy + 0.25, 0.25, 0.3, 13]); // prettier-ignore
    return B;
  },
  // the front of a bridge tower standing on a deck, seen from the deck: its face at x 0 (it goes on to `deep`), `half` wide to either side of
  // an airlock at y 0, `high` over the deck, its long window slit at z `slit` (w: half its width). Ribs, ledges, a gantry with a ladder, pipes along its
  // foot, a few small windows; the airlock is an opening (`door`: half its width, its height, how deep its lock is)
  towerfront({ half, high, deep = 12, slit, w, door: [dh, dz, dd], seed = 5 }) {
    const B = [],
      add = (x0, x1, y0, y1, z0, z1, c, look = "plate", sc = 2) => B.push([x0, x1, y0, y1, z0, z1, c, look, sc]),
      both = (x0, x1, y0, y1, z0, z1, c, look, sc) => (
        add(x0, x1, y0, y1, z0, z1, c, look, sc),
        add(x0, x1, -y1, -y0, z0, z1, c, look, sc)
      ),
      R = (i, k) => hsh(i, k, seed);
    // the wall round the opening, and the lock behind it
    both(0, deep, dh, half, -0.4, high, 15, "plate", 4);
    add(0, deep, -dh, dh, dz, high, 15, "plate", 4);
    add(dd, deep, -dh, dh, -0.4, dz, 14, "win", 1.2);
    both(0.05, dd, dh - 0.02, dh, 0, dz, 14, "plate", 1.2);
    // ribs up to the ledge under the slit, and the two ledges
    for (let i = 0, y = 3.4; y < half - 1; i++, y += 5.2 + (i % 3) * 1.1)
      both(-0.42, 0, y, y + 0.7, 0, slit[0] - 1, 14, "plate", 1.4);
    add(-1.3, 0, -w - 3, w + 3, slit[0] - 1, slit[0] - 0.35, 14, "plate", 2);
    add(-0.9, 0, -w - 3, w + 3, slit[1] + 0.35, slit[1] + 1, 14, "plate", 2);
    for (let y = -w; y < w; y += 3.25) add(-0.12, 0.05, y - 0.11, y + 0.11, slit[0], slit[1], 0); // the slit's bars
    // small windows: a few lit, most dark or shuttered
    for (const [r, z] of [6.2, 9.8, 13.4, 17].entries())
      for (let i = 0; i < 9; i++)
        for (const s of [-1, 1]) {
          const y = s * (4.6 + i * 3.1 + R(i + r * 9, s + 3) * 1.2),
            on = R(i * 3 + r, s + 7) < 0.2;
          if (Math.abs(y) > half - 1.5 || R(i + r * 7, s + 11) < 0.35) continue;
          add(-0.1, 0, y - 0.55, y + 0.55, z - 0.4, z + 0.42, 14, "plate", 1);
          add(-0.13, -0.1, y - 0.36, y + 0.36, z - 0.2, z + 0.22, on ? 20 : 0);
        }
    // a gantry across it over the airlock, on brackets, its rail; a ladder up to it
    add(-1.6, 0, -13, 13, 4.3, 4.42, 13, "grate", 2);
    for (let y = -13; y <= 13; y += 3.25)
      (add(-1.6, 0, y - 0.08, y + 0.08, 4.05, 4.3, 14), add(-1.62, -1.54, y - 0.05, y + 0.05, 4.42, 5, 14));
    for (const z of [4.7, 4.97]) add(-1.61, -1.56, -13, 13, z, z + 0.04, 13);
    for (const y of [7.6, 8.15]) add(-0.62, -0.55, y, y + 0.06, 0, 5, 13);
    for (let z = 0.3; z < 4.3; z += 0.28) add(-0.6, -0.56, 7.6, 8.2, z, z + 0.04, 13);
    // pipes along its foot, clamped, bending up either side of the airlock
    for (const [z, r, c] of [
      [0.5, 0.26, 14],
      [1.15, 0.2, 7],
      [1.6, 0.13, 15],
    ]) {
      both(-0.3 - r * 2, -0.3, 2.2 + z, half, z - r, z + r, c, "tank", 1.2);
      both(-0.3 - r * 2, -0.3, 2.2 + z, 2.2 + z + r * 2, z + r, 4.05, c, "tank", 1.2);
    }
    for (let y = 5; y < half; y += 4.2) both(-0.95, 0, y, y + 0.22, 0, 2, 15, "plate", 1);
    // the airlock's frame: heavy jambs and head with a striped band round the opening, a hood with its lamp, the housing of its hand wheel beside it
    both(-0.5, 0, dh, dh + 0.42, 0, dz + 0.36, 14, "plate", 1.1);
    add(-0.5, 0, -dh - 0.42, dh + 0.42, dz, dz + 0.36, 14, "plate", 1.1);
    both(-0.53, -0.5, dh + 0.02, dh + 0.16, 0, dz + 0.16, 4, "hazard", 0.45);
    add(-0.53, -0.5, -dh - 0.16, dh + 0.16, dz + 0.02, dz + 0.16, 4, "hazard", 0.45);
    add(-0.85, 0, -dh - 0.5, dh + 0.5, dz + 0.36, dz + 0.48, 15, "plate", 1);
    add(-0.7, -0.4, -0.3, 0.3, dz + 0.26, dz + 0.36, 28);
    add(-1.06, 0, dh + 0.6, dh + 1.12, 0, 0.78, 14, "plate", 1);
    add(-1.1, 0, dh + 0.56, dh + 1.16, 0.78, 0.84, 15, "plate", 1);
    add(-1.08, -1.06, dh + 0.64, dh + 0.72, 0.68, 0.74, 18);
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

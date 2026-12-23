// ===== the yard's kit for a great hall: what crosses the air over a level's floors (13v-yard; content/levels/well.js) =====
// Each builder gives a list of boxes as those of 13w-yardkit do, in its own space: x along it, y across, z 0 the level you would walk on.
Object.assign(YARD_KIT, {
  // a bridge from wall to wall: a grated deck between two lattice girders, rods up to the roof (`rods`: how long), pipes slung under it. `gap`:
  // [from, to] where its middle fell out: the ends are torn, one girder still hangs on, bent down
  skybridge({ len, w = 1.3, rods = 4, gap, seed = 1 }) {
    const B = [],
      part = (x0, x1) => {
        B.push([x0, x1, -w / 2, w / 2, -0.1, 0, 14, "grate", 2]);
        for (const s of [-1, 1]) {
          const y = (s * w) / 2;
          B.push([x0, x1, Math.min(y, y + s * 0.12), Math.max(y, y + s * 0.12), -0.55, 0.45, 14, "truss", 1]);
          B.push([x0, x1, y - 0.09, y + 0.09, 0.45, 0.52, 13, "plate", 2]);
        }
        B.push([x0, x1, -0.35, -0.1, -0.45, -0.2, 15, "tank", 1], [x0, x1, 0.08, 0.2, -0.36, -0.24, 7, "tank", 1]);
        for (let x = x0 + 0.6; x < x1 - 0.2; x += 2.6)
          for (const s of [-1, 1]) B.push([x, x + 0.07, (s * w) / 2 - 0.035, (s * w) / 2 + 0.035, 0.5, rods, 15]);
      };
    if (!gap) part(0, len);
    else {
      part(0, gap[0]);
      part(gap[1], len);
      for (let i = 0; i < 5; i++) {
        const a = hsh(i, 1, seed) * w - w / 2;
        B.push([gap[0], gap[0] + 0.3 + hsh(i, 2, seed) * 0.9, a, a + 0.07, -0.1 - i * 0.03, -0.05 - i * 0.03, 14, "plate", 1]); // torn bars
        B.push([gap[1] - 0.2 - hsh(i, 3, seed) * 0.8, gap[1], a, a + 0.07, -0.3, -0.24, 14, "plate", 1]);
        const x = i % 2 ? gap[0] - 0.05 : gap[1];
        B.push([x, x + 0.04, a, a + 0.04, -1 - hsh(i, 4, seed) * 2.6, -0.1, 0]); // loose cables
      }
      B.push([gap[0] - 0.1, gap[0] + 0.05, -w / 2, w / 2, 0.1, 0.36, 4, "hazard", 0.5], [gap[1] - 0.05, gap[1] + 0.1, -w / 2, w / 2, 0.1, 0.36, 4, "hazard", 0.5]); // prettier-ignore
    }
    return B;
  },
  // a balcony along a wall (its back at y 0, `out` deep): a slab on brackets, a lattice rail, things people left on it
  balcony({ len, out = 0.8, seed = 1 }) {
    const B = [
      [0, len, 0, out, -0.12, 0, 14, "grate", 2],
      [0, len, out - 0.05, out, 0, 0.42, 14, "truss", 0.47],
      [0, len, out - 0.08, out + 0.03, 0.42, 0.48, 13],
      [0, 0.05, 0, out, 0, 0.45, 14, "truss", 0.47],
      [len - 0.05, len, 0, out, 0, 0.45, 14, "truss", 0.47],
    ];
    for (let x = 0.2; x < len; x += 1.5) B.push([x, x + 0.12, 0, out - 0.1, -0.42, -0.12, 15, "plate", 1]);
    for (let i = 0; i < len; i++) {
      const r = hsh(i, 5, seed),
        x = i + 0.25 + hsh(i, 6, seed) * 0.3;
      if (r < 0.3)
        B.push([x, x + 0.4, 0.1, 0.45, 0, 0.3 + r, [3, 7, 15][(r * 10) | 0], "rib", 0.5]); // a crate
      else if (r < 0.55)
        B.push([x, x + 0.5, out - 0.01, out + 0.05, -0.35 - r * 0.5, 0.46, [2, 13, 1][((r * 20) % 3) | 0], "tank", 3]); // washing over the rail
    }
    return B;
  },
  // four wires over a ring lamp's rods (04e ringLamp, its middle at 0 0, the rods `r` out), from the height `from` up to `to`; those on
  // the far side in y only up to `low`, where something crosses over them
  lampwires({ r, from, to, low = to }) {
    return [0.8, 2.4, 3.9, 5.5].map(a => {
      const x = r * Math.cos(a),
        y = r * Math.sin(a);
      return [x - 0.02, x + 0.02, y - 0.02, y + 0.02, from, y > 0 ? low : to, 15];
    });
  },
  // the roof's frames: a deep lattice beam across the hall (x 0 to `len`) with a knee at each end
  roofframe({ len, h = 1.3 }) {
    const B = [
      [0, len, -0.3, 0.3, -h, 0, 15, "truss", h],
      [0, len, -0.36, 0.36, -h - 0.16, -h, 14, "plate", 2],
    ];
    for (let i = 0; i < 4; i++)
      for (const s of [0, 1]) {
        const a = i * 0.45,
          x = s ? len - a - 0.45 : a;
        B.push([x, x + 0.45, -0.22, 0.22, -h - 0.5 * (4 - i), -h - 0.16, 15, "plate", 1]);
      }
    return B;
  },
  // big air ducts down a wall (its face at y 0): `n` side by side, z from 0 up to `h`, collars where the lengths join
  ducts({ n = 2, h, r = 0.35 }) {
    const B = [];
    for (let i = 0; i < n; i++) {
      const x = i * (r * 2 + 0.12);
      B.push([x, x + r * 2, 0.06, r * 2, 0, h, i % 3 === 1 ? 7 : 14, "tank", 2]);
      for (let z = 0.9 + i * 0.6; z < h; z += 2.4)
        B.push([x - 0.05, x + r * 2 + 0.05, 0, r * 2 + 0.05, z, z + 0.18, 15, "plate", 1]);
    }
    return B;
  },
});

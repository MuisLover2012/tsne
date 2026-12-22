// ===== what a hit leaves of a ship's bridge =====
// Your runner after their gun has put one shot into her nose (the level runner-boarded, content/ambush.js): the flight console burst open
// (`dashBurst`, made out of the whole one, 04-props), the pilot's seat bent back on its post (`seatTorn`), the equipment rack that hung
// from the ceiling lying on the deck (`rackDown`, js/18zd-taken.js moves it) and the cracks in the glass (`glassStar`, a sheet to stand just inside a
// pane). 32 voxels to a cell, the rack 64, the cracks 128.
{
  // a model made out of another's voxels: change(x, y, z, c) gives each voxel's new colour (255: gone), then `more(k)` adds to it
  const outOf = (name, change, more) => {
    const G = PROP_M[name].grid;
    return model(G.X, G.Y, G.Z, k => {
      for (let z = 0, i = 0; z < G.Z; z++)
        for (let y = 0; y < G.Y; y++)
          for (let x = 0; x < G.X; x++, i++) {
            const c = change(x, y, z, G.g[i], G);
            if (c !== 255) k.box(x, x, y, y, z, z, c);
          }
      if (more) more(k);
    });
  };
  // a cable: from one place to another, hanging by `sag`
  const cable = (k, a, b, sag, c) => {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24,
        p = a.map((v, j) => Math.round(v + (b[j] - v) * t - (j === 2 ? sag * Math.sin(Math.PI * t) : 0)));
      k.box(p[0], p[0], p[1], p[1], p[2], p[2], c);
    }
  };
  // how far a voxel of the console is from the middle of the hole, 1 at its torn edge
  const hole = (x, y, z) =>
    Math.hypot((x - 35) / 15, (y - 9) / 11, (z - 17) / 8.5) + (hsh(x >> 1, z >> 1, 1601 + (y >> 1)) - 0.5) * 0.42;
  PROP_M.dashBurst = outOf(
    "flightdash",
    (x, y, z, c) => {
      if (c === 255) return 255;
      const d = hole(x, y, z);
      if (d < 1) return 255;
      if (d < 1.1) return hsh(x, y, z + 1602) < 0.12 ? 17 : 0; // the edge, here and there still hot
      if (d < 1.45) return hsh(x, y, z + 1603) < 0.6 ? 0 : 15;
      if (c < 16) return hsh(x >> 1, y >> 1, (z >> 1) + 1604) < 0.16 ? 0 : c;
      return z > 13 && y < 6 && hsh(x >> 2, z >> 1, 1605) < 0.07 ? 11 : 15; // dead screens, a pale crack in one
    },
    k => {
      // the plate it threw up, curled back over the lip, and the feeds it tore out
      for (let i = 0; i < 9; i++)
        k.box(24 + i, 25 + i, 14 + (i >> 1), 15 + (i >> 1), 12 + (i % 3), 15 + (i >> 1), i % 3 ? 14 : 0);
      for (let i = 0; i < 8; i++) k.box(40 + i, 41 + i, 11 + (i >> 2), 12 + (i >> 2), 15, 19 - (i >> 1), i % 4 ? 15 : 0);
      cable(k, [30, 9, 10], [27, 17, 4], 2, 3);
      cable(k, [36, 8, 11], [39, 17, 6], 3, 15);
      cable(k, [33, 10, 9], [34, 17, 1], 1, 13);
      cable(k, [41, 7, 12], [46, 17, 9], 4, 4);
    },
  );
  // the seat: bent back on its post and turned a little, the headrest torn open
  PROP_M.seatTorn = (() => {
    const G = PROP_M.pilotseat.grid;
    return model(G.X + 6, G.Y + 12, G.Z, k => {
      for (let z = 0, i = 0; z < G.Z; z++)
        for (let y = 0; y < G.Y; y++)
          for (let x = 0; x < G.X; x++, i++) {
            const c = G.g[i];
            if (c === 255) continue;
            const up = Math.max(0, z - 3),
              X = x + 3 + Math.round(up * 0.12),
              Y = y + 11 - Math.round(up * 0.36), // (its back is at y 0: that way it leans)
              Z = Math.max(0, z - Math.round(up * 0.07));
            k.box(X, X, Y, Y, Z, Z, c >= 16 ? 15 : z > 25 && hsh(x, y, z + 1611) < 0.35 ? 13 : c);
          }
    });
  })();
  // the ceiling's equipment rack: a steel frame with a grille over it, a box and a drum strapped in, its mounts torn out, cables
  PROP_M.rackDown = m64(60, 30, 16, k => {
    for (const y of [2, 25]) k.bev(1, 58, y, y + 2, 1, 5, 14, 1); // the two rails
    for (const x of [1, 18, 38, 56]) k.box(x, x + 2, 2, 27, 2, 4, 15);
    for (let x = 4; x < 56; x += 3) k.box(x, x, 4, 25, 5, 5, 13); // the grille
    for (const y of [9, 17]) k.box(3, 57, y, y, 5, 5, 14);
    k.bev(6, 24, 6, 20, 6, 13, 3, 1); // a box of feeds, its lid sprung
    k.box(7, 23, 20, 21, 9, 14, 14);
    k.box(10, 14, 21, 21, 10, 12, 4);
    k.cylX(13, 9, 4.2, 30, 50, 13); // a filter drum
    for (const x of [33, 46]) k.cylX(13, 9, 4.8, x, x + 1, 15);
    for (const [x, y] of [
      [1, 3],
      [57, 4],
      [2, 26],
      [56, 26],
    ])
      (k.box(x, x + 1, y, y + 1, 5, 12, 14), k.box(x - 1, x + 2, y, y, 12, 13, 15)); // the mounts, bent up
    cable(k, [24, 10, 12], [44, 28, 0], 1, 15);
    cable(k, [16, 6, 12], [2, 0, 0], 1, 3);
    cable(k, [50, 14, 8], [59, 20, 0], 2, 13);
  });
  // cracks run out from where the glass took it, with rings between them near the hole: hair lines (128 voxels to a cell), most of the pane still clear
  PROP_M.glassStar = Object.assign(
    model(
      128,
      2,
      84,
      k => {
        const at = [74, 34],
          dot = (x, z, c) => k.box(Math.round(x), Math.round(x), 0, 0, Math.round(z), Math.round(z), c),
          ways = Array.from({ length: 17 }, (_, i) => (i / 17) * 6.283 + (hsh(i, 1, 1621) - 0.5) * 0.3);
        ways.forEach((w, i) => {
          let a = w,
            [x, z] = at;
          for (let n = 0, len = 16 + hsh(i, 2, 1622) ** 2 * 84; n < len; n++) {
            if (n % 9 === 8) a = w + (hsh(i, n, 1623) - 0.5) * 0.7; // straight for a bit, then a kink
            x += Math.cos(a);
            z += Math.sin(a);
            if (n > 3) dot(x, z, n < 14 ? 11 : n < 40 ? 12 : 13);
          }
        });
        for (const r of [6, 11, 19])
          ways.forEach((w, i) => {
            const v = ways[(i + 1) % 17] + (i === 16 ? 6.283 : 0);
            if (hsh(i, r, 1624) < 0.62)
              for (let n = 0; n <= 12; n++) {
                const [p, q] = [w, v].map(a => [Math.cos(a) * r, Math.sin(a) * r]);
                dot(at[0] + p[0] + ((q[0] - p[0]) * n) / 12, at[1] + p[1] + ((q[1] - p[1]) * n) / 12, r < 9 ? 11 : 13); // (from crack to crack, straight)
              }
          });
        k.box(at[0] - 2, at[0] + 1, 0, 0, at[1] - 1, at[1] + 2, 255);
      },
      128,
    ),
    { noShadow: true, thru: true },
  );
}

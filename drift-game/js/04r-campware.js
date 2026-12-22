// ===== what the raiders' people live in on the floor of their ship: beds in cages of cargo frame, stalls, washing, bundles =====
// All of it low, so you look over it down the hall. Placed by content/levels/their-ship.js.
{
  const CLOTH = [2, 13, 7, 3, 9, 1];
  // a bed in a cage of old cargo frame (1.3 x 0.6 cells), `tiers` of them on top of each other: a mattress, somebody's blanket, a curtain
  // drawn part of the way, their things under it
  const cageBed = (seed, tiers) =>
    model(42, 20, 21 * tiers + 1, k => {
      const R = i => hsh(seed, i, 501);
      for (let t = 0; t < tiers; t++) {
        const z = t * 21,
          q = i => R(i + t * 20),
          c = CLOTH[(q(1) * 6) | 0],
          head = q(2) < 0.5 ? 2 : 31, // which end the pillow lies
          foot = z + 6;
        k.box(1, 40, 1, 18, foot - 2, foot - 1, 15);
        k.box(1, 40, 18, 18, foot - 2, foot, 14);
        k.box(2, 39, 2, 17, foot, foot + 1, 12); // the mattress
        k.bev(head, head + 7, 4, 14, foot + 2, foot + 3, 13, 1);
        if (q(3) < 0.75) {
          // a blanket: thrown back, or over someone's rolled-up clothes, hanging over the edge
          const b0 = head < 9 ? 12 + ((q(4) * 8) | 0) : 3;
          k.bev(b0, b0 + 18, 2, 17, foot + 2, foot + 3, c, 1);
          k.bev(b0 + 3, b0 + 12, 5, 13, foot + 4, foot + 5, c, 2);
          k.box(b0 + 4, b0 + 14, 18, 18, foot - 3 - ((q(5) * 3) | 0), foot + 2, c);
        }
        for (let x = 5; x < 40; x += 6) k.box(x, x, 0, 0, z + 1, z + 20, 15); // the bars at the back
        k.box(0, 41, 0, 0, z + 12, z + 12, 14);
        if (q(6) < 0.7) {
          // the curtain, in folds
          const c2 = CLOTH[(q(7) * 6) | 0],
            w = 8 + q(8) * 14,
            x0 = head < 9 ? 2 : 39 - w;
          for (let x = x0 | 0; x < x0 + w; x++) k.box(x, x, 18 + (x % 3 ? 1 : 0), 18 + (x % 3 ? 1 : 0), foot + 1, z + 19, c2);
        }
        k.box(0, 41, 18, 19, z + 20, z + 21, 14);
        k.box(0, 41, 0, 1, z + 20, z + 21, 14);
        for (const x of [0, 40]) k.box(x, x + 1, 0, 19, z + 20, z + 21, 14);
        if (!t) {
          k.bev(4 + ((q(9) * 6) | 0), 15 + ((q(9) * 6) | 0), 5, 15, 0, 3, [3, 14, 7][(q(10) * 3) | 0], 1);
          if (q(11) < 0.6) k.bev(24, 31, 7, 16, 0, 2, 13, 1);
        } else for (const zz of [z - 10, z - 5, z, z + 5]) k.box(1, 1, 8, 13, zz, zz, 13); // the rungs up
      }
      if (R(40) < 0.6) k.bev(8, 24, 4, 15, 21 * tiers, 21 * tiers, 13, 1);
      for (const x of [0, 40]) for (const y of [0, 18]) k.box(x, x + 1, y, y + 1, 0, 21 * tiers, x ? 14 : 15);
    });
  // bundles of what a family can carry, tied and stacked by the way
  const bundles = seed =>
    model(30, 20, 19, k => {
      for (const [i, [x, y, z, r]] of [
        [7, 9, 5, 6],
        [19, 11, 5.5, 7],
        [26, 6, 3, 4],
        [13, 10, 12, 5.5],
      ].entries()) {
        const c = CLOTH[(hsh(seed, i, 503) * 6) | 0];
        k.ball(x, y, z, r, r * 0.95, r * 0.82, c);
        k.paint(Math.round(x), Math.round(x), 0, 19, 0, 18, (a, b, h) =>
          h > z - r && h <= z + r && Math.abs(b - y) <= r ? 15 : undefined,
        );
        k.ball(x + 0.5, y, z + r * 0.82, 1.4, 1.4, 1.2, 12);
      }
      k.box(1, 28, 2, 18, 0, 0, 14);
    });
  Object.assign(PROP_M, {
    cageBedA: cageBed(3, 1),
    cageBedB: cageBed(8, 1),
    cageBedC: cageBed(21, 1),
    cageTallA: cageBed(5, 2),
    cageTallB: cageBed(13, 2),
    bundlesA: bundles(1),
    bundlesB: bundles(6),
    // washing on a line between two posts, out of the way of the people
    washRack: model(76, 5, 35, k => {
      for (const x of [0, 74]) (k.box(x, x + 1, 2, 3, 0, 34, 15), k.box(x, x + 1, 0, 4, 0, 1, 14));
      for (let x = 2; x < 74; x++)
        k.box(x, x, 2, 2, 33 - Math.round(Math.sin((x / 76) * 3.14) * 2), 33 - Math.round(Math.sin((x / 76) * 3.14) * 2), 13);
      for (let x = 4, i = 0; x < 66; i++) {
        const w = 8 + hsh(i, 1, 505) * 9,
          l = 10 + hsh(i, 2, 505) * 14,
          c = CLOTH[(hsh(i, 3, 505) * 6) | 0],
          e = Math.min(73, x + w);
        for (let q = x | 0; q < e; q++)
          k.box(q, q, 2 + (((q / 3) | 0) & 1), 2 + (((q / 3) | 0) & 1), Math.round(31 - l + (i % 3 ? 0 : (q % 5) / 2)), 31, c);
        if (i % 2) k.paint(x | 0, e | 0, 0, 4, Math.round(33 - l), Math.round(35 - l), 13);
        x = e + 2 + hsh(i, 4, 505) * 4;
      }
    }),
    // a stall made of cargo frame: a counter of planks over crates, a cloth for a roof, a lamp, what little there is to trade
    campStall: model(
      60,
      28,
      40,
      k => {
        for (const x of [0, 58]) for (const y of [0, 26]) k.box(x, x + 1, y, y + 1, 0, 37 + (y ? 0 : 2), 15);
        for (let x = 0; x < 60; x++)
          for (let y = 0; y < 28; y++) {
            const z = 38 - Math.round(Math.sin((x / 59) * 3.14) * 3 + (y / 27) * 1.5);
            k.box(x, x, y, y, z, z, ((x / 7) | 0) % 3 === 1 ? 13 : 2);
            if (y === 27) k.box(x, x, y, y, z - 2 - (((x / 4) | 0) % 2), z, ((x / 7) | 0) % 3 === 1 ? 13 : 2);
          }
        k.box(2, 57, 13, 26, 12, 13, 3);
        k.box(2, 57, 13, 13, 0, 13, 15);
        for (const [x, w, c] of [
          [3, 15, 14],
          [21, 14, 3],
          [38, 18, 7],
        ]) {
          k.bev(x, x + w, 14, 25, 0, 11, c, 1);
          k.box(x + 2, x + w - 2, 26, 26, 4, 4, 0);
        }
        k.cyl(8, 19, 3.4, 14, 18, 13); // pots, a coil of wire, folded cloth, tins
        k.cyl(16, 21, 2.6, 14, 16, 12);
        k.ring(26, 20, 2, 4.2, 14, 16, 3);
        k.bev(33, 41, 16, 23, 14, 16, 9, 1);
        k.bev(34, 40, 17, 22, 17, 18, 13, 1);
        for (let i = 0; i < 4; i++) k.cyl(46 + i * 3, 18 + (i % 2) * 4, 1.3, 14, 17, i % 2 ? 12 : 1);
        k.box(1, 58, 1, 1, 22, 22, 15); // hanging at the back
        for (const [x, l, c] of [
          [6, 9, 7],
          [17, 12, 13],
          [28, 7, 3],
          [40, 11, 9],
          [50, 8, 13],
        ])
          k.box(x, x + 6, 1, 2, 22 - l, 21, c);
        k.box(30, 30, 14, 14, 30, 34, 0);
        k.bev(28, 32, 12, 16, 27, 30, 20, 1);
      },
      32,
      true,
    ),
  });
  for (const m of ["cageBedA", "cageBedB", "cageBedC", "cageTallA", "cageTallB", "bundlesA", "bundlesB", "washRack", "campStall"])
    PROP_M[m].far = 1.1;
}

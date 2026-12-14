// ===== the ships moored at the Holdfast's docks: three big old hulls seen broadside through the dock's glass =====
// Kinds for a level's `view` (13q-window, VIEW_HULLS): `freighter` (a long box hull with a deck of containers and a bridge
// tower), `liner` (stacked decks of lit ports for the unseated, a mast), `tanker` (four drums on a keel). Each has a lit
// docking collar amidships on both sides (where the berth's airlock meets it) and work lamps over it. x forward, y left, z up.
// They are built long and then made stubby (TALL), so they stand high behind the glass.
{
  // a lit port two pixels square on both sides of the hull, at half-width w
  const port = (K, x, w, z, c = 28) => {
    for (const s of [-1, 1]) for (const [dx, dz] of [[0, 0], [0.14, 0], [0, 0.14], [0.14, 0.14]]) K.Lt.push([x + dx, s * w, z + dz, c, 0]); // prettier-ignore
  };
  // a row of ports from x0 to x1, some dark (the power is rationed), a few amber
  const ports = (K, x0, x1, w, z, gap = 0.9) => {
    for (let x = x0; x <= x1; x += gap) if (K.rnd() < 0.7) port(K, x, w + 0.03, z, K.rnd() < 0.2 ? 20 : 28);
  };
  // the docking collar amidships, both sides: a stub tube, its lit ring, two work lamps over it
  const dock = (K, w, z = 0) => {
    for (const s of [-1, 1]) {
      const y0 = s > 0 ? w : -w - 1.6;
      K.box(-1.1, 1.1, y0, y0 + 1.6, z - 1.1, z + 1.1, 13);
      K.box(-0.7, 0.7, s > 0 ? w + 1.6 : -w - 1.9, s > 0 ? w + 1.9 : -w - 1.6, z - 0.7, z + 0.7, 0);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        K.Lt.push([Math.cos(a) * 0.95, s * (w + 1.92), z + Math.sin(a) * 0.95, 20, 0]);
      }
      for (const x of [-2.2, 2.2]) (port(K, x, w + 0.05, z + 1.7, 28), K.Lt.push([x, s * (w + 0.05), z + 1.9, 28, 1]));
    }
  };
  // make the finished hull shorter for its height (k < 1): a view sizes a hull by its length, so this makes it stand taller
  const stubby = (K, k) => {
    for (const b of K.B) ((b[0] *= k), (b[1] *= k));
    for (const l of K.Lt) l[0] *= k;
  };
  const TALL = 0.55;
  Object.assign(VIEW_HULLS, {
    freighter(K) {
      K.block(-15, 10, -2.4, 2.4, -2.2, 1.6, 10, 14); // the hold
      K.box(-15, 10, -2.5, 2.5, -0.5, -0.2, 15); // a rubbing strake
      K.box(-15, 10, -2.45, 2.45, 1.3, 1.6, 13);
      for (let x = -14; x < 4.5; x += 2.1)
        for (const y of [-2.2, -0.7, 0.8])
          for (let z = 1.6, n = (K.rnd() * 3) | 0; n > 0; n--, z += 1.25)
            K.box(
              x,
              x + 1.95,
              y,
              y + 1.4,
              z,
              z + 1.2,
              K.rnd() < 0.2 ? 3 : K.rnd() < 0.2 ? 7 : K.rnd() < 0.3 ? 4 : K.rnd() < 0.5 ? 13 : 14,
            );
      K.block(5, 10, -2.2, 2.2, 1.6, 5.2, 5, 13); // the bridge tower
      K.box(4.6, 10.4, -2.3, 2.3, 4.3, 4.5, 15);
      ports(K, 5.4, 9.6, 2.3, 4.7, 0.5);
      ports(K, 5.4, 9.6, 2.2, 3.4, 0.8);
      ports(K, 5.4, 9.6, 2.2, 2.4, 0.8);
      K.block(10, 15.5, -1.7, 1.7, -1.6, 0.9, 4, 14); // the bow
      K.box(15.5, 17, -0.9, 0.9, -1, 0.2, 15);
      K.box(7.4, 7.6, -0.1, 0.1, 5.2, 8.4, 13); // a mast
      K.box(6.6, 8.4, -0.08, 0.08, 7.2, 7.35, 13);
      ports(K, -14, 4, 2.4, 0.4, 1.6);
      K.engines(-15, 2);
      dock(K, 2.4, -1);
      K.nav(7.5, 0, 8.45);
      K.nav(17, 0, 0.2);
      K.nav(-17.4, 0, 2);
      stubby(K, TALL);
    },
    liner(K) {
      let w = 2.6,
        z = -2.4,
        a = -15,
        b = 15;
      for (let k = 0; k < 5; k++) {
        const h = k ? 1.3 : 2.2;
        K.block(a, b, -w, w, z, z + h, 7, k % 2 ? 13 : 14);
        K.box(a, b, -w - 0.06, w + 0.06, z + h - 0.12, z + h, 15);
        for (let r = k ? 0.45 : 1.2; r < h - 0.3; r += 0.6) ports(K, a + 0.5, b - 0.5, w, z + r, 0.62);
        z += h;
        a += 1.2 + K.rnd() * 1.6;
        b -= 2 + K.rnd() * 2.2;
        w *= 0.86;
      }
      K.box(a + 2, a + 2.2, -0.1, 0.1, z, z + 3.4, 13);
      K.box(a + 4, a + 5.2, -0.5, 0.5, z, z + 1.4, 15); // a stack
      K.block(15, 17.5, -1.6, 1.6, -1.8, -0.2, 3, 15);
      K.engines(-15, 2.1);
      dock(K, 2.6, -1);
      K.nav(a + 2.1, 0, z + 3.45);
      K.nav(17.5, 0, -0.2);
      K.nav(-17.4, 0, 2.1);
      stubby(K, TALL);
    },
    tanker(K) {
      K.box(-15, 15, -0.7, 0.7, -2.4, -1.4, 15); // the keel
      for (let i = 0; i < 4; i++) {
        const x = -13.5 + i * 5.6;
        K.tube(x, x + 4.9, 2.3, i % 2 ? 13 : 14);
        K.box(x + 2.2, x + 2.7, -2.45, 2.45, -2.45, 2.45, 15); // a hoop
        K.box(x + 0.3, x + 4.6, -0.3, 0.3, 2.3, 2.6, 15); // the catwalk over it
        if (K.rnd() < 0.5) K.box(x + 1, x + 1.8, -2.36, 2.36, 0.2, 0.9, 3); // an old rust band
        port(K, x + 0.4, 0.3, 2.75, 20);
        port(K, x + 4.4, 0.3, 2.75, 20);
      }
      K.block(9.5, 15, -1.9, 1.9, -1.4, 4.2, 5, 13); // the deckhouse forward
      ports(K, 10, 14.6, 1.9, 3.5, 0.5);
      ports(K, 10, 14.6, 1.9, 2.5, 0.8);
      K.box(15, 17, -1, 1, -1.2, 0.4, 14);
      K.box(12, 12.2, -0.1, 0.1, 4.2, 7, 13);
      K.engines(-15, 1.9);
      dock(K, 2.3, -1);
      K.nav(12.1, 0, 7.05);
      K.nav(17, 0, 0.4);
      K.nav(-17.4, 0, 1.9);
      stubby(K, TALL);
    },
  });
}

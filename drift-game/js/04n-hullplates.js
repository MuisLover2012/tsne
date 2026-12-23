// ===== the open deck of the raiders' big ship (content/levels/their-deck.js): its plates, its lamps, its cargo and gear =====
// Its floor is one field of big dark plates (FLOOR_TEX.hullP and its kin, laid by the place: `lay`), worn where cargo has been dragged
// over it. What stands on it is boxes of the yard (13w-yardkit: cargo, cradle, towerfoot) and the voxel fittings here.
{
  const N = 4, // cells to a plate along the ship
    M = 2; // and across it
  // one cell of the field: its place in the plate (i along, j across), and which of a few plates it is
  const field = (i, j, k) => (x, y) => {
    const u = i * 32 + x,
      v = j * 32 + y,
      U = N * 32,
      V = M * 32,
      e = Math.min(u, U - 1 - u, v, V - 1 - v),
      soft = (vnz(u / 11, v / 11, 1401 + k, 24) - 0.5) * 0.35 + (vnz(u / 34, v / 3.5, 1411 + k, 40) - 0.5) * 0.3; // (drawn out along the ship)
    if (e === 0) return [0, 0.35]; // the gap between two plates
    if (e === 1) return [14, v < 3 || u < 3 ? 0.25 : 0.75]; // its worn lip
    // bolts along the edges
    if (e >= 4 && e <= 5 && ((v < 8 || v > V - 9 ? u : v) + 6) % 16 < 2) return [e === 4 ? 13 : 0, 0.6];
    // a socket to lash cargo to: a dark cup with a bar over it, one in each plate of the first two kinds
    const cu = u - U / 2,
      cv = v - V / 2,
      cup = Math.hypot(cu, cv);
    if (k < 2 && cup < 6) return cup > 4.6 ? [13, 0.7] : Math.abs(cv) < 1 ? [13, 0.35] : [0, 0.3];
    return [15, 0.05 + soft + (k === 2 ? 0.22 : 0)];
  };
  // paint worn over the plates: `on(u, v)` in cells of the whole deck says how much of the colour is left there
  const painted = (base, col, sh, share, k) => (x, y) => {
    const b = base(x, y);
    if (b[0] === 0) return b;
    const w = vnz(x / 5 + k * 7, y / 5, 1421 + k, 6) + (vnz(x / 2 + k, y / 2, 1431 + k, 16) - 0.5) * 0.5;
    return w < share ? [col, sh + b[1] * 0.5 + (vnz(x / 9, y / 9, 1441, 4) - 0.5) * 0.3] : b;
  };
  let own = 1500; // (a grain of their own, so every texture made after them keeps its look)
  const tile = fn => mk(fn, { wear: 0, grain: 0.05, seed: own++ }),
    lay = make => {
      const out = [];
      for (let k = 0; k < 3; k++) for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) out.push(tile(make(i, j, k)));
      // which one lies at a cell: its place in its plate, every other row of plates shifted by half a plate
      out.lay = (x, y) => {
        const row = Math.floor(y / M),
          sx = x + (row & 1) * 2,
          k = (hsh(Math.floor(sx / N), row, 1451) * 3) | 0;
        return k * N * M + (y % M) * N + (sx % N);
      };
      return out;
    };
  FLOOR_TEX.hullP = lay(field);
  FLOOR_TEX.hullR = lay((i, j, k) => painted(field(i, j, k), 2, 0.75, 0.62, i + k * 3)); // the red bands across it
  // the edge of the middle way: a worn yellow line along the north side of the cell, and one along the south side
  const edge = (i, j, k, y0) => (x, y) => {
    const b = field(i, j, k)(x, y);
    return y >= y0 && y < y0 + 5 && b[0] !== 0 && vnz(x / 4 + i * 8, y / 3, 1461 + k, 8) < 0.6 ? [4, 1.15 + b[1] * 0.4] : b;
  };
  FLOOR_TEX.hullN = lay((i, j, k) => edge(i, j, k, 3));
  FLOOR_TEX.hullS = lay((i, j, k) => edge(i, j, k, 24));
  const plate = { name: "hull plate", key: "clank", carry: 1 };
  Object.assign(FLOORS, { hullP: plate, hullR: plate, hullN: plate, hullS: plate });
}
// the fittings: 32 voxels to a cell
Object.assign(PROP_M, {
  // a deck lamp on a bent post: a caged amber lens, its cable lashed to the foot. The light is the level's
  hullLamp: Object.assign(
    model(12, 12, 46, k => {
      k.box(2, 9, 2, 9, 0, 1, 15);
      for (const x of [2, 9]) for (const y of [2, 9]) k.box(x, x, y, y, 2, 2, 13);
      k.box(5, 6, 5, 6, 2, 38, 14);
      k.box(4, 7, 4, 7, 12, 13, 4);
      k.box(4, 7, 4, 7, 26, 27, 15);
      k.box(3, 8, 3, 8, 38, 39, 15);
      k.box(4, 7, 4, 7, 40, 43, 20);
      for (const x of [3, 8]) for (const y of [3, 8]) k.box(x, x, y, y, 40, 43, 15);
      k.box(3, 8, 3, 8, 44, 45, 15);
    }),
    { noShadow: true },
  ),
});

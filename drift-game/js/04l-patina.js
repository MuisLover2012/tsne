// ===== patina: wear laid over every wall and floor by where it is in the level, not by its texture =====
// Textures repeat every cell; these two layers don't line up with them, so no two metres of a corridor look the same and a
// surface right in front of you still has something to see. Both are shade offsets in 1/16ths of a step (as a texture's s):
// PATINA.wall and PATINA.floor cover 8 x 8 cells at 32 points a cell (soft blotches, run-off, tracks), PATINA.fine covers one
// cell at 256 points a cell (grain, scratches, pits), faded in only close by. Read by drawWalls, drawFloors and planeSpan
// (13-walkview). Up close they also read a texture's shading a little off its spot, a fixed pattern on the screen (PJX, PJY),
// so the edges of its texels break up instead of standing there as blocks. Painted once when the game loads; every layer wraps at its edges
const PATINA = {
    k: 1.5, // how strong the wide layers are (0: off)
    kf: 1.2, // how strong the fine layer is up close (0: off)
    near: 0.4, // the fine layer starts on a wall a storey of which fills this share of the screen's height...
    full: 1, // ...and is at its strongest from this much
    floor: 2.4, // the fine layer starts on a floor this many cells away
    wall: new Int8Array(65536),
    flat: new Int8Array(65536),
    fine: new Int8Array(65536),
  },
  PJX = BAY.map(v => v - 0.47),
  PJY = BAY.map((_, i) => BAY[(i * 7 + 3) & 15] - 0.47);
{
  // put d on a layer at (x, y), wrapped, within what an Int8 holds
  const add = (m, x, y, d) => {
    const i = ((y & 255) << 8) | (x & 255);
    m[i] = Math.max(-60, Math.min(60, m[i] + d));
  };
  const rough = (x, y, s, k) => vnz(x / s, y / s, k, 256 / s) - 0.5; // smooth noise that wraps, -0.5..0.5
  const { wall, flat, fine } = PATINA;
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const i = (y << 8) | x,
        broad = rough(x, y, 64, 4101) * 5 + rough(x, y, 32, 4102) * 4 + rough(x, y, 8, 4103) * 1.6;
      wall[i] = broad + (rough(x, y, 16, 4104) > 0.24 ? 1.5 : 0);
      flat[i] = broad * 1.1 + Math.max(0, rough(x, y, 32, 4105) - 0.14) * 16;
      fine[i] = rough(x, y, 4, 4111) * 3 + rough(x, y, 16, 4112) * 2.4 + (hsh(x >> 1, y >> 1, 4113) - 0.5) * 2.2;
    }
  // run-off down the walls (wall's y goes up): each starts at a seam and thins out below it, some with a paler salt edge
  for (let n = 0; n < 34; n++) {
    const x0 = hsh(n, 1, 4120) * 256,
      top = Math.round(hsh(n, 2, 4120) * 7) * 32 + 30,
      len = 14 + hsh(n, 3, 4120) * 50,
      w = 0.8 + hsh(n, 4, 4120) * 2.6,
      deep = 2.5 + hsh(n, 5, 4120) * 4.5;
    for (let k = 0; k < len; k++) {
      const q = 1 - k / len,
        cx = x0 + rough(k, n * 8, 16, 4121) * 5;
      for (let dx = -4; dx <= 4; dx++) {
        const e = Math.abs(cx + dx - Math.round(cx + dx) + dx) / (w * (0.45 + 0.55 * q));
        if (e < 1) add(wall, Math.round(cx + dx), Math.round(top - k), deep * q * (1 - e * e));
        else if (e < 1.7 && n % 3 === 0) add(wall, Math.round(cx + dx), Math.round(top - k), -1.6 * q);
      }
    }
  }
  // scuffs along the walls at trolley and shoulder height, and wheel tracks on the floors
  for (let n = 0; n < 26; n++) {
    const y0 = Math.round(hsh(n, 1, 4130) * 256),
      x0 = hsh(n, 2, 4130) * 256,
      L = 10 + hsh(n, 3, 4130) * 40;
    for (let k = 0; k < L; k++) {
      const q = Math.min(1, k / 8, (L - k) / 8); // each fades in and out
      add(wall, x0 + k, y0 + ((k * (hsh(n, 4, 4130) - 0.5) * 0.12) | 0), -1.8 * q);
      add(wall, x0 + k, y0 - 1, 1.6 * q);
    }
  }
  for (let n = 0; n < 12; n++) {
    let x = hsh(n, 1, 4140) * 256,
      y = hsh(n, 2, 4140) * 256,
      a = hsh(n, 3, 4140) * Math.PI * 2;
    for (let k = 0; k < 170; k++) {
      a += (hsh(k >> 3, n, 4141) - 0.5) * 0.06;
      x += Math.cos(a);
      y += Math.sin(a);
      const f = 2.4 * Math.min(1, k / 20, (170 - k) / 20);
      for (const o of [-5, -4, 4, 5]) add(flat, Math.round(x - Math.sin(a) * o), Math.round(y + Math.cos(a) * o), f);
    }
  }
  // up close: long hair scratches (a dark cut with a bright lip) and pits
  for (let n = 0; n < 46; n++) {
    let x = hsh(n, 1, 4150) * 256,
      y = hsh(n, 2, 4150) * 256;
    const a = (hsh(n, 3, 4150) - 0.5) * 1.1 + (n % 4 ? 0 : 1.5),
      L = 12 + hsh(n, 4, 4150) * 70,
      f = 2.5 + hsh(n, 5, 4150) * 4;
    for (let k = 0; k < L; k++) {
      const q = Math.min(1, k / 6, (L - k) / 6);
      add(fine, Math.round(x), Math.round(y), f * q);
      add(fine, Math.round(x), Math.round(y) - 1, -f * 0.7 * q);
      x += Math.cos(a);
      y += Math.sin(a);
    }
  }
  for (let n = 0; n < 90; n++) {
    const x = (hsh(n, 1, 4160) * 256) | 0,
      y = (hsh(n, 2, 4160) * 256) | 0,
      r = 0.8 + hsh(n, 3, 4160) * 2.2;
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy) / r;
        if (d < 1) add(fine, x + dx, y + dy, 6 * (1 - d * 0.5));
        else if (d < 1.5 && dy < 0) add(fine, x + dx, y + dy, -4);
      }
  }
}

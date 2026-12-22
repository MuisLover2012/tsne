// ===== your runner from the inside: her hull's shoulders and ribs, the roof, the glass bubble, the hatch (content/levels/runner.js) =====
// The level's walls stop at the height of the bridge deck (its `high`): from there up she is made here, of the same numbers as her
// outside (content/ships/runner-near.js, moved by RUNNER_GEO.shift), so the ribs, the hoops of the canopy and the hatch stand inside where
// they stand outside. Everything is a list of the yard's boxes (13v): [x0, x1, y0, y1, z0, z1, colour, look, cells to a repeat].
Object.assign(YARD_KIT, {
  // the hull round the decks: the shoulders over the walls, the roof beside the spine and the trunk under it, and the frame of the glass
  runnerHull() {
    const G = RUNNER_GEO,
      [gx0, gx1] = G.glass.x,
      [gy0, gy1] = G.glass.y,
      B = [];
    for (const [a, b, c, d] of [
      [4.9, 5.02, 4.9, 5.42],
      [7.98, 8.1, 7.58, 8.1],
    ]) {
      B.push([7.9, gx1, a, b, 1.95, G.roof, 14, "plate", 1.4]); // the side over the wall
      B.push([7.9, gx1, c, d, G.roof, G.roof + 0.06, 14, "plate", 1.4]); // the roof beside the spine
    }
    for (const [a, b] of [
      [5.36, 5.42],
      [7.58, 7.64],
    ])
      B.push([7.9, gx0 - 0.24, a, b, G.roof, G.spine + 0.06, 15, "plate", 1.4]); // the trunk's sides
    B.push([7.9, 8.02, 4.9, 8.1, 1.95, G.spine + 0.06, 14, "plate", 1.4]); // the stern
    B.push([gx0 - 0.24, gx0, 5.36, 7.64, G.spine, 3.08, 14, "plate", 1.4]); // the trunk ends at the bubble's first hoop
    // the bubble: a sill under the glass, hoops, the bar along its top
    for (const [a, b] of [
      [5.36, 5.45],
      [7.55, 7.64],
    ]) {
      B.push([21, gx1, a, b, 1.98, G.glass.z[0], 14, "plate", 1]);
      for (const x of [19.76, 22.28, 24.3]) B.push([x, x + 0.14, a, b, G.glass.z[0], 3.08, 14]);
    }
    for (const x of [19.76, 22.28, 24.3]) B.push([x, x + 0.14, 5.36, 7.64, 3.04, 3.12, 13]);
    B.push([20, 24.4, 6.45, 6.55, 3.06, 3.12, 14]);
    B.push([24, gx1, 5.36, 7.64, 1.9, 2.02, 15, "plate", 1], [gx1 - 0.1, gx1, 5.36, 7.64, 1.98, G.glass.z[0], 14, "plate", 1]); // before the dash
    return B;
  },
});

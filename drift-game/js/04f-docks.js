// ===== the docks' own wall looks (content/levels/docks.js): the glass wall, an airlock collar, a bridge's girder side =====
// Tile keys as in content/README.md: `f` the dock's glass (clear texels show the level's view, 13q-window), `a` an airlock
// collar (a berth's hatch under a lit boarding bar), `j` the lattice girder under a gangway bridge and `y` the gulf's plated side (`faces` looks).
{
  const post = x => (x <= 1 || x >= 30 ? [x === 0 || x === 31 ? 0 : 15, x === 1 || x === 30 ? -0.15 : 0.2] : null);
  // the glass wall: a pane a cell wide between steel posts over a low sill; above the first storey only a thin transom a cell
  WTEX.f = Object.assign(
    mk(
      (x, y) => (y >= 27 ? [y === 27 ? 13 : 15, y === 27 ? -0.2 : 0.1 + (y - 27) * 0.04] : y === 26 ? [0, 0.2] : post(x) || 255),
      { wear: 0 },
    ),
    { up: mk((x, y) => (y >= 30 ? [15, y === 30 ? -0.1 : 0.2] : post(x) || 255), { wear: 0 }) },
  );
  // an airlock collar: a heavy hatch leaf with a small dark port and a hazard sill, under an amber bar (lit: boarding); above
  // it the glass wall goes on
  const hatch = (x, y) => {
    if (y <= 4) return x >= 2 && x <= 29 && y >= 1 && y <= 3 ? [20, 0] : [0, 0]; // the boarding bar
    if (x === 0 || x === 31) return [0, 0];
    if (x <= 2 || x >= 29) return [13, 0.3]; // the frame
    if (y >= 26) return ((x + y) >> 2) & 1 ? [4, 0] : [0, 0]; // the hazard sill
    if (x >= 12 && x <= 19 && y >= 9 && y <= 14) return x === 12 || x === 19 || y === 9 || y === 14 ? [13, 0.2] : [0, 0.3]; // the port
    if (x === 15 || x === 16) return [0, 0.1]; // the seam between its two leaves
    if (y % 7 === 6) return [0, 0.1];
    if (y % 7 === 0) return [13, 0.25];
    return [14, 0.1 + (y / 31) * 0.15];
  };
  WTEX.a = Object.assign(mk(hatch, { wear: 0, grain: 0.06, flat: true }), { up: WTEX.f.up });
  // a bridge's side: a lattice girder, a chord along the top of every panel, posts at the cell edges and two braces crossing;
  // between them it is black (the dark under the bridge)
  const girder = (x, y) => {
    if (y <= 2) return [13, y === 0 ? -0.1 : 0.25];
    if (x <= 1 || x >= 30) return [14, 0.2];
    if (Math.abs(x - y) <= 1 || Math.abs(31 - x - y) <= 1) return [14, 0.35];
    return [0, 1.2];
  };
  WTEX.j = mk(girder, { wear: 0, grain: 0.04, flat: true });
  WTEX.j.up = WTEX.j;
  // the gulf's side under the quay and the berth heads: plate between ribs, a fender rail across it, a small amber marker
  // lamp on every rib (lit: a row of them at each level shows how deep the trench is)
  const trench = (x, y) => {
    if (x <= 1 || x >= 30) return x >= 30 && y >= 5 && y <= 6 ? [20, 0] : [13, 0.3];
    if (y >= 13 && y <= 16) return [14, y === 13 ? 0 : 0.3];
    if (y === 0 || y === 31) return [0, 0.4];
    return [14, 0.5];
  };
  WTEX.y = mk(trench, { wear: 0.3, grain: 0.05, flat: true });
  WTEX.y.up = WTEX.y;
}

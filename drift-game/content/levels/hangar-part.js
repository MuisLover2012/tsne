// ===== The launch hangar of the raiders' ship: one piece of set for every level it stands in (js/13wb-hangar.js builds and draws it) =====
// `hangarPart(ox, oy, oz)` gives the hall as level data with its north-west corner at cell (ox, oy) and its floor at oz (0): 30 cells long (x), 22 wide (y), 13 high.
// You come in at the middle of its west side, through a gate 3 cells wide at x = ox - 1, y = oy + 9..11; its whole east side is the mouth
// on space, x = ox + 30. `way` is where you stand just inside the gate.
//
// To put it in a level, build the level as usual and send it through `withHangar(level, ox, oy, oz)` (`addLevel(withHangar({ ... }, ox, oy))`): that adds everything to the level's own lists.
// The corridor must reach the gate's three cells from the west (x = ox - 2); keep the cells round the hall solid, and the level at least ox + 32 wide and
// oy + 23 high. The gate opens by itself when you come near; `hangarShut: true` on the level holds it down. The space outside, the Concord and the
// battle come with it (level key `open`, js/17yb-open.js): it shows through any other cell with the tile `Z` too, and through `glass`.
//
//   <- x = ox - 1                                                       the mouth: x = ox + 30 ->
//   ################################################################
//   #  walkway one storey up, the control cabin, a ladder          D    D the half door that stuck
//   #   |                 |                                        D
//   G...........................[=== the launch on her rails ==]>   .    G the gate
//   G                                      h                        .    h where you lay your hand on her hatch
//   #   |                 |            |                            .    | posts with straps
//   #  lockers, crates, drums, a bench                             #
//   ################################################################
function hangarPart(ox, oy, oz = 0) {
  const AMBER = [255, 172, 92],
    COLD = [190, 212, 255],
    RED = [255, 58, 44],
    E = 0,
    S = Math.PI / 2,
    W = Math.PI,
    N = -Math.PI / 2,
    { long: L, wide: D, high: H, gate: G, mouth: M, boat: Bt } = HANGAR,
    props = [],
    lamps = [],
    nowalk = [],
    mouth = [],
    put = (m, x, y, fa = 0, z = 0) => props.push([m, ox + x, oy + y, fa, z]),
    lamp = (x, y, z, c, i, r, more) => lamps.push({ x: ox + x, y: oy + y, z, r, i, c, hang: true, cone: false, ...more }),
    shut = (x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) nowalk.push([ox + x, oy + y]);
    };
  // the red of the alarm over the gate and along the ribs; the cold tubes under the roof (`fl: "hangar"`, one after another, js/18zh-adrift.js)
  lamp(1, 10.5, 4.6, RED, 1.3, 7, { fl: "hangar", seed: 0 });
  for (const [x, y] of [[7.5, 20.4], [17.5, 1.7], [17.5, 20.4], [27, 20]]) lamp(x, y, 3.4, RED, 0.9, 6.5, { fl: "hangar", seed: 5 }); // prettier-ignore
  lamp(2.5, 11, 10.4, COLD, 2, 15, { fl: "hangar", seed: 1 });
  lamp(7.5, 11, 10.4, COLD, 2.2, 16, { fl: "hangar", seed: 2 });
  lamp(17.5, 11, 10.4, COLD, 2.2, 16, { fl: "hangar", seed: 4 });
  for (const x of [6, 14, 22]) lamp(x, 1, 3.9, AMBER, 1.5, 5.5, { fl: "hangar", seed: 6 }); // under the north walkway
  // the work lamps round the launch, the cabin's panes, a rest of warm light by the lockers
  put("b4Floodlamp", 13.6, 14.4, -0.7);
  lamp(14.8, 13.4, 1.9, AMBER, 2.6, 9, { fl: "hangar", seed: 6 });
  put("b4Floodlamp", 23.6, 14.6, -2.4);
  lamp(22.4, 13.3, 1.9, AMBER, 2.3, 8, { fl: "hangar", seed: 6 });
  put("b4Floodlamp", 10.4, 7.6, 0.6);
  lamp(11.6, 8.6, 2.1, AMBER, 2.4, 9, { fl: "hangar", seed: 6 }); // (on her stern: the first you see as the gate goes up)
  lamp(12.5, 3.2, 8, AMBER, 1.5, 6.5, { fl: "hangar", seed: 6 });
  lamp(3.4, 19.8, 1.5, AMBER, 1.6, 5, { fl: "hangar", seed: 6 });
  lamp(Bt[0], Bt[1] + 1.9, 2.1, AMBER, 1.3, 3.4, { fl: "boat", seed: 1 }); // over her hatch
  lamp(28, 13.5, 5, COLD, 1.4, 13, { fl: "curtain", seed: 1 }); // the old light in the mouth
  // what stands about: lockers and a bench by the gate, crates and drums along the south wall, hoses and a cart at the launch
  for (const [i, x] of [1.2, 1.46, 1.72, 2.24, 2.5].entries()) put(i % 3 === 1 ? "lockerB" : "locker", x, 21.55, N);
  for (const [m, x, y, a, z] of [
    ["workbench", 4.4, 21.45, N],
    ["caseSeat", 3.2, 20.1, 0.1],
    ["cargoBox", 9.6, 21, 0.1],
    ["cargoBox", 10.4, 20.9, 0],
    ["cargoBox", 9.9, 20.95, 0.2, 0.66],
    ["cargoBox", 14.8, 20.6, 0.3],
    ["crateStack", 11.6, 20.6, 0.4],
    ["dockDrum", 16.2, 20.4, 1.1],
    ["barrel", 15.9, 21.2, 0],
    ["barrel", 20.2, 21, 0],
    ["barrel", 20.7, 21.3, 0],
    ["cargoRack", 22.6, 21.4, N],
    ["cargoRackB", 24, 21.4, N],
    ["trolley", 13.4, 12.9, 0.2],
    ["b4Hose", 16.4, 13.2, 0.4],
    ["b4Hose", 22.6, 8.2, 2.2],
    ["trolley", 25.4, 17.4, 1.2],
    ["crate", 3.3, 7.2, 0.2],
    ["crateM", 2.6, 6.2, 0],
    ["cargoBox", 9, 3, 0.1],
    ["cargoBox", 9.8, 3.1, 0.25],
    ["dockDrum", 14.6, 2.6, 0.3],
    ["generator", 21.4, 2.6, S],
    ["scrapHeap", 24.8, 3.4, 0.6],
    ["cargoBox", 26.6, 3.2, 0.15],
    ["dockPool", 8.6, 13.4, 0.3],
    ["dockPool", 21, 16.8, -0.4],
  ])
    put(m, x, y, a, z);
  // where the launch, the stuck door and the mouth's posts stand, nobody walks; the three cells in the mouth's own line
  shut(15, 9, 22, 11);
  shut(28, 0, 29, 5);
  shut(28, 20, 29, 21);
  for (let y = 0; y < D; y++) mouth.push([ox + L, oy + y]);
  const doors = [];
  for (let y = G[0]; y < G[1]; y++) doors.push([ox - 1, oy + y]);
  return {
    rects: [[ox, oy, ox + L - 1, oy + D - 1]],
    doors,
    props,
    lamps,
    grime: [
      { k: "scorch", at: [ox + 25.5, oy + 10.5], s: 2.4 },
      { k: "scorch", at: [ox + 12.6, oy + 10.4], s: 1.5 },
      { k: "stain", at: [ox + 17, oy + 14.6], s: 1.6 },
      { k: "stain", at: [ox + 6.4, oy + 18], s: 1.4 },
    ],
    heights: [
      [ox, oy, ox + L - 1, oy + D - 1, oz + H],
      [ox - 1, oy + G[0], ox - 1, oy + G[1] - 1, oz + G[2]],
    ],
    holds: doors.map(d => [...d, 0]),
    way: [ox + 1.6, oy + 10.5],
    // beyond what every level has: its gate is drawn with the hall, its mouth is a hole, its boxes and where it stands
    bareDoors: doors,
    nowalk,
    tiles: { Z: mouth },
    yard: hangarYard([ox, oy, oz]),
    hangar: [ox, oy, oz],
    open: { at: [ox, oy, oz] },
  };
}
// a level with the hangar added to it at cell (ox, oy), its floor at oz: every list of the hall's goes on the end of the level's own
function withHangar(level, ox, oy, oz = 0) {
  const H = hangarPart(ox, oy, oz),
    out = { ...level, hangar: H.hangar, open: { ...H.open, ...level.open } };
  for (const k of ["rects", "doors", "props", "lamps", "grime", "holds", "bareDoors", "nowalk"])
    out[k] = [...(level[k] || []), ...H[k]];
  out.ceils = [...(level.ceils || []), ...H.heights];
  out.tiles = { ...level.tiles, Z: [...((level.tiles || {}).Z || []), ...H.tiles.Z] };
  out.yard = { ...level.yard, models: [...((level.yard || {}).models || []), ...H.yard] };
  return out;
}

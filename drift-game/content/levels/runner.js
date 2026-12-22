// ===== Level: inside your runner, Runner Seven, a courier's ship: the same ship you see from outside =====
// Her outside to stand next to is content/ships/runner-near.js; this is that hull from within, cell for cell (inside x = outside x - 7,
// inside y = outside y - 10, inside z = outside z - 1.96, the sill of her side hatch). Bow to the east. The hull is a box 3.1 wide and
// 2.34 high (z), its roof a trunk to 2.86 along the middle (the spine on her back); the glass bubble stands on that roof, from z 2.36
// to 3.06, so the bridge deck is two cells up: you sit with your head in the bubble and look out over her nose.
//
//   y 4            [K]                                              K the lock (outer hatch at y 4.44, outside's yellow leaf)
//   y 5   d d d D   h  h  h  h  h   u  u  u  u   B  B  B            D its inner door, a door cell
//   y 6   d d d .   h  h  h  h  h   u  u  u  u   B  B  B )          d the drive room, h the hold where you live, u under the bridge
//   y 7   d d d .   h  h  h  h  h   /  /  /  /   B  B  B            / the stair, four cells of it up 2.0, B the bridge
//   x     8 9 10 11 12 13 14 15 16  17 18 19 20  21 22 23
//
// `RUNNER_GEO` holds these numbers for the ones that build on them (js/13wd-runnerkit.js draws ribs, roof, bubble and hatch; the boarded
// and berthed copies are in content/ambush.js). You walk here after standing up from the helm (js/17f-cabin.js). `spots` names the
// places scenes aim at. Only data lives here; the format is in content/README.md.
const RUNNER_GEO = {
  w: 27,
  h: 12,
  up: 2, // the bridge's floor
  stair: { x: 17, y: 7, n: 4, step: 0.4 }, // cells x..x+n-1 of row y, each this much higher than the one before
  roof: 2.34,
  spine: 2.86,
  glass: { x: [20, 25.2], y: [5.45, 7.55], z: [2.36, 3.06] },
  lock: { x: 11, y: 4, hull: 4.44, h: 1.14 },
  shift: [7, 10, 1.96], // inside + shift = outside (content/ships/runner-near.js)
};
(() => {
  const NIGHT = [40, 75, 255], // the ship's night lighting: deep blue
    DIM = [60, 95, 240],
    SCREEN = [120, 200, 255], // a screen's glow
    AMBER = [255, 170, 90],
    S = PI / 2, // facing south: against a north wall
    N = -PI / 2, // facing north: against a south wall
    G = RUNNER_GEO,
    T = G.stair;
  // each cell's floor: the hold's 0, the stair's steps (and the wall cells beside it as high, so its treads run level to the wall), the bridge
  const floorh = Array.from({ length: G.h }, (_, y) =>
    Array.from({ length: G.w }, (_, x) => {
      if (x >= T.x + T.n) return G.up;
      return x >= T.x && y >= T.y ? Math.round((x - T.x + 1) * T.step * 100) / 100 : 0;
    }),
  );
  addLevel({
    id: "runner",
    name: "Runner Seven",
    w: G.w,
    h: G.h,
    noVault: true, // her fittings and the things on her floor are walked round, never hopped (13a vaultSpot)
    rects: [
      [8, 5, 10, 7], // the drive room
      [11, 6, 11, 7], // past the lock
      [11, 4, 11, 4], // the lock
      [12, 5, 16, 7], // the hold
      [17, 5, 20, 7], // the stair on its south side, the desk and the lockers under the bridge
      [21, 5, 23, 7], // the bridge
    ],
    doors: [[11, 5]], // the lock's inner door
    floorh,
    tall: true, // shots, looks and people's ways mind how high the bridge is
    // her roof: the trunk under the spine down the middle, the lock low; over the bridge nothing but the bubble (13wd draws it)
    ceil: 3.1,
    ceils: [
      [0, 0, G.w - 1, G.h - 1, G.spine],
      [11, 4, 11, 4, G.lock.h],
      [20, 4, G.w - 1, 8, 40],
    ],
    high: { from: 2, rows: [["Z"]] }, // from the bridge deck up there are no walls: the hull's shoulders and the glass are 13wd's
    props: [
      // the drive room
      ["machineYel", 9.5, 7.77, N],
      ["machineTank", 9.4, 5.23, S],
      // the hold: the galley, the bunk, racks of cargo
      ["shipCabinet", 12.6, 5.14, S],
      ["shipBunk", 14.6, 5.24, S],
      ["closet", 15.78, 5.28, S],
      ["cargoRack", 12.5, 7.79, N],
      ["cargoRackB", 13.5, 7.79, N],
      ["cargoRackB", 14.5, 7.79, N],
      ["tableR", 15.6, 7.55, 0],
      ["chairS", 15.15, 7.5, 0.4],
      // under the bridge: the desk, the lockers against the bridge's foot
      ["desk", 18.4, 5.13, S],
      ["deskScreens", 18.4, 5.12, S, 0.34],
      ["chairS", 18.4, 5.6, -PI / 2],
      ["lockers", 20.8, 5.6, PI],
      // the bridge
      ["flightdash", 23.72, 6.5, PI],
      ["pilotseat", 22.75, 6.5, 0],
      ["chest", 22.0, 5.66, S], // the footlocker
    ],
    lamps: [
      { x: 9.5, y: 6.5, z: 1.7, r: 2.2, i: 0.8, c: AMBER, cone: false, hang: true },
      { x: 11.5, y: 4.7, z: 1.0, r: 1.2, i: 0.6, c: NIGHT, hang: true },
      { x: 13, y: 6.5, z: 2.6, r: 3, i: 0.7, c: NIGHT, hang: true },
      { x: 15.5, y: 6.6, z: 2.5, r: 2.6, i: 0.6, c: NIGHT, hang: true },
      { x: 14.6, y: 5.6, z: 0.8, r: 1.3, i: 0.6, c: AMBER, cone: false, hang: true }, // the bunk's
      { x: 18.4, y: 5.4, z: 0.6, r: 1.5, i: 0.6, c: SCREEN, cone: false, hang: true }, // the desk's screens
      { x: 18.5, y: 7.4, z: 1.2, r: 1.8, i: 0.5, c: DIM, cone: false, hang: true },
      { x: 23.1, y: 6.5, z: 0.6, r: 2.4, i: 0.75, c: SCREEN, cone: false, hang: true, console: true }, // the console's glow off the glass
    ],
    yard: { amb: 2.6, lamps: [], models: [{ kit: "runnerHull", at: [0, 0, 0], room: true }] },
    // her fittings at a person's size (a person is 0.75 cell, 1 cell 2.2 m): the shared props were made for bigger rooms (js/06-level.js scaledProp)
    propScale: {
      pilotseat: 0.55,
      console: 0.65,
      flightdash: 0.7,
      shipCabinet: 0.82,
      machineYel: 0.82,
      machineTank: 0.82,
      lockers: 0.9,
      closet: 0.9,
      cargoRack: 0.88,
      cargoRackB: 0.88,
      acunit: 0.7,
      chest: 0.66,
    },
    setups: [{ name: "Runner Seven", foes: [] }],
    spawn: [21.8, 6.5, PI],
    bridge: { seat: [22.75, 6.5], cr: 0.3 }, // her glass shows the real world outside (js/17p-bridge.js)
    walls: "ship",
    air: { fog: 0.2, dens: 0.1, fc: [10, 18, 50], hi: 0.4, lc: NIGHT },
    amb: 0.5,
    grade: 1, // night-blue: everything cold but the work lights and screens
    gain: 1.7,
    seed: 417,
    dress: 0,
    dust: 300,
    // years of use: dirt along every wall foot and in the corners, walk lines down the middle
    wear: {
      level: 0.75,
      seed: 417,
      ways: [
        [9.5, 6.5],
        [14, 6.5],
        [16.4, 7.5],
        [22, 6.5],
      ],
    },
    grime: [],
    fx: [],
    // the helm, the bunk, the lockers and the cabinets' ration heater (js/17f-cabin.js)
    cabin: {
      helm: { x: 22.2, y: 6.5 },
      bunk: { x: 14.6, y: 5.9 },
      locker: { x: 20.3, y: 5.6 },
      galley: { x: 12.6, y: 5.75 },
    },
    chests: [{ x: 22.0, y: 6.05, n: "Footlocker", items: {} }],
    // the outer hatch of the lock, onto the runner's own hull (js/17-eva.js)
    airlock: { x: 11.5, y: 4.75, wall: [11, 3], ship: true },
    // named places for cutscenes: [x, y, facing]
    spots: {
      helm: [22.75, 6.5, 0], // the pilot's seat
      desk: [18.4, 5.6, -PI / 2], // the work desk's chair
      bridgeDoor: [21.35, 7.2, PI], // the head of the stair
      cabin: [14, 6.4, 0], // the hold, by the bunk
      closet: [15.78, 5.28, S], // standing inside the closet, looking out through its slats
      lockDoor: [11.5, 5.5, S], // the lock's inner door (a door cell)
      lock: [11.5, 4.75, S],
      hold: [14, 6.5, PI / 2],
      engine: [9.5, 6.5, -PI / 2],
      bunk: [14.6, 5.9, -PI / 2],
    },
  });
})();

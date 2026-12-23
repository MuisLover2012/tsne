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
// her inside as a level's yard: every piece above, the ones on the slant turned
function runnerYard({ torn = false } = {}) {
  const c = 0.574,
    s = 0.819,
    k = RUNNER_GEO.stair.step,
    d = Math.hypot(1, k);
  return {
    amb: 2.3,
    lamps: [{ at: [26, 1, 9], r: 26, i: 0.7, c: [190, 210, 255], dark: true }],
    models: [
      ...["runnerHull", "runnerDrive", "runnerBridge", "runnerLock"].map(kit => ({
        kit,
        a: { torn },
        at: [0, 0, 0],
        room: true,
        live: true,
      })),
      { kit: "runnerCove", at: [0, 5, 1.74], B: { f: [1, 0, 0], r: [0, c, s], u: [0, -s, c] }, room: true, live: true },
      {
        kit: "runnerCove",
        a: { gap: 1 },
        at: [0, 8, 1.74],
        B: { f: [1, 0, 0], r: [0, -c, s], u: [0, s, c] },
        room: true,
        live: true,
      },
      { kit: "runnerRail", a: { len: 4.7 * d }, at: [16.4, 7, 0.02], B: { f: [1 / d, 0, k / d], r: [0, 1, 0], u: [-k / d, 0, 1 / d] }, room: true, live: true }, // prettier-ignore
      {
        kit: "runnerHatch",
        at: [0, 0, 0],
        room: true,
        live: true,
        move: { key: "hatch", by: [0, 0.2, 0], then: [-1.04, 0, 0] },
      },
      { kit: "runnerOut", a: { torn }, at: [0, 0, 0], room: true, own: true },
    ],
  };
}
(() => {
  const NIGHT = [40, 75, 255], // the ship's night lighting: deep blue
    COLD = [150, 185, 245],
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
    tiles: { Z: [[11, 3]] }, // past the outer hatch there is nothing: what is out there shows when it stands open (13wd draws the leaf)
    high: { from: 2, rows: [["Z"]] }, // from the bridge deck up there are no walls: the hull's shoulders and the glass are 13wd's
    props: [
      // the drive room: the drive's round casing is the stern itself (13wd); the machine on one side, the tank on the other; a dark corner by the lock
      ["machineYel", 9.42, 7.77, N],
      ["machineTank", 9.0, 5.23, S],
      ["pipeRag", 10.62, 5.07, S, 1.15],
      ["bucketLeak", 10.53, 5.3, 0],
      ["crateStack", 9.78, 5.26, 0],
      // the hold, north side: the galley, the kettle on it, the bunk
      ["shipCabinet", 12.72, 5.16, S],
      ["potStove", 12.72, 5.16, S, 0.735],
      ["shipBunk", 14.75, 5.27, S],
      ["wallShelf", 13.65, 5.06, S, 0.95],
      ["towelRail", 13.65, 5.04, S, 0.6],
      ["binS", 13.38, 5.2, 0],
      ["closet", 15.83, 5.28, S],
      ["noticeBoard", 14.75, 5.04, S, 0.95],
      // and south: cargo in racks between the frames, what would not go in them under a tarp
      ["cargoRack", 12.7, 7.76, N],
      ["cargoRackB", 13.65, 7.76, N],
      ["tarp", 11.62, 7.7, N],
      ["tableR", 14.8, 7.62, 0],
      ["shipPlant", 14.86, 7.68, 0, 0.34],
      ["cup", 14.72, 7.52, 0, 0.34],
      ["chairS", 14.45, 7.45, 0.4],
      ["floorClutter", 13.3, 6.2, 0.3],
      ["floorClutter", 16.3, 5.9, 2.1],
      ["jacket", 15.3, 5.75, 0],
      // under the bridge: the desk, the lockers against the bridge's foot, odds and ends along the stair's side
      ["desk", 18.9, 5.15, S],
      ["deskScreens", 18.9, 5.14, S, 0.34],
      ["holoPlant", 19.25, 5.2, S, 0.34],
      ["chairS", 18.85, 5.58, -PI / 2],
      ["shipLocker", 17.4, 5.15, S],
      ["lockers", 20.8, 5.72, PI],
      ["crateStack", 20.65, 6.7, 0],
      ["jugs", 19.6, 6.85, N],
      ["bedroll", 18.8, 6.86, N],
      ["pipeRiser", 20.0, 5.14, S],
      // the bridge: low lockers fill the hull's shoulders under the glass, the helm behind the dash
      ["sillLocker", 21.52, 5.225, S],
      ["sillBreaker", 22.52, 5.225, S],
      ["sillLocker", 23.52, 5.225, S],
      ["sillMed", 22.56, 7.775, N], // (clear of the head of the stair)
      ["sillLocker", 23.56, 7.775, N],
      ["flightdash", 23.72, 6.5, PI],
      ["pilotseat", 22.75, 6.5, 0],
      ["chest", 21.55, 5.64, S], // the footlocker
      ["cup", 23.2, 5.3, 0, 0.36],
      ["floorClutter", 21.7, 7.0, 1.2],
    ],
    lamps: [
      // stern: hot, orange, off the drive and a work light over the machine
      { x: 8.5, y: 6.5, z: 1.0, r: 2.6, i: 0.8, c: [255, 120, 50], cone: false, hang: true, fl: "drive" },
      { x: 9.5, y: 7.4, z: 1.5, r: 2.1, i: 1.15, c: AMBER, cone: false, hang: true },
      { x: 11.5, y: 4.75, z: 1.0, r: 1.3, i: 0.7, c: AMBER, cone: false, hang: true }, // the lock's
      // the hold: two of the trunk's strips, cold; a warm lamp over the galley, one at the bunk's head and one by the table
      { x: 11.0, y: 6.5, z: 2.6, r: 3.2, i: 0.85, c: COLD, hang: true },
      { x: 15.25, y: 6.5, z: 2.6, r: 3.6, i: 1.05, c: COLD, hang: true },
      { x: 12.8, y: 5.35, z: 1.05, r: 1.9, i: 1.1, c: AMBER, cone: false, hang: true },
      { x: 14.35, y: 5.45, z: 0.6, r: 1.2, i: 0.6, c: SCREEN, cone: false, hang: true },
      { x: 14.8, y: 7.5, z: 1.0, r: 2, i: 1.1, c: AMBER, cone: false, hang: true },
      { x: 18.9, y: 5.4, z: 0.6, r: 1.9, i: 0.95, c: SCREEN, cone: false, hang: true }, // the desk's screens
      { x: 18.9, y: 7.6, z: 0.4, r: 2.3, i: 1, c: AMBER, cone: false, hang: true }, // the strip up the stair
      // the bridge: the console's glow off the glass, a red night lamp, what falls in from outside
      { x: 23.1, y: 6.5, z: 0.6, r: 2.4, i: 0.8, c: SCREEN, cone: false, hang: true, console: true },
      { x: 21.3, y: 6.5, z: 0.94, r: 1.6, i: 0.35, c: [255, 70, 50], cone: false, hang: true },
      { x: 22.4, y: 6.2, z: 0.95, r: 5, i: 0.85, c: [150, 190, 255], cone: false, hang: true, fl: "glass" },
    ],
    yard: runnerYard(),
    // her fittings at a person's size (a person is 0.75 cell, 1 cell 2.2 m): the shared props were made for bigger rooms (js/06-level.js scaledProp)
    propScale: {
      pilotseat: 0.55,
      flightdash: 0.7,
      shipCabinet: 0.82,
      machineYel: 0.82,
      machineTank: 0.82,
      lockers: 0.9,
      closet: 0.9,
      cargoRack: 0.88,
      cargoRackB: 0.88,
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
    // the leak over the bucket, the drive's soot and oil, the galley's grease, patches where she was holed (outside's stand in the same bays)
    grime: [
      { k: "stain", wall: [10, 5, "n"], u: 0.53, z: 1.12, h: 0.9, w: 0.2 },
      { k: "puddle", at: [10.55, 5.5], s: 0.5 },
      { k: "scorch", wall: [8, 7, "s"], u: 0.5, z: 0.7, s: 0.9 },
      { k: "oil", at: [9.3, 7.2], s: 0.8 },
      { k: "scorch", wall: [12, 5, "n"], u: 0.72, z: 1.1, s: 0.5 },
      { k: "patch", wall: [16, 7, "s"], u: 0.5, z: 0.9, w: 0.5, h: 0.4 },
      { k: "stain", at: [14.6, 7.0], s: 0.6 },
    ],
    fx: [{ k: "drip", x: 10.53, y: 5.3, z: 1.1, every: [1.6, 3.4] }],
    // the helm, the bunk, the lockers and the cabinets' ration heater (js/17f-cabin.js)
    cabin: {
      helm: { x: 22.2, y: 6.5 },
      bunk: { x: 14.75, y: 5.95 },
      locker: { x: 20.3, y: 5.75 },
      galley: { x: 12.98, y: 5.8 },
    },
    chests: [{ x: 21.6, y: 6.05, n: "Footlocker", items: {} }],
    // the outer hatch of the lock, onto the runner's own hull (js/17-eva.js)
    airlock: { x: 11.5, y: 4.75, wall: [11, 3], ship: true, back: [11.5, 4.95, PI / 2] },
    // named places for cutscenes: [x, y, facing]
    spots: {
      helm: [22.75, 6.5, 0], // the pilot's seat
      desk: [18.85, 5.58, -PI / 2], // the work desk's chair
      bridgeDoor: [21.35, 7.2, PI], // the head of the stair
      cabin: [14, 6.4, 0], // the hold, by the bunk
      closet: [15.83, 5.28, S], // standing inside the closet, looking out through its slats
      lockDoor: [11.5, 5.5, S], // the lock's inner door (a door cell)
      lock: [11.5, 4.75, S],
      hold: [14, 6.5, PI / 2],
      engine: [9.5, 6.5, -PI / 2],
      bunk: [14.75, 5.95, -PI / 2],
    },
  });
})();

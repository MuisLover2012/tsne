// ===== Level: inside your runner, Runner Seven, a courier's ship, while it holds station among the fleet =====
// A small, cramped, worn-out working ship, bow to the east, laid out like sem's cutaway (stern to bow) and lit like their
// night shot: dark blue, grimy pipes and walls, a messy bunk with a small screen, clutter on the deck. From the stern: the
// lock (its outer hatch for spacewalks); the cargo hold, crates strapped in yellow racks; the living cabin (the bunk built
// into the north wall, the cream cabinets with the ration heater, a little round table with a plant and a chair, the gear
// closet in the far corner); the machinery bay, yellow drive machinery either side of a grating; and the cockpit: a work
// desk with its screens and a holo plant behind the canopy's frame, then the pilot's seat behind the flight console under
// a canopy of glass onto the fleet and the Concord. You walk here after standing up from the helm (js/17f-cabin.js): the
// helm flies on, the bunk heals, the lockers restock, the cabinet's heater feeds you, the footlocker stores things, the
// lock takes you outside. `spots` names the places cutscenes aim at (18n opening1b, opening3). Props: js/04i-ship.js.
// Only data lives here; the format is in content/README.md.
(() => {
  const NIGHT = [40, 75, 255], // the ship's night lighting: deep blue
    DIM = [60, 95, 240],
    SCREEN = [120, 200, 255], // a screen's glow
    AMBER = [255, 170, 90],
    S = PI / 2, // facing south: against a north wall
    N = -PI / 2; // facing north: against a south wall
  addLevel({
    id: "runner",
    name: "Runner Seven",
    w: 26,
    h: 12,
    rects: [
      [1, 6, 2, 6], // the lock
      [4, 5, 7, 7], // the cargo hold
      [9, 5, 13, 7], // the living cabin
      [15, 5, 17, 7], // the machinery bay
      [19, 5, 23, 7], // the cockpit: the work desk, then the helm under the glass
    ],
    doors: [
      [3, 6], // the lock's inner door (cells' middles are at .5: the walkway runs along y = 6.5)
      [8, 6], // hold to cabin
      [14, 6], // cabin to machinery
      [18, 6], // machinery to cockpit
    ],
    // the canopy: glass across the nose and down its sides over the helm
    glass: [
      [24, 5],
      [24, 6],
      [24, 7],
      [22, 4],
      [23, 4],
      [22, 8],
      [23, 8],
    ],
    props: [
      // the cargo hold: racks of crates along both walls, a tarp over loose cargo, the gear lockers, a pipe down the corner
      ["cargoRack", 4.5, 5.21, S],
      ["cargoRackB", 5.5, 5.21, S],
      ["tarp", 6.6, 5.24, S],
      ["cargoRackB", 4.5, 7.79, N],
      ["cargoRack", 5.5, 7.79, N],
      ["lockers", 7.0, 7.81, N],
      ["pipeRiser", 7.87, 5.14, S],
      ["cableHang", 6.6, 5.05, S, 0.62],
      ["trashPile", 7.78, 5.62, S],
      // the living cabin: the bunk in the north wall, the cabinets, the table, the closet; clutter everywhere
      ["shipBunk", 10.0, 5.24, S],
      ["shipCabinet", 11.4, 5.14, S],
      ["wardrobe", 12.75, 5.14, S],
      ["pipeRun", 12.6, 5.07, S, 0.86],
      ["tableR", 10.6, 7.6, 0],
      ["shipPlant", 10.6, 7.6, 0, 0.34],
      ["cup", 10.5, 7.5, 0, 0.34],
      ["chairS", 10.15, 7.55, 0.4],
      ["binS", 12.2, 7.86, 0],
      ["closet", 13.78, 7.72, PI], // the gear closet in the far corner; its slats look back across the cabin
      ["floorClutter", 10.3, 6.25, 0.3],
      ["floorClutter", 12.6, 7.4, 2.1],
      ["jacket", 9.4, 7.0, 0],
      ["floorClutter", 11.9, 5.9, 4.4],
      ["crateStack", 9.25, 7.75, 0], // packs that never got stowed
      ["cableHang", 11.5, 7.95, N, 0.62],
      ["screenCracked", 12.0, 5.03, S, 0.62],
      ["pipeRiser", 9.13, 7.86, N],
      ["fanStopped", 12.9, 7.96, N, 0.45],
      // the machinery bay: yellow drive machinery either side of the walkway, a service panel hanging open
      ["machineYel", 15.5, 5.23, S],
      ["machineTank", 16.6, 5.23, S],
      ["machineTank", 15.5, 7.77, N],
      ["machineYel", 16.6, 7.77, N],
      ["panelOpen", 17.62, 7.9, N],
      ["pipeRag", 17.5, 5.07, S, 0.85],
      ["bucketLeak", 17.45, 5.6, 0],
      // the cockpit: the work desk and its screens, the canopy's frame, the helm behind the flight console
      ["desk", 19.75, 7.87, N],
      ["deskScreens", 19.75, 7.88, N, 0.34],
      ["holoPlant", 20.15, 7.8, N, 0.34],
      ["chairS", 19.75, 7.4, PI],
      ["console", 20.0, 5.22, S],
      ["chest", 20.75, 7.78, N], // the footlocker
      ["ribB", 21.4, 5.06, S],
      ["ribB", 21.4, 7.94, N],
      ["flightdash", 23.72, 6.5, PI],
      ["pilotseat", 22.75, 6.5, 0],
      ["floorClutter", 21.0, 7.3, 1.2],
    ],
    lamps: [
      { x: 2, y: 6.5, r: 1.6, i: 0.6, c: NIGHT },
      { x: 5.5, y: 6.5, r: 2.4, i: 0.6, c: NIGHT, fl: "buzz" },
      { x: 11, y: 6.4, r: 2.4, i: 0.62, c: NIGHT },
      { x: 9.6, y: 5.6, r: 1.3, i: 0.7, c: SCREEN, cone: false, hang: true }, // the bunk's little screen
      { x: 16, y: 6.5, r: 2.2, i: 0.5, c: DIM, fl: "flicker" },
      { x: 16.1, y: 5.7, r: 1.5, i: 0.95, c: AMBER, cone: false, hang: true }, // a work light over the machinery
      { x: 16.0, y: 7.3, r: 1.3, i: 0.75, c: AMBER, cone: false, hang: true },
      { x: 5.0, y: 5.8, r: 1.1, i: 0.45, c: AMBER, cone: false, hang: true }, // a work light on the racks
      { x: 19.8, y: 7.4, r: 1.4, i: 0.6, c: SCREEN, cone: false, hang: true }, // the desk's screens
      { x: 20.5, y: 6.4, r: 2.2, i: 0.45, c: NIGHT },
      { x: 23.1, y: 6.5, r: 2.2, i: 0.75, c: SCREEN, hang: true }, // the console's glow off the glass
    ],
    // out of the canopy (js/13q-window.js): the fleet drifting ahead, the Concord far off over the bow
    view: {
      face: 0,
      at: [24, 6.5],
      seed: 4170,
      heading: 2.2,
      stars: 800,
      far: 1100,
      band: 0.03,
      concord: { u: -0.35, v: 0.12, r: 0.03 },
      layers: [
        { d: 3000, n: 80, size: [0.008, 0.024], v: [-0.3, 0.3], dim: 1.3 },
        { d: 800, n: 22, size: [0.03, 0.08], v: [-0.35, 0.35], dim: 0.7 },
        {
          d: 180,
          dim: 0.15,
          ships: [
            [0.9, -0.1, 0.45, "hauler"],
            [-1.25, 0.08, 0.4, "spine"],
          ],
        },
      ],
      shuttles: [{ d: 110, v: -0.06, from: 1.7, to: -1.7, time: 90, size: 0.04, phase: 30 }],
    },
    // her fittings at a person's size (a person is 0.75 cell, 1 cell 2.2 m): the shared props were made for bigger rooms. The helm
    // seat 1.2 m, the flight console and dash waist to chest high, cabinets, lockers, racks and machinery under head height of
    // the low ceiling, a footlocker you sit on (js/06-level.js scaledProp)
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
    spawn: [21.5, 6.5, PI],
    walls: "ship",
    ceil: 1.0,
    air: { fog: 0.2, dens: 0.1, fc: [10, 18, 50], hi: 0.4, lc: NIGHT },
    amb: 1.0,
    grade: 1, // night-blue: everything cold but the work lights and screens
    gain: 1.7,
    seed: 417,
    dress: 0.6,
    dust: 300,
    // years of use: dirt along every wall foot and in the corners, walk lines down the middle, soot on the ceiling
    wear: {
      level: 0.75,
      seed: 417,
      ways: [
        [10.4, 6.0],
        [12.9, 5.7],
        [7.0, 7.3],
        [22.5, 6.5],
      ],
    },
    // and its own marks, each with a cause
    grime: [
      { k: "stain", wall: [7, 5, "n"], u: 0.85, z: 0.95, h: 0.8 }, // run-off down the hold's corner pipe
      { k: "rust", wall: [4, 5, "w"], u: 0.5, z: 0.5, s: 1.2 },
      { k: "patch", wall: [6, 5, "n"], u: 0.4, z: 0.8, w: 0.5, h: 0.3 },
      { k: "stripe", wall: [4, 7, "s"], z: 0.02, w: 4, worn: 0.7 },
      { k: "stain", wall: [12, 5, "n"], u: 0.4, z: 0.55, h: 0.5 }, // under the cabinets' heater
      { k: "crack", wall: [9, 7, "w"], u: 0.5, z: 0.7, tape: true },
      { k: "stain", wall: [17, 5, "n"], u: 0.41, z: 0.82, h: 0.8 }, // under the leaking pipe's rag
      { k: "puddle", at: [17.4, 5.75], s: 0.6 },
      { k: "scorch", wall: [17, 7, "s"], u: 0.6, z: 0.5 }, // over the open panel
      { k: "stripe", at: [18.5, 6.5], w: 0.9, h: 0.12, worn: 0.6 },
      { k: "patch", wall: [20, 5, "n"], u: 0.2, z: 0.9, w: 0.4, h: 0.3, c: 14 },
    ],
    fx: [{ k: "drip", x: 17.45, y: 5.6, z: 0.8, every: [1.1, 1.9] }],
    // the helm, the bunk, the lockers and the cabinets' ration heater (js/17f-cabin.js)
    cabin: {
      helm: { x: 22.2, y: 6.5 },
      bunk: { x: 10.0, y: 5.9 },
      locker: { x: 7.0, y: 7.3 },
      galley: { x: 11.4, y: 5.75 },
    },
    chests: [{ x: 20.75, y: 7.3, n: "Footlocker", items: {} }],
    // the outer hatch of the lock, onto the runner's own hull (js/17-eva.js)
    airlock: { x: 1.5, y: 6.5, wall: [0, 6], ship: true },
    // named places for cutscenes: [x, y, facing]
    spots: {
      helm: [22.75, 6.5, 0], // the pilot's seat
      desk: [19.75, 7.4, PI / 2], // the work desk's chair
      bridgeDoor: [18.5, 6.5, 0],
      cabin: [11, 6.2, 0], // the living cabin
      closet: [13.78, 7.72, PI], // standing inside the closet, looking out through its slats
      lockDoor: [3.5, 6.5, 0], // the lock's inner door (a door cell)
      lock: [2, 6.5, 0],
      hold: [5.5, 6.5, PI / 2],
      engine: [16, 6.5, -PI / 2],
      bunk: [10, 5.9, -PI / 2],
    },
  });
})();

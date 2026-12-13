// ===== Level: inside your runner, Runner Seven, a courier's ship, while it holds station among the fleet =====
// A small working ship, lived in, bow to the east. From the stern: the lock (its outer hatch for spacewalks), a short
// aft passage with the engine room to the north and the cargo hold to the south; the commons in the middle (the galley
// along the north wall, the mess table, the gear closet on the forward bulkhead looking back across it); the forward
// passage with the crew bunks to the north and the captain's cabin to the south; and the bridge at the bow: the helm
// seat behind the flight console, a second seat beside it, and a wide canopy of glass onto the fleet and the Concord.
// Cold steel light everywhere but the warm lamps over the bunks, the galley and the captain's desk; a flicker in the
// engine room. You walk here after standing up from the helm (js/17f-cabin.js): the helm flies on, the bunk and the
// bunks heal, the lockers restock, the galley feeds you, the footlocker stores things, the lock takes you outside.
// `spots` names the places cutscenes aim at (18n opening3). Only data lives here; the format is in content/README.md.
(() => {
  const COOL = [140, 200, 255],
    STEEL = [150, 175, 205],
    WARM = [255, 172, 96];
  addLevel({
    id: "runner",
    name: "Runner Seven",
    w: 30,
    h: 13,
    rects: [
      [1, 5, 2, 7], // the lock
      [4, 6, 8, 6], // the aft passage
      [4, 1, 8, 4], // the engine room
      [4, 8, 8, 11], // the cargo hold
      [10, 4, 16, 8], // the commons: galley and mess
      [18, 6, 21, 6], // the forward passage
      [18, 2, 21, 4], // the crew bunks
      [18, 8, 21, 10], // the captain's cabin
      [23, 3, 25, 9], // the bridge
      [26, 4, 27, 8], // its nose, under the canopy
    ],
    doors: [
      [3, 6], // the lock's inner door (cells' middles are at .5: the walkway runs along y = 6.5)
      [6, 5], // engine room
      [6, 7], // cargo hold
      [9, 6], // into the commons
      [17, 6], // out of the commons, forward
      [19, 5], // crew bunks
      [20, 7], // captain's cabin
      [22, 6], // the bridge
    ],
    // the canopy: glass across the nose and round its corners
    glass: [
      [26, 3],
      [27, 3],
      [28, 4],
      [28, 5],
      [28, 6],
      [28, 7],
      [28, 8],
      [26, 9],
      [27, 9],
    ],
    props: [
      // engine room: the drive's tanks, the reactor, pipe runs
      ["tanks", 5, 1.35, 0],
      ["generator", 7.6, 1.35, 0],
      ["pipes", 4.19, 3.4, 0],
      ["barrel", 8.5, 4.4, 0],
      // cargo hold: crates strapped down, the gear lockers
      ["stack", 7.9, 10.8, 0.1],
      ["crate", 6.8, 11.1, 0],
      ["crateM", 4.7, 10.9, 0.2],
      ["crate", 4.6, 8.6, 0],
      ["lockers", 8.81, 9.2, PI],
      // the commons: galley on the north wall, mess table and benches, the closet on the south wall
      ["galley", 12.3, 4.25, PI / 2],
      ["counter", 15.4, 4.2, PI / 2],
      ["messtable", 12.8, 7.9, PI / 2],
      ["bench", 12.8, 7.15, PI / 2],
      ["bench", 12.8, 8.6, -PI / 2],
      ["closet", 16.78, 7.8, PI], // a tall gear closet against the forward bulkhead; its slats look back across the commons
      ["shelf", 10.2, 7.6, 0],
      // the crew bunks, and the captain's cabin with its bunk, desk and footlocker
      ["bunks", 19.2, 2.35, PI / 2],
      ["lockers", 21.81, 3.6, PI],
      ["bunk", 20.6, 10.69, -PI / 2],
      ["console", 18.22, 9.6, 0],
      ["chest", 18.22, 8.65, 0],
      // the bridge: the flight console under the glass, the helm seat, a second seat, side consoles
      ["flightdash", 27.72, 6.5, PI],
      ["pilotseat", 26.75, 6.5, 0],
      ["pilotseat", 25.6, 4.9, 0],
      ["console", 23.22, 3.6, 0],
      ["console", 23.22, 9.4, 0],
    ],
    lamps: [
      { x: 2, y: 6.5, r: 2, i: 0.72, c: COOL },
      { x: 6, y: 2.5, r: 3, i: 0.88, fl: 1, c: WARM, cone: false }, // the engine room's failing lamp
      { x: 6.5, y: 9.6, r: 2.6, i: 0.64, c: STEEL },
      { x: 12.3, y: 5, r: 2.6, i: 1.1, c: WARM, cone: false }, // over the galley
      { x: 14.6, y: 7.2, r: 2.6, i: 0.56, c: STEEL },
      { x: 19.6, y: 3, r: 2.2, i: 0.88, c: WARM, cone: false },
      { x: 19.4, y: 9.2, r: 2.2, i: 0.96, c: WARM, cone: false }, // the captain's desk
      { x: 24.2, y: 6.5, r: 3, i: 0.56, c: COOL },
      { x: 26.9, y: 6.5, r: 2.6, i: 0.88, c: COOL }, // the console's glow off the glass
    ],
    // out of the canopy (js/13q-window.js): the fleet drifting ahead, the Concord far off over the bow
    view: {
      face: 0,
      at: [28, 6.5],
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
    setups: [{ name: "Runner Seven", foes: [] }],
    spawn: [24.5, 6.5, PI],
    walls: "ship",
    ceil: 1.35,
    air: { fog: 0.15, dens: 0.08, fc: [12, 16, 24], hi: 0.45, lc: STEEL },
    amb: 1.35,
    gain: 1.8,
    seed: 417,
    dress: 0.45,
    dust: 260,
    // the helm, the bunk, the lockers and the galley (js/17f-cabin.js)
    cabin: {
      helm: { x: 26, y: 6.5 },
      bunk: { x: 20.4, y: 10 },
      bunks: { x: 19.6, y: 3.4 },
      locker: { x: 8.3, y: 9.2 },
      galley: { x: 12.3, y: 4.9 },
    },
    chests: [{ x: 18.6, y: 8.65, n: "Footlocker", items: {} }],
    // the outer hatch of the lock, onto the runner's own hull (js/17-eva.js)
    airlock: { x: 1.5, y: 6.5, wall: [0, 6], ship: true },
    // named places for cutscenes: [x, y, facing]
    spots: {
      helm: [26.75, 6.5, 0], // the pilot's seat
      seat2: [25.6, 4.9, 0], // the second seat, on the bridge
      bridgeDoor: [22.5, 6.5, 0],
      commons: [13, 5.6, 0],
      closet: [16.78, 7.8, PI], // standing inside the closet, looking out through its slats
      lockDoor: [3.5, 6.5, 0], // the lock's inner door (a door cell)
      lock: [2, 6.5, 0],
      hold: [6.2, 9.6, PI / 2],
      engine: [6, 2.6, -PI / 2],
      quarters: [19.6, 3.4, -PI / 2],
      cabin: [19.6, 9.2, PI / 2],
    },
  });
})();

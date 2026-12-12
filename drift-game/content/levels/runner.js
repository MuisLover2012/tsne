// ===== Level: inside your runner, a courier's two-seat ship, while it holds station in open space =====
// Tight and lived in. The cockpit at the bow (east) with the helm seat; behind it a short cabin with a bunk and the
// gear lockers; then the engine bay with the tanks; the lock at the stern (west). Cool cockpit light, a warm lamp over
// the bunk, a flicker by the engines. You walk here after standing up from the helm (js/17f-cabin.js); the helm
// takes you back to flying, the bunk heals you, the lockers restock rounds and stims. Only data lives here; the
// format is in content/README.md.
(() => {
  const COOL = [140, 200, 255],
    WARM = [255, 180, 110];
  addLevel({
    id: "runner",
    name: "Your runner",
    w: 18,
    h: 8,
    rects: [
      [1, 3, 2, 4], // the lock
      [4, 2, 7, 5], // the engine bay
      [9, 2, 12, 5], // the cabin: bunk and lockers
      [14, 2, 16, 5], // the cockpit
    ],
    doors: [
      [3, 3],
      [8, 3],
      [13, 3],
    ],
    props: [
      ["tanks", 5, 2.4, 0],
      ["generator", 6.4, 4.7, 0],
      ["bunk", 10, 2.4, 0],
      ["lockers", 10.7, 5.79, -PI / 2],
      ["closet", 12.76, 5.0, PI], // a tall gear closet against the bow bulkhead, deep enough to stand in
      ["crate", 9.4, 4.6, 0.2],
      ["seat", 15.2, 3.5, 0],
      ["console", 16.4, 3.5, PI / 2],
      ["console", 15.4, 2.3, 0],
    ],
    lamps: [
      { x: 1.6, y: 3.5, r: 2, i: 0.4, c: COOL },
      { x: 5.6, y: 3.5, r: 2.8, i: 0.5, fl: 1, c: WARM },
      { x: 10.5, y: 3, r: 2.6, i: 0.6, c: WARM },
      { x: 15.2, y: 3.5, r: 3, i: 0.7, c: COOL },
    ],
    setups: [{ name: "Your runner", foes: [] }],
    spawn: [14.6, 3.5, PI],
    walls: "ship",
    ceil: 1.05,
    air: { fog: 0.15, dens: 0.08, fc: [10, 14, 22], hi: 0.3, lc: [140, 200, 255] },
    amb: 2.6,
    gain: 2.2,
    seed: 417,
    dress: 0.5,
    // the helm, the bunk and the lockers (js/17f-cabin.js)
    cabin: { helm: { x: 15.2, y: 3.5 }, bunk: { x: 10, y: 3 }, locker: { x: 10.7, y: 5.3 } },
  });
})();

// ===== Level: two lift lobbies, to prove the lift car (content/lift-car.js) is one car at both ends =====
// Plan (A on the left, B on the right; the car's door faces its lobby, so A's car faces east and B's faces west):
//   A: [car 2x2]|door|  lobby 7 x 6, a crate and a lamp           B:  lobby 7 x 6, a barrel and a lamp  |door|[car 2x2]
// Ride from one to the other with E on the panel. Nothing in the car changes; only what the doors open onto does.
(() => {
  const PI = Math.PI,
    make = (id, name, face, carX, lobby, spawnAt, hue, extra) => {
      const car = liftCar({
          x: carX,
          y: 3,
          face,
          to: id === "lift-test" ? "lift-test-b" : "lift-test",
          verb: id === "lift-test" ? "go down" : "go up",
        }),
        rects = [...car.rects, lobby],
        lamps = [
          ...car.lamps,
          { x: (lobby[0] + lobby[2] + 1) / 2, y: 3.5, z: 0.9, r: 5, i: 0.8, c: hue, hang: true, cone: false },
        ],
        props = [...car.props, ...extra];
      addLevel({
        id,
        name,
        w: 14,
        h: 9,
        rects,
        doors: car.doors,
        pairs: car.pairs,
        holds: car.holds,
        ceils: car.ceils,
        tiles: car.tiles,
        doorTex: car.doorTex,
        props,
        lamps,
        lights: car.lights,
        lift: { ...car.lift, lights: [0, 1] },
        setups: [{ name, foes: [] }],
        spawn: car.lift.arrive,
        walls: "berth",
        ceil: 1.5,
        air: { fog: 0.3, dens: 0.14, fc: [22, 28, 40], hi: 0.3, hr: 0.3, lc: hue },
        amb: 1.25,
        gain: 3,
        warm: 0.4,
        seed: 77,
        dress: 0,
        dust: 80,
      });
    };
  make(
    "lift-test",
    "Lift lobby A",
    "E",
    1,
    [4, 1, 10, 6],
    null,
    [255, 168, 92],
    [
      ["crate", 9.2, 5.4, 0.3],
      ["bucket", 9.5, 1.6, 0],
    ],
  );
  make(
    "lift-test-b",
    "Lift lobby B",
    "W",
    11,
    [3, 1, 9, 6],
    null,
    [120, 160, 230],
    [
      ["barrel", 4.5, 1.7, 0],
      ["scrap", 4.2, 5.4, 1],
    ],
  );
})();

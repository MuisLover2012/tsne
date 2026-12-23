// ===== Berth Row: your cabin (Berth 31) and a stretch of the hall. Metres; the hall runs east along x, z 0 to 3.4 =====
addPlace("berth-row", () => {
  const hall = new Room("hall", [0, -0.2, 24, 3.6]),
    cabin = new Room("cabin", [9, 3.6, 13, 9], [0.05, 0.055, 0.09]),
    movers = [];
  hall.sees = [cabin];
  cabin.sees = [hall];
  const doorsN = [2.5, 7, 11, 16, 20.5],
    doorsS = [2.5, 11, 16, 20.5],
    hole = x => [x - 0.64, x + 0.64, 2.17];
  deckAndRoof(hall, 0, 0, 24, 3.4, 2.6);
  hullWall(hall, "N", 0, 0, 24, 2.6, doorsN.map(hole));
  hullWall(hall, "S", 3.4, 0, 24, 2.6, doorsS.map(hole));
  hullWall(hall, "W", 0, 0, 3.4, 2.6);
  hullWall(hall, "E", 24, 0, 3.4, 2.6);
  for (let x = 2.5; x < 24; x += 4.4) ceilingLamp(hall, x + 0.6, 1.7, 2.6, { reach: 7.5, power: 5.5 });
  deckAndRoof(cabin, 9, 3.8, 13, 9, 2.5);
  hullWall(cabin, "N", 3.8, 9, 13, 2.5, [hole(11)]);
  hullWall(cabin, "S", 9, 9, 13, 2.5);
  hullWall(cabin, "W", 9, 3.8, 9, 2.5);
  hullWall(cabin, "E", 13, 3.8, 9, 2.5);
  ceilingLamp(cabin, 11, 6.4, 2.5, { power: 4.5, reach: 6.5 });
  const all = [...doorsN.map(x => [x, -0.1]), ...doorsS.map(x => [x, 3.6])].map(([x, z]) =>
    slideDoor([hall], movers, x, z, { locked: !(x === 11 && z > 1) }),
  );
  return {
    name: "Berth Row",
    rooms: [hall, cabin],
    movers,
    spawn: [11, 7.6, -Math.PI / 2],
    uses: [],
    ready: () => all.forEach(doorUse),
  };
});

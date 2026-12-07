// The test rooms: an empty start for trying out systems. Two rooms joined by a door: the west one is empty, the east one
// has a single guard on a short patrol. The console by the spawn point puts everything back. Not saved.
addPlace({
  id: "testrooms",
  name: "Test rooms",
  about: "Two bare rooms for testing.",
  w: 15,
  h: 8,
  rooms: [
    [1, 1, 5, 6],
    [6, 3, 6, 3],
    [8, 1, 13, 6],
    [7, 3, 7, 3],
  ],
  tiles: { D: [[7, 3]] },
  stealth: true,
  spawn: [2.5, 3.5, 0],
  props: [["console", 1.35, 5.5, 0]],
  lamps: [
    { x: 3, y: 3.5, r: 4, i: 0.34 },
    { x: 11, y: 3.5, r: 4.5, i: 0.3 },
  ],
  enemies: [
    {
      x: 11.5,
      y: 2,
      fa: Math.PI / 2,
      patrol: [
        [11.5, 2],
        [11.5, 5.2],
      ],
    },
  ],
  things: [
    {
      x: 1.6,
      y: 5.5,
      n: "Test console",
      a: () => "Reset the rooms (guard back, full health and ammo)",
      f: () => resetTestRooms(),
    },
  ],
  extra: {
    nosave: 1,
    objective: "",
    onDown: () => {
      toast("Down. The rooms reset.", 2);
      resetTestRooms();
    },
  },
});
// build the rooms fresh (so the guard is back), refill you and stand you at the spawn point
function resetTestRooms() {
  delete LEVELS.testrooms;
  HOSTILE = false;
  const L = getLevel("testrooms");
  useLevel(L);
  S.hp = S.maxHp;
  S.mag = MAGN();
  S.res = Math.max(S.res, 48);
  goWalk(...L.spawn);
}

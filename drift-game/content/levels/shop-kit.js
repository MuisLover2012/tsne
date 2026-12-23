// ===== The Well's shops: the shared box of every little room behind a Well door (content/levels/shop-*.js) =====
// `shopRoom({ id, name, room: [x0, y0, x1, y1] (the open floor), door: the column of the framed door in the south wall, ...the rest of
// a level (props, lamps, grime, walls, life, people, ...), out: the view through its door
// (content/views/, "out-gallery" if not named) })`. The door is where you came in: you stand just inside it facing the room,
// and E on it goes back out to the Well, which puts you outside the same door (the Well's `arrives`, content/levels/well.js).
// A level written with this has the same data as any other: only the door, the way out, and the usual numbers are filled in.
// the room's own level: the door in the south wall under the room, the way out, and the quiet defaults of a small closed room
function shopRoom(o) {
  const [x0, , x1, y1] = o.room,
    dx = o.door ?? (x0 + x1) >> 1;
  addLevel({
    doorStyle: "frame",
    noVault: true, // a shop's counters, racks and desks are never hopped (13a vaultSpot)
    doorTex: { "*": "P" },
    ceil: 1.4,
    amb: 1.3,
    gain: 3,
    warm: 0.35,
    seed: 700,
    dress: 0,
    dust: 160,
    setups: [{ name: o.name, foes: [] }],
    ...o,
    w: x1 + 2,
    h: y1 + 3, // (a cell past the door: what you see through it, content/views/)
    tiles: { ...o.tiles, ">": [[dx, y1 + 2]] },
    insides: [{ cell: [dx, y1 + 2], dir: [0, 1], shop: o.out || "out-gallery", full: true }],
    rects: [o.room],
    doors: [[dx, y1 + 1]],
    spawn: [dx + 0.5, y1 + 0.4, -PI / 2],
    arrive: [dx + 0.5, y1 + 0.4, -PI / 2],
    exits: [{ x: dx + 0.5, y: y1 + 1.5, to: "well", n: "The Well", verb: "go out" }],
  });
}

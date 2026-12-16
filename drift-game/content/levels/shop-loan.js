// ===== Level: the loan sharks' office, under the Well's west top gallery =====
// An office, 6 x 5 cells, green lamplight: a big desk across the middle with the ledger lamp on it, a clerk behind it and two hard
// chairs before it, a safe in the east corner, a notice board of old debts, and a heavy standing by the door so no one leaves
// without a signature.
//
//   x:   0   1   2   3   4   5   6   7
//  y=1   #  [shelf][board]  .   .  [safe] [safe]
//  y=2   #   .   .  [DESK ........]   .   .
//  y=3   #   .   .   .   .   .   .   .
//  y=4   #   .   .  [chair][chair]  .   .  H
//  y=5   #   .   .   @   .   .   .  H            H: the heavy; @: where you stand coming in
//  y=6   #   #   #   D   #   #   #   #
(() => {
  const GREEN = [170, 240, 140],
    S = PI / 2,
    N = -PI / 2,
    Wd = PI;
  shopRoom({
    id: "shop-loan",
    name: "The loan sharks",
    room: [1, 1, 6, 5],
    door: 3,
    walls: "room",
    props: [
      // the north wall: ledgers on a shelf, the board of old debts, a safe in the corner
      ["wallShelf", 1.6, 1.07, S, 0.7],
      ["shelf", 2.5, 1.17, S],
      ["noticeBoard", 4.0, 1.03, S, 0.5],
      ["cargoBox", 6.45, 1.4, 0],
      ["chest", 6.4, 1.4, 0, 0.66],
      // the desk across the room: two desks end to end, the clerk's chair behind, the ledger lamp lit on it
      ["desk", 3.0, 2.5, S],
      ["desk", 3.55, 2.5, S],
      ["deskLamp", 3.3, 2.5, S, 0.34],
      ["chairS", 3.3, 1.85, S],
      ["chairS", 2.9, 3.6, N],
      ["chairS", 3.9, 3.6, N],
      ["rug", 3.5, 3.5, 0],
      ["armchair", 6.3, 3.3, Wd],
      ["locker", 1.15, 3.4, 0],
      ["binS", 1.5, 4.7, 0],
      ["pipeRun", 5.0, 5.93, N, 1.0],
      ["pendant", 3.4, 3.3, 0],
    ],
    lamps: [
      { x: 3.3, y: 2.5, r: 3.4, i: 2.2, z: 0.55, c: GREEN, cone: false }, // the ledger lamp: the key
      { x: 3.4, y: 3.3, r: 4.5, i: 2.0, z: 1.1, c: [140, 235, 110], hang: true }, // the room's hanging lamp
      { x: 6.2, y: 2.5, r: 2.4, i: 1.0, z: 0.8, c: GREEN, cone: false, fl: "dying" }, // the safe's corner
    ],
    grime: [
      { k: "stain", at: [3.4, 3.7], s: 1.0 },
      { k: "oil", at: [5.6, 4.6], s: 0.7 },
      { k: "dirt", wall: [3, 5, "s"], w: 3 },
    ],
    air: { fog: 0.28, dens: 0.12, fc: [24, 34, 26], hi: 0.3, hr: 0.3, lc: GREEN },
    life: "shop-loan",
    acoustics: { room: "hull", floor: "roomF" },
  });
})();

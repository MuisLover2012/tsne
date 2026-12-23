// ===== Level: the loan sharks' office, under the Well's west top gallery =====
// An office, 6 x 5 cells, green lamplight in pools. The clerk Ysa sits her ledger on a step-up dais across the north end, two desks end to
// end under a green lamp, so she looks down at whoever stands on the floor before her: there a low stool (too low for anyone's comfort)
// and a hard chair. A safe and cargo boxes in the north-east corner with a small amber light on the safe, the terms on the wall by the
// desk (E to read them), cables hanging from the ceiling at head height, a column in the room, and a heavy standing by the door so no
// one leaves without a signature.
//
//   x:   0   1   2   3   4   5   6   7
//  y=1   #  [shelf] [dais ..................]  [safe][boxes]
//  y=2   #   .   .  [DESK DESK]  .  [terms]  .  [safe]       the dais is the step up, x 2 to 5, y 1 to 2
//  y=3   #  [locker] . [stool] [chair]  .  [column]  .
//  y=4   #   .   .   .   .   .   .   .  H
//  y=5   #   .   .   @   .   .   .  H            H: the heavy; @: where you stand coming in
//  y=6   #   #   #   D   #   #   #   #
(() => {
  const GREEN = [170, 240, 140],
    S = PI / 2,
    DAIS = 0.12, // the step up to the clerk's desk, in cells (a stair of one or two treads, 05e)
    N = -PI / 2,
    Wd = PI;
  shopRoom({
    id: "shop-loan",
    name: "The loan sharks",
    room: [1, 1, 6, 5],
    door: 3,
    walls: "room",
    amb: 0.8,
    warm: 0.45,
    warmHue: [0.95, 1.2, 0.66],
    props: [
      // the north wall: ledgers on a shelf, the terms by the desk, the safe in the corner with cargo boxes beside it
      ["wallShelf", 1.6, 1.07, S, 0.7],
      ["shelf", 1.5, 1.17, S],
      ["noticeBoard", 4.85, 1.03, S, 0.45],
      ["safeBox", 6.3, 1.35, S],
      ["cargoBox", 6.55, 2.35, Wd],
      ["chest", 6.55, 2.35, Wd, 0.66],
      // the clerk's dais (heights are over the floor a thing stands on, so nothing here adds the step): two desks end to end across it, the green lamp on them, her chair behind
      ["desk", 3.0, 1.95, S],
      ["desk", 3.55, 1.95, S],
      ["deskLamp", 3.3, 1.95, S, 0.34],
      ["cellTray", 3.8, 2.05, S - 0.15, 0.34], // what she lends, on the desk where you can see it
      ["chairS", 2.35, 1.45, S + 0.4],
      // the customer's side, on the floor: a stool too low, a hard chair, a column to walk round
      ["stoolLow", 3.1, 3.2, 0],
      ["chairS", 4.0, 3.3, N],
      ["column", 5.55, 3.1, 0],
      ["armchair", 6.3, 4.1, Wd],
      ["locker", 1.15, 3.4, 0],
      ["crateStack", 1.5, 4.5, 0.3],
      ["binS", 2.3, 4.9, 0],
      // cables off their clips on the north wall, a pendant on its cord over the low stool
      ["cableHang", 5.9, 1.05, S, 0.72],
      ["pendant", 3.4, 3.2, 0],
      ["pipeRun", 5.0, 5.93, N, 1.0],
    ],
    lamps: [
      { x: 3.3, y: 1.95, r: 3.6, i: 3.6, z: 0.55, c: [120, 255, 130], cone: false }, // the ledger lamp: the key on Ysa
      { x: 3.4, y: 3.2, r: 3.6, i: 2.0, z: 1.1, c: [120, 250, 120], hang: true, fl: "buzz" }, // over the low stool
      { x: 6.2, y: 1.8, r: 2.4, i: 0.9, z: 0.8, c: GREEN, cone: false, fl: "dying" }, // the safe's corner
      { x: 6.0, y: 1.9, r: 1.1, i: 1.1, z: 0.5, c: [255, 170, 60], cone: false }, // the safe's amber indicator
    ],
    floorh: Array.from({ length: 7 }, (_, y) =>
      Array.from({ length: 8 }, (_, x) => (y >= 1 && y <= 2 && x >= 2 && x <= 5 ? DAIS : 0)),
    ),
    step: "S",
    // the safe: Ysa's keycard opens it, else the best hands on the station (js/18wg-hands.js)
    chests: [{ x: 6.3, y: 1.75, n: "Safe", items: { cells: 45, pick3: 1 }, lock: { tier: 4, key: "ysaCard" } }],
    reads: [
      {
        x: 4.85,
        y: 1.7,
        ask: "Read the terms",
        note: "Terms. One in five, each ten days. No cells, no signature. No signature, no door.",
      },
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

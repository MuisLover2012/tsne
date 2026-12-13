// ===== Interior props at real scale (1 cell = 2.2 m, a person 0.8 cell): STAND-INS for the bar =====
// The props builder's real file replaces this one at the merge; these are plain versions of the names the plan agreed, so
// the Dry Cell can be built now. Models are in voxels at 1/32 of a cell. Colours are PAL indexes (19 amber glow, 20 warm).
// The model's +Y side is the way it faces (fa); a chair's front, a bar's customer side.

// one quarter of a round counter (4 make a ring 2 cells across): the arc's centre is the model's (0,0) corner, so
// at fa 0 it is the south-east quarter of the ring, PI/2 the south-west, PI the north-west, 3PI/2 the north-east
const barQuarter = n =>
  model(32, 32, 16, k => {
    const arc = (x, y) => Math.hypot(x + 0.5, y + 0.5);
    k.paint(0, 31, 0, 31, 0, 0, 0);
    for (let z = 0; z <= 15; z++)
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++) {
          const d = arc(x, y);
          let c = -1;
          if (z <= 12 && d >= 23 && d <= 28)
            c = z < 2 ? 0 : (((Math.atan2(y, x) * 40) | 0) & 7) === 0 ? 13 : 14; // the panelled body
          else if (z <= 12 && d > 28 && d <= 31 && z === 3)
            c = 15; // the foot rail
          else if (z >= 13 && d >= 20 && d <= 32)
            c = z === 13 ? 13 : hsh(x >> 1, y >> 1, 91 + n) < 0.1 ? 14 : 15; // the top, worn
          else if (z === 12 && d >= 20 && d < 23) c = 19; // the glowing strip under the lip
          if (c >= 0) k.box(x, x, y, y, z, z, c);
        }
    if (n === 1) k.box(12, 14, 26, 29, 14, 14, 13); // a patch plate on the top
  });
// a bar stool: a weighted foot, a post, a foot ring, a round seat (top at 9/32)
const barStoolModel = () =>
  model(10, 10, 10, k => {
    k.cyl(5, 5, 3.6, 0, 0, 15);
    k.cyl(5, 5, 0.9, 1, 7, 13);
    k.ring(5, 5, 2.4, 3.4, 3, 3, 14);
    k.cyl(5, 5, 4.4, 8, 9, 14);
    k.cyl(5, 5, 3.6, 9, 9, 15);
  });
// a high stool for the musician: the same, a little taller (seat 10/32 = 0.31 cell, 0.7 m)
const stoolHighModel = () =>
  model(10, 10, 11, k => {
    k.cyl(5, 5, 3.6, 0, 0, 15);
    k.cyl(5, 5, 0.9, 1, 8, 13);
    k.ring(5, 5, 2.4, 3.4, 4, 4, 14);
    k.cyl(5, 5, 3.7, 9, 10, 14);
    k.cyl(5, 5, 3, 10, 10, 15);
  });
// shelves of bottles, reachable from both sides, with a cracked mirror strip at the top (standing in the middle of a ring)
const backShelfModel = () =>
  model(22, 8, 38, k => {
    k.box(0, 21, 1, 6, 0, 3, 15); // the plinth
    for (const x of [0, 21]) k.box(x, x, 1, 6, 4, 36, 14); // the uprights
    k.box(0, 21, 1, 6, 37, 37, 15);
    for (const z of [10, 19, 28]) k.box(0, 21, 1, 6, z, z, 13); // the shelves
    k.box(3, 18, 3, 4, 31, 36, 12); // the mirror strip
    k.box(10, 10, 3, 4, 31, 36, 14);
    seed = 41;
    for (const z of [11, 20, 29])
      for (const y of [2, 5])
        for (let x = 2; x <= 19; x += 2 + ((rnd() * 2) | 0)) {
          const h = 3 + ((rnd() * 5) | 0),
            c = [7, 6, 9, 13, 15, 4, 2][(rnd() * 7) | 0];
          k.cyl(x, y, 0.8, z, z + h, c);
          k.box(x, x, y, y, z + h, z + h, 15);
        }
    k.box(5, 6, 2, 2, 20, 22, 19); // two bottles that glow
    k.box(15, 16, 5, 5, 11, 13, 19);
  });
// a round bar table: a weighted foot, a post and a round top (top at 11/32 = 0.34 cell), rings left by cups
const tableRModel = () =>
  model(16, 16, 12, k => {
    k.cyl(8, 8, 4.5, 0, 0, 15);
    k.cyl(8, 8, 1, 1, 9, 14);
    k.cyl(8, 8, 8, 10, 10, 14);
    k.cyl(8, 8, 7.4, 11, 11, 15);
    k.ring(8, 8, 7.4, 8, 11, 11, 13);
    k.ring(10, 6, 0.9, 1.6, 11, 11, 14);
  });
// a bar chair: thin legs, a seat at 6/32 (0.2 cell), a low back at its back (y 0); the front (y 7) faces the table
const chairBModel = () =>
  model(8, 8, 14, k => {
    for (const [x, y] of [
      [1, 1],
      [6, 1],
      [1, 6],
      [6, 6],
    ])
      k.box(x, x, y, y, 0, 5, 15);
    k.box(0, 7, 0, 7, 6, 6, 14);
    k.box(1, 6, 1, 6, 5, 5, 15);
    k.box(0, 7, 0, 0, 7, 13, 15); // the back
    k.box(1, 6, 0, 0, 10, 11, 13);
  });
// a low stage, 1 x 1 cell and 5/32 high: boards on a dark skirt with a worn brass lip along the front (+Y)
const riserSmall = () =>
  model(32, 32, 5, k => {
    k.box(0, 31, 0, 31, 0, 4, 15);
    k.paint(0, 31, 0, 31, 4, 4, (x, y) => (x % 8 === 0 ? 0 : hsh(x >> 3, y >> 3, 7) < 0.25 ? 14 : 15));
    k.box(0, 31, 31, 31, 3, 3, 4);
    k.box(0, 31, 31, 31, 0, 2, 0);
  });
// a big ring light hung from the ceiling on four cords: a steel ring with a glowing band, 62 wide (about the size of the
// round counter it hangs over; 1.9 cells)
const lampRingModel = () =>
  model(62, 62, 15, k => {
    k.ring(31, 31, 27.5, 31, 0, 1, 15);
    k.ring(31, 31, 28.5, 30, 0, 0, 19);
    k.ring(31, 31, 28.5, 30, 1, 1, 20);
    for (const [x, y] of [
      [31, 2],
      [31, 59],
      [2, 31],
      [59, 31],
    ])
      k.box(x, x, y, y, 2, 14, 15);
  });
Object.assign(PROP_M, {
  barRound: barQuarter(0),
  barRoundB: barQuarter(1),
  barStool: barStoolModel(),
  stoolHigh: stoolHighModel(),
  backShelf: backShelfModel(),
  tableR: tableRModel(),
  chairB: chairBModel(),
  lampRing: lampRingModel(),
});
PROP_M.riserL = PROP_M.riser; // the club's big stage (runners-deck.js) keeps its name
PROP_M.riser = riserSmall();
for (const m of ["barRound", "barRoundB", "barStool", "stoolHigh", "tableR", "chairB", "riser", "lampRing"])
  PROP_M[m].noShadow = true;

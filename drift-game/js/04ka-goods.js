// ===== The goods the Well's keepers sell, set out in their rooms (content/levels/shop-*.js; the trade itself: js/18wc-trade.js) =====
// What you can buy is there to be seen where you buy it: the clinic's case of stims, the store's bin of rattle tins and row of sealant,
// the debt collector's crate of charge packs and the scrap wrap on its stand, the cells on the loan clerk's desk. They look like the
// things on the ledger card (18c ITEM_MODELS): a stim is white with a green window and a red cap, a rattle tin a grey puck with a yellow
// light, sealant an orange can with a hazard band, a charge pack a dark cell with a cyan band. Small things, so at 128 voxels to a cell
// (1 voxel = 1.75 cm). The front of a model is its high-y side. Colours past 15 glow (16 + the colour).
const m128 = (X, Y, Z, fn) => model(X, Y, Z, fn, 128);
// one stim standing at (x, y) from height z: 9 voxels tall
function goodStim(k, x, y, z) {
  k.box(x, x + 1, y, y + 1, z, z + 1, 15);
  k.box(x, x + 1, y, y + 1, z + 2, z + 6, 12);
  k.box(x, x, y + 1, y + 1, z + 3, z + 5, 16 + 5);
  k.box(x, x + 1, y, y + 1, z + 7, z + 8, 2);
}
// one rattle tin lying flat at (x, y, z): a grey puck with a yellow light on top
function goodTin(k, x, y, z) {
  k.cyl(x, y, 2.6, z, z + 1, 15);
  k.cyl(x, y, 2.2, z + 2, z + 2, 14);
  k.box(x, x, y, y, z + 2, z + 2, 16 + 4);
}
// one sealant can standing at (x, y, z): orange, a striped band, a dark nozzle
function goodSeal(k, x, y, z) {
  k.cyl(x, y, 2.4, z, z + 6, 3);
  for (let i = 1; i <= 3; i++) k.cyl(x, y, 2.5, z + i, z + i, i & 1 ? 4 : 15);
  k.cyl(x, y, 1.2, z + 7, z + 8, 13);
}
// one charge pack standing at (x, y, z): a dark cell with a cyan band
function goodPack(k, x, y, z) {
  k.box(x, x + 2, y, y + 2, z, z + 6, 15);
  k.box(x, x + 2, y, y + 2, z + 2, z + 2, 16 + 11);
  k.box(x + 1, x + 1, y + 1, y + 1, z + 7, z + 7, 13);
}
Object.assign(PROP_M, {
  // the clinic's stim case: a steel wall case with a lit glass front and three shelves of stims, a red cross of tape on its door's
  // corner; 0.6 m wide, 0.5 m tall, 0.14 m deep. Hung on a wall (its back at y 0)
  stimCase: m128(34, 8, 29, k => {
    k.bev(0, 33, 0, 7, 0, 28, 14, 1); // the case
    k.box(2, 31, 2, 7, 2, 26, 255); // hollow inside
    k.box(1, 32, 1, 1, 1, 27, 15); // its back, dark
    for (const z of [2, 10, 18]) {
      k.box(2, 31, 2, 6, z, z, 13); // the shelves
      for (let x = 3; x <= 29; x += 4) goodStim(k, x, 3 + ((x >> 2) & 1), z + 1);
    }
    k.box(1, 32, 7, 7, 27, 28, 16 + 11); // a strip light under the top, cold
    for (const [x, z] of [
      [30, 22],
      [29, 23],
      [31, 23],
      [30, 24],
    ])
      k.box(x, x, 7, 7, z, z, 2); // the red cross of tape
  }),
  // a tray of stims on a desk: a shallow steel tray, two rows of six lying ready, a paper tag; 0.3 m x 0.16 m
  stimTray: m128(17, 9, 4, k => {
    k.box(0, 16, 0, 8, 0, 0, 14);
    for (const x of [0, 16]) k.box(x, x, 0, 8, 1, 2, 14);
    for (const y of [0, 8]) k.box(0, 16, y, y, 1, 2, 14);
    for (let i = 0; i < 6; i++)
      for (const y of [2, 5]) {
        k.box(2 + i * 2, 2 + i * 2, y, y + 1, 1, 1, 12); // a stim lying along y
        k.box(2 + i * 2, 2 + i * 2, y + 2, y + 2, 1, 1, 2);
        k.box(2 + i * 2, 2 + i * 2, y + 1, y + 1, 2, 2, 16 + 5);
      }
  }),
  // the store's rattle tins: a dented open bin heaped with them, a few on the rim; 0.5 m x 0.4 m, 0.5 m tall
  rattleBin: m128(28, 23, 30, k => {
    k.bev(0, 27, 0, 22, 0, 24, 15, 1);
    k.box(2, 25, 2, 20, 4, 24, 255); // open
    k.box(0, 27, 22, 22, 6, 7, 3); // a worn orange band round the front
    k.box(5, 9, 22, 22, 14, 20, 14); // a dent
    for (const [x, y, z] of [
      [6, 6, 20],
      [13, 7, 21],
      [20, 6, 20],
      [8, 14, 21],
      [16, 14, 22],
      [22, 15, 20],
      [11, 10, 23],
      [18, 10, 24],
      [14, 18, 21],
    ])
      goodTin(k, x, y, z); // the heap, above the rim in the middle
    goodTin(k, 4, 20, 25); // one on the rim
  }),
  // the store's sealant: a board on two brackets with five cans and a paper tag; 0.6 m wide
  sealRow: m128(34, 8, 12, k => {
    k.box(0, 33, 0, 7, 0, 1, 13);
    for (const x of [2, 31]) k.box(x, x, 0, 1, 0, 1, 15);
    for (let i = 0; i < 5; i++) goodSeal(k, 4 + i * 6.4, 4, 2);
    k.box(30, 31, 7, 7, 0, 3, 12); // the tag, hanging off the front
  }),
  // the debt collector's charge packs: an open crate of them standing in rows, the lid propped up behind; 0.45 m x 0.3 m
  packCrate: m128(26, 18, 20, k => {
    k.bev(0, 25, 0, 17, 0, 12, 7, 1);
    k.box(2, 23, 2, 15, 3, 12, 255);
    for (let x = 3; x <= 20; x += 4) for (const y of [3, 7, 11]) goodPack(k, x, y, 3 + ((x + y) & 1));
    k.box(0, 25, 0, 0, 13, 19, 6); // the lid, propped up at the back
    k.box(10, 14, 17, 17, 5, 7, 12); // a paper tag tied on
  }),
  // a scrap wrap on a stand: hull plate scraps stitched to a harness, hung on a T of pipe over a weighted foot, a tag on it; 1.3 m tall.
  // The wrap is a torso, narrow at the hips and broad at the chest (like 18c armourModel), its plates mismatched, two straps over it
  wrapStand: m128(32, 16, 76, k => {
    k.cyl(16, 8, 7, 0, 1, 15); // the foot
    k.box(15, 16, 7, 8, 2, 62, 14); // the post
    k.box(3, 28, 7, 8, 60, 61, 14); // the shoulders
    for (let z = 28; z <= 59; z++) {
      const f = (z - 28) / 31,
        hw = Math.round(7 + (f < 0.35 ? -f * 2 : (f - 0.35) * 8)), // hips, a waist, a broad chest
        hd = f > 0.85 ? 3 : 4;
      k.box(16 - hw, 15 + hw, 8 - hd, 7 + hd, z, z, 13);
      if (f > 0.82) k.box(12, 19, 3, 12, z, z, 255); // the neck
      if (f > 0.55 && f < 0.95) for (const x of [16 - hw, 15 + hw]) k.box(x, x, 6, 9, z, z, 255); // arm holes
    }
    for (const [x0, z0, c] of [
      [8, 47, 14],
      [16, 49, 12],
      [9, 36, 12],
      [17, 37, 14],
      [12, 42, 15],
      [19, 43, 13],
    ])
      k.box(x0, x0 + 6, 12, 12, z0, z0 + 6, c); // its plates on the front, mismatched
    for (const [x0, z0] of [
      [8, 47],
      [16, 49],
      [9, 36],
      [17, 37],
      [12, 42],
      [19, 43],
    ])
      k.box(x0 + 1, x0 + 1, 12, 12, z0 + 1, z0 + 1, 15); // rivets
    for (const x of [10, 21]) k.box(x, x + 1, 3, 12, 40, 58, 6); // the straps
    k.box(8, 23, 3, 12, 29, 30, 6); // the belt
    k.box(24, 24, 12, 12, 22, 29, 12); // the tag on its string
    k.box(23, 25, 12, 12, 18, 22, 12);
  }),
  // the cells on the loan clerk's desk: a steel tray of power cells in stacks, glowing faintly, what she lends; 0.3 m x 0.2 m
  cellTray: m128(17, 12, 9, k => {
    k.box(0, 16, 0, 11, 0, 0, 14);
    for (const x of [0, 16]) k.box(x, x, 0, 11, 1, 1, 14);
    for (const [x, y, n] of [
      [2, 2, 3],
      [6, 2, 4],
      [10, 2, 2],
      [13, 2, 3],
      [3, 7, 2],
      [8, 7, 4],
      [12, 7, 1],
    ])
      for (let i = 0; i < n; i++) k.box(x, x + 2, y, y + 2, 1 + i * 2, 2 + i * 2, i === n - 1 ? 16 + 11 : 15);
  }),
});

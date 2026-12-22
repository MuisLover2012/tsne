// ===== berth four: the hall Runner Seven sits in (content/levels/berth-four.js): its walls, its rails and fittings, and the
// lamps that wake one after another as you step in =====
// Tile keys as in content/README.md: `b4w` the hall's plate (a different panel on every storey), `b4r` a rib of the hall,
// `b4D5`..`b4D26` the great door, a key for each cell along it (its y), `b4W8`..`b4W20` the west wall over the landing (its y: the
// docks' hatch, the small 4, the control cabin's window). These walls are "tall": a texture for every storey from the pit floor.
const B4 = {
  step: 0.7, // seconds between one lamp waking and the next
  rise: 0.45, // how long a lamp takes to strike up
  lead: 0.8, // from stepping in to the first lamp
  storeys: 10, // a tall wall's storeys (the roof is 9.5)
  door: { y0: 5, y1: 27, high: 7.5, four: [19.5, 1.5, 22.5, 6.5] }, // the great door: cells along y, its height, the 4 [u0, z0, u1, z1]
  cabin: { y: [15.6, 18.4], z: [4.4, 5.6] }, // the control cabin's window on the west wall
  woke: false, // the lamps have been woken (saved)
  t0: null, // when they started to wake (null: dark)
  heard: 0, // how many clunks have sounded
};
// a tall wall: fn(u, z) gives [colour, shade] at u cells along the wall (world) and z cells above the pit floor; `back`: the
// wall is seen with its texture running backwards
function b4Tall(fn, at, back) {
  const tall = [];
  for (let s = 0; s < B4.storeys; s++)
    tall.push(
      Object.assign(
        mk((x, y) => fn(at + (back ? 31.5 - x : x + 0.5) / 32, s + (31.5 - y) / 32), {
          wear: 0.3,
          grain: 0.05,
          flat: true,
          seed: 940 + at + s,
        }),
        { wa: true },
      ),
    );
  return Object.assign({}, tall[0], { tall });
}
// the hall's plate: big plates of different sizes, a few darker or patched, a seam round each, a stain running down
function b4Plate(u, z, k) {
  const row = Math.floor(z * 1.5 + 0.2),
    w = 1.3 + hsh(row, k, 951) * 1.4,
    col = Math.floor((u + hsh(row, 3, 951) * 3) / w),
    du = (((u + hsh(row, 3, 951) * 3) % w) + w) % w,
    dz = (z * 1.5 + 0.2) % 1,
    kind = hsh(col, row, 952 + k);
  if (dz < 0.06 || du < 0.05) return [0, 0.25];
  if (dz > 0.93) return [13, 0.55]; // the lit lip under a seam
  if (kind < 0.07) return [13, 0.75 + (vnz(u * 5, z * 5, 953, 5) - 0.5) * 0.2]; // a newer patch
  if (kind > 0.93) return [15, dz > 0.3 && dz < 0.7 && (du * 8) % 1 < 0.45 ? 0.9 : 0.2]; // a louvre
  if ((du < 0.14 || du > w - 0.1) && (dz * 4) % 1 < 0.16) return [13, 0.45]; // rivets
  const streak = Math.max(0, vnz(u * 3, z * 0.5, 954, 6) - 0.62) * 1.6;
  return [14, 0.15 + (kind > 0.5 ? 0.28 : 0) + streak];
}
// a rib of the hall: a deep flange down the middle of the cell, lightening holes in its web
function b4Rib(u, z) {
  const f = u - Math.floor(u);
  if (f < 0.22 || f > 0.78) return b4Plate(u, z, 1);
  if (f < 0.3 || (f > 0.62 && f < 0.7)) return [13, 0.45];
  if (f > 0.7) return [0, 0.35];
  const d = Math.hypot(f - 0.46, ((z % 1) - 0.5) * 0.7);
  if (d < 0.1) return [0, 0.6];
  if (z % 2 > 1.9) return [13, 0.3];
  return [15, 0.05];
}
// the blocky 4: true inside it, `u` across 0..3 and `v` up 0..5
const b4Four = (u, v) =>
  u >= 0 && u < 3 && v >= 0 && v < 5 && ((u >= 2 && v >= 0) || (v >= 1.6 && v < 2.6) || (u < 1 && v >= 2.6));
// the great door: two leaves of ribbed plate meeting in the middle, a yellow and black band down the meeting edges, a pale
// worn 4 on the south leaf, a dead beacon at each upper corner
function b4DoorAt(u, z) {
  const D = B4.door,
    mid = (D.y0 + D.y1) / 2;
  // cold marker lights: a row over the door and one along its foot (they show with every lamp out: her shape stands against them)
  if (((z > D.high + 0.55 && z < D.high + 0.72) || (z > 0.45 && z < 0.62)) && (u - D.y0) % 2 < 0.3) return [27, 0];
  if (z > D.high) return z < D.high + 0.3 ? [13, 0.45] : z < D.high + 0.45 ? [0, 0.3] : b4Plate(u, z, 2);
  const edge = Math.min(u - D.y0, D.y1 - u),
    m = Math.abs(u - mid);
  if (edge < 0.3) return [13, edge < 0.1 ? 0.2 : 0.7]; // the frame
  if (Math.abs(edge - 0.85) < 0.28 && Math.abs(z - (D.high - 0.55)) < 0.28)
    return Math.hypot(edge - 0.85, z - (D.high - 0.55)) < 0.18 ? [2, 0.9] : [0, 0.2]; // a beacon, dark
  if (m < 0.07) return [0, 0.6]; // where the leaves meet
  if (m < 1) {
    if (m > 0.9) return [0, 0.2];
    const worn = vnz(u * 4, z * 4, 961, 5);
    return ((((u < mid ? -u : u) + z) / 0.8) | 0) & 1 ? [0, 0.3] : worn > 0.72 ? [14, 0.3] : [4, 0.55 + worn * 0.5];
  }
  const [a, b, c, d] = D.four,
    gu = ((u - a) / (c - a)) * 3,
    gv = ((z - b) / (d - b)) * 5;
  if (b4Four(gu, gv)) {
    const worn = vnz(u * 3.5, z * 3.5, 962, 6) + vnz(u * 11, z * 11, 963, 4) * 0.4;
    if (worn < 0.93) return [12, 0.25 + worn * 0.55]; // the paint, flaking
  }
  const zr = z % 1.5;
  if (zr < 0.1) return [13, 0.35]; // a rib across the leaf
  if (zr < 0.24) return [0, 0.35];
  if (m % 2.6 < 0.14) return [13, 0.6]; // and a stiffener down it
  if (m % 2.6 < 0.24) return [15, 0.5];
  if (zr > 1.34 && (u * 4) % 1 < 0.14) return [13, 0.55]; // bolts over each rib
  if (z < 0.35) return ((u + z) * 2.5) & 1 ? [4, 1.1] : [0, 0.3];
  const kind = hsh((m / 1.3) | 0, (z / 1.5) | 0, 964 + (u < mid ? 0 : 1));
  return [14, 0.2 + (kind > 0.7 ? 0.3 : 0) + (kind < 0.12 ? -0.15 : 0) + Math.max(0, vnz(u * 2, z * 0.4, 965, 6) - 0.6) * 1.8];
}
// the west wall over the landing: the docks' hatch, the small 4 over it, and high up the control cabin's lit window with
// somebody sitting in it
function b4WestAt(u, z) {
  // the hatch (cells y 13 and 14, the floor at 2): two leaves in a frame under a lintel, its foot striped
  if (u >= 13 && u < 15 && z >= 2 && z < 3.15) {
    const du = u - 14,
      v = z - 2;
    if (v > 1.02 || Math.abs(du) > 0.9) return [13, v > 1.08 ? 0.6 : 0.25];
    if (Math.abs(du) < 0.03) return [0, 0.2];
    if (v < 0.14) return ((u + z) * 6) & 1 ? [4, 0.8] : [0, 0.2];
    if (Math.abs(Math.abs(du) - 0.42) < 0.14 && Math.abs(v - 0.72) < 0.09) return [0, 0.5]; // a port in each leaf
    return [15, (v * 5) % 1 < 0.12 ? 0.5 : 0.05];
  }
  // the 4 over it
  const gu = ((14.38 - u) / 0.76) * 3, // (seen from the east, u runs to the left)
    gv = ((z - 3.45) / 1.15) * 5;
  if (b4Four(gu, gv) && vnz(u * 9, z * 9, 966, 5) < 0.75) return [12, 0.6];
  // the cabin: a box standing out of the wall, a long window, mullions, a warm room behind and a figure at the desk
  const C = B4.cabin,
    [a, b] = C.y,
    [lo, hi] = C.z;
  if (u > a - 0.35 && u < b + 0.35 && z > lo - 0.45 && z < hi + 0.35) {
    if (u < a || u > b || z < lo || z > hi) return [13, z > hi + 0.2 ? 0.2 : z < lo - 0.3 ? 0.9 : 0.5];
    if (((u - a) / (b - a)) * 3 < 0.04 || Math.abs((((u - a) / (b - a)) * 3) % 1) < 0.05) return [0, 0.2];
    const h = Math.hypot((u - 16.55) * 1.1, z - 5.08); // the sitter: a head, shoulders, the chair's back
    if (h < 0.17 || (z < 4.95 && Math.abs(u - 16.55) < 0.34 - (z - 4.4) * 0.15) || (z < 5.1 && Math.abs(u - 16.98) < 0.07))
      return [0, 0.3];
    if (z < 4.62) return [15, 0.3]; // the desk
    if (Math.abs(u - 17.65) < 0.22 && Math.abs(z - 4.85) < 0.12) return [27, 0]; // one screen
    return z > 5.45 || Math.hypot(u - 16.2, (z - 5.3) * 1.4) < 0.45 ? [20, 0] : [19, 0]; // warm light
  }
  return b4Plate(u, z, 3);
}
WTEX.b4w = b4Tall((u, z) => b4Plate(u, z, 0), 0);
WTEX.b4r = b4Tall(b4Rib, 0);
for (let y = B4.door.y0; y < B4.door.y1; y++) WTEX["b4D" + y] = b4Tall(b4DoorAt, y, true);
for (let y = 8; y <= 20; y++) WTEX["b4W" + y] = b4Tall(b4WestAt, y, false);
// the dark under the lock's floor, inside her: nothing to see
WTEX.b4k = mk(() => [0, 0.5], { wear: 0, flat: true, seed: 939 });
WTEX.b4k.up = WTEX.b4k;
// ----- its fittings: 32 voxels to a cell -----
// a hand chain n cells long: thin posts a cell apart, two chains slung between them, a toe board
const b4Chain = n =>
  model(32 * n, 2, 15, k => {
    for (let x = 0; x <= 32 * n; x += 32) {
      const px = Math.min(x, 32 * n - 2);
      k.box(px, px + 1, 0, 1, 0, 13, 14);
      k.box(px, px + 1, 0, 1, 14, 14, 13);
    }
    for (let x = 0; x < 32 * n; x++) {
      const sag = Math.round(Math.sin(((x % 32) / 32) * Math.PI) * 1.4);
      k.box(x, x, 0, 0, 13 - sag, 13 - sag, 14);
      k.box(x, x, 0, 0, 7 - sag, 7 - sag, 15);
    }
    k.box(0, 32 * n - 1, 0, 1, 0, 0, 14);
  });
for (const n of [1, 2, 3, 4]) PROP_M["b4Chain" + n] = Object.assign(b4Chain(n), { noShadow: true });
Object.assign(PROP_M, {
  // a marker light set in the pit floor: a squat steel pot with a teal lens
  b4Mark: Object.assign(
    model(6, 6, 3, k => {
      k.box(0, 5, 0, 5, 0, 1, 15);
      k.box(1, 4, 1, 4, 2, 2, 27);
    }),
    { thru: true, noShadow: true },
  ),
  // a work lamp stood on the pit floor, tipped up at her belly: a tripod foot, a squat head, its face up
  b4Floodlamp: Object.assign(
    model(14, 14, 12, k => {
      k.box(1, 12, 6, 7, 0, 0, 14);
      k.box(6, 7, 1, 12, 0, 0, 14);
      k.box(6, 7, 6, 7, 1, 6, 13);
      k.box(3, 10, 3, 10, 7, 9, 15);
      k.box(4, 9, 4, 9, 10, 10, 20);
    }),
    { noShadow: true },
  ),
  // the housing of one of the hall's lamps, hung on a short arm (its light comes from the level's `lamps`)
  b4Fitting: Object.assign(
    model(16, 10, 9, k => {
      k.box(6, 9, 4, 5, 6, 8, 15);
      k.box(0, 15, 1, 8, 2, 5, 14);
      k.box(1, 14, 2, 7, 6, 6, 13);
      k.box(1, 14, 2, 7, 1, 1, 0);
    }),
    { thru: true, noShadow: true },
  ),
  // a hose dumped on the pit floor: two loose coils and its coupling
  b4Hose: Object.assign(
    model(30, 22, 4, k => {
      k.ring(11, 11, 7, 9, 0, 1, 15);
      k.ring(14, 12, 6, 7.6, 1, 2, 0);
      k.box(20, 29, 11, 12, 0, 1, 15);
      k.box(27, 29, 10, 13, 0, 2, 13);
    }),
    { soft: true, noShadow: true },
  ),
  // a cradle arm up from the pit floor under her belly: a bolted foot, a braced post, a padded saddle. 1.7 cells high
  b4Cradle: model(26, 34, 54, k => {
    k.box(2, 23, 4, 29, 0, 3, 15);
    for (const x of [3, 22]) for (const y of [5, 28]) k.box(x, x, y, y, 4, 4, 13);
    k.box(8, 17, 12, 21, 4, 45, 14);
    k.box(10, 15, 21, 21, 8, 40, 15);
    for (let z = 4; z < 36; z++) k.box(11, 14, Math.round(28 - z * 0.2), Math.round(28 - z * 0.2) + 1, z, z, 13); // a brace
    k.box(7, 18, 11, 22, 30, 32, 3); // a band of old paint
    k.box(4, 21, 6, 27, 46, 49, 13);
    k.box(5, 20, 7, 26, 50, 53, 0); // the pad
  }),
  // a clamp at her tail: a heavy jaw on a post
  b4Clamp: model(16, 20, 50, k => {
    k.box(2, 13, 4, 15, 0, 2, 15);
    k.box(5, 10, 7, 12, 3, 40, 14);
    k.box(3, 12, 2, 17, 40, 43, 13);
    k.box(3, 12, 2, 4, 44, 49, 13);
    k.box(3, 12, 15, 17, 44, 49, 13);
    k.box(6, 9, 6, 13, 20, 23, 4);
  }),
  // the dead control post by the great door: a slanted desk with a cracked dark screen, two levers and a brass plate
  b4Post: model(18, 14, 36, k => {
    k.box(3, 14, 2, 11, 0, 2, 15);
    k.box(6, 11, 4, 9, 3, 22, 14);
    k.box(1, 16, 1, 12, 23, 27, 13);
    k.box(2, 15, 2, 9, 28, 28, 14);
    k.box(3, 10, 3, 6, 29, 29, 0);
    k.box(12, 12, 4, 4, 29, 34, 2);
    k.box(14, 14, 4, 4, 29, 32, 13);
    k.box(4, 13, 13, 13, 16, 21, 4);
    k.box(5, 12, 13, 13, 18, 19, 15);
  }),
  // a chain hoist under the roof: a trolley on its beam, a drum, a long chain down to a hook. 3.5 cells of chain
  b4Hoist: Object.assign(
    model(20, 10, 124, k => {
      k.box(0, 19, 3, 6, 120, 123, 14); // the beam's stub
      k.box(3, 16, 1, 8, 110, 119, 15);
      k.box(5, 14, 0, 9, 111, 116, 4);
      for (let z = 8; z < 110; z++) {
        k.box(8, 8, 4, 5, z, z, z % 4 < 2 ? 13 : 14);
        if (z > 20) k.box(12, 12, 4, 4, z, z, z % 4 < 2 ? 14 : 15);
      }
      k.box(6, 11, 3, 6, 4, 9, 13); // the block
      k.box(8, 9, 4, 5, 0, 3, 13);
      k.box(10, 11, 4, 5, 0, 1, 13);
    }),
    { thru: true, noShadow: true },
  ),
});
// ----- the lamps waking: a level lamp with `fl: "b4wake"` and its place in the order as `seed` stays dark until berthWake, then
// strikes up in its turn (its share of the light map is worked like a broken lamp's, 04a-light) -----
FLICKER.b4wake = (t, n) => {
  if (B4.t0 == null) return 0;
  const a = (t - B4.t0 - B4.lead - (n - 1) * B4.step) / B4.rise;
  if (a >= 1) return 1;
  if (a <= 0) return 0;
  return a < 0.45 ? (a < 0.18 ? 0.7 : 0.15) : a; // it catches, drops, and comes up
};
// wake the hall's lamps, from stern to nose (the first time you step in; later they are found on)
function berthWake() {
  if (B4.woke) return;
  B4.woke = true;
  B4.t0 = TIME;
  B4.heard = 0;
}
// the clunk of each lamp as it strikes, from where it hangs
on("tick", () => {
  if (B4.t0 == null || !LEVEL || LEVEL.id !== "berth-four") return;
  const due = Math.floor((TIME - B4.t0 - B4.lead) / B4.step) + 1;
  for (const l of LAMPS)
    if (l.fl === "b4wake" && l.seed > B4.heard && l.seed <= due) {
      B4.heard = l.seed;
      sfx("liftThud", 0.7, { pos: [l.x, l.y] });
      sfx("clank", 0.3, { pos: [l.x, l.y] });
    }
});
on("exit", d => {
  if (d.to === "berth-four") berthWake();
});
on("newgame", () => {
  B4.woke = false;
  B4.t0 = null;
});
saveable(
  "berthfour",
  () => B4.woke,
  d => {
    B4.woke = !!d;
    B4.t0 = d ? TIME - 99 : null;
  },
);

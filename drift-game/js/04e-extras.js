// ===== interior props: Berth Row extras, standing water and broken things =====
// ===== Berth Row extras: things only the row uses =====
Object.assign(PROP_M, {
  // a narrow window slot 1 x 0.5 m on a berth's back wall: a steel frame round dark glass with a few pin lights of the fleet
  windowSlot: m64(30, 3, 15, k => {
    k.box(0, 29, 0, 2, 0, 14, 15);
    k.box(2, 27, 2, 2, 2, 12, 0);
    for (const [x, z, c] of [
      [5, 9, 28],
      [11, 5, 28],
      [17, 10, 28],
      [22, 4, 28],
      [24, 8, 27],
    ])
      k.box(x, x, 2, 2, z, z, c);
    k.box(8, 20, 2, 2, 3, 3, 15); // the dim edge of a far hull
    k.box(0, 29, 0, 2, 0, 1, 14);
  }),
  // a rolled bedroll a runner sleeps on, 0.9 m long, with a strap
  bedroll: m64(30, 12, 7, k => {
    k.box(0, 29, 0, 11, 0, 0, 15);
    k.cylX(6, 3, 3, 1, 28, 14);
    for (const x of [8, 20]) k.cylX(6, 3, 3.4, x, x + 1, 3);
    k.box(24, 29, 1, 10, 4, 5, 13);
  }),
  // a dim lit grating strip 1.4 m long for the middle of a hall floor (flat, you walk over it)
  floorStrip: model(64, 6, 1, k => {
    k.box(0, 63, 0, 5, 0, 0, 15);
    for (let x = 2; x < 62; x += 4) k.box(x, x + 1, 1, 4, 0, 0, 0);
    k.box(0, 63, 0, 0, 0, 0, 14);
    k.box(0, 63, 5, 5, 0, 0, 14);
  }),
  // a cup (3 cm) for a desk or a shelf
  cup: m64(4, 4, 5, k => {
    k.cyl(2, 2, 1.9, 0, 4, 13);
    k.box(1, 2, 1, 2, 4, 4, 0);
    k.box(4, 4, 1, 2, 1, 3, 13);
  }),
  // a poster on a wall 0.35 x 0.5 m, a faded fleet chart in no real script (hang it with z about 0.5)
  poster: m64(12, 1, 17, k => {
    k.box(0, 11, 0, 0, 0, 16, 13);
    k.box(1, 10, 0, 0, 1, 15, 8);
    for (const [x, z, w, h, c] of [
      [2, 11, 3, 3, 3],
      [6, 8, 4, 2, 4],
      [3, 4, 2, 2, 11],
      [7, 3, 3, 3, 3],
      [2, 7, 1, 1, 12],
    ])
      k.box(x, x + w - 1, 0, 0, z, z + h - 1, c);
  }),
  // a framed picture 0.25 x 0.3 m (hang it with z about 0.55)
  framePic: m64(8, 2, 10, k => {
    k.box(0, 7, 0, 1, 0, 9, 15);
    k.box(1, 6, 1, 1, 1, 8, 13);
    k.box(2, 5, 1, 1, 2, 4, 14);
    k.box(3, 4, 1, 1, 6, 7, 12);
  }),
  // a jacket on a wall hook (hang it with z about 0.3)
  jacket: m64(10, 4, 18, k => {
    k.box(2, 7, 0, 0, 16, 17, 15);
    k.box(1, 8, 1, 3, 3, 15, 7);
    k.box(0, 0, 1, 3, 4, 12, 7);
    k.box(9, 9, 1, 3, 4, 12, 7);
    k.box(2, 7, 3, 3, 3, 10, 8);
    k.box(4, 5, 3, 3, 4, 14, 13);
  }),
});
PROP_M.floorStrip.soft = true;
for (const m of ["windowSlot", "poster", "framePic", "jacket", "cup"]) PROP_M[m].noShadow = true;

// bathroom tiles (tile N, Berth Row's bathroom): small green tiles in a grubby grout, a darker band low down
WTEX.N = wall(
  (x, y) => {
    if (x % 5 === 0 || y % 5 === 0) return [13, -0.25];
    const v = hsh((x / 5) | 0, (y / 5) | 0, 71);
    return [y > 22 ? 7 : v < 0.2 ? 7 : 6, -0.1 + v * 0.25];
  },
  { k: 72, dirt: 1.4 },
);

// Things that hang on a wall, lie on the floor or stand on something are not obstacles (the engine's prop footprint ignores height):
// soft props, and anything lifted 0.2 or more off the floor, do not block the player or offer a vault.
on("built", () => {
  for (const p of PROPS) if (p.mm && (p.mm.soft || p.mm.step || (p.z || 0) >= 0.2)) p.hx = p.hy = -1;
});
// Furniture never offers a vault (js/13a-move.js vaultSpot): you can't hop a bar, a shop counter or a bed into a corner you can't
// leave. Small seats and bins are `step`: you push past them (a chair, a stool), so a room is never shut by its furniture.
for (const m of (
  "bed desk armchair wardrobe locker toiletT basinT barRound tableR riser backShelf stall crateStack bench2 counterShop " +
  "planterDead column parapet bedroll"
).split(" "))
  PROP_M[m].noVault = true;
for (const m of ["chairS", "chairB", "barStool", "stoolHigh", "binS"]) PROP_M[m].step = true;

// ===== standing water on the Well's plaza =====
// a puddle of standing water (not in the agreed list: the Well asks for one)
PROP_M.puddle = model(40, 30, 1, k => k.ell(19.5, 14.5, 19, 14, 0, 0, 0), 32, true);
PROP_M.puddle.soft = true;
PROP_M.puddle.noShadow = true;

// the Dry Cell's patched quarter of the round counter: the same shape as barRound for now
PROP_M.barRoundB = PROP_M.barRound;

// the dark slot in a door frame's stop that a sliding leaf runs into (js/13-world.js frameDoor)
WTEX.dslot = wall(() => [0, -0.6], { k: 91, dirt: 0 });

// ===== broken things, for a ship in disarray (round 5): each one at real scale, each with a cause =====
// a line of voxels from a to b ([x, y, z]), bowed down by sag at its middle (a cable), t voxels thick
function sagLine(k, a, b, sag, c, t = 0) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2) + 1;
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      x = Math.round(a[0] + (b[0] - a[0]) * u),
      y = Math.round(a[1] + (b[1] - a[1]) * u),
      z = Math.round(a[2] + (b[2] - a[2]) * u - sag * 4 * u * (1 - u));
    k.box(x, x + t, y, y, z, z + t, c);
  }
}
Object.assign(PROP_M, {
  // a service panel 0.55 x 0.85 m hanging open on its hinge: the boards and breakers inside, a few breakers gone, a loom of
  // cables pulled out and spilling down to a coil on the deck. Its back to the wall, on the floor (stand it at z 0)
  panelOpen: m64(30, 12, 44, k => {
    k.box(0, 17, 0, 1, 16, 41, 14); // the surround
    k.box(0, 17, 1, 1, 41, 41, 13);
    k.box(2, 15, 1, 1, 18, 39, k.E); // the open box
    k.box(2, 15, 0, 0, 18, 39, 0);
    k.box(3, 14, 0, 0, 28, 37, 7); // a board
    k.box(4, 6, 1, 1, 30, 33, 15);
    k.box(9, 12, 1, 1, 29, 31, 13);
    for (const x of [3, 9, 12]) k.box(x, x + 1, 1, 1, 21, 24, 12); // breakers; one gone
    for (let i = 0; i <= 9; i++) k.box(18 + i, 18 + i, 2 + ((i * 0.9) | 0), 2 + ((i * 0.9) | 0), 17, 40, i ? 14 : 15); // the door, swung out
    k.box(25, 25, 9, 9, 27, 30, 13); // its latch
    [2, 4, 0, 9].forEach((c, j) => sagLine(k, [4 + 3 * j, 1, 19], [3 + 4 * j, 6 + j, 1], -6 - j * 2, c)); // the loom, out and down
    k.ring(10, 8, 1.5, 3.5, 0, 1, 0); // coiled on the deck
  }),
  // a cable run that came off its clips: three cables sagging between two clips a cell apart, one parted and dangling,
  // its copper showing. Hang it high on a wall (z about 0.75)
  cableHang: m64(64, 6, 28, k => {
    for (const x of [2, 61]) k.box(x - 1, x + 1, 0, 2, 24, 27, 15);
    sagLine(k, [2, 1, 25], [61, 1, 25], 6, 0);
    sagLine(k, [2, 3, 25], [61, 3, 25], 10, 15);
    sagLine(k, [61, 4, 25], [36, 5, 18], 3, 2); // the parted one
    sagLine(k, [36, 5, 18], [33, 5, 4], 0, 2);
    k.box(33, 33, 5, 5, 2, 3, 3);
  }),
  // a stretch of square duct one cell long with a deep dent in its face and a strap hanging loose under it; high on a wall
  // (z about 0.6)
  ductDent: m64(64, 14, 20, k => {
    k.bev(0, 63, 1, 13, 6, 19, 13, 1);
    for (const x of [0, 31, 62]) k.box(x, x + 1, 1, 13, 6, 19, 14); // seams
    for (const x of [1, 60]) k.box(x, x + 2, 0, 1, 5, 19, 15); // brackets
    for (let z = 6; z <= 19; z++)
      for (let x = 30; x <= 52; x++) {
        const d = Math.hypot((x - 41) / 10, (z - 12) / 6);
        if (d >= 1) continue;
        const dep = Math.round((1 - d) * 4);
        k.box(x, x, 13 - dep + 1, 13, z, z, k.E);
        k.box(x, x, 13 - dep, 13 - dep, z, z, d < 0.3 ? 15 : 14);
      }
    k.box(18, 19, 12, 12, 0, 6, 15); // the loose strap
  }),
  // a wall fan 0.7 m across that has stopped: the housing, the grille, three blades standing still, one bent, a rag caught
  // in it. On a wall (z about 0.45)
  fanStopped: m64(21, 5, 21, k => {
    for (let z = 0; z < 21; z++)
      for (let x = 0; x < 21; x++) {
        const dx = x - 10,
          dz = z - 10,
          d = Math.hypot(dx, dz),
          a = Math.atan2(dz, dx);
        if (d > 10.5) continue;
        if (d > 8.5) k.box(x, x, 0, 3, z, z, 14);
        else {
          k.box(x, x, 0, 0, z, z, 0);
          for (let j = 0; j < 3; j++) {
            const off = Math.abs(((a - 0.4 - (j * 2 * Math.PI) / 3 + 9 * Math.PI) % (2 * Math.PI)) - Math.PI);
            if (d > 2 && d < (j === 1 ? 5.5 : 7.8) && off < 0.32) k.box(x, x, j === 1 ? 3 : 2, j === 1 ? 3 : 2, z, z, 13);
          }
          if (d < 2.2) k.box(x, x, 0, 3, z, z, 15);
          if (z % 4 === 1) k.box(x, x, 4, 4, z, z, 15); // the grille
        }
      }
    k.box(13, 15, 4, 4, 14, 17, 7); // a rag caught in the grille
  }),
  // cargo dumped and never moved: a crate on its side with another slewed on top, one tipped against it with its lid on
  // the deck and its packs spilled out; 1.4 x 1.0 x 0.9 m
  crateDump: m64(42, 30, 27, k => {
    k.bev(1, 19, 3, 21, 0, 17, 14, 1);
    k.box(1, 19, 3, 21, 8, 9, 15);
    k.box(6, 12, 21, 21, 11, 14, 4); // a stencil
    for (const [x, y] of [
      [1, 21],
      [19, 21],
    ])
      k.box(x - (x > 1 ? 1 : 0), x + (x > 1 ? 0 : 1), y, y, 0, 17, 15); // its corner posts
    k.box(1, 19, 21, 21, 16, 17, 15);
    k.box(1, 19, 21, 21, 0, 1, 15);
    k.bev(4, 15, 7, 17, 18, 26, 15, 1);
    for (let z = 0; z <= 17; z++) {
      const o = (z * 0.45) | 0;
      k.box(21 + o, 32 + o, 9, 23, z, z, z % 8 === 0 || z === 17 ? 15 : 14);
      k.box(21 + o, 22 + o, 23, 23, z, z, 15); // its edges
      k.box(31 + o, 32 + o, 23, 23, z, z, 15);
    }
    k.box(24, 40, 1, 6, 0, 1, 14); // its lid
    k.box(30, 33, 24, 27, 0, 2, 13); // spilled packs
    k.box(20, 23, 25, 28, 0, 3, 7);
    k.box(35, 37, 20, 22, 0, 1, 12);
    k.ell(38.5, 26.5, 1.4, 1.4, 0, 3, 13);
  }),
  // a heap of rubbish in a corner: bags, a crushed can, wrappers; you can push through it. 0.9 x 0.7 m
  trashPile: m64(27, 21, 14, k => {
    k.ball(8, 10, 5, 7, 6, 5, 15);
    k.ball(18, 8, 4, 6, 5, 4.5, 0);
    k.ball(13, 15, 3, 5, 4, 3, 8);
    k.ell(23, 16, 1.2, 1.2, 0, 3, 13);
    k.box(3, 6, 17, 18, 0, 0, 12);
    k.box(20, 22, 3, 4, 0, 0, 2);
    k.box(10, 11, 18, 20, 0, 0, 4);
  }),
  // a tarp thrown over a stack of cargo and tied down: sagging, folds, two ropes over it; 1.3 x 1.0 x 0.9 m
  tarp: m64(38, 30, 28, k => {
    for (let y = 0; y < 30; y++)
      for (let x = 0; x < 38; x++) {
        const d = Math.hypot(Math.max(0, Math.abs(x - 18.5) - 12), Math.max(0, Math.abs(y - 14.5) - 8));
        if (d > 6) continue;
        const top = Math.round(
          d > 0 ? 25 * (1 - d / 6) ** 0.45 : 25 + Math.sin(x * 0.5 + y * 0.3) - (x > 14 && x < 23 ? 1.5 : 0),
        );
        k.box(x, x, y, y, 0, top, Math.sin(x * 0.7 + y * 0.2) > 0.7 ? 8 : 7);
        k.box(x, x, y, y, 0, 0, 15); // the hem
        if (x === 10 || x === 27) k.box(x, x, y, y, top + 1, top + 1, 3); // the ropes
      }
  }),
  // a wall screen 0.8 x 0.5 m, dead and cracked from a blow, a sliver of it stuck lit; on a wall (z about 0.55)
  screenCracked: m64(24, 3, 16, k => {
    k.box(0, 23, 0, 2, 0, 15, 15);
    k.box(1, 22, 2, 2, 1, 14, 0);
    k.box(2, 7, 2, 2, 11, 13, 27); // stuck lit
    for (let j = 0; j < 6; j++) {
      const a = j * 1.1 + 0.3;
      for (let r = 1; r < 9; r++) {
        const x = Math.round(15 + Math.cos(a) * r),
          z = Math.round(7 + Math.sin(a) * r * 0.8);
        if (x > 0 && x < 23 && z > 0 && z < 15) k.box(x, x, 2, 2, z, z, 13);
      }
    }
  }),
  // a bucket put under a leak, half full of water; 0.35 m. Pair it with a `drip` fx over it
  bucketLeak: m64(11, 11, 12, k => {
    k.ring(5.5, 5.5, 4.2, 5.4, 0, 10, 7);
    k.ell(5.5, 5.5, 5, 5, 0, 0, 7);
    k.ell(5.5, 5.5, 4.2, 4.2, 6, 6, 8); // the water
    k.box(4, 4, 4, 4, 6, 6, 10);
    k.box(0, 10, 5, 5, 11, 11, 13); // the handle
  }),
  // two pipes one cell long (like pipeRun), the lower one leaking under a rag bound on with tape, rust round it; high on
  // a wall (z about 0.85). Pair it with a `drip` fx under the rag and a `stain` or `rust` grime on the wall below
  pipeRag: m64(64, 9, 13, k => {
    k.cylX(4.5, 9.5, 2.5, 0, 63, 14);
    k.cylX(4.5, 3.5, 3, 0, 63, 13);
    k.paint(28, 48, 0, 8, 0, 7, (x, y, z) => (hsh(x, z, 47) < 0.3 ? 2 : undefined)); // rust
    k.cylX(4.5, 3.5, 4, 34, 41, 12); // the rag
    for (const x of [34, 41]) k.cylX(4.5, 3.5, 4.2, x, x, 15); // tape
  }),
  // a tube lamp hanging by one chain, the other gone: tilted down, dead. Hang it from the ceiling (z about 0.95 in a 1.2
  // high room; its top is the mount); a lamp with `dead: true` and `hang: true` at the same spot leaves no ceiling lamp
  lampHang: m64(36, 6, 24, k => {
    k.box(4, 8, 1, 5, 22, 23, 15); // the mount
    k.box(6, 6, 3, 3, 14, 21, 14); // its chain
    k.box(29, 31, 1, 5, 22, 23, 15);
    k.box(30, 30, 3, 3, 19, 21, 14); // the broken chain's stub
    for (let i = 0; i <= 26; i++) {
      const x = 6 + i,
        z = Math.round(13 - i * 0.42);
      k.box(x - 1, x, 1, 5, z - 1, z + 1, 14);
      k.box(x - 1, x, 2, 4, z - 2, z - 2, 13); // the dead tube
    }
  }),
});
for (const m of ["cableHang", "ductDent", "fanStopped", "screenCracked", "pipeRag", "lampHang", "panelOpen"])
  Object.assign(PROP_M[m], { thru: true, noShadow: true });
PROP_M.trashPile.step = true;
for (const m of ["crateDump", "tarp"]) PROP_M[m].noVault = true;
// cables come off a roof truss, for a tall hall (thru; 1.5 x 0.1 x 1.1 cells; its top is the truss's foot): two loops sagging
// between their clamps, one parted and hanging with a bare end. Thick enough to read from the floor far below
PROP_M.trussCable = Object.assign(
  model(48, 3, 36, k => {
    for (const x of [1, 30, 46]) k.box(x - 1, x + 1, 0, 2, 33, 35, 15);
    sagLine(k, [1, 0, 34], [30, 0, 34], 10, 0);
    sagLine(k, [1, 2, 34], [46, 2, 34], 17, 15);
    sagLine(k, [30, 1, 34], [37, 1, 16], 2, 0); // the parted one
    sagLine(k, [37, 1, 16], [36, 1, 3], 0, 0);
    k.box(36, 36, 1, 1, 1, 2, 3);
  }),
  { thru: true, noShadow: true },
);

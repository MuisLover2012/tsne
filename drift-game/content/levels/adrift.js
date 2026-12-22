// ===== Levels: the hangar as it comes apart (`loose`) and adrift, long after (`adrift`) =====
(() => {
  // what both share: the hall is all yard (`shell`), its floor one cell up, and what is left of the weight
  const base = (w, h) => ({
      w,
      h,
      floorh: Array.from({ length: h }, () => Array(w).fill(0)),
      shell: true,
      walls: "ship",
      ceil: 14,
      amb: 2.3,
      gain: 3,
      fog: 0.018,
      air: { fog: 0.1, dens: 0.04, fc: [16, 20, 32], hi: 0.35, hr: 0.5, lc: [255, 172, 92] },
      dress: 0,
      noVault: true,
      setups: [{ name: "The hangar", foes: [] }],
    }),
    floor = (L, z, ...boxes) => {
      for (const [x0, y0, x1, y1] of boxes) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L.floorh[y][x] = z;
      return L;
    };
  // ---- as it comes apart ----
  const OX = 8,
    OY = 3,
    A = floor(base(44, 30), 1, [OX, OY, OX + 29, OY + 21], [1, OY + 9, OX - 1, OY + 11]);
  addLevel(
    withHangar(
      {
        ...A,
        id: "loose",
        name: "The launch hangar",
        rects: [[1, OY + 9, OX - 2, OY + 11]],
        props: [["package", OX + 17.7, OY + 12.95, 2.2]],
        lamps: [
          {
            x: OX + 11.6,
            y: OY + 18.6,
            z: 2.5,
            r: 6.5,
            i: 3,
            c: [255, 196, 130],
            hang: true,
            cone: false,
            fl: "hangar",
            seed: 7,
          },
        ], // comes on as the others fail
        hangarShut: true,
        life: "loose",
        spawn: [OX + 18.2, OY + 13.6, -1.2],
        dust: 260,
        seed: 6107,
        acoustics: { room: "metal", floor: "metal" },
      },
      OX,
      OY,
      1,
    ),
  );
  // ---- adrift: the same hall torn open and dark, a stump of the corridor west of it, and one small room off that which still holds air ----
  const AX = 18,
    AY = 6,
    B = floor(
      base(58, 36),
      1,
      [AX, AY, AX + 29, AY + 21], // the hall
      [AX - 7, AY + 9, AX - 1, AY + 11], // the stump of the corridor
      [11, 10, 15, 14], // the room, and its door
      [AX + 30, AY + 8, AX + 34, AY + 14], // a tongue of hull that sticks out beyond the mouth: you can stand on it
    ),
    // the room, the stump and the tongue, as boxes: [x0, x1, y0, y1, z0, z1, colour, look, scale] from the floor up
    R = 1,
    part = (boxes, more) => ({ at: [0, 0, R], boxes, room: true, live: true, gain: 2, ...more }),
    stump = [
      [11.7, 17.6, 18, 18.4, 0, 3.4, 14, "plate", 2],
      [12.6, 17.6, 14.95, 18.1, 3.2, 3.5, 15, "plate", 2.4],
      [11.2, 13, 14.05, 14.95, 0, 3.4, 15, "plate", 2],
      [14, 17.6, 14.05, 14.95, 0, 3.4, 14, "plate", 2],
      [13, 14, 14.05, 14.95, 2.1, 3.4, 15, "plate", 1.6],
      // its torn end: the deck's edge, a rib, a pipe that ends in nothing, a plate bent out
      [10.4, 11.05, 15, 18, -0.4, 0.02, 14, "plate", 1.6],
      [10.9, 11.2, 14.1, 14.6, 0, 3.9, 15, "plate", 1],
      [11.3, 11.6, 17.9, 18.5, 0, 2.6, 15, "plate", 1],
      [9.6, 17.6, 17.72, 17.95, 2.6, 2.83, 13, "tank", 0.8],
      [10.1, 17.6, 15.02, 15.2, 2.75, 2.9, 2, "tank", 0.6],
      [11.9, 12.5, 15.4, 16.7, 3.2, 3.4, 15, "truss", 0.6],
      [13.6, 16.4, 17.9, 18.02, 1.1, 1.3, 4, "hazard", 0.7],
      [12.9, 13.02, 14.9, 15.02, 0, 2.2, 4, "hazard", 0.5],
      [13.98, 14.1, 14.9, 15.02, 0, 2.2, 4, "hazard", 0.5],
      [12.9, 14.1, 14.9, 15.02, 2.1, 2.24, 4, "hazard", 0.5],
    ],
    room = [
      [10.6, 11.02, 9.6, 14.1, 0, 2.7, 14, "plate", 1.6],
      [10.6, 16.4, 9.6, 10.02, 0, 2.7, 15, "plate", 1.6],
      [15.98, 16.4, 9.6, 14.1, 0, 2.7, 14, "plate", 1.6],
      [10.6, 16.4, 9.6, 14.95, 2.6, 2.9, 15, "plate", 1.8],
      [11.02, 13, 13.95, 14.08, 0, 2.6, 13, "rib", 0.8],
      [14, 15.98, 13.95, 14.08, 0, 2.6, 13, "rib", 0.8],
      [13, 14, 13.95, 14.08, 2.1, 2.6, 13, "plate", 0.8],
      [11.02, 15.98, 10.02, 10.12, 0, 0.7, 13, "rib", 0.7],
      [11.02, 11.2, 10.1, 13.9, 2.1, 2.3, 13, "tank", 0.6],
      [11.02, 15.98, 10.02, 10.2, 2.35, 2.5, 2, "tank", 0.6],
      // the lamp's housing over the crank, and the crank's box under it
      [13.2, 13.8, 10.02, 10.24, 1.42, 1.62, 15, "plate", 0.6],
      [13.26, 13.74, 10.1, 10.26, 1.36, 1.43, 20, "hangar 10"],
      [13.3, 13.7, 10.02, 10.3, 0.34, 0.66, 4, "plate", 0.6],
      [13.47, 13.53, 10.08, 10.14, 0.66, 1.42, 2],
      // the air: a pipe down from the tank along the wall, its box, a square wheel, the neck a bottle goes on
      [11.02, 11.1, 12.16, 12.24, 0.62, 2.12, 13, "tank", 0.4],
      [11.02, 11.14, 12, 12.4, 0.36, 0.64, 15, "plate", 0.6],
      ...[[12.12, 12.28, 0.55, 0.58], [12.12, 12.28, 0.42, 0.45], [12.12, 12.15, 0.45, 0.55], [12.25, 12.28, 0.45, 0.55], [12.15, 12.25, 0.49, 0.51]].map(q => [11.14, 11.17, ...q, 4]), // prettier-ignore
      [11.1, 11.2, 12.31, 12.36, 0.4, 0.45, 13],
      [14.25, 14.95, 10.02, 10.42, 0.56, 0.61, 14, "plate", 0.6], // a shelf beside it
      [14.3, 14.34, 10.02, 10.36, 0.3, 0.56, 15],
      [14.86, 14.9, 10.02, 10.36, 0.3, 0.56, 15],
    ],
    tongue = [
      [AX + 29.6, AX + 35, AY + 8, AY + 15, -0.6, 0.01, 14, "plate", 2.2],
      [AX + 29.6, AX + 34.2, AY + 7.2, AY + 8, -0.6, -0.1, 15, "plate", 2],
      [AX + 34, AX + 36.4, AY + 9.4, AY + 11.2, -0.55, -0.12, 15, "plate", 1.6],
      [AX + 35, AX + 35.7, AY + 12.3, AY + 15, -0.5, -0.05, 14, "plate", 1.6],
      [AX + 31.2, AX + 31.5, AY + 14.6, AY + 15.1, 0, 3.4, 15, "plate", 1],
      [AX + 33.6, AX + 33.9, AY + 14.7, AY + 15.1, 0, 1.7, 15, "plate", 1],
      [AX + 30, AX + 33.8, AY + 14.8, AY + 14.95, 0.95, 1.05, 4, "hazard", 0.6],
      [AX + 30, AX + 32.2, AY + 7.9, AY + 8.05, 0.95, 1.05, 4, "hazard", 0.6],
      [AX + 32, AX + 32.2, AY + 7.8, AY + 8.1, 0, 1.05, 15, "plate", 1],
    ],
    // a cable as a row of short pieces that sags from a to b
    cable = (a, b, sag, c = 0, n = 34, r = 0.03) =>
      Array.from({ length: n }, (_, i) => {
        const [p, q] = [i / n, (i + 1) / n].map(u => a.map((v, k) => v + (b[k] - v) * u - (k === 2 ? sag * 4 * u * (1 - u) : 0)));
        return [0, 1, 2].flatMap(k => [Math.min(p[k], q[k]) - r, Math.max(p[k], q[k]) + r]).concat(c);
      }),
    // a deck plate that is gone: the dark under it, the ribs across, a pipe along; its torn rim
    gap = (x0, x1, y0, y1, n) => [
      [x0, x1, y0, y1, 0.01, 0.014, 0],
      ...Array.from({ length: n }, (_, i) => x0 + ((i + 0.6) * (x1 - x0)) / n).map(x => [
        x,
        x + 0.13,
        y0,
        y1,
        0.012,
        0.03,
        13,
        "rib",
        0.8,
      ]),
      [x0, x1, y0 + (y1 - y0) * 0.55, y0 + (y1 - y0) * 0.55 + 0.1, 0.012, 0.04, 2, "tank", 0.5],
      [x0 - 0.05, x0 + (x1 - x0) * 0.6, y0 - 0.06, y0 + 0.03, 0.01, 0.045, 12, "plate", 0.6],
      [x1 - 0.03, x1 + 0.07, y0 + (y1 - y0) * 0.3, y1, 0.01, 0.045, 12, "plate", 0.6],
      [x0 + 0.1, x0 + (x1 - x0) * 0.45, y1 - 0.02, y1 + 0.08, 0.01, 0.05, 13, "plate", 0.6],
    ],
    // past the hall's own edge she is torn: ribs that stand up out of her side, plates bent off, what hung inside her hanging out
    tear = [
      ...gap(AX + 30.7, AX + 32.2, AY + 8.5, AY + 10.1, 4),
      ...gap(AX + 32.7, AX + 34.3, AY + 11.9, AY + 13.7, 4),
      ...gap(AX + 30.2, AX + 31.2, AY + 12.7, AY + 14.1, 3),
      // the edge: long strips and stubs of deck beam, no two the same
      ...[[8.2, 1.5, 0], [8.8, 0.7, 0.05], [9.5, 2.3, -0.12], [10.3, 1.1, 0.03], [11, 2.9, -0.2], [11.9, 0.6, 0.06], [12.5, 1.9, -0.05], [13.3, 1, 0.04], [14, 2.2, -0.15]].flatMap(([y, l, z], i) => [
        [AX + 34.9, AX + 35 + l, AY + y, AY + y + 0.42, z - 0.16, z, [15, 13, 14][i % 3], i % 2 ? "plate" : "rib", 0.8],
        [AX + 34.9, AX + 35 + l * 0.55, AY + y + 0.5, AY + y + 0.6, z - 0.4, z - 0.26, [2, 13, 3][i % 3], "tank", 0.5],
      ]), // prettier-ignore
      // plates bent up at the corners nobody can stand in
      ...[0, 1, 2, 3].map(i => [
        AX + 34.1 + i * 0.22,
        AX + 34.36 + i * 0.22,
        AY + 8.05,
        AY + 8.9 - i * 0.12,
        0,
        0.1 + i * i * 0.07,
        12,
        "plate",
        0.7,
      ]),
      ...[0, 1, 2, 3].map(i => [
        AX + 34.1 + i * 0.22,
        AX + 34.36 + i * 0.22,
        AY + 14.1 + i * 0.1,
        AY + 14.95,
        0,
        0.08 + i * i * 0.05,
        14,
        "plate",
        0.7,
      ]),
      // ribs out of her side: up, and over a little way toward you
      ...[[30.5, 7.3, 4.4, 1], [32.8, 7.1, 3.1, 1], [34.4, 7.4, 1.5, 1], [30.6, 15.3, 4.9, -1], [33, 15.5, 2.5, -1]].flatMap(([x, y, h, s]) => [
        [AX + x, AX + x + 0.28, AY + y, AY + y + 0.4, -0.6, h, 14, "rib", 0.9],
        [AX + x - 0.06, AX + x + 0.34, AY + y + 0.12, AY + y + 0.28, -0.6, h - 0.3, 15, "plate", 0.8],
        ...[0, 1, 2].map(i => [AX + x + 0.02, AX + x + 0.26, AY + y + 0.1 + s * i * 0.3, AY + y + 0.42 + s * i * 0.3, h - 0.1 + i * 0.16, h + 0.2 + i * 0.16, 14, "rib", 0.9]),
      ]), // prettier-ignore
      [AX + 30.7, AX + 32.7, AY + 7.36, AY + 7.42, 1.5, 3.1, 15, "plate", 1.2], // a scrap of her skin still on two of them
      [AX + 31.3, AX + 32.9, AY + 7.34, AY + 7.4, 0.5, 1.4, 14, "plate", 1.2],
      ...cable([AX + 30.7, AY + 15.3, 4.6], [AX + 33.1, AY + 15.5, 2.3], 0.9),
      ...cable([AX + 33.1, AY + 15.5, 2.3], [AX + 36.6, AY + 14.9, -1.6], 0.7, 13),
      ...cable([AX + 30.6, AY + 7.5, 4.3], [AX + 32.9, AY + 7.3, 2.9], 1.3, 0),
      ...cable([AX + 32.9, AY + 7.6, 3], [AX + 33.1, AY + 7.7, 0.6], 0, 0, 12),
      [AX + 33.05, AX + 33.15, AY + 7.65, AY + 7.75, 0.45, 0.6, 3], // its copper end
      ...cable([AX + 31.9, AY + 9.4, 0.05], [AX + 35.4, AY + 11.4, 0.04], 0, 0, 44, 0.025),
    ],
    AMBER = [255, 178, 100],
    COLD = [150, 180, 240],
    whole = withHangar(
      {
        ...B,
        id: "adrift",
        name: "Adrift",
        torn: true,
        amb: 2.2,
        gain: 3.2,
        fog: 0.012,
        air: { fog: 0.02, dens: 0.01, fc: [10, 13, 22], hi: 0.2, hr: 0.4, lc: [180, 200, 255] },
        rects: [
          [11, AY + 9, AX - 2, AY + 11],
          [11, 10, 15, 13],
          [AX + 30, AY + 8, AX + 34, AY + 14],
        ],
        doors: [[13, 14]],
        bareDoors: [[13, 14]],
        holds: [[13, 14, 0]],
        ceils: [[11, 10, 15, 14, R + 2.6], [11, AY + 9, AX - 2, AY + 11, R + 3.2]], // prettier-ignore
        // the drops, and in the hall what has come down: the fallen beams and plates you would walk into
        nowalk: [[11, AY + 9], [AX + 34, AY + 8], [AX + 34, AY + 14], ...[[18, 3], [19, 4], [16, 6], [17, 6], [18, 6], [16, 7], [17, 7], [18, 7], [9, 16], [10, 16], [11, 16], [9, 17], [10, 17], [11, 17], [12, 17], [13, 17], [9, 18], [10, 18], [11, 18], [12, 18], [13, 18]].map(([x, y]) => [AX + x, AY + y])], // prettier-ignore
        open: { quiet: true, world: { fleet: null, concord: null } },
        star: { from: [0.55, -0.7, 0.46], k: 1.15, cold: true }, // no sun: the far fleet's light, what there is of it
        // the graveyard (js/17yc-wrecks.js): [seed, how long, where from the hall's corner (x out of the mouth, y south, z up), how it lies, how it turns, how it is built]
        wrecks: {
          inside: (x, y) => y < 13.6 && x < 16, // Wen's room: you see none of them from there
          light: [-0.42, -0.66, 0.62],
          near: [
            // (the fifth lies still: a rope and a light at its bow are what you see next, `hook` in AMBUSH_DATA.adrift)
            [1, 540, [390, -60, 26], [1.25, 0.1, 0.5], [0.0016, 0, 0.001], { wide: 0.17, high: 0.15, bare: 0.45 }],
            [2, 210, [128, 92, -34], [0.45, -0.16, 0.3], [0.002, 0.001, 0.003], { wide: 0.24, high: 0.18, bare: 0.7 }],
            [3, 300, [190, -150, 96], [-0.5, 0.3, 1.1], [0.0015, 0, -0.002], { wide: 0.2, bare: 0.3, both: false }],
            [4, 260, [330, 230, 84], [2.2, -0.35, 0.2], [-0.002, 0.001, 0], { wide: 0.16, bare: 0.55 }],
            [5, 130, [92, -22, -26], [0.2, 0.5, 0.8], [0, 0, 0], { wide: 0.3, high: 0.22, bare: 0.8 }],
            [6, 420, [-320, 30, 40], [1.7, 0.14, 0.4], [0.0014, 0, 0], { wide: 0.2, bare: 0.4 }],
            [7, 150, [-120, -46, -16], [0.8, -0.4, 1.4], [-0.003, 0.001, 0.002], { wide: 0.22, bare: 0.75 }],
            [8, 280, [40, -40, 190], [0.9, 0.2, 2.4], [0.002, 0, 0.001], { wide: 0.2, bare: 0.5 }],
            [9, 700, [900, 260, 130], [0.7, 0.06, 0.2], [0.0008, 0, 0], { wide: 0.13, high: 0.13, bare: 0.35, both: false }],
          ],
          far: 70,
          bits: 90,
        },
        spawn: [AX + 8.4, AY + 14.3, 0.1],
        dust: 120,
        life: "adrift",
        seed: 6110,
        acoustics: { room: "metal", floor: "metal" },
        props: [
          ["bunk", 11.75, 10.62, Math.PI / 2],
          ["locker", 15.7, 10.5, Math.PI],
          ["lockerB", 15.7, 10.76, Math.PI],
          ["caseSeat", 15.3, 13.4, 0.1],
          ["crateM", 11.5, 13.45, 0.1],
          ["jugs", 15.55, 11.5, 0.4],
          ["b4Hose", 12.3, 17.2, 1.1],
          ["scrapHeap", 14.9, 17.3, 0.4],
          ["package", 14.6, 10.22, 0.1, 0.61],
        ],
        lamps: [
          { x: 13.5, y: 10.9, z: 1.5, r: 7, i: 5, c: AMBER, hang: true, cone: false, fl: "hangar", seed: 10 }, // the one you wind
          { x: 12.4, y: 12.4, z: 2.3, r: 5, i: 2.2, c: [255, 96, 70], hang: true, cone: false, fl: "hangar", seed: 11 }, // the room's last cell
          { x: AX + 3.9, y: AY + 20.6, z: 1.5, r: 4.5, i: 2.6, c: AMBER, hang: true, cone: false, fl: "hangar", seed: 13 }, // over the workbench
          { x: 15.4, y: 16.5, z: 2.9, r: 4.5, i: 1, c: [255, 70, 50], hang: true, cone: false, fl: "hangar", seed: 12 },
          { x: AX + 26, y: AY + 13.5, z: 7, r: 17, i: 1.5, c: COLD, hang: true, cone: false }, // what comes in by the mouth
          { x: AX + 13, y: AY + 13, z: 11.5, r: 13, i: 1.2, c: COLD, hang: true, cone: false }, // and by the roof
          { x: AX + 3, y: AY + 11, z: 5, r: 9, i: 0.8, c: COLD, hang: true, cone: false },
          { x: AX + 32, y: AY + 11.5, z: 4, r: 8, i: 1.4, c: COLD, hang: true, cone: false },
          { x: AX + 11.6, y: AY + 18.6, z: 2.5, r: 5, i: 1.6, c: AMBER, hang: true, cone: false, fl: "hangar", seed: 7 }, // the post's own lamp, nearly out
        ],
      },
      AX,
      AY,
      R,
    );
  // a suit bottle on the workbench and the red-lidded box beside it, until you take them (`takes`, js/18zi-stranded.js)
  const bottle = [[22.2, 22.56, 27.24, 27.36, 0.5, 0.62, 13, "tank", 0.3], [22.56, 22.62, 27.27, 27.33, 0.53, 0.59, 4], [22.3, 22.34, 27.23, 27.37, 0.49, 0.63, 3]], // prettier-ignore
    kit = [[19.55, 19.85, 27.05, 27.25, 0, 0.42, 14, "plate", 0.4], [19.58, 19.82, 27.08, 27.24, 0.42, 0.56, 13], [19.57, 19.83, 27.07, 27.25, 0.56, 0.6, 2]]; // prettier-ignore
  whole.yard.models.push(part(bottle, { takes: "bottle" }), part(kit, { takes: "kit" }), part(stump), part(room), part(tongue), part(tear), part([[13, 14, 14.42, 14.56, 0, 2.1, 13, "plate", 0.9], [13.3, 13.7, 14.4, 14.58, 1.3, 1.6, 0], [13.1, 13.2, 14.38, 14.6, 0.9, 1.1, 4, "hazard", 0.3]], { move: { key: "stump", by: [0.06, 0, 0], then: [0.92, 0, 0] } })); // prettier-ignore
  // the tongue starts in the mouth's own line: nothing stands in your way there
  whole.tiles.Z = whole.tiles.Z.filter(([, y]) => y < AY + 8 || y > AY + 14);
  // the launch is long gone from her rails: only where they stand up bent you cannot walk
  whole.nowalk = whole.nowalk.filter(([x, y]) => !(x >= AX + 15 && x <= AX + 22 && y >= AY + 9 && y <= AY + 11));
  for (const [x0, x1, y] of [[17, 20, 9], [21, 22, 10], [15, 19, 11]]) for (let x = x0; x <= x1; x++) whole.nowalk.push([AX + x, AY + y]); // prettier-ignore
  // the hall's own lamps are dead: only what has a cell of its own is left (js/18zi-stranded.js)
  whole.lamps = whole.lamps.filter(l => l.fl !== "curtain" && l.fl !== "boat" && !(l.fl === "hangar" && l.seed < 5));
  addLevel(whole);
})();

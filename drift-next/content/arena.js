// ===== arena: a wrecked cargo hall to try the fighting in (index.html#place-arena). Two decks of floor with a torn gap between, crates, a gantry, steam =====
addPlace("arena", () => {
  const W = 28,
    D = 16,
    H = 6.4,
    r = new Room("hold", [0, 0, W, D], [0.066, 0.072, 0.115]),
    movers = [],
    ticks = [],
    RUST = [0.4, 0.24, 0.17],
    BLUE = [0.2, 0.27, 0.36],
    TEAL = [0.2, 0.31, 0.32],
    SAND = [0.44, 0.38, 0.29];
  r.haze = 0.0032; // (less light in the air than elsewhere: you must see who shoots at you)
  // the floor: west part, a strip along the gantry that still holds, east part; the pit between them
  const floor = (x0, z0, x1, z1, o) => deckAndRoof(r, x0, z0, x1, z1, H, { worn: 0.85, plate: 1.35, ...o });
  floor(0, 0, 12, D, { gone: [[4, 10], [9, 6]] }); // prettier-ignore
  floor(12, 0, 14.2, 4.6);
  floor(14.2, 0, W, D, { gone: [[20, 5]], hang: [[23.5, 11]] }); // prettier-ignore
  r.box(12, H, 4.6, 14.2, H + 0.25, D, [0.09, 0.1, 0.17], { wear: 0.2 });
  for (const [a, b] of [[11.94, 12], [14.2, 14.26]]) r.box(a, -3.4, 4.6, b, -0.02, D, [0.17, 0.17, 0.23], { wear: 1 }); // prettier-ignore
  r.box(12, -3.4, 4.54, 14.2, -0.3, 4.6, [0.17, 0.17, 0.23], { wear: 1 });
  r.box(12, -3.4, D, 14.2, -0.1, D + 0.12, [0.14, 0.14, 0.2]);
  r.box(11.9, -3.6, 4.5, 14.3, -3.4, D, [0.1, 0.11, 0.16], { wear: 1 });
  pipe(r, [12, -1.1, 7.2], [14.2, -1.1, 7.2], 0.09, RUST, { joints: 0.8 });
  pipe(r, [12, -1.5, 11.6], [14.2, -1.5, 11.6], 0.13, STEEL, { joints: 0.9 });
  r.box(11.7, -0.32, 4.6, 12.02, 0.012, D, [0.26, 0.24, 0.27], { wear: 1 });
  r.box(14.18, -0.32, 4.6, 14.5, 0.012, D, [0.26, 0.24, 0.27], { wear: 1 });
  hazardStrip(r, 11.35, 4.8, 11.62, D - 0.3);
  hazardStrip(r, 14.58, 4.8, 14.85, D - 0.3);
  for (let i = 0; i < 9; i++) {
    // torn plate edges bent down into the gap
    const z = 5.1 + i * 1.2 + hash(i) * 0.5,
      e = i % 2;
    r.box(e ? 13.95 : 11.98, -0.05, z, e ? 14.22 : 12.25, -0.02, z + 0.4 + hash(i + 9) * 0.4, [0.3, 0.27, 0.27], { wear: 1, solid: false, turn: [0, 0, e ? 0.7 : -0.7], pivot: [e ? 14.22 : 11.98, -0.03, z] }); // prettier-ignore
  }
  // the walls: the kit's two rows, and big plates above them
  const walls = [["N", 0, 0, W], ["S", D, 0, W], ["W", 0, 0, D], ["E", W, 0, D]]; // prettier-ignore
  for (const [side, line, a, b] of walls) {
    const put = hullWall(r, side, line, a, b, 3, [], { worn: 0.4, mix: 0.35, plate: 1.75 });
    put(a, 3, -0.2, b, H, 0, DARK, { wear: 0.4 });
    const n = Math.round((b - a) / 2.7);
    for (let i = 0; i < n; i++) {
      const p = lerp(a, b, i / n) + 0.05,
        q = lerp(a, b, (i + 1) / n) - 0.05,
        k = hash(i * 3.1 + line);
      (k < 0.2 ? HURT.gone : PANELS[k < 0.6 ? "plate" : "pressed"])(put, p, 3.1, q, 4.62, [0.29, 0.29, 0.36], i + line);
      PANELS.plate(put, p, 4.7, q, H - 0.1, [0.22, 0.23, 0.31], i);
      if (k > 0.55) streaks(put, p + 0.6, 4.5, 0.4, 1.2);
    }
    for (let u = a + 2.8; u < b - 1; u += 5.6) if (side === "N" || side === "S") wallRib(put, u, H, { dark: hash(u) < 0.5 });
    if (side === "S") {
      wallLamp(put, 6.6, 2.55, { size: 1.6, power: 9, reach: 7.5, glow: 0.3 });
      wallLamp(put, 19.4, 2.55, { size: 1.6, power: 9, reach: 7.5, glow: 0.3, fail: "stutter", failing: 0.25 });
      fuseBox(put, 22.4, 1.4, 3, { open: true });
    }
    if (side === "W") {
      wallLamp(put, 8, 2.5, { size: 1.4, power: 6, reach: 7, c: [1, 0.36, 0.2] });
      valvePipe(put, 12.6, 3, {});
    }
    if (side === "E") wallLamp(put, 9.4, 2.5, { size: 1.4, power: 6, reach: 7, c: [1, 0.36, 0.2] });
  }
  for (let x = 2.8; x < W; x += 5.6) roofBeam(r, x, 0.27, D - 0.27, H);
  for (const z of [5.4, 10.8]) (r.box(0, H - 0.44, z - 0.1, W, H - 0.23, z + 0.1, [0.21, 0.22, 0.3], { wear: 0.8, solid: false }), r.box(0, H - 0.48, z - 0.18, W, H - 0.44, z + 0.18, [0.29, 0.28, 0.34], { wear: 0.9, solid: false })); // prettier-ignore
  pipeRun(r, [[0, 5.2, 14.9], [9, 5.2, 14.9], [9, 5.2, 13.6], [W, 5.2, 13.6]], 0.13, RUST, { joints: 2.2 }); // prettier-ignore
  pipeRun(r, [[0, 4.85, 15.2], [W, 4.85, 15.2]], 0.08, STEEL, { joints: 3 }); // prettier-ignore
  for (const [x, a] of [[8.6, 0.7], [8.75, 1], [19.9, 0.8]]) wireLoop(r, x, H - 0.46, 5.4, 10.8, a, BLACK); // prettier-ignore
  // work lamps that hang from the beams
  const hang = (x, z, y, o) => {
    r.box(x - 0.012, y + 0.2, z - 0.012, x + 0.012, H - 0.02, z + 0.012, BLACK, { kind: "rubber", solid: false });
    r.box(x - 0.1, y + 0.1, z - 0.1, x + 0.1, y + 0.24, z + 0.1, 15, SOFT);
    for (const [w, a, b] of [[0.32, 0.03, 0.1], [0.44, 0, 0.04]]) r.box(x - w, y + a, z - w, x + w, y + b, z + w, RUST, { wear: 1, solid: false }); // prettier-ignore
    const face = r.box(x - 0.24, y - 0.015, z - 0.24, x + 0.24, y, z + 0.24, [1, 0.86, 0.66], { glow: 0.4, solid: false });
    r.lamp(x, y - 0.05, z, { power: 21, reach: 12.5, cone: 150, fill: 0.3, face, pure: true, c: [1, 0.76, 0.5], ...o });
  };
  hang(5.6, 8.4, 3.7, {});
  hang(13.1, 8.2, 4.1, { power: 12, fail: "dip", failing: 0.2 });
  hang(19.6, 9.6, 3.7, {});
  hang(25, 4.6, 3.7, { power: 12 });
  // the gantry along the north wall, 2.4 m up, its stair at the west end and a broken end in the east
  const G = 2.4;
  r.box(4.23, G - 0.09, 0.29, 22.97, G - 0.05, 1.97, [0.24, 0.24, 0.3], { wear: 1 });
  floorGrateHigh(4.2, 0.26, 23, 2.0);
  function floorGrateHigh(x0, z0, x1, z1) {
    for (const z of [z0, (z0 + z1) / 2 - 0.04, z1 - 0.1])
      r.box(x0, G - 0.2, z, x1, G - 0.05, z + 0.1, [0.3, 0.29, 0.34], { wear: 1 });
    r.box(x0, G - 0.05, z0, x1, G, z1, [0.31, 0.29, 0.31], { kind: "deck", wear: 1 });
  }
  for (let x = 4.3; x < 23.2; x += 3.7) {
    r.box(x - 0.08, 0, 1.82, x + 0.08, G - 0.2, 1.98, [0.3, 0.29, 0.35], { wear: 1 });
    r.box(x - 0.17, 0, 1.73, x + 0.17, 0.05, 2.07, 15);
    r.box(x - 0.05, G, 1.9, x + 0.05, G + 1.02, 2.0, [0.36, 0.33, 0.34], { wear: 1 });
  }
  r.box(5.8, G + 0.95, 1.91, 15.6, G + 1.03, 1.99, [0.5, 0.33, 0.16], { wear: 1, solid: false });
  r.box(5.8, G + 0.46, 1.93, 15.6, G + 0.51, 1.98, [0.36, 0.33, 0.34], { wear: 1, solid: false });
  r.box(19, G + 0.95, 1.91, 23, G + 1.03, 1.99, [0.5, 0.33, 0.16], { wear: 1, solid: false });
  for (let i = 0; i < 9; i++)
    r.box(1.8 + i * 0.27, i * 0.267, 0.3, 2.09 + i * 0.27, 0.267 + i * 0.267, 1.5, [0.29, 0.28, 0.33], { wear: 1 });
  for (const x of [7.5, 14.4, 20.4]) {
    const face = r.box(x - 0.4, G - 0.24, 1.2, x + 0.4, G - 0.21, 1.28, [1, 0.8, 0.55], { glow: 0.3, solid: false });
    r.lamp(x, G - 0.28, 1.24, { power: 6, reach: 5.5, fill: 0.35, face, shadow: false });
  }
  // cargo: a crate has a frame, a body set in, straps; `h` 1.0 to hide behind and leap on, 2.3 to block the view
  const crate = (x, z, w, d, h, c, y = 0) => {
    const from = r.list.length;
    r.box(x + 0.04, y + 0.03, z + 0.04, x + w - 0.04, y + h - 0.02, z + d - 0.04, c, { wear: 0.8 });
    for (const [a, b] of [[0, 0], [w - 0.09, 0], [0, d - 0.09], [w - 0.09, d - 0.09]]) r.box(x + a, y, z + b, x + a + 0.09, y + h, z + b + 0.09, [0.31, 0.29, 0.31], { wear: 1 }); // prettier-ignore
    for (const v of [0, h - 0.09]) {
      for (const b of [0, d - 0.08])
        r.box(x + 0.09, y + v, z + b, x + w - 0.09, y + v + 0.09, z + b + 0.08, [0.31, 0.29, 0.31], { wear: 1 });
      for (const a of [0, w - 0.08])
        r.box(x + a, y + v, z + 0.09, x + a + 0.08, y + v + 0.09, z + d - 0.09, [0.31, 0.29, 0.31], { wear: 1 });
    }
    const n = Math.max(2, Math.round(w / 0.42)),
      m = Math.max(2, Math.round(d / 0.42));
    for (let i = 1; i < n; i++) for (const b of [0.02, d - 0.05]) r.box(x + (w * i) / n - 0.03, y + 0.09, z + b, x + (w * i) / n + 0.03, y + h - 0.09, z + b + 0.03, c.map(v => v * 1.15), { wear: 1, solid: false }); // prettier-ignore
    for (let i = 1; i < m; i++) for (const a of [0.02, w - 0.05]) r.box(x + a, y + 0.09, z + (d * i) / m - 0.03, x + a + 0.03, y + h - 0.09, z + (d * i) / m + 0.03, c.map(v => v * 1.15), { wear: 1, solid: false }); // prettier-ignore
    r.box(
      x + 0.09,
      y + h - 0.03,
      z + 0.09,
      x + w - 0.09,
      y + h - 0.006,
      z + d - 0.09,
      c.map(v => v * 0.8),
      { wear: 1 },
    );
    breakable(r, from, [x, y, z, x + w, y + h, z + d], c);
  };
  crate(4.4, 5.2, 2.4, 1.1, 1, RUST);
  crate(8.3, 9.9, 1.2, 2.4, 1, TEAL);
  crate(3, 12.4, 2.4, 1.5, 2.3, BLUE);
  crate(3.2, 11.2, 1.2, 1.15, 1, SAND);
  crate(9.4, 4.7, 1.2, 1.2, 1, SAND);
  crate(16, 5.4, 1.2, 2.4, 1, TEAL);
  crate(18.6, 11.6, 2.6, 1.1, 1, RUST);
  crate(22.6, 6.8, 1.3, 2.6, 2.3, RUST);
  crate(24, 11.8, 2.4, 2.2, 1.2, BLUE);
  crate(24.4, 12.1, 1.3, 1.3, 1, SAND, 1.2);
  crate(15.6, 13.2, 1.2, 1.2, 1, SAND);
  // columns under pressure: they blow when enough hits them (68d)
  for (const [x, z] of [[8, 4], [20.3, 5.7], [23.4, 10.8]]) pressureColumn(r, x, z, H); // prettier-ignore
  // a hauling cart on its side, plates, a coil of hose, oil
  r.box(20.2, 0.02, 3.2, 21.9, 0.9, 3.34, [0.33, 0.24, 0.18], { wear: 1, turn: [0.22, 0, 0], pivot: [21, 0.02, 3.2] });
  for (const x of [20.4, 21.6])
    r.box(x - 0.13, 0.3, 3.33, x + 0.13, 0.56, 3.45, [0.1, 0.1, 0.12], {
      kind: "rubber",
      turn: [0.22, 0, 0],
      pivot: [21, 0.02, 3.2],
    });
  floorPatch(r, 1.2, 6.2, 2.7, 7.3);
  floorPatch(r, 17.4, 8.6, 18.4, 9.9, [0.3, 0.29, 0.33]);
  puddle(r, 20.8, 9.6, 1.5, 1.2);
  puddle(r, 16.9, 11.9, 1.1, 0.8);
  tapedCable(r, 0.4, 3.4, 11, 3.4);
  // burst pipes: a cloud that hides you (x, z, how far) and pushes nobody
  const steams = [
    { at: [7.4, 0.1, 13.2], r: 1.7 },
    { at: [16.2, 0.1, 9.6], r: 1.6 },
    { at: [23.6, 0.1, 3.9], r: 1.6 },
  ];
  for (const s of steams) {
    const [x, , z] = s.at;
    floorGrate(r, x - 0.6, z - 0.4, x + 0.6, z + 0.4);
    pipe(r, [x - 0.8, 0.07, z + 0.5], [x + 0.8, 0.07, z + 0.5], 0.07, RUST, { joints: 0.7 });
  }
  const P = {
    name: "The wrecked hold",
    rooms: [r],
    movers,
    uses: [],
    spawn: [1.6, 8.4, 0],
    steams,
    spots: [[2, 8], [10, 7.5], [17.5, 7.5], [26, 9]], // prettier-ignore
    guns: ["tack"], // (all others hang on the rack)
    arms: false, // (your own stay in your bag, and nothing you try here goes into it)
    // unaware at first: one looks out over the gap, one walks his round, one sits it out by the wall. Way: where they walk, and which way they look there
    foes: [
      { kind: "gunner", x: 10.6, z: 13.6, yaw: 0 },
      {
        kind: "gunner",
        x: 18.6,
        z: 8,
        yaw: Math.PI / 2,
        way: [
          [18.6, 8, Math.PI / 2],
          [17.6, 3.4, 0],
          [21.6, 5.4, Math.PI],
        ],
      },
      {
        kind: "hauler",
        x: 21.4,
        z: 10,
        yaw: Math.PI,
        way: [
          [21.4, 10, Math.PI],
          [17, 11.2, 0],
        ],
      },
    ],
    // then the lights fail, and more come in by these doors
    doors: [
      [26.4, 8.6],
      [25.8, 3],
      [22, 14.6],
      [1.4, 14.6],
      [8.6, 7.6],
      [1.6, 4],
    ],
    waves: [
      { who: ["trooper", "watchman", "flay", "drone"], say: "The lights go. Somebody is coming in." },
      { who: ["warden", "warden", "marksman", "sweeper"], say: "More of them, behind plates." },
      { who: ["captain", "hauler", "warden", "flay", "sprayer", "drone", "drone"], say: "This is all they have." },
    ], // prettier-ignore
    tick: dt => ticks.forEach(f => f(dt)),
  };
  // the racks at the start: every weapon there is, on two boards along the west wall, each on two pegs, two lamps over it
  const rack = (z0, z1, rows) => {
    const X = 0.36;
    for (const z of [z0, (z0 + z1) / 2, z1]) r.box(0.24, 0, z - 0.035, X - 0.03, 2.5, z + 0.035, [0.31, 0.29, 0.34], { wear: 1 });
    for (let i = 0; i < 7; i++)
      r.box(X - 0.03, 0.62 + i * 0.26, z0, X, 0.87 + i * 0.26, z1, i % 3 ? [0.16, 0.175, 0.23] : [0.18, 0.19, 0.24], {
        wear: 0.6,
        rim: 0,
      });
    for (const y of [0.56, 2.44]) r.box(X - 0.05, y, z0 - 0.04, X + 0.015, y + 0.06, z1 + 0.04, [0.36, 0.33, 0.34], { wear: 1 });
    for (const z of [z0 + 0.95, z1 - 0.95]) {
      const face = r.box(X + 0.34, 2.53, z - 0.55, X + 0.42, 2.555, z + 0.55, [1, 0.8, 0.55], { glow: 0.35, solid: false });
      for (const q of [z - 0.4, z + 0.4])
        r.box(X - 0.04, 2.5, q, X + 0.42, 2.53, q + 0.03, [0.3, 0.29, 0.34], { wear: 1, solid: false });
      r.lamp(X + 0.42, 2.5, z, { power: 9, reach: 5, cone: 160, fill: 0.5, face, shadow: false, dir: [-0.12, -1, 0] });
    }
    // rows from the top, each spread over the board by how long its weapons are. The muzzle looks to the right as you face it
    const row = (y, ids) => {
        const L = ids.map(id => {
            const m = armOne(id, r), k = GUNS[id].slot === "throw" ? 2 : 0; // prettier-ignore
            return k ? { id, m, a: -0.075, b: 0.075 } : { id, m, a: Math.min(...m.list.map(b => b.a[0])), b: Math.max(...m.list.map(b => b.b[0])) };
          }),
          gap = (z1 - z0 - L.reduce((n, q) => n + q.b - q.a, 0)) / (L.length + 1);
        let z = z1 - gap;
        for (const q of L) (hangUp(q.id, q.m, y, z + q.a), (z -= q.b - q.a + gap));
      },
      hangUp = (id, m, y, z) => {
        const g = GUNS[id], M = m.mat, up = g.slot === "throw" ? 1 : 0; // prettier-ignore
        // (bottles and lamps stand on a little shelf, all else lies on two pegs)
        const off = { maul: 0.17, tie: 0.125, lob: 0.07, gyre: 0.06, arc: 0.06, echo: 0.09, torch: 0.07, rasp: 0.06, gate: 0.075, limpet: 0.075, hammer: 0.065 }[id] || 0.055,
          low = { flash: 0.06, steam: 0.085, magnet: 0.085, limpet: 0.096 }[id]; // prettier-ignore
        if (up) (Object.assign(M, { 0: 0, 1: 1, 2: 0, 4: 0, 5: 0, 6: 1, 8: 1, 9: 0, 10: 0, 12: X + off + 0.02, 13: y + low, 14: z }), r.box(X, y - 0.015, z - 0.09, X + 0.16, y, z + 0.09, [0.36, 0.33, 0.34], { wear: 1, solid: false }));
        else {
          Object.assign(M, { 0: 0, 1: 0, 2: -1, 4: 0, 5: 1, 6: 0, 8: 1, 9: 0, 10: 0, 12: X + off, 13: y, 14: z });
          const at = g.slot === "hand" ? [-0.1, 0.05] : ["tack", "skip", "hush", "swap", "still", "clerk", "warrant", "elder", "sparrow"].includes(id) ? [0.05, 0.1] : [0.1, 0.27]; // prettier-ignore
          const under = g.slot === "hand" ? 0.016 : { maul: 0.02, echo: 0.024, lob: 0.024, needle: -0.006, tie: -0.006, gate: 0.028 }[id] ?? (at[0] < 0.08 ? 0 : 0.024); // prettier-ignore
          for (const q of at) r.box(X, y - under - 0.016, z - q - 0.009, X + off + 0.05, y - under, z - q + 0.009, [0.5, 0.33, 0.16], { wear: 1, solid: false }); // prettier-ignore
        }
        m.at = [M[12], M[13], M[14]];
        movers.push(m);
        P.uses.push({
          at: [X + 0.1, y + (up ? low : 0), z - (up ? 0 : 0.14)],
          near: 1.9,
          off: () => armHas(id) && (g.slot !== "throw" || ARMS.stock[id] > 1),
          say: () => `Take the ${g.name}`,
          go: () => ((m.hidden = g.slot !== "throw"), armGive(id, g.stock || 1)),
        });
      }; // prettier-ignore
    for (const [y, ids] of rows) row(y, ids);
  };
  rack(2.3, 6.2, [
    [2.18, ["needle", "tie", "maul"]],
    [1.8, ["torch", "rasp", "lob", "arc", "gyre"]],
    [1.44, ["gate", "echo", "hush", "skip", "swap", "still"]],
    [1.1, ["hammer", "baton", "iron", "knife", "tack"]],
    [0.72, ["flash", "steam", "magnet", "limpet"]],
  ]);
  // (powder and lead)
  rack(8.7, 12, [
    [2.18, ["anvil", "widow"]],
    [1.82, ["longhand", "marcher", "stitch"]],
    [1.46, ["dray", "broom", "thresher"]],
    [1.1, ["clerk", "warrant", "elder", "sparrow"]],
  ]);
  {
    // while the lights are out between two waves
    const lamps = r.lamps.map(l => [l, l.on ?? 1]);
    let was = 0;
    ticks.push(() => {
      const d = FOES.dark || 0;
      if (d === was) return;
      was = d;
      for (const [l, on] of lamps) l.on = on * (1 - d * 0.97);
    });
  }
  if (typeof fightReady === "function") fightReady(P);
  return P;
});

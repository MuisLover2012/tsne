// ===== arms: the rest of the weapons, what you carry of them, and where they lie =====
// Every weapon is a row of GUNS (21): its boxes, how it is held, what it does. More than 21 knows:
//   slot     none: one of your two guns; "hand": the hand weapon; "throw": what you throw, one at a time from a stock
//   shoot(g) its own way of shooting instead of straight lines (says how many it hit); own + tick(g, mine, dt): it does all by itself
//   free     it uses nothing up; refill: how much a load gives, when that is less than all; dark: no fire at its mouth
//   lay      [muzzle up, right, over]: how it stands in the hand when it does not point ahead (blades, bottles)
//   move(parts, G, S) moves its parts; trick / untrick: the right button goes down / up
//   from     who has it: for shops and for people who ask; worth: its price in cells
// You own a weapon as a thing in your bag ("arm.tack", 38). Two guns, one hand weapon and one kind of throwable are at your belt (fact "arms")
const ARMS = { fly: [], free: {}, beams: [], bi: 0, play: null, W: [0, 0, 0, 0, 0, 0], stock: {}, zones: [], fires: [], guard: { t: 0, kind: "" }, anchor: null, tie: null, quiet: false, wind: 0, lies: [], said: {}, dazzle: 0, t: 0 }; // prettier-ignore
const AR = v3(), AS = v3(), AT = v3(), AU = v3(), AN = v3(); // prettier-ignore

// ---- pieces they are built of ----
const A_BONE = [0.5, 0.47, 0.4], A_TEAL = [0.16, 0.3, 0.31], A_BLUE = [0.17, 0.23, 0.35], A_RED = [0.43, 0.13, 0.09], A_COPPER = [0.55, 0.27, 0.14], A_OLIVE = [0.29, 0.31, 0.18], A_YELLOW = [0.62, 0.42, 0.12], A_BLACK = [0.035, 0.035, 0.05], A_COLD = [0.5, 0.82, 1], A_PALE = [0.82, 0.9, 1], A_VIOLET = [0.66, 0.5, 1]; // prettier-ignore
// a round bar along x
function armRod(m, x0, x1, y, z, r, c, o) {
  for (const [a, b] of [[1, 0.44], [0.75, 0.75], [0.44, 1]]) gunBox(m, x0, x1, y - r * a, y + r * a, [z - r * b, z + r * b], c, { wear: 1, ...o }); // prettier-ignore
}
// a round plate that stands across the gun (its middle line along z), or, `ax`, that looks along it
function armDisc(m, x, y, z0, z1, r, c, o) {
  for (let i = 0; i < 4; i++)
    gunBox(m, x - r, x + r, y - r * 0.414, y + r * 0.414, [z0, z1], c, {
      wear: 1,
      turn: [0, 0, (i * Math.PI) / 4],
      pivot: [x, y, 0],
      ...o,
    });
}
// a wrapped grip that hangs from zero, a guard and a trigger: as every gun of this ship has them
function armGrip(m, a, b, o = {}) {
  const t = { kind: "cloth", rim: 0, turn: [0, 0, o.turn ?? -0.18], pivot: [0, 0, 0] },
    w = o.w || 0.0155;
  gunBox(m, -0.034, 0.023, -0.1, 0.006, w - 0.001, GUN_WRAP, t);
  for (let i = 0; i < 6; i++) gunBox(m, -0.0355, 0.0245, -0.097 + i * 0.0168, -0.0855 + i * 0.0168, w + 0.0008, i % 2 ? a : b, t);
  gunBox(m, -0.037, 0.027, -0.106, -0.097, w + 0.001, GUN_WORN, { ...t, kind: "steel" });
  gunBox(m, 0.029, 0.074, -0.034, -0.029, 0.005, GUN_STEEL);
  gunBox(m, 0.07, 0.075, -0.031, 0.004, 0.005, GUN_STEEL);
  gunBox(m, 0.045, 0.05, -0.021, 0.004, 0.003, GUN_WORN, { turn: [0, 0, 0.25] });
}
// a cloth-wound place for the left hand, as deep as GUN_HOLDS.under wants it
function armFore(m, x0, x1, a, b) {
  gunBox(m, x0, x1, -0.0205, 0.012, 0.0275, GUN_WRAP, { kind: "cloth", rim: 0 });
  const n = Math.round((x1 - x0) / 0.021);
  for (let i = 0; i < n; i++)
    gunBox(m, x0 + 0.003 + ((x1 - x0) * i) / n, x0 + 0.017 + ((x1 - x0) * i) / n, -0.0225, 0.013, 0.0295, i % 2 ? a : b, {
      kind: "cloth",
      rim: 0,
    });
}
// a handle to close a fist round, along x
function armHandle(m, x0, x1, r, a, b) {
  armRod(m, x0, x1, 0, 0, r - 0.0012, a, { kind: "cloth", rim: 0 });
  const n = Math.round((x1 - x0) / 0.02);
  for (let i = 0; i < n; i++)
    armRod(m, x0 + 0.002 + ((x1 - x0) * i) / n, x0 + 0.014 + ((x1 - x0) * i) / n, 0, 0, r, i % 2 ? a : b, {
      kind: "cloth",
      rim: 0,
    });
}
// a hand round a rod r thick that runs along x, at x: the thumb towards the far end. s: 1 the right hand, -1 the left
function armFist(r, x, s) {
  const w = gearWrap(r),
    f = FISTS.reduce((b, q) => (Math.abs(q - r) < Math.abs(b - r) ? q : b));
  return {
    carved: "fist" + f,
    p: [x, w.hold[0], -w.hold[1] * s],
    x: [0, -1, 0],
    y: [0, 0, s],
    curl: w.curl,
    thumb: [w.thumb[0], w.thumb[1], 0.9],
  };
}
// the left hand at a point, reaching in from the left with its fingers half closed; and below by the belt
const armTake = (x, y, z = -0.05) => ({ p: [x - 0.065, y - 0.045, z - 0.04], x: [0.7, 0.62, 0.35], y: [0.3, -0.45, -0.8], curl: [[0.7, 0.9], [0.75, 0.95], [0.8, 1], [0.85, 1]], thumb: [0.3, 0.6, 0.6] }); // prettier-ignore
const armOver = (x, y, z = -0.02) => ({ p: [x - 0.09, y + 0.05, z - 0.055], x: [0.85, -0.25, 0.45], y: [-0.2, 0.8, -0.5], curl: [[0.6, 0.85], [0.65, 0.85], [0.75, 0.95], [0.85, 0.95]], thumb: [0.35, 0.65, 0.6] }); // prettier-ignore
const ARM_BELT = { p: [-0.12, -0.33, -0.12], x: [0.8, 0.3, 0.2], y: [0.1, -0.5, -0.8], curl: [[0.9, 1.1], [0.95, 1.1], [1, 1.1], [1, 1.1]], thumb: [0.1, 0.5, 0.6] }; // prettier-ignore
const ARM_UNDER = { ...GUN_HOLDS.under },
  ARM_THIN = { ...GUN_HOLDS.under, carved: "underN", p: [0.18, -0.026, -0.034] };
const armStay = [[0, 0, 0, 0], [1, 0, 0, 0]]; // prettier-ignore

// ---- pistols ----
Object.assign(GUNS, {
  // The Skip: a floor-layer's rubber stud gun. Its balls jump off the walls, and hit harder after every wall
  skip: {
    name: "Skip", worth: 14, from: "traders of the Well, dock hands", who: "people who shoot and jump about",
    say: "It jumps off walls, and it hits harder after every wall. Hold the right button to see its way.",
    fire: 1.3, swap: 0.4, heavy: 1.1, noise: 14, drop: 0, sparks: 2, up: "cellIn",
    load: 8, gap: 0.27, hurt: 1, far: 26, jumps: 4,
    kick: { back: 1.7, up: 3.1, cam: 0.012 }, sound: "skip", bore: 0.036, muzzle: [0.176, 0.036, 0],
    hold: { ready: [0.1, -0.135, 0.47], turn: [0, 0, -0.08], run: [0.1, -0.2, 0.33], runTurn: [-0.55, 0.35, 0.2] },
    right: GUN_HOLDS.grip, left: GUN_HOLDS.cup,
    shoot: g => armSkip(g), trick: () => (ARMS.way = true), untrick: () => (ARMS.way = false),
    tick: g => ARMS.way && GUN.state === "ready" && armSkipWay(g),
    build(part) {
      const m = part("body");
      armGrip(m, [0.2, 0.31, 0.3], [0.14, 0.22, 0.22]);
      gunBox(m, -0.044, 0.09, 0.002, 0.05, 0.016, A_TEAL);
      gunBox(m, -0.05, -0.036, 0.008, 0.046, 0.012, GUN_DARK);
      for (const s of [-1, 1]) gunBox(m, -0.03, 0.07, 0.016, 0.022, [s * 0.016, s * 0.0185], GUN_BRASS);
      armRod(m, 0.08, 0.165, 0.036, 0, 0.0225, GUN_STEEL); // a barrel as wide as an egg cup
      armRod(m, 0.155, 0.176, 0.036, 0, 0.027, GUN_BRASS);
      armRod(m, 0.1755, 0.177, 0.036, 0, 0.019, A_BLACK, { rim: 0 });
      gunBox(m, 0.09, 0.125, 0.012, 0.03, 0.0245, A_TEAL);
      // the hopper on top: a cage of four ribs with the balls in it
      gunBox(m, -0.022, 0.07, 0.05, 0.056, 0.024, GUN_WORN);
      for (const x of [-0.022, 0.064]) for (const s of [-1, 1]) gunBox(m, x, x + 0.006, 0.054, 0.096, [s * 0.018, s * 0.024], GUN_WORN); // prettier-ignore
      for (const s of [-1, 1]) gunBox(m, -0.022, 0.07, 0.092, 0.097, [s * 0.018, s * 0.024], GUN_WORN);
      gunBox(m, 0.168, 0.174, 0.062, 0.07, 0.0025, GUN_PAINT, { rim: 0 });
      const lid = part("lid");
      gunBox(lid, 0, 0.092, 0, 0.006, [-0.047, 0], A_TEAL);
      gunBox(lid, 0.03, 0.062, 0.002, 0.01, [-0.053, -0.045], GUN_BRASS);
      for (let i = 0; i < 6; i++) {
        const b = part("shot" + i), x = -0.004 + (i % 3) * 0.027, y = 0.066 + (i > 2) * 0.019, z = (i % 2 ? 1 : -1) * 0.005; // prettier-ignore
        for (const [p, q] of [[0.0125, 0.008], [0.008, 0.0125]]) gunBox(b, x - p, x + p, y - q, y + q, [z - 0.0115, z + 0.0115], i % 2 ? [0.75, 0.3, 0.1] : [0.85, 0.5, 0.16], { rim: 0.2, wear: 0.2 }); // prettier-ignore
      }
      const c = part("cell"); // a tin of balls, held upside down
      gunBox(c, 0, 0.07, 0, 0.07, 0.022, [0.42, 0.4, 0.36]);
      gunBox(c, -0.002, 0.072, 0.02, 0.05, 0.0235, A_COPPER);
      gunBox(c, 0.004, 0.066, -0.004, 0.002, 0.018, [0.8, 0.42, 0.13], { rim: 0 });
      c.hidden = true;
    },
    places: { lid: [-0.022, 0.097, 0.0235] },
    move(P, G, S) {
      const o = S.state === "reload" ? gunKeys([[0, 0], [0.12, 0], [0.24, 1.9], [0.76, 1.9], [0.86, 0], [1, 0]], S.t, 1) : 0; // prettier-ignore
      gunTurn(P.lid.frame, "y", "z", o);
      if (S.state !== "reload") P.cell.hidden = true;
      else if (S.t > 0.45) for (let i = 0; i < 6; i++) P["shot" + i].hidden = S.t < 0.53 + i * 0.026;
    },
    reload: {
      time: 1.5,
      hand: [[0, GUN_HOLDS.cup], [0.14, armTake(0.05, 0.1)], [0.24, armTake(0.05, 0.13, 0.0)], [0.4, ARM_BELT], [0.52, armTake(0.05, 0.16, -0.01)], [0.7, armTake(0.05, 0.15, -0.01)], [0.78, armTake(0.05, 0.14, 0.03)], [0.86, armTake(0.05, 0.105)], [1, GUN_HOLDS.cup]], // prettier-ignore
      cell: { mid: [0.035, 0.035, 0], out: 0.4, grab: 0.4, on: 0.71, by: [0.085, 0.045, 0.02], held: true },
      move: [[0, 0, 0, 0, 0, 0, 0], [0.2, -0.03, -0.07, 0.09, 0, 0, 0], [0.8, -0.03, -0.07, 0.09, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0]],
      tilt: [[0, 0, 0, 0], [0.2, 0.1, 0.18, 0.28], [0.5, -0.02, 0.2, 0.35], [0.72, -0.02, 0.2, 0.35], [0.88, 0.14, 0.05, 0.1], [1, 0, 0, 0]],
      sounds: [[0.13, "cellOut"], [0.52, "pour"], [0.85, "blockShut"]],
    },
  },
  // The Hush: an air bolt gun for ducts where people slept. No sound at all; the other button shoots a rattle that calls them away
  hush: {
    name: "Hush", worth: 20, from: "pawnshops, the coat of somebody quiet", who: "quiet people",
    say: "Nobody hears it. Right button: a rattle that calls them somewhere else.",
    fire: 0.1, swap: 0.42, heavy: 1.05, noise: 0, drop: -1, sparks: 1, up: "cloth", dark: true,
    load: 3, gap: 0.62, hurt: 2.2,
    kick: { back: 1.5, up: 2.6, cam: 0.007 }, sound: "hush", bore: 0.036, muzzle: [0.318, 0.036, 0],
    hold: { ready: [0.09, -0.13, 0.44], turn: [0, 0, -0.06], run: [0.1, -0.2, 0.33], runTurn: [-0.55, 0.35, 0.2] },
    right: GUN_HOLDS.grip, left: GUN_HOLDS.cup, trick: () => armRattle(),
    shoot(g) {
      ARMS.quiet = true;
      vcopy(SHOT, AIMD);
      const n = gunLine(g, 1);
      ARMS.quiet = false;
      return n;
    },
    hits: () => lean("shoot.far"),
    build(part) {
      const m = part("body"), N = [0.13, 0.16, 0.24]; // prettier-ignore
      armGrip(m, [0.17, 0.2, 0.27], [0.11, 0.135, 0.19]);
      gunBox(m, -0.05, 0.075, 0.004, 0.052, 0.0135, A_BLUE);
      gunBox(m, -0.045, 0.06, 0.052, 0.057, 0.008, GUN_WORN);
      gunBox(m, -0.058, -0.048, 0.016, 0.046, 0.009, GUN_BRASS); // the bolt's knob
      armRod(m, 0.075, 0.31, 0.036, 0, 0.0245, N, { kind: "cloth", rim: 0.2 }); // the long soft can
      for (const x of [0.078, 0.14, 0.205, 0.27, 0.302]) armRod(m, x, x + 0.008, 0.036, 0, 0.0262, x === 0.205 ? A_RED : [0.23, 0.26, 0.33]); // prettier-ignore
      armRod(m, 0.3095, 0.3185, 0.036, 0, 0.0155, GUN_DARK);
      armRod(m, 0.318, 0.319, 0.036, 0, 0.0075, A_BLACK, { rim: 0 });
      armRod(m, 0.082, 0.24, -0.005, 0, 0.0125, A_BONE, { wear: 0.8 }); // its air, in a bottle below
      armRod(m, 0.238, 0.25, -0.005, 0, 0.007, GUN_BRASS);
      gunBox(m, 0.076, 0.09, -0.02, 0.016, 0.0145, GUN_DARK);
      const p = part("pump"); // the ring you draw three times
      gunBox(p, 0, 0.008, -0.034, -0.004, 0.0035, GUN_WORN);
      for (const s of [-1, 1]) gunBox(p, -0.003, 0.011, -0.05, -0.026, [s * 0.013, s * 0.017], GUN_BRASS);
      gunBox(p, -0.003, 0.011, -0.054, -0.048, 0.017, GUN_BRASS);
      gunBox(p, -0.003, 0.011, -0.03, -0.025, 0.017, GUN_BRASS);
      for (let i = 0; i < 3; i++) gunBox(part("shot" + i), -0.034 + i * 0.03, -0.018 + i * 0.03, 0.024, 0.034, [-0.0148, -0.0133], GUN_BRASS, { rim: 0.2 });
    },
    move(P, G, S) {
      const x = S.state === "reload" ? gunKeys([[0, 0], [0.2, 0], [0.32, 1], [0.42, 0], [0.53, 1], [0.63, 0], [0.74, 1], [0.84, 0], [1, 0]], S.t, 1) : 0; // prettier-ignore
      vecTo(P.pump.frame.p, handPut(G, 0.22 - x * 0.1, 0, 0));
    },
    reload: {
      time: 1.55, on: 0.8,
      hand: [[0, GUN_HOLDS.cup], [0.2, armTake(0.22, -0.045, -0.02)], [0.32, armTake(0.12, -0.045, -0.02)], [0.42, armTake(0.22, -0.045, -0.02)], [0.53, armTake(0.12, -0.045, -0.02)], [0.63, armTake(0.22, -0.045, -0.02)], [0.74, armTake(0.12, -0.045, -0.02)], [0.84, armTake(0.22, -0.045, -0.02)], [1, GUN_HOLDS.cup]], // prettier-ignore
      tilt: [[0, 0, 0, 0], [0.2, 0.16, 0.42, 0.2], [0.84, 0.16, 0.42, 0.2], [1, 0, 0, 0]],
      sounds: [[0.22, "pump"], [0.43, "pump"], [0.64, "pump"]],
    },
  },
}); // prettier-ignore

// ---- heavy ----
Object.assign(GUNS, {
  // The Lob: it threw rescue lines to ships. Heavy balls that burst; the burst throws you too, and never hurts you
  lob: {
    name: "Lob", worth: 32, from: "the big ship's men, wrecks", who: "people who run through things",
    say: "It bursts, and the burst throws you as well: shoot the floor and fly. Right button: burst them now.",
    fire: 3, swap: 0.55, heavy: 1.8, noise: 30, drop: -1, sparks: 3, up: "drumIn",
    load: 4, gap: 0.55, hurt: 0,
    kick: { back: 3, up: 3.6, cam: 0.022 }, push: { air: 0.6, slide: 0.5, floor: 0.3 }, sound: "lob", bore: 0.045, muzzle: [0.43, 0.045, 0],
    hold: { ready: [0.17, -0.225, 0.3], turn: [0.02, 0, 0], run: [0.15, -0.29, 0.24], runTurn: [0.4, -0.5, 0.18] },
    right: GUN_HOLDS.grip, left: ARM_UNDER,
    shoot: () => (armFling("ball", 15, 0.13), 0), trick: () => armBurstAll("ball"),
    build(part) {
      const m = part("body");
      armGrip(m, [0.34, 0.27, 0.16], [0.25, 0.19, 0.11]);
      gunBox(m, -0.12, 0.09, -0.002, 0.03, 0.026, GUN_STEEL);
      gunBox(m, -0.145, -0.115, -0.03, 0.05, 0.022, GUN_DARK);
      armFore(m, 0.165, 0.31, [0.34, 0.27, 0.16], [0.22, 0.17, 0.11]);
      gunBox(m, 0.09, 0.34, 0.0, 0.016, 0.02, GUN_STEEL);
      armRod(m, 0.115, 0.42, 0.055, 0, 0.049, A_YELLOW); // a mouth you could put a fist in
      for (const x of [0.12, 0.225, 0.33]) armRod(m, x, x + 0.018, 0.055, 0, 0.053, GUN_DARK);
      armRod(m, 0.395, 0.43, 0.055, 0, 0.058, GUN_WORN);
      armRod(m, 0.4295, 0.431, 0.055, 0, 0.04, A_BLACK, { rim: 0 });
      for (let i = 0; i < 5; i++) gunBox(m, 0.152 + i * 0.034, 0.168 + i * 0.034, 0.094, 0.1052, [-0.013 + (i % 2) * 0.004, 0.013], GUN_DARK, { rim: 0, turn: [0, 0.5, 0] });
      gunBox(m, 0.402, 0.41, 0.112, 0.13, 0.003, GUN_PAINT, { rim: 0 });
      gunBox(m, -0.11, -0.1, 0.12, 0.142, 0.012, GUN_DARK);
      gunBox(m, -0.115, 0.1, 0.112, 0.121, 0.012, GUN_STEEL);
      const c = part("cell"); // the wheel of four chambers
      for (let i = 0; i < 4; i++) gunBox(c, -0.05, 0.05, -0.022, 0.022, 0.056, GUN_STEEL, { turn: [(i * Math.PI) / 4, 0, 0], pivot: [0, 0, 0], wear: 1 }); // prettier-ignore
      for (let i = 0; i < 4; i++) {
        const y = Math.cos(i * 1.571) * 0.031, z = Math.sin(i * 1.571) * 0.031; // prettier-ignore
        armRod(c, -0.052, 0.052, y, z, 0.0205, GUN_WORN);
        armRod(part("shot" + i), -0.0555, -0.05, y, z, 0.014, GUN_LIT, { glow: 0.3 });
      }
    },
    places: { cell: [0.005, 0.066, 0], shot0: [0.005, 0.066, 0], shot1: [0.005, 0.066, 0], shot2: [0.005, 0.066, 0], shot3: [0.005, 0.066, 0] },
    move(P, G, S) {
      S.turn = (S.turn || 0) + ((4 - S.load.lob) * 1.571 - (S.turn || 0)) * 0.25;
      gunTurn(P.cell.frame, "y", "z", S.turn);
      const h = [P.cell.frame.p[0], P.cell.frame.p[1], P.cell.frame.p[2]];
      for (let i = 0; i < 4; i++) (frameTo(P["shot" + i].frame, P.cell.frame), vecTo(P["shot" + i].frame.p, h), S.state === "reload" && S.t > 0.12 && S.t < 0.72 && (P["shot" + i].hidden = P.cell.hidden)); // prettier-ignore
    },
    reload: {
      time: 1.95,
      hand: [[0, ARM_UNDER], [0.16, armTake(0.0, 0.05, -0.075)], [0.22, armTake(0.0, 0.05, -0.075)], [0.4, { ...ARM_BELT, p: [-0.1, -0.34, -0.16] }], [0.48, { ...ARM_BELT, p: [-0.1, -0.34, -0.16] }], [0.66, armTake(-0.01, 0.05, -0.12)], [0.74, armTake(0.0, 0.05, -0.075)], [0.9, ARM_UNDER], [1, ARM_UNDER]], // prettier-ignore
      cell: { mid: [0, 0, 0], out: 0.2, grab: 0.2, on: 0.74, by: [0.085, 0.045, 0.05], held: true },
      tilt: [[0, 0, 0, 0], [0.16, 0.14, 0.12, 0.42], [0.66, 0.16, 0.14, 0.45], [0.74, 0.06, 0.2, 0.35], [0.9, 0.02, 0, 0], [1, 0, 0, 0]],
      sounds: [[0.18, "drumOut"], [0.73, "drumIn"], [0.88, "blockShut"]],
    },
  },
  // The Gyre: a saw's flywheel that spits studs. It lives on your own running: move and it sings, stand still and it dies
  gyre: {
    name: "Gyre", worth: 38, from: "raiders, the yards", who: "people who never stand still",
    say: "You wind it by moving. Stand still and it dies. Right button: all of it into your legs.",
    fire: 2, swap: 0.5, heavy: 1.5, noise: 26, drop: -1, sparks: 3, up: "drumIn",
    load: 40, gap: 0.1, hurt: 0.62, spread: 0.03, own: true, free: true,
    kick: { back: 1.2, up: 0.8, cam: 0.005 }, sound: "gyre", bore: 0.03, muzzle: [0.44, 0.03, 0],
    hold: { ready: [0.17, -0.235, 0.33], turn: [0.02, 0, 0], run: [0.15, -0.28, 0.29], runTurn: [0.2, -0.35, 0.12] },
    right: GUN_HOLDS.grip, left: ARM_UNDER, refill: 24,
    tick: (g, mine) => armGyre(g, mine), trick: () => armGyreGo(),
    build(part) {
      const m = part("body");
      armGrip(m, [0.36, 0.17, 0.13], [0.24, 0.12, 0.1]);
      gunBox(m, -0.13, 0.22, -0.002, 0.046, 0.022, GUN_STEEL);
      gunBox(m, -0.15, -0.125, -0.012, 0.05, 0.026, GUN_DARK);
      armFore(m, 0.165, 0.3, [0.36, 0.17, 0.13], [0.2, 0.11, 0.09]);
      gunBox(m, 0.2, 0.42, 0.012, 0.046, 0.0165, A_RED);
      gunBox(m, 0.36, 0.44, 0.006, 0.054, 0.022, GUN_WORN);
      gunBox(m, 0.439, 0.4405, 0.018, 0.042, 0.011, A_BLACK, { rim: 0 });
      // two cheeks that carry the wheel, its hood
      for (const s of [-1, 1]) {
        gunBox(m, 0.08, 0.3, 0.03, 0.06, [s * 0.022, s * 0.029], A_RED);
        gunBox(m, 0.17, 0.21, 0.05, 0.11, [s * 0.022, s * 0.029], A_RED);
        armDisc(m, 0.19, 0.1, s * 0.026, s * 0.035, 0.017, GUN_BRASS);
      }
      const w = part("wheel"); // the wheel: heavy rim, four spokes, one painted
      for (let i = 0; i < 8; i++) gunBox(w, 0.07, 0.092, -0.039, 0.039, 0.016, i % 2 ? GUN_WORN : [0.52, 0.5, 0.5], { wear: 1, turn: [0, 0, (i * Math.PI) / 4], pivot: [0, 0, 0] }); // prettier-ignore
      for (let i = 0; i < 4; i++) gunBox(w, 0.015, 0.075, -0.0085, 0.0085, 0.009, i ? GUN_STEEL : GUN_LIT, { turn: [0, 0, (i * Math.PI) / 2], pivot: [0, 0, 0] });
      armDisc(w, 0, 0, -0.013, 0.013, 0.022, GUN_BRASS);
      gunBox(part("gauge"), 0, 0.17, 0.0462, 0.0495, [-0.0225, -0.012], GUN_LIT, { glow: 0.42 });
      const r = part("ring"); // the cord you tear at
      for (const s of [-1, 1]) gunBox(r, -0.02, 0.02, s * 0.013 - 0.003, s * 0.013 + 0.003, [-0.006, 0], GUN_WORN);
      for (const s of [-1, 1]) gunBox(r, s * 0.02 - 0.003, s * 0.02 + 0.003, -0.016, 0.016, [-0.006, 0], GUN_WORN);
      gunBox(part("cord"), 0, 1, -0.002, 0.002, 0.002, A_BONE, { kind: "cloth", rim: 0 });
    },
    places: { wheel: [0.19, 0.1, 0], gauge: [0, 0, 0] },
    gauge: { at: [-0.02, 0, 0], long: true },
    move(P, G, S) {
      ARMS.spin = (ARMS.spin || 0) + (S.load.gyre / 40) * 0.75;
      gunTurn(P.wheel.frame, "x", "y", -ARMS.spin);
      const k = S.state === "reload" ? gunKeys([[0, 0], [0.24, 0], [0.38, 1], [0.54, 0], [0.7, 1], [0.86, 0], [1, 0]], S.t, 1) : 0, // prettier-ignore
        a = handPut(G, -0.03, 0.05, -0.036);
      const b = handPut(G, -0.03 - k * 0.2, 0.05 + k * 0.05, -0.05 - k * 0.13);
      vecTo(P.ring.frame.p, b);
      const f = P.cord.frame;
      vecTo(f.p, a);
      f.x = vec.sub(b, a).slice();
      P.cord.hidden = k < 0.02;
    },
    reload: {
      time: 1.15, on: 0.68,
      hand: [[0, ARM_UNDER], [0.24, armTake(-0.03, 0.04, -0.055)], [0.38, armTake(-0.23, 0.09, -0.185)], [0.54, armTake(-0.03, 0.04, -0.055)], [0.7, armTake(-0.23, 0.09, -0.185)], [0.84, armTake(-0.03, 0.04, -0.06)], [1, ARM_UNDER]], // prettier-ignore
      tilt: [[0, 0, 0, 0], [0.24, 0.1, 0.05, 0.15], [0.38, 0.05, -0.1, 0.05], [0.54, 0.1, 0.05, 0.15], [0.7, 0.05, -0.1, 0.05], [1, 0, 0, 0]],
      sounds: [[0.26, "cord"], [0.58, "cord"]],
    },
  },
}); // prettier-ignore

// ---- long ----
Object.assign(GUNS, {
  // The Tie: a rigger's line gun. The first shot fastens a line, the second fastens its other end, and the line pulls
  tie: {
    name: "Tie", worth: 34, from: "riggers, the docks", who: "people who throw things",
    say: "Two shots, one line: whoever they hit is pulled together and goes down, plate or not. Right button: pull to yourself.",
    fire: 1.2, swap: 0.52, heavy: 1.4, noise: 18, drop: 3, sparks: 2, up: "cellIn",
    load: 2, gap: 0.34, hurt: 1.2,
    kick: { back: 2.6, up: 3.2, cam: 0.015 }, sound: "tie", bore: 0.036, muzzle: [0.56, 0.036, 0],
    hold: { ready: [0.14, -0.185, 0.32], turn: [0, 0, 0], run: [0.13, -0.26, 0.27], runTurn: [0.4, -0.5, 0.2] },
    right: GUN_HOLDS.grip, left: ARM_THIN,
    shoot: g => armTie(g), trick: () => armTiePull(),
    build(part) {
      const m = part("body");
      armGrip(m, [0.33, 0.33, 0.24], [0.23, 0.24, 0.17]);
      gunBox(m, -0.2, 0.1, 0.008, 0.05, 0.0135, A_OLIVE);
      gunBox(m, -0.27, -0.19, -0.05, 0.046, 0.014, [0.26, 0.18, 0.13]);
      gunBox(m, -0.275, -0.262, -0.056, 0.05, 0.0165, GUN_DARK, { kind: "rubber" });
      gunBox(m, 0.09, 0.5, 0.0265, 0.046, 0.009, GUN_STEEL);
      gunBox(m, 0.16, 0.36, 0.008, 0.028, 0.0145, GUN_WRAP, { kind: "cloth", rim: 0 });
      for (let i = 0; i < 9; i++) gunBox(m, 0.166 + i * 0.021, 0.18 + i * 0.021, 0.0065, 0.029, 0.016, i % 2 ? [0.3, 0.3, 0.2] : [0.22, 0.22, 0.15], { kind: "cloth", rim: 0 });
      // a wide fork at the front, like the horns of a crane
      gunBox(m, 0.47, 0.5, 0.018, 0.054, 0.014, GUN_WORN);
      for (const s of [-1, 1]) {
        gunBox(m, 0.485, 0.503, 0.026, 0.046, [s * 0.01, s * 0.072], GUN_WORN);
        gunBox(m, 0.49, 0.56, 0.028, 0.044, [s * 0.058, s * 0.072], GUN_WORN);
        gunBox(m, 0.55, 0.572, 0.0295, 0.0425, [s * 0.044, s * 0.066], GUN_PAINT);
        armDisc(m, 0.494, 0.036, s * 0.066, s * 0.08, 0.017, GUN_BRASS);
      }
      for (const s of [-1, 1]) gunBox(m, 0.13, 0.49, 0.0475, 0.05, [s * 0.004, s * 0.0065], A_BONE, { kind: "cloth", rim: 0 });
      for (const n of [0, 1]) { // the two darts that lie ready in the fork
        const b = part("shot" + n), z = n ? 0.018 : -0.018; // prettier-ignore
        gunBox(b, 0.37, 0.55, 0.0485, 0.0555, [z - 0.0035, z + 0.0035], [0.62, 0.6, 0.58], { wear: 0.3 });
        gunBox(b, 0.55, 0.575, 0.047, 0.057, [z - 0.005, z + 0.005], GUN_WORN, { wear: 1 });
      }
      const c = part("cell"); // the spool on its left side
      armDisc(c, 0, 0, -0.024, 0.024, 0.036, [0.5, 0.45, 0.33], { kind: "cloth" });
      for (const z of [[-0.03, -0.024], [0.024, 0.03]]) armDisc(c, 0, 0, z[0], z[1], 0.046, A_OLIVE);
      armDisc(c, 0, 0, -0.038, -0.03, 0.013, GUN_BRASS);
    },
    places: { cell: [0.075, 0.026, -0.046] },
    move: (P, G, S) => gunTurn(P.cell.frame, "x", "y", (S.load.tie || 0) * 2.2 + S.back * 60),
    reload: {
      time: 1.7,
      hand: [[0, ARM_THIN], [0.16, armTake(0.03, 0.0, -0.11)], [0.22, armTake(0.03, 0.0, -0.11)], [0.38, { ...ARM_BELT, p: [-0.08, -0.34, -0.2] }], [0.46, { ...ARM_BELT, p: [-0.08, -0.34, -0.2] }], [0.64, armTake(0.03, 0.0, -0.17)], [0.72, armTake(0.03, 0.0, -0.11)], [0.9, ARM_THIN], [1, ARM_THIN]], // prettier-ignore
      cell: { mid: [0, 0, 0], out: 0.21, grab: 0.21, on: 0.73, by: [0.07, 0.06, 0.03], held: true },
      tilt: [[0, 0, 0, 0], [0.16, 0.1, 0.14, 0.3], [0.64, 0.12, 0.16, 0.32], [0.73, 0.05, 0.22, 0.24], [0.9, 0, 0, 0], [1, 0, 0, 0]],
      sounds: [[0.2, "drumOut"], [0.72, "cellIn"], [0.8, "ratchet"]],
    },
  },
}); // prettier-ignore

// ---- beams ----
Object.assign(GUNS, {
  // The Rasp: a rivet feeder with a stock and a long box of rounds. What the shooters carry: point it, hold the trigger, and keep it down
  rasp: {
    name: "Rasp", worth: 22, from: "the shooters who carry one (they drop it), dock guards", who: "Anyone",
    say: "Hold the trigger; it climbs, so pull it down. Right button: look along it, and it hardly strays.",
    fire: 1.5, swap: 0.46, heavy: 1.3, noise: 26, drop: 0, sparks: 3, up: "drumIn",
    load: 30, gap: 0.106, hurt: 0.55, spread: 0.036, far: 45, sight: 0.3, climb: 0.0062, auto: 0.01, quiet: true,
    kick: { back: 1.35, up: 1.0, cam: 0.008 }, sound: "rasp", bore: 0.036, muzzle: [0.475, 0.036, 0],
    hold: { ready: [0.135, -0.165, 0.33], turn: [0, 0, -0.05], aim: [0, -0.099, 0.27], run: [0.14, -0.25, 0.25], runTurn: [0.35, -0.55, 0.22] },
    right: GUN_HOLDS.grip, left: ARM_UNDER, trick: () => gunSight(true), untrick: () => gunSight(false),
    build(part) {
      const m = part("body"), O = [0.47, 0.25, 0.11]; // prettier-ignore
      armGrip(m, [0.24, 0.24, 0.27], [0.16, 0.16, 0.19]);
      gunBox(m, -0.085, 0.19, 0.004, 0.06, 0.0205, GUN_STEEL, { wear: 1 }); // the housing
      gunBox(m, -0.08, 0.185, 0.06, 0.068, 0.013, GUN_WORN);
      gunBox(m, 0.0, 0.1, 0.03, 0.05, [0.0205, 0.0225], GUN_DARK, { rim: 0 }); // where the empty ones jump out
      gunBox(m, 0.11, 0.17, 0.014, 0.046, [-0.0225, -0.0205], O, { wear: 1 });
      gunBox(m, 0.11, 0.17, 0.014, 0.046, [0.0205, 0.0225], O, { wear: 1 });
      // a stock of two bent rails and a pad
      for (const y of [0.012, 0.046]) gunBox(m, -0.27, -0.08, y, y + 0.01, 0.007, GUN_WORN, { wear: 1 });
      gunBox(m, -0.285, -0.268, -0.045, 0.064, 0.016, GUN_WRAP, { kind: "cloth", rim: 0 });
      gunBox(m, -0.27, -0.255, -0.04, 0.016, 0.007, GUN_WORN);
      armFore(m, 0.19, 0.33, [0.24, 0.24, 0.27], [0.16, 0.16, 0.19]);
      gunBox(m, 0.19, 0.335, 0.012, 0.054, 0.019, GUN_DARK);
      for (let i = 0; i < 4; i++) gunBox(m, 0.205 + i * 0.032, 0.222 + i * 0.032, 0.03, 0.044, 0.0202, [0.03, 0.03, 0.04], { rim: 0 }); // slits: it gets hot
      armRod(m, 0.33, 0.42, 0.036, 0, 0.0095, GUN_STEEL);
      armRod(m, 0.41, 0.475, 0.036, 0, 0.0155, GUN_WORN); // the brake at its mouth
      for (const x of [0.425, 0.447]) gunBox(m, x, x + 0.009, 0.0505, 0.0525, 0.008, A_BLACK, { rim: 0 });
      armRod(m, 0.4745, 0.476, 0.036, 0, 0.008, A_BLACK, { rim: 0 });
      // what you look along: a notch behind, a lit bead in front
      for (const s of [-1, 1]) gunBox(m, -0.045, -0.035, 0.068, 0.086, [s * 0.0055, s * 0.0115], GUN_DARK);
      gunBox(m, 0.318, 0.328, 0.054, 0.082, 0.002, GUN_DARK);
      gunBox(m, 0.3175, 0.3285, 0.079, 0.0845, 0.0026, GUN_LIT, { glow: 0.8, rim: 0 });
      const c = part("cell"); // thirty in a box, a little bent
      gunBox(c, 0.098, 0.136, -0.066, 0.004, 0.0125, [0.3, 0.28, 0.29], { wear: 1 });
      gunBox(c, 0.106, 0.144, -0.132, -0.064, 0.0125, [0.3, 0.28, 0.29], { wear: 1 });
      gunBox(c, 0.103, 0.148, -0.143, -0.13, 0.0145, GUN_BRASS);
      gunBox(c, 0.112, 0.13, -0.12, -0.012, 0.0136, GUN_DARK, { rim: 0 });
      gunBox(part("gauge"), -0.004, 0.004, 0, 0.09, 0.0142, GUN_SHOWS);
      gunBox(part("bolt"), 0.02, 0.05, 0.036, 0.046, [0.0205, 0.034], GUN_WORN);
    },
    gauge: { at: [0.121, -0.115, 0] },
    move: (P, G, S) => vecTo(P.bolt.frame.p, handPut(G, -clamp(S.back * 1.6, 0, 0.045), 0, 0)),
    reload: {
      time: 1.45,
      hand: [[0, ARM_UNDER], [0.16, armTake(0.12, -0.07)], [0.24, armTake(0.13, -0.13)], [0.4, ARM_BELT], [0.5, ARM_BELT], [0.64, armTake(0.12, -0.16)], [0.72, armTake(0.12, -0.08)], [0.8, armTake(0.12, -0.08)], [1, ARM_UNDER]],
      cell: { mid: [0.12, -0.075, 0], out: 0.16, grab: 0.44, on: 0.72, by: [0.075, 0.047, 0.03] },
      tilt: [[0, 0, 0, 0], [0.16, 0.2, -0.3, 0.4], [0.64, 0.24, -0.34, 0.46], [0.72, 0.3, -0.3, 0.4], [0.88, 0.04, -0.05, 0.05], [1, 0, 0, 0]],
      sounds: [[0.14, "drumOut"], [0.71, "drumIn"], [0.86, "blockShut"]],
    },
  },
  // The Torch: a hull cutter with its nozzle bored out. A tongue of rolling fire (49b): people burn, plates give way, crates char
  torch: {
    name: "Torch", worth: 24, from: "hull cutters, any workshop", who: "people who come close",
    say: "A tongue of fire, six steps long. It sets people alight and eats through plates. Right button: a gout that goes on burning on the floor.",
    fire: 0.8, swap: 0.5, heavy: 1.5, noise: 16, drop: 3, sparks: 3, up: "drumIn",
    load: 100, gap: 0, hurt: 0, own: true, free: true, far: 6,
    kick: { back: 0.05, up: 0.05, cam: 0 }, bore: 0.04, muzzle: [0.55, 0.04, 0],
    hold: { ready: [0.165, -0.215, 0.27], turn: [0, 0, 0], run: [0.14, -0.28, 0.23], runTurn: [0.4, -0.5, 0.18] },
    right: GUN_HOLDS.grip, left: ARM_UNDER,
    tick: (g, mine, dt) => torchBurn(g, mine, dt), trick: () => torchGout(),
    build(part) {
      const m = part("body"), O = [0.5, 0.24, 0.12]; // prettier-ignore
      armGrip(m, [0.33, 0.23, 0.16], [0.24, 0.16, 0.12]);
      gunBox(m, -0.18, 0.2, 0.004, 0.056, 0.025, [0.3, 0.3, 0.35]);
      gunBox(m, -0.23, -0.17, -0.02, 0.05, 0.02, [0.27, 0.19, 0.14]);
      armFore(m, 0.165, 0.31, [0.33, 0.23, 0.16], [0.2, 0.14, 0.11]);
      for (const s of [-1, 1]) armRod(m, 0.18, 0.44, 0.04, s * 0.013, 0.0095, A_COPPER); // two pipes, one for each gas
      gunBox(m, 0.31, 0.33, 0.016, 0.064, 0.028, GUN_DARK);
      for (const x of [0.345, 0.375, 0.405]) armRod(m, x, x + 0.014, 0.04, 0, 0.029, GUN_BRASS); // fins to cool it
      armRod(m, 0.43, 0.5, 0.04, 0, 0.018, GUN_WORN);
      armRod(m, 0.49, 0.55, 0.04, 0, 0.012, [0.2, 0.17, 0.18]);
      // a small shield against its own sparks
      gunBox(m, 0.452, 0.46, 0.0, 0.1, 0.055, O);
      gunBox(m, 0.45, 0.462, 0.095, 0.103, 0.058, GUN_DARK);
      gunBox(m, 0.449, 0.463, 0.062, 0.086, 0.03, [0.06, 0.09, 0.1], { rim: 0.2 });
      gunBox(m, -0.02, 0.06, 0.056, 0.062, 0.018, GUN_DARK);
      gunBox(m, 0.1, 0.19, 0.056, 0.063, 0.006, GUN_BRASS); // the hose to the bottle
      const c = part("cell"); // the bottle, lying on top
      armRod(c, -0.05, 0.12, 0.024, 0, 0.0245, O);
      armRod(c, -0.058, -0.05, 0.024, 0, 0.018, GUN_WORN);
      armRod(c, 0.118, 0.138, 0.024, 0, 0.011, GUN_BRASS);
      armRod(c, 0.02, 0.034, 0.024, 0, 0.026, GUN_WORN);
      gunBox(part("gauge"), 0, 0.15, 0.0245, 0.033, [-0.0268, -0.0245], GUN_LIT, { glow: 0.42 });
      const h = part("tip");
      armRod(h, 0.5505, 0.556, 0.04, 0, 0.0085, [1, 0.72, 0.4], { glow: 0.6, rim: 0 });
      gunBox(h, 0.555, 0.61, 0.036, 0.044, 0.004, [0.6, 0.8, 1], { glow: 0.9, rim: 0, lampless: true });
    },
    places: { cell: [0, 0.06, 0] },
    gauge: { at: [-0.16, 0, 0], long: true },
    move: (P, G, S) => (P.tip.hidden = S.load.torch <= 0 || (S.state === "reload" && S.t < 0.85)),
    reload: {
      time: 1.8,
      hand: [[0, ARM_UNDER], [0.16, armOver(-0.02, 0.09)], [0.24, armOver(-0.02, 0.12)], [0.4, { ...ARM_BELT, p: [-0.12, -0.34, -0.14] }], [0.48, { ...ARM_BELT, p: [-0.12, -0.34, -0.14] }], [0.64, armOver(-0.02, 0.15)], [0.72, armOver(-0.02, 0.09)], [0.8, armOver(0.0, 0.09)], [0.93, ARM_UNDER], [1, ARM_UNDER]], // prettier-ignore
      cell: { mid: [0.02, 0.024, 0], out: 0.18, grab: 0.18, on: 0.73, by: [0.09, 0.055, 0.03], held: true },
      tilt: [[0, 0, 0, 0], [0.16, 0.05, 0.08, 0.16], [0.64, 0.02, 0.1, 0.2], [0.73, -0.05, 0.08, 0.14], [0.9, 0, 0, 0], [1, 0, 0, 0]],
      sounds: [[0.17, "drumOut"], [0.72, "drumIn"], [0.88, "light"]],
    },
  },
  // The Arc: the spark coil of a dead engine. It leaps from one to the next, round every plate; alone, one hardly feels it
  arc: {
    name: "Arc", worth: 30, from: "engine rooms, the big ship's guards", who: "people who come close, and people who hide",
    say: "It leaps from one to the next: the more there are, the worse. Right button: all of it into the floor round you.",
    fire: 1, swap: 0.48, heavy: 1.3, noise: 20, drop: -1, sparks: 0, up: "cellIn", dark: true,
    load: 5, gap: 0.5, hurt: 1, far: 8,
    kick: { back: 1.7, up: 2.4, cam: 0.01 }, sound: "arc", bore: 0.036, muzzle: [0.45, 0.036, 0],
    hold: { ready: [0.155, -0.2, 0.31], turn: [0, 0, 0], run: [0.13, -0.27, 0.27], runTurn: [0.4, -0.5, 0.2] },
    right: GUN_HOLDS.grip, left: ARM_UNDER,
    shoot: g => armArc(g), trick: () => armArcRing(),
    build(part) {
      const m = part("body");
      armGrip(m, [0.24, 0.27, 0.33], [0.16, 0.18, 0.24]);
      gunBox(m, -0.11, 0.13, 0.0, 0.056, 0.027, A_BLUE);
      gunBox(m, -0.13, -0.1, 0.006, 0.05, 0.021, GUN_DARK);
      for (const x of [-0.09, 0.1]) gunBox(m, x, x + 0.014, -0.004, 0.06, 0.03, GUN_WORN);
      armFore(m, 0.165, 0.3, [0.24, 0.27, 0.33], [0.15, 0.17, 0.22]);
      armRod(m, 0.13, 0.42, 0.036, 0, 0.012, A_COPPER);
      for (let i = 0; i < 6; i++) armRod(m, 0.185 + i * 0.034, 0.203 + i * 0.034, 0.042, 0, 0.044 - i * 0.0042, i % 2 ? [0.62, 0.59, 0.5] : [0.52, 0.48, 0.4], { wear: 0.6 }); // plates of white clay, each a little smaller // prettier-ignore
      for (const s of [-1, 1]) (gunBox(m, 0.39, 0.45, 0.031, 0.041, [s * 0.012, s * 0.03], GUN_WORN), gunBox(m, 0.44, 0.475, 0.032, 0.04, [s * 0.02, s * 0.03], GUN_WORN, { turn: [0, s * 0.35, 0], pivot: [0.44, 0.036, s * 0.025] }));
      for (const s of [-1, 1]) gunBox(m, -0.08, 0.09, 0.02, 0.026, [s * 0.027, s * 0.0295], A_COPPER);
      for (let i = 0; i < 5; i++) gunBox(part("shot" + i), -0.07 + i * 0.032, -0.05 + i * 0.032, 0.0555, 0.061, 0.011, GUN_LIT, { glow: 0.35 });
      armRod(part("ball"), 0.42, 0.44, 0.036, 0, 0.0095, A_PALE, { glow: 0.45, rim: 0, lampless: true });
      const c = part("crank"); // the handle on its left side
      gunBox(c, -0.006, 0.006, -0.006, 0.056, [-0.007, 0], GUN_WORN);
      gunBox(c, -0.008, 0.008, 0.045, 0.061, [-0.038, -0.005], [0.3, 0.2, 0.14], { kind: "cloth" });
      armDisc(c, 0, 0, -0.004, 0.006, 0.014, GUN_BRASS);
    },
    places: { crank: [0.01, 0.03, -0.031] },
    move(P, G, S) {
      const a = S.state === "reload" ? smooth(clamp((S.t - 0.18) / 0.68, 0, 1)) * 18.85 : 0;
      gunTurn(P.crank.frame, "y", "x", a + 2.5);
      P.ball.hidden = S.load.arc <= 0 && a < 9;
    },
    reload: {
      time: 1.6, on: 0.84,
      hand: [[0, ARM_UNDER], ...Array.from({ length: 13 }, (_, i) => { // (three rounds with the handle)
        const u = i / 12, a = u * 18.85 + 2.5; // prettier-ignore
        return [0.18 + 0.68 * armUnsmooth(u), armTake(0.01 + Math.sin(a) * 0.053, 0.015 + Math.cos(a) * 0.053, -0.06)];
      }), [1, ARM_UNDER]], // prettier-ignore
      tilt: [[0, 0, 0, 0], [0.18, 0.12, 0.2, 0.18], [0.84, 0.12, 0.2, 0.18], [1, 0, 0, 0]],
      sounds: [[0.2, "crank"], [0.42, "crank"], [0.62, "crank"], [0.84, "charged"]],
    },
  },
}); // prettier-ignore
// the t at which smooth(t) is u
function armUnsmooth(u) {
  let a = 0, b = 1; // prettier-ignore
  for (let i = 0; i < 20; i++) smooth((a + b) / 2) < u ? (a = (a + b) / 2) : (b = (a + b) / 2);
  return (a + b) / 2;
}

// ---- relics: nobody knows who made them, or what for ----
Object.assign(GUNS, {
  // The Echo: a horn that swallows every shot that just misses you, and gives them back
  echo: {
    name: "Echo", worth: 70, from: "one in the raid's store; relic traders whisper of another", who: "people who aim well", rare: true, tale: "From before anybody forgot. It has no screws, and it is a little warm, always. The guards locked it away and drew a line on the floor round it.",
    say: "Every shot that just misses you is yours now. Right button: give them all back at once.",
    fire: 1.6, swap: 0.5, heavy: 1.3, noise: 16, drop: -1, sparks: 0, up: "relicUp", dark: true,
    load: 8, gap: 0.14, hurt: 2, refill: 2,
    kick: { back: 1.2, up: 1.6, cam: 0.008 }, sound: "echo", bore: 0.04, muzzle: [0.36, 0.05, 0],
    hold: { ready: [0.17, -0.225, 0.29], turn: [0, 0, 0], run: [0.14, -0.28, 0.26], runTurn: [0.35, -0.45, 0.18] },
    right: GUN_HOLDS.grip, left: ARM_UNDER,
    shoot: () => (armEcho(0), 0), trick: () => armEchoAll(),
    build(part) {
      const m = part("body"), G1 = [0.47, 0.44, 0.38], G2 = [0.36, 0.34, 0.31]; // prettier-ignore
      armGrip(m, [0.42, 0.38, 0.3], [0.3, 0.27, 0.22]);
      gunBox(m, -0.1, 0.12, 0.0, 0.05, 0.022, G2);
      gunBox(m, -0.06, 0.09, 0.05, 0.062, 0.015, G1);
      armFore(m, 0.165, 0.28, [0.42, 0.38, 0.3], [0.27, 0.25, 0.2]);
      // the horn: rings that grow
      for (let i = 0; i < 9; i++) armRod(m, 0.1 + i * 0.0265, 0.132 + i * 0.0265, 0.045 + i * i * 0.0004, 0, 0.0165 + i * i * 0.00072, i % 2 ? [0.55, 0.4, 0.2] : [0.62, 0.46, 0.24], { wear: 0.6 });
      armRod(m, 0.336, 0.349, 0.072, 0, 0.073, [0.66, 0.52, 0.3], { wear: 0.5 });
      armRod(m, 0.3485, 0.3497, 0.072, 0, 0.06, [0.05, 0.045, 0.06], { rim: 0 });
      armRod(part("ball"), 0.35, 0.353, 0.072, 0, 0.026, A_COLD, { glow: 0.55, rim: 0, lampless: true });
      // what it has swallowed glows in a row of holes down its left side
      for (let i = 0; i < 8; i++) (gunBox(m, -0.092 + i * 0.024, -0.074 + i * 0.024, 0.016, 0.034, [-0.0235, -0.0215], A_BLACK, { rim: 0 }), gunBox(part("shot" + i), -0.09 + i * 0.024, -0.076 + i * 0.024, 0.0635, 0.07, 0.007, A_COLD, { glow: 0.6, rim: 0 }));
      const b = part("bellows");
      for (let i = 0; i < 5; i++) gunBox(b, -0.17 + i * 0.015, -0.16 + i * 0.015, -0.03 - (i % 2) * 0.006, 0.05 + (i % 2) * 0.006, 0.02 + (i % 2) * 0.005, i % 2 ? [0.3, 0.13, 0.1] : [0.2, 0.09, 0.08], { kind: "cloth", rim: 0.1 });
      gunBox(b, -0.182, -0.17, -0.036, 0.056, 0.026, G1);
    },
    move(P, G, S) {
      const k = S.state === "reload" ? gunKeys([[0, 0], [0.25, 0], [0.42, 1], [0.58, 0], [0.76, 1], [0.92, 0], [1, 0]], S.t, 1) : 0, f = P.bellows.frame; // prettier-ignore
      f.x = vec.scale(f.x, 1 - k * 0.3).slice();
      P.ball.hidden = S.load.echo <= 0;
      gunScale(P.ball.frame, 1); // (its throat shines as long as it has one)
    },
    reload: {
      time: 1.7, on: 0.78,
      move: [[0, 0, 0, 0, 0, 0, 0], [0.22, -0.1, 0.05, 0.13, 0, -0.45, 0], [0.8, -0.1, 0.05, 0.13, 0, -0.45, 0], [1, 0, 0, 0, 0, 0, 0]],
      hand: [[0, ARM_UNDER], [0.24, armOver(-0.2, 0.0, -0.03)], [0.42, armOver(-0.155, 0.0, -0.03)], [0.58, armOver(-0.2, 0.0, -0.03)], [0.76, armOver(-0.155, 0.0, -0.03)], [1, ARM_UNDER]], // prettier-ignore
      tilt: [[0, 0, 0, 0], [0.24, 0.24, 0.05, 0.1], [0.42, 0.2, 0.05, 0.1], [0.58, 0.26, 0.05, 0.1], [0.76, 0.2, 0.05, 0.1], [1, 0, 0, 0]],
      sounds: [[0.26, "bellows"], [0.6, "bellows"]],
    },
  },
  // The Swap: two rings that turn into each other. You and what it hits change places
  swap: {
    name: "Swap", worth: 80, from: "relic traders, the Choir's locked chest", who: "people who jump about", rare: true, tale: "From before anybody forgot. The rings were never joined, and nobody can say how they stay. The Choir won't say its name at night.",
    say: "You and whoever it hits change places. Right button: mark where you stand; again: be there.",
    fire: 0.5, swap: 0.45, heavy: 1, noise: 6, drop: -1, sparks: 1, up: "relicUp", dark: true,
    load: 3, gap: 0.5, hurt: 1,
    kick: { back: 1, up: 1.4, cam: 0.01 }, sound: "swapShot", bore: 0.06, muzzle: [0.19, 0.075, 0],
    hold: { ready: [0.1, -0.14, 0.45], turn: [0, 0, -0.06], run: [0.1, -0.2, 0.33], runTurn: [-0.45, 0.35, 0.2] },
    right: GUN_HOLDS.grip, left: GUN_HOLDS.cup,
    shoot: g => armSwap(g), trick: () => armAnchor(),
    build(part) {
      const m = part("body"), D = [0.16, 0.14, 0.2], L = [0.36, 0.33, 0.42]; // prettier-ignore
      armGrip(m, [0.27, 0.24, 0.32], [0.18, 0.16, 0.23]);
      gunBox(m, -0.045, 0.1, 0.004, 0.03, 0.0145, D);
      gunBox(m, -0.05, 0.05, 0.03, 0.04, 0.011, L);
      gunBox(m, 0.09, 0.108, -0.006, 0.036, 0.011, L);
      gunBox(m, 0.1, 0.165, 0.008, 0.02, 0.008, D);
      for (let i = 0; i < 3; i++) gunBox(part("shot" + i), -0.04 + i * 0.024, -0.024 + i * 0.024, 0.0395, 0.043, 0.005, A_VIOLET, { glow: 0.5 });
      // two rings in each other, standing free in front, and what is between them
      for (const [n, r, c] of [["ringA", 0.05, L], ["ringB", 0.036, [0.52, 0.42, 0.26]]]) {
        const q = part(n);
        for (let i = 0; i < 8; i++) gunBox(q, r - 0.0065, r + 0.0035, -r * 0.44, r * 0.44, 0.0065, c, { wear: 0.4, turn: [0, 0, (i * Math.PI) / 4], pivot: [0, 0, 0] }); // prettier-ignore
      }
      const b = part("ball");
      for (const [x, y, z] of [[1, 0.6, 0.6], [0.6, 1, 0.6], [0.6, 0.6, 1]]) gunBox(b, -x * 0.012, x * 0.012, -y * 0.012, y * 0.012, z * 0.012, A_VIOLET, { glow: 0.85, rim: 0, lampless: true }); // prettier-ignore
    },
    places: { ringA: [0.15, 0.075, 0], ringB: [0.15, 0.075, 0], ball: [0.15, 0.075, 0] },
    move(P, G, S) {
      const r = S.state === "reload" ? smooth(clamp((S.t - 0.25) / 0.55, 0, 1)) * 6.283 : 0;
      gunTurn(P.ringA.frame, "x", "z", 1.571 + Math.sin(time * 0.9) * 0.25 + r + S.back * 40);
      gunTurn(P.ringB.frame, "x", "z", time * 1.3 + r * 2);
      gunTurn(P.ringB.frame, "x", "y", 0.5);
      gunScale(P.ball.frame, 0.35 + 0.65 * (S.load.swap / 3) + 0.08 * Math.sin(time * 5));
    },
    reload: {
      time: 1.5, on: 0.8,
      hand: [[0, GUN_HOLDS.cup], [0.22, armTake(0.12, 0.09, -0.05)], [0.36, armTake(0.16, 0.14, 0.0)], [0.5, armTake(0.13, 0.03, -0.06)], [0.64, armTake(0.12, 0.09, -0.05)], [0.8, armTake(0.16, 0.14, 0.0)], [1, GUN_HOLDS.cup]], // prettier-ignore
      tilt: [[0, 0, 0, 0], [0.22, 0.2, 0.25, 0.1], [0.8, 0.22, 0.25, 0.1], [1, 0, 0, 0]],
      sounds: [[0.24, "relicTurn"], [0.8, "charged"]],
    },
  },
  // The Still: a cage with a small cold light in it. Where the light opens, nothing in the air goes on
  still: {
    name: "Still", worth: 90, from: "nobody sells one twice; the big ship has it", who: "people who take their time", rare: true, tale: "From before anybody forgot. The light in it gives no heat and leaves no shadow. Whoever carried it last, stopped talking about it.",
    say: "Where it opens, things stop in the air, and people nearly. Right button: let go, and it all flies where you look.",
    fire: 0.5, swap: 0.45, heavy: 1.1, noise: 4, drop: -1, sparks: 0, up: "relicUp", dark: true,
    load: 2, gap: 0.7, hurt: 0,
    kick: { back: 0.8, up: 1, cam: 0.008 }, sound: "still", bore: 0.05, muzzle: [0.2, 0.05, 0],
    hold: { ready: [0.11, -0.15, 0.44], turn: [0, 0, -0.06], run: [0.1, -0.2, 0.33], runTurn: [-0.45, 0.35, 0.2] },
    right: GUN_HOLDS.grip, left: GUN_HOLDS.cup,
    shoot: () => armStill(), trick: () => armLetGo(),
    build(part) {
      const m = part("body"), D = [0.2, 0.23, 0.25], L = [0.5, 0.53, 0.52]; // prettier-ignore
      armGrip(m, [0.32, 0.36, 0.37], [0.21, 0.25, 0.27]);
      gunBox(m, -0.045, 0.085, 0.003, 0.03, 0.0145, D);
      for (const s of [-1, 1]) gunBox(m, 0.074, 0.09, -0.01, 0.1, [s * 0.025, s * 0.035], L);
      for (const y of [-0.01, 0.09]) gunBox(m, 0.074, 0.09, y, y + 0.01, 0.034, L);
      gunBox(m, -0.04, 0.03, 0.03, 0.038, 0.01, L);
      // the cage: eight thin bars, open in front
      for (const s of [-1, 1]) for (const y of [-0.008, 0.09]) gunBox(m, 0.09, 0.185, y, y + 0.008, [s * 0.026, s * 0.034], L); // prettier-ignore
      for (const s of [-1, 1]) gunBox(m, 0.18, 0.19, -0.01, 0.1, [s * 0.025, s * 0.035], D);
      for (const y of [-0.01, 0.092]) gunBox(m, 0.18, 0.19, y, y + 0.01, 0.034, D);
      for (const n of [0, 1]) gunBox(part("shot" + n), -0.034 + n * 0.034, -0.012 + n * 0.034, 0.0375, 0.0415, 0.005, A_COLD, { glow: 0.5 });
      const b = part("ball");
      for (const [x, y, z] of [[1, 0.62, 0.62], [0.62, 1, 0.62], [0.62, 0.62, 1]]) gunBox(b, -x * 0.02, x * 0.02, -y * 0.02, y * 0.02, z * 0.02, A_PALE, { glow: 0.9, rim: 0, lampless: true }); // prettier-ignore
      const h = part("halo");
      for (let i = 0; i < 4; i++) gunBox(h, 0.024, 0.029, -0.004, 0.004, 0.004, A_COLD, { glow: 0.6, rim: 0, turn: [0, 0, (i * Math.PI) / 2], pivot: [0, 0, 0] }); // prettier-ignore
    },
    places: { ball: [0.137, 0.054, 0], halo: [0.137, 0.054, 0] },
    move(P, G, S) {
      const e = S.state === "reload" ? 1 - smooth(clamp((S.t - 0.4) / 0.4, 0, 1)) * 0.9 : S.load.still > 0 ? 0 : 1;
      gunScale(P.ball.frame, Math.max(0.12, (1 - e) * (S.load.still > 1 || S.state === "reload" ? 1 : 0.65)));
      gunTurn(P.halo.frame, "x", "y", time * 2);
      gunTurn(P.halo.frame, "x", "z", time * 0.7);
    },
    reload: {
      time: 1.9, on: 0.8,
      hand: [[0, GUN_HOLDS.cup], [0.25, armTake(0.15, 0.0, -0.09)], [0.45, { ...armTake(0.17, 0.02, -0.07), curl: [[0.25, 0.3], [0.25, 0.3], [0.3, 0.35], [0.4, 0.4]] }], [0.75, { ...armTake(0.17, 0.02, -0.07), curl: [[0.25, 0.3], [0.25, 0.3], [0.3, 0.35], [0.4, 0.4]] }], [1, GUN_HOLDS.cup]], // prettier-ignore
      tilt: [[0, 0, 0, 0], [0.25, 0.3, 0.2, 0.1], [0.75, 0.34, 0.2, 0.1], [1, 0, 0, 0]],
      sounds: [[0.35, "relicTurn"], [0.8, "charged"]],
    },
  },
}); // prettier-ignore

// ---- hand weapons ----
const ARM_ROD = { ready: [0.21, -0.225, 0.4], turn: [0, 0, 0], run: [0.24, -0.27, 0.32], runTurn: [0.3, -0.2, 0.1] };
Object.assign(GUNS, {
  // The Knife: quiet work, done close
  knife: {
    name: "Knife", slot: "hand", worth: 6, from: "anybody's kitchen; the ones who run at you", who: "quiet people",
    say: "From behind, or while they reel, one is enough. Right button: throw it, they reel, go and get it.",
    fire: 0.1, swap: 0.25, heavy: 0.7, up: "blade", dark: true, load: 1, gap: 0.36, hurt: 1.6, free: true,
    kick: { back: 0, up: 0, cam: 0 }, bore: 0, muzzle: [0.26, 0, 0],
    hold: ARM_ROD, lay: [0.75, -0.5, -0.35], right: armFist(0.015, 0, 1), left: null,
    shoot: () => armSwing("stab", 0.36, 0.42, () => armStab()), trick: () => armKnifeThrow(),
    move: (P, G, S) => (P.body.hidden = S.load.knife < 1),
    build(part) {
      const m = part("body");
      armHandle(m, -0.055, 0.06, 0.0135, [0.3, 0.2, 0.14], [0.2, 0.13, 0.1]);
      armRod(m, -0.068, -0.054, 0, 0, 0.0155, GUN_WORN);
      gunBox(m, 0.058, 0.068, -0.026, 0.026, 0.0085, GUN_BRASS);
      // a plate cutter ground to a blade, its flat turned to you
      const T = { turn: [0.95, 0, 0], pivot: [0, 0, 0] }, B = [0.46, 0.46, 0.5]; // prettier-ignore
      gunBox(m, 0.066, 0.21, -0.0145, 0.0145, 0.0022, B, { ...T, wear: 0.9 });
      gunBox(m, 0.066, 0.2, -0.02, -0.0145, 0.0012, [0.85, 0.83, 0.8], { ...T, wear: 0.1 });
      gunBox(m, 0.21, 0.236, -0.0165, 0.006, 0.002, B, { ...T, wear: 0.6 });
      gunBox(m, 0.236, 0.256, -0.0165, -0.004, 0.0016, [0.8, 0.78, 0.76], { ...T, wear: 0.2 });
      gunBox(m, 0.085, 0.15, 0.001, 0.0075, 0.0027, GUN_DARK, { ...T, rim: 0 });
    },
  },
  // The Baton: the guards' own. A touch and they reel; held up at the right moment it answers a blow
  baton: {
    name: "Baton", slot: "hand", worth: 12, from: "the lane guards with shields", who: "people who walk into it, anybody caught without a gun",
    say: "One touch and they reel. Right button, just before a blow lands: it is theirs.",
    fire: 0.1, swap: 0.3, heavy: 0.9, up: "blade", dark: true, load: 1, gap: 0.5, hurt: 1, free: true,
    kick: { back: 0, up: 0, cam: 0 }, bore: 0, muzzle: [0.5, 0, 0],
    hold: ARM_ROD, lay: [0.85, -0.45, -0.2], right: armFist(0.015, 0, 1), left: null,
    shoot: () => armSwing("cut", 0.5, 0.42, () => armZap()), trick: () => armGuard("baton", 0.32),
    build(part) {
      const m = part("body");
      armHandle(m, -0.06, 0.07, 0.0145, [0.1, 0.1, 0.13], [0.16, 0.16, 0.2]);
      armRod(m, 0.068, 0.082, 0, 0, 0.026, GUN_DARK);
      armRod(m, 0.08, 0.4, 0, 0, 0.0125, [0.11, 0.115, 0.15], { kind: "rubber" });
      for (let i = 0; i < 6; i++) armRod(m, 0.25 + i * 0.026, 0.262 + i * 0.026, 0, 0, 0.0175, A_COPPER);
      armRod(m, 0.4, 0.43, 0, 0, 0.0195, GUN_WORN);
      for (const s of [-1, 1]) gunBox(m, 0.43, 0.47, s * 0.0105 - 0.003, s * 0.0105 + 0.003, 0.003, GUN_BRASS);
      gunBox(m, -0.075, -0.06, -0.017, 0.017, 0.017, GUN_PAINT);
      const g = part("spark");
      gunBox(g, 0.447, 0.455, -0.009, 0.009, 0.0022, GUN_LIT, { glow: 0.5, rim: 0, lampless: true });
      for (let i = 0; i < 3; i++) gunBox(g, 0.1 + i * 0.04, 0.118 + i * 0.04, 0.0095, 0.0135, 0.004, GUN_LIT, { glow: 0.3 });
    },
    move: (P, G, S) => (P.spark.hidden = !ARMS.play && Math.sin(time * 31) > 0.85),
  },
  // The Breaker: the haulers' own bar, for two hands. Slow, and nothing stands after it; it also bats shots back
  hammer: {
    name: "Breaker", slot: "hand", worth: 18, from: "haulers (they drop it)", who: "people who run through things",
    say: "Slow, but plates and shields don't matter to it. From the air it shakes the deck. Right button: bat their shots back.",
    fire: 0.1, swap: 0.5, heavy: 1.9, up: "drumIn", dark: true, load: 1, gap: 0.98, hurt: 4, free: true,
    kick: { back: 0, up: 0, cam: 0 }, bore: 0, muzzle: [0.72, 0, 0],
    hold: { ready: [0.15, -0.3, 0.42], turn: [0, 0, 0], run: [0.18, -0.34, 0.36], runTurn: [0.15, -0.2, 0.1] },
    lay: [0.95, -0.35, -0.5], right: armFist(0.015, 0.0, 1), left: armFist(0.015, 0.2, -1),
    shoot: () => armSwing("slam", 0.98, 0.5, () => armSlam()), trick: () => (armSwing("bat", 0.55, 0.3, () => 0), armGuard("hammer", 0.3)),
    build(part) {
      const m = part("body"), B = [0.36, 0.33, 0.34]; // prettier-ignore
      armRod(m, -0.3, 0.52, 0, 0, 0.0125, [0.34, 0.31, 0.32]);
      armHandle(m, -0.1, 0.07, 0.0155, [0.32, 0.22, 0.15], [0.23, 0.15, 0.11]);
      armHandle(m, 0.1, 0.27, 0.0155, [0.32, 0.22, 0.15], [0.23, 0.15, 0.11]);
      armRod(m, -0.32, -0.295, 0, 0, 0.022, [0.46, 0.22, 0.11]);
      gunBox(m, 0.46, 0.62, -0.035, 0.035, 0.034, [0.3, 0.29, 0.34]);
      gunBox(m, 0.48, 0.6, -0.12, 0.09, 0.042, B); // the head
      gunBox(m, 0.472, 0.608, -0.145, -0.112, 0.049, [0.45, 0.41, 0.41]);
      gunBox(m, 0.5, 0.58, 0.09, 0.115, 0.034, [0.3, 0.29, 0.34]);
      gunBox(m, 0.51, 0.57, 0.115, 0.165, 0.014, [0.45, 0.41, 0.41]);
      gunBox(m, 0.478, 0.602, -0.06, -0.03, 0.0435, GUN_PAINT);
      gunBox(m, 0.478, 0.602, 0.03, 0.06, 0.0435, GUN_PAINT);
      gunBox(part("hot"), 0.474, 0.606, -0.151, -0.144, 0.043, GUN_LIT, { glow: 0.35, rim: 0 });
      armRod(m, 0.62, 0.66, 0, 0, 0.016, [0.46, 0.22, 0.11]);
    },
  },
  // The Iron: a cargo hook. It takes away what people hide behind; thrown on its line it comes back
  iron: {
    name: "Iron", slot: "hand", worth: 8, from: "any dock", who: "people who throw things",
    say: "It hooks and pulls: shields come off. Right button: out on its line, and back.",
    fire: 0.1, swap: 0.3, heavy: 1, up: "blade", dark: true, load: 1, gap: 0.55, hurt: 1.2, free: true,
    kick: { back: 0, up: 0, cam: 0 }, bore: 0, muzzle: [0.3, 0, 0],
    hold: ARM_ROD, lay: [0.95, -0.4, -0.15], right: armFist(0.015, 0, 1), left: null,
    shoot: () => armSwing("hook", 0.55, 0.4, () => armHook()), trick: () => armIron(),
    move: (P, G, S) => (P.body.hidden = typeof IRON === "object" && !!IRON.state),
    build(part) {
      const m = part("body");
      armHandle(m, -0.06, 0.065, 0.015, [0.31, 0.21, 0.14], [0.22, 0.14, 0.1]);
      armRod(m, -0.074, -0.058, 0, 0, 0.018, GUN_PAINT);
      armRod(m, 0.062, 0.2, 0, 0, 0.0095, GUN_WORN);
      armRod(m, 0.07, 0.084, 0, 0, 0.017, GUN_BRASS);
      // the hook: seven short pieces round a bend, down to a point that looks back at you
      for (let i = 0; i < 8; i++) {
        const a = -0.2 + i * 0.44, R0 = 0.052, x = 0.205 + Math.sin(a) * R0, y = -R0 + Math.cos(a) * R0, t = 0.0105 - i * 0.0009; // prettier-ignore
        gunBox(m, x - 0.0145, x + 0.0145, y - t, y + t, t, i > 5 ? [0.66, 0.63, 0.6] : GUN_WORN, { wear: 1, turn: [0, 0, -a], pivot: [x, y, 0] });
      }
      for (const s of [-1, 1]) gunBox(m, -0.09, -0.074, s * 0.009 - 0.003, s * 0.009 + 0.003, 0.004, GUN_STEEL);
      gunBox(m, -0.094, -0.088, -0.012, 0.012, 0.004, GUN_STEEL);
    },
  },
}); // prettier-ignore

// ---- thrown and set things: one in the hand, the rest at your belt ----
const ARM_CAN = { ready: [0.2, -0.215, 0.4], turn: [0, 0, 0], run: [0.22, -0.26, 0.33], runTurn: [0.15, -0.15, 0.05] };
// the hand goes down to the belt and comes up with another
const ARM_NEXT = { time: 0.62, on: 0.45, tilt: armStay, move: [[0, 0, 0, 0, 0, 0, 0], [0.4, 0.02, -0.42, -0.12, -0.7, 0, 0], [0.5, 0.02, -0.42, -0.12, -0.7, 0, 0], [1, 0, 0, 0, 0, 0, 0]], sounds: [[0.42, "cloth"]] }; // prettier-ignore
const armThrown = (id, v, up) =>
  armSwing("throw", 0.46, 0.45, () => ((GUN.load[GUN.id] = 0), armFling(id, v, up, true), sfx("throwArm", null, 0.8)));
Object.assign(GUNS, {
  // The Flash: a signal lamp with all its light let out at once. Who looks at it sees nothing for a while; you as well
  flash: {
    name: "Flash", slot: "throw", worth: 3, from: "ship chandlers, guards", who: "everybody", stock: 3,
    say: "Who looks at it is blind for a while. Look away yourself.",
    fire: 0.1, swap: 0.28, heavy: 0.7, up: "cloth", dark: true, load: 1, gap: 0.46, free: true, hurt: 0,
    kick: { back: 0, up: 0, cam: 0 }, bore: 0, muzzle: [0.09, 0, 0],
    hold: ARM_CAN, lay: [1.25, -0.3, -0.1], right: armFist(0.034, 0, 1), left: null,
    shoot: () => armThrown("flash", 11, 0.2), move: armCanMove, reload: ARM_NEXT,
    build(part) {
      const m = part("body");
      armRod(m, -0.055, 0.035, 0, 0, 0.032, A_BONE);
      for (const x of [-0.06, 0.03]) armRod(m, x, x + 0.01, 0, 0, 0.0355, GUN_WORN);
      armRod(m, 0.04, 0.075, 0, 0, 0.027, [0.9, 0.92, 1], { glow: 0.35, rim: 0.2 }); // the glass
      for (let i = 0; i < 4; i++) gunBox(m, 0.038, 0.08, 0.026, 0.031, 0.004, GUN_DARK, { turn: [(i * Math.PI) / 2, 0, 0], pivot: [0, 0, 0] });
      armRod(m, 0.076, 0.09, 0, 0, 0.031, GUN_DARK);
      gunBox(m, 0.09, 0.098, -0.02, 0.02, 0.004, GUN_BRASS);
      armRod(m, -0.03, -0.018, 0, 0, 0.0335, GUN_PAINT);
    },
  },
  // The Kettle: pressed steam in a bottle. Where it breaks is a cloud, and in a cloud nobody sees you
  steam: {
    name: "Kettle", slot: "throw", worth: 2, from: "the laundry in the Well, pipe fitters", who: "quiet people", stock: 3,
    say: "It breaks into a cloud. In there nobody sees you. Right button: at your own feet.",
    fire: 0.1, swap: 0.28, heavy: 0.8, up: "cloth", dark: true, load: 1, gap: 0.46, free: true, hurt: 0,
    kick: { back: 0, up: 0, cam: 0 }, bore: 0, muzzle: [0.12, 0, 0],
    hold: ARM_CAN, lay: [1.25, -0.3, -0.1], right: armFist(0.034, 0, 1), left: null,
    shoot: () => armThrown("steam", 11, 0.16), trick: () => GUN.load.steam && GUN.rest <= 0 && ((GUN.rest = 0.5), (GUN.load.steam = 0), armSteam(BODY.x, BODY.y, BODY.z)),
    move: armCanMove, reload: ARM_NEXT,
    build(part) {
      const m = part("body"), C = [0.5, 0.29, 0.17]; // prettier-ignore
      armRod(m, -0.075, 0.05, 0, 0, 0.0325, C);
      armRod(m, -0.085, -0.075, 0, 0, 0.026, GUN_DARK);
      armRod(m, 0.05, 0.068, 0, 0, 0.025, C);
      armRod(m, 0.068, 0.095, 0, 0, 0.012, GUN_BRASS);
      for (const x of [-0.055, 0.03]) armRod(m, x, x + 0.008, 0, 0, 0.0342, GUN_BRASS);
      gunBox(m, 0.09, 0.1, -0.03, 0.03, 0.006, A_RED); // its tap
      gunBox(m, 0.09, 0.1, -0.006, 0.006, 0.03, A_RED);
      gunBox(m, -0.02, 0.012, 0.031, 0.0355, 0.012, A_PALE, { glow: 0.12 });
    },
  },
  // The Magnet: a crane's shoe. Shots bend into it, and whoever wears or carries iron is dragged along
  magnet: {
    name: "Magnet", slot: "throw", worth: 6, from: "the crane yard, scrap sellers", who: "people who throw things", stock: 2,
    say: "It drinks shots out of the air and drags iron people to it, for a few breaths.",
    fire: 0.1, swap: 0.28, heavy: 0.9, up: "cellIn", dark: true, load: 1, gap: 0.46, free: true, hurt: 0,
    kick: { back: 0, up: 0, cam: 0 }, bore: 0, muzzle: [0.12, 0, 0],
    hold: ARM_CAN, lay: [1.2, -0.3, -0.1], right: armFist(0.024, 0, 1), left: null,
    shoot: () => armThrown("magnet", 10, 0.18), move: armCanMove, reload: ARM_NEXT,
    build(part) {
      const m = part("body");
      armRod(m, -0.075, 0.055, 0, 0, 0.0235, [0.2, 0.2, 0.25], { kind: "rubber" });
      armRod(m, -0.085, -0.072, 0, 0, 0.027, GUN_WORN);
      gunBox(m, 0.05, 0.082, -0.055, 0.055, 0.02, A_RED); // two thick legs, their feet bare
      for (const s of [-1, 1]) (gunBox(m, 0.07, 0.125, s * 0.041 - 0.0145, s * 0.041 + 0.0145, 0.02, A_RED), gunBox(m, 0.125, 0.15, s * 0.041 - 0.0145, s * 0.041 + 0.0145, 0.02, [0.62, 0.61, 0.62]));
      for (let i = 0; i < 3; i++) gunBox(m, 0.074 + i * 0.012, 0.08 + i * 0.012, -0.022, 0.022, 0.0165, A_COPPER);
      gunBox(m, 0.112, 0.118, -0.01, 0.01, 0.004, GUN_LIT, { glow: 0.3 });
    },
  },
  // The Limpet: a hull charge. It stays where it lands, on walls and on people, until you say so
  limpet: {
    name: "Limpet", slot: "throw", worth: 8, from: "breaking crews, the raid's store", who: "people who come close", stock: 3,
    say: "It sticks to anything, also to people. Right button: now.",
    fire: 0.1, swap: 0.28, heavy: 0.9, up: "cellIn", dark: true, load: 1, gap: 0.46, free: true, hurt: 0,
    kick: { back: 0, up: 0, cam: 0 }, bore: 0, muzzle: [0.12, 0, 0],
    hold: ARM_CAN, lay: [1.2, -0.3, -0.1], right: armFist(0.024, 0, 1), left: null,
    shoot: () => armThrown("limpet", 12, 0.12), trick: () => armBurstAll("limpet"), move: armCanMove, reload: ARM_NEXT,
    build(part) {
      const m = part("body");
      armHandle(m, -0.085, 0.045, 0.0235, [0.25, 0.26, 0.16], [0.17, 0.18, 0.11]);
      armRod(m, 0.045, 0.085, 0, 0, 0.052, A_OLIVE);
      armRod(m, 0.055, 0.066, 0, 0, 0.055, A_YELLOW);
      armRod(m, 0.085, 0.092, 0, 0, 0.044, GUN_DARK, { kind: "rubber" });
      for (let i = 0; i < 6; i++) gunBox(m, 0.075, 0.108, 0.038, 0.046, 0.005, GUN_WORN, { turn: [(i * Math.PI) / 3, 0, 0], pivot: [0, 0, 0] }); // its claws
      armRod(part("lamp"), -0.096, -0.085, 0, 0, 0.011, [1, 0.25, 0.1], { glow: 0.7, rim: 0 });
    },
  },
}); // prettier-ignore
// a thrown thing is only in the hand while there is one
function armCanMove(P, G, S) {
  const no = S.load[S.id] < 1 && !(S.state === "reload" && S.t > 0.42);
  for (const n in P) P[n].hidden = no;
}
const ARM_IDS = Object.keys(GUNS);

// ---- how the hand moves with them: [when 0..1, right, up, ahead, tip up, tip right, over] ----
const SWINGS = {
  stab: [[0, 0, 0, 0, 0, 0, 0], [0.2, 0.05, 0.03, -0.1, -0.25, 0.25, 0.3], [0.45, -0.13, 0.08, 0.2, -0.62, 0.42, 0.6], [0.6, -0.13, 0.07, 0.18, -0.6, 0.42, 0.6], [1, 0, 0, 0, 0, 0, 0]], // prettier-ignore
  cut: [[0, 0, 0, 0, 0, 0, 0], [0.22, 0.09, 0.12, -0.04, 0.35, 0.85, 0.5], [0.45, -0.12, 0.05, 0.14, -0.6, -0.2, -0.7], [0.62, -0.26, -0.05, 0.06, -0.85, -0.95, -0.9], [1, 0, 0, 0, 0, 0, 0]], // prettier-ignore
  hook: [[0, 0, 0, 0, 0, 0, 0], [0.22, 0.07, 0.07, -0.04, 0.3, 0.5, 0.25], [0.42, -0.06, 0.05, 0.22, -0.7, 0.3, 0.1], [0.7, 0.03, -0.03, -0.08, -0.35, 0.3, 0.3], [1, 0, 0, 0, 0, 0, 0]], // prettier-ignore
  slam: [[0, 0, 0, 0, 0, 0, 0], [0.3, 0.09, 0.04, -0.1, 0.3, 0.62, 0.3], [0.41, 0.1, 0.05, -0.12, 0.36, 0.7, 0.32], [0.52, 0.05, -0.3, 0.2, -0.6, 0.3, 0.1], [0.58, 0.05, -0.27, 0.19, -0.55, 0.3, 0.1], [0.7, 0.05, -0.28, 0.16, -0.58, 0.3, 0.1], [1, 0, 0, 0, 0, 0, 0]], // prettier-ignore
  bat: [[0, 0, 0, 0, 0, 0, 0], [0.18, 0.08, 0.1, -0.08, -0.35, 0.9, -0.5], [0.42, -0.1, 0.12, 0.1, -0.75, -0.1, -0.7], [0.6, -0.28, 0.1, 0, -0.7, -0.9, -0.7], [1, 0, 0, 0, 0, 0, 0]], // prettier-ignore
  throw: [[0, 0, 0, 0, 0, 0, 0], [0.26, 0.09, 0.17, -0.2, 0.5, 0.2, 0.1], [0.46, -0.05, 0.2, 0.2, -0.6, 0.1, 0], [0.62, -0.1, 0.02, 0.2, -1.1, 0, 0], [1, 0, 0, 0, 0, 0, 0]], // prettier-ignore
  guard: [[0, 0, 0, 0, 0, 0, 0], [0.16, -0.15, 0.13, 0.03, -0.15, -0.95, -0.2], [0.6, -0.15, 0.13, 0.03, -0.15, -0.95, -0.2], [1, 0, 0, 0, 0, 0, 0]], // prettier-ignore
};
// what the hand adds to where the weapon is held, this moment (21 asks each frame)
function armsPose(g) {
  const W = ARMS.W;
  for (let i = 0; i < 6; i++) W[i] = g.lay && i > 2 ? g.lay[i - 3] : 0;
  const K = GUN.state === "reload" && g.reload.move;
  if (K) for (let i = 0; i < 6; i++) W[i] += gunKeys(K, GUN.t, i + 1);
  else if (ARMS.play) for (let i = 0; i < 6; i++) W[i] += gunKeys(SWINGS[ARMS.play.k], ARMS.play.t, i + 1);
  return W;
}
// a swing of the hand: `run` happens at the part `at` of it
function armSwing(k, len, at, run) {
  ARMS.play = { k, len, at, run, t: 0, done: false };
  GUN.rest = Math.max(GUN.rest, len);
  if (k !== "throw") sfx(k === "slam" || k === "bat" ? "swing" : "whip", null, 0.7);
  return 0;
}
// for a short while your weapon answers what comes from in front: a blow (baton) or shots (hammer)
function armGuard(kind, secs) {
  if (GUN.rest > 0 && !(ARMS.play && ARMS.play.k === "bat")) return;
  if (kind === "baton") armSwing("guard", 0.6, 0.9, () => 0);
  ARMS.guard.t = secs;
  ARMS.guard.kind = kind;
}
// how far off your middle (radians) the point is
const armOff = (x, z) => Math.abs(turnTo(BODY.yaw, Math.atan2(z - BODY.z, x - BODY.x)));
// 22 asks before a blow lands: true when you have turned it round
function armsParry(f) {
  const Q = ARMS.guard;
  if (Q.t <= 0 || Q.kind !== "baton" || armOff(f.p.x, f.p.z) > 1) return false;
  Q.t = 0;
  vset(AR, f.p.x - BODY.x, 0, f.p.z - BODY.z);
  vunit(AR);
  vset(AS, f.p.x, 1.2, f.p.z);
  foeStagger(f, AR, 1.5);
  f.wait = 2;
  foeHurt(f, 2, AR, AS, false, true);
  FIGHT.mark = 1;
  FIGHT.mercy = 0.5;
  slowStart();
  armBolt(GUN.muz, AS);
  sfx("parry", null, 1);
  lean("endure.close");
  return true;
}
// 22 asks for each shot that is about to touch you: true when it flies back
function armsBat(s) {
  const Q = ARMS.guard;
  if (Q.t <= 0 || Q.kind !== "hammer") return false;
  armSend(s, 45);
  sfx("parry", null, 0.7);
  lean("endure.close");
  return true;
}
// a shot is yours now and flies where you look
function armSend(s, v) {
  gunAim();
  const hit = foesRay(EYEP, AIMD, 20),
    far = hit ? hit.d : 14;
  vadd(AT, EYEP, AIMD, far);
  vset(AT, AT[0] - s.x, AT[1] - s.y, AT[2] - s.z);
  vunit(AT);
  Object.assign(s, { on: true, mine: true, round: true, t: 0, h: -1, vx: AT[0] * v, vy: AT[1] * v, vz: AT[2] * v });
  for (let i = 0; i < 2; i++) fxSpark(s.x, s.y, s.z, 0, 0, 0, 3, 0.2);
}
// each of them within reach in front of you: run(f). Says how many
function armReach(far, wide, run, most = 9) {
  let n = 0;
  for (const f of FOES.list) {
    if (f.dead || f.off || f.state === "held" || n >= most) continue;
    const d = len2(f.p.x - BODY.x, f.p.z - BODY.z);
    if (d > far || (d > 0.4 && armOff(f.p.x, f.p.z) > wide) || !seesYou(f.p.x, f.K.fly ? f.p.neck.p[1] : 1.3 + (f.p.base || 0), f.p.z)) continue;
    n++;
    vset(AR, (f.p.x - BODY.x) / (d || 1), 0, (f.p.z - BODY.z) / (d || 1));
    vset(AS, f.p.x - AR[0] * 0.15, f.K.fly ? f.p.neck.p[1] : 1.25, f.p.z - AR[2] * 0.15);
    run(f);
  }
  if (n) (gunHits(GUN.id, n), fxSparks(AS, AR, 4));
  return n;
}
function armStab() {
  const n = armReach(1.75, 0.6, f => {
    const quiet = !f.awake, reels = f.state === "stagger"; // prettier-ignore
    ARMS.quiet = true;
    // (one who reels can't keep it off; the very big ones it only hurts a lot)
    foeHurt(f, quiet ? 99 : reels ? (f.K.poise < 4 ? 99 : 5) : GUNS.knife.hurt, AR, AS, false, quiet || reels);
    ARMS.quiet = false;
    if (quiet) lean("grab.hide");
  }, 1); // prettier-ignore
  if (!n) armWall(1.5);
}
function armZap() {
  if (!armReach(1.95, 0.75, f => (foeHurt(f, GUNS.baton.hurt, AR, AS, false, true), !f.dead && (foeStagger(f, AR, 1), (f.wait = 1.15)), armBolt(GUN.muz, AS), sfx("zap", AS, 1)), 2)) armWall(1.7); // prettier-ignore
}
function armSlam() {
  const air = !BODY.ground || BODY.y > 0.6;
  armReach(2.35, 0.9, f => {
    if (f.shield) foeUnshield(f, AR);
    foeHurt(f, GUNS.hammer.hurt, AR, AS, false, true);
    if (!f.dead) foeStagger(f, AR, 2.4);
  });
  MOVE.dipV -= 1.2;
  sfx("slam", null, 0.9);
  // from a leap: everybody round you
  if (air && !BODY.ground) {
    BODY.vy = Math.min(BODY.vy, -7);
    armBurst(BODY.x + Math.cos(BODY.yaw), BODY.y + 0.4, BODY.z + Math.sin(BODY.yaw), 3, 1.5, 0);
  } else
    for (let i = 0; i < 7; i++)
      fxSpark(BODY.x + Math.cos(BODY.yaw) * 1.4, BODY.y + 0.05, BODY.z + Math.sin(BODY.yaw) * 1.4, 0, 2, 0, 4, 0.35);
}
function armHook() {
  if (!armReach(2.1, 0.7, f => {
      if (f.shield) foeUnshield(f, AR), sfx("ironPull", null, 0.8);
      foeHurt(f, GUNS.iron.hurt, AR, AS, false);
      if (f.dead) return;
      vset(AR, -AR[0], 0, -AR[2]); // (towards you)
      foeStagger(f, AR, 1.1);
    }, 1)) armWall(1.8); // prettier-ignore
}
// nothing there but a wall
function armWall(far) {
  gunAim();
  const d = useRay(EYEP, AIMD, far);
  if (d < far - 0.02) (vadd(AS, EYEP, AIMD, d), fxSparks(AS, AIMD, 4), sfx("clank", AS, 0.6), noiseMake(AS[0], AS[2], 7, 0.5));
}
function armKnifeThrow() {
  if (GUN.rest > 0 || GUN.load.knife < 1) return;
  armSwing("throw", 0.46, 0.45, () => ((GUN.load.knife = 0), armFling("knife", 19, 0.035, true), sfx("throwArm", null, 0.8)));
}
// the iron flies on its line (24 moves it)
function armIron() {
  if (typeof IRON !== "object" || !IRON.m) return;
  if (IRON.state === "stuck") return void ironBack();
  if (IRON.state || GUN.rest > 0) return;
  armSwing("throw", 0.4, 0.4, () => {
    gunAim();
    vcopy(IRON.at, GUN.muz);
    const wall = useRay(EYEP, AIMD, 15),
      hit = foesRay(EYEP, AIMD, wall);
    vadd(IRON.v, EYEP, AIMD, hit ? hit.d + 0.1 : wall);
    vunit(vadd(IRON.v, IRON.v, IRON.at, -1));
    Object.assign(IRON, { state: "out", t: 0, foe: null });
    IRON.hit.length = 0;
    sfx("ironOut", null, 1);
  });
}

// ---- lines: the arc's sparks, the rigger's cable, the strokes of the Skip ----
function armsReady(P) {
  const room = P.rooms[0],
    lit = { glow: 1, solid: false, lampless: true, noShadow: true },
    add = fill => {
      const m = new Mover("fx", room, [0, -9, 0]);
      fill(m);
      Object.assign(m, { fx: true, hidden: true, mat: matMove(0, -9, 0) });
      P.movers.push(m);
      return m;
    };
  const A = Object.assign(ARMS, {
    beams: [],
    fly: [],
    free: {},
    zones: [],
    fires: [],
    anchor: null,
    tie: null,
    play: null,
    lies: [],
    place: P,
  });
  for (let i = 0; i < 18; i++)
    A.beams.push({ m: add(m => m.box(0, -0.009, -0.009, 1, 0.009, 0.009, [0.55, 0.85, 1.3], lit)), t: 0 });
  // what is a thing and not light: the rigger's cable (0), and strokes of chalk that say where the Skip will turn
  const dull = { solid: false, noShadow: true, rim: 0 };
  A.lines = [0, 1, 2, 3, 4, 5].map(i => ({ m: add(m => m.box(0, i ? -0.007 : -0.011, i ? -0.007 : -0.011, 1, i ? 0.007 : 0.011, i ? 0.007 : 0.011, i ? A_BONE : [0.3, 0.24, 0.2], i ? { ...dull, glow: 0.3 } : dull)), t: 0 }));
  // where the Still is open: motes that hang in a ball; where the Swap left its mark: a thin standing light
  A.motes = [0, 1].map(() => add(m => { for (let i = 0; i < 46; i++) { const a = i * 2.4, y = 1 - ((i + 0.5) / 46) * 2, r = Math.sqrt(1 - y * y), q = i % 3 ? 0.012 : 0.02; m.box(Math.cos(a) * r - q, y - q, Math.sin(a) * r - q, Math.cos(a) * r + q, y + q, Math.sin(a) * r + q, [0.55, 0.8, 1.1], lit); } })); // prettier-ignore
  A.markM = add(m => { for (let i = 0; i < 8; i++) m.box(0.26, i * 0.21, -0.012, 0.284, i * 0.21 + 0.05, 0.012, [0.85, 0.6, 1.4], { ...lit, turn: [0, i * 0.785, 0], pivot: [0, 0, 0] }); }); // prettier-ignore
}
// one straight line of light from a to b for `life` seconds
function armBeam(list, a, b, life) {
  const n = (ARMS.bi = (ARMS.bi + 1) % list.length);
  return armBeamSet(list[n], a, b, life);
}
function armBeamSet(q, a, b, life) {
  const M = q.m.mat, x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = len3(x, y, z) || 1e-4, h = len2(x, z) || 1e-5; // prettier-ignore
  M[0] = x;
  M[1] = y;
  M[2] = z;
  M[8] = -z / h;
  M[9] = 0;
  M[10] = x / h; // prettier-ignore
  M[4] = (-x * y) / h / l;
  M[5] = h / l;
  M[6] = (-z * y) / h / l; // prettier-ignore
  for (let i = 0; i < 3; i++) M[12 + i] = q.m.at[i] = a[i];
  q.m.hidden = false;
  q.t = life;
  return q;
}
// a bolt: four short lines that don't run straight
function armBolt(a, b, life = 0.13) {
  vcopy(AT, a);
  const d = vdist(a, b);
  for (let i = 1; i <= 4; i++) {
    for (let k = 0; k < 3; k++) AU[k] = lerp(a[k], b[k], i / 4) + (i < 4 ? (Math.random() - 0.5) * Math.min(0.5, d * 0.2) : 0);
    armBeam(ARMS.beams, AT, AU, life * (0.6 + Math.random() * 0.6));
    vcopy(AT, AU);
  }
}
// a ray through what stands still, with the face it meets (AN): the length, at most `max`
function armRay(o, d, max) {
  let best = max;
  const mark = ++SOLID.mark,
    step = SOLID.cell * 0.45;
  vset(AN, 0, 0, 0);
  for (let t = 0; t <= best + step; t += step) {
    const L = stillAt(o[0] + d[0] * Math.min(t, max), o[2] + d[2] * Math.min(t, max));
    if (!L) continue;
    for (const s of L) {
      if (s[6] === mark) continue;
      s[6] = mark;
      let a = 0, b = best, ax = -1; // prettier-ignore
      for (let i = 0; i < 3 && a < b; i++) {
        const v = Math.abs(d[i]) < 1e-7 ? 1e-7 : d[i],
          p = (s[i] - o[i]) / v,
          q = (s[i + 3] - o[i]) / v,
          n = Math.min(p, q);
        if (n > a) ((a = n), (ax = i));
        b = Math.min(b, Math.max(p, q));
      }
      if (a < b && ax >= 0) ((best = a), vset(AN, 0, 0, 0), (AN[ax] = d[ax] > 0 ? -1 : 1));
    }
  }
  return best;
}

// ---- the Skip ----
// its way from your eyes: run(from, to, wall or foe) for each piece
function armSkipGo(g, run) {
  gunAim();
  vcopy(SHOT, AIMD);
  vcopy(AR, EYEP);
  let far = g.far;
  for (let n = 0; n <= g.jumps && far > 0; n++) {
    const wall = Math.min(armRay(AR, SHOT, far), n ? 1e9 : useRay(EYEP, SHOT, far)),
      hit = foesRay(AR, SHOT, wall);
    vadd(AS, AR, SHOT, hit ? hit.d : wall);
    run(AR, AS, hit, n);
    if (hit || wall >= far - 1e-3 || !(AN[0] || AN[1] || AN[2])) return;
    far -= wall;
    vadd(SHOT, SHOT, AN, -2 * vdot(SHOT, AN));
    vadd(AR, AS, AN, 0.02);
    skipTurn(AR, SHOT);
  }
}
function armSkip(g) {
  let hits = 0,
    been = 0;
  armSkipGo(g, (a, b, hit, n) => {
    const l = Object.assign(fxTracer(n ? a : GUN.muz, b), { w: 0.5, l: 0.9 }); // (a hot disc of steel)
    l.v = 60;
    l.t = 0.3 - been;
    been += vdist(a, b);
    if (hit) {
      hits++;
      foeHurt(hit.foe, g.hurt * (1 + n) * (hit.head ? 2 : 1), SHOT, b, hit.head);
      if (n) (lean("shoot.through"), !hit.foe.dead && foeStagger(hit.foe, SHOT, 1 + n * 0.5));
      ARMS.jumped = n;
    } else (fxSparks(b, SHOT, 2), sfx("skipHit", [b[0], b[1], b[2]], 0.8));
  });
  return hits;
}
// (where it would turn, while you hold the button: a stroke at every bounce, the way it goes on)
function armSkipWay(g) {
  let i = 0;
  armSkipGo(g, (a, b, hit) => {
    vcopy(AT, a);
    if (i++ && i < 7) armBeamSet(ARMS.lines[i - 1], AT, vmix(AU, a, b, Math.min(1, 0.4 / Math.max(0.01, vdist(a, b)))), 0.03);
  });
}

// ---- the Hush's rattle ----
function armRattle() {
  if (GUN.rest > 0 || GUN.state !== "ready" || GUN.load.hush < 1) return void sfx("noBreath", null, 0.4);
  GUN.load.hush--;
  GUN.rest = 0.62;
  gunAim();
  const d = useRay(EYEP, AIMD, 24);
  vadd(AS, EYEP, AIMD, d - 0.05);
  ARMS.rattle = { x: AS[0], y: AS[1], z: AS[2], n: 6, t: 0 };
  gunKick(GUNS.hush.kick, 1);
  sfx("hush", null, 0.8);
}

// ---- things in the air: the Lob's balls, and all you throw ----
// what happens to each: how much of a bounce it keeps (`keep`), of its way along the floor (`slide`), `land(e)` when it touches something, `foe(e, f)`, `tick(e, dt)`
const FLIES = {
  ball: { keep: 0.55, life: 1.5, foe: e => armFlyEnd(e, () => armBurst(e.x, e.y, e.z, 2.5, 3.2, 9)), end: e => armBurst(e.x, e.y, e.z, 2.5, 3.2, 9), touch: e => e.n > 1 && armFlyEnd(e, () => armBurst(e.x, e.y, e.z, 2.5, 3.2, 9)) }, // prettier-ignore
  flash: { keep: 0.15, slide: 0.35, life: 0.85, end: e => armFlash(e) },
  steam: { keep: 0, life: 4, touch: e => armFlyEnd(e, () => armSteam(e.x, e.y - 0.1, e.z)), foe: e => armFlyEnd(e, () => armSteam(e.x, 0.1, e.z)) }, // prettier-ignore
  magnet: { keep: 0.2, life: 8, rests: true, tick: (e, dt) => e.rest && armMagnet(e, dt), end: () => 0 },
  limpet: { keep: 0, life: 60, stick: true, end: () => 0 },
  knife: { keep: 0, life: 600, stick: true, foe: (e, f) => armKnifeHit(e, f), tick: e => armKnifeBack(e), end: () => 0 }, // prettier-ignore
};
// throw or shoot one: v metres a second, `up` added to your look, from the hand or (false) the muzzle
function armFling(id, v, up, hand) {
  gunAim();
  const e = { id, on: true, t: 0, n: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, spin: id === "knife" ? 0 : 9, yaw: BODY.yaw, rest: false, foe: null, off: v3(), m: armFlyMesh(id) }; // prettier-ignore
  vcopy(AS, GUN.muz);
  // (never from behind a wall your hand reaches through)
  vset(AT, AS[0] - EYEP[0], AS[1] - EYEP[1], AS[2] - EYEP[2]);
  const l = len3(AT[0], AT[1], AT[2]) || 1;
  vunit(AT);
  const free = useRay(EYEP, AT, l);
  if (free < l) vadd(AS, EYEP, AT, Math.max(0, free - 0.08));
  const wall = useRay(EYEP, AIMD, 30), hit = foesRay(EYEP, AIMD, wall); // prettier-ignore
  vadd(AT, EYEP, AIMD, Math.max(1.2, hit ? hit.d : wall));
  vset(AT, AT[0] - AS[0], AT[1] - AS[1], AT[2] - AS[2]);
  vunit(AT);
  Object.assign(e, {
    x: AS[0],
    y: AS[1],
    z: AS[2],
    vx: AT[0] * v + BODY.vx * 0.3,
    vy: AT[1] * v + up * v,
    vz: AT[2] * v + BODY.vz * 0.3,
  });
  ARMS.fly.push(e);
  return e;
}
// its body: the same boxes as in your hand; those that are out of use wait here
function armFlyMesh(id) {
  const L = (ARMS.free[id] ||= []);
  if (L.length) return L.pop();
  let m;
  if (id === "ball") {
    m = new Mover("fly:ball", PLACE.rooms[0], [0, -9, 0]);
    for (const [a, b] of [[1, 0.5], [0.76, 0.76], [0.5, 1]]) for (const z of [[0.05, 0.028], [0.028, 0.05]]) gunBox(m, -z[0], z[0], -a * z[1], a * z[1], b * z[1], A_YELLOW, { wear: 1 }); // prettier-ignore
    gunBox(m, -0.012, 0.012, -0.054, 0.054, 0.054, [1, 0.45, 0.15], { glow: 0.8, rim: 0, lampless: true });
  } else m = armOne(id, PLACE.rooms[0]);
  Object.assign(m, { fx: true, hidden: true, mat: matMove(0, -9, 0) });
  PLACE.movers.push(m);
  return m;
}
function armFlyEnd(e, run) {
  if (!e.on) return;
  e.on = false;
  e.m.hidden = true;
  ARMS.free[e.id].push(e.m);
  if (run) run();
}
// all of them at once, now
function armBurstAll(id) {
  let n = 0;
  for (const e of [...ARMS.fly]) if (e.on && e.id === id) (n++, armFlyEnd(e, () => armBurst(e.x, e.y, e.z, id === "limpet" ? 3 : 2.5, id === "limpet" ? 6 : 3.2, id === "limpet" ? 5 : 9))); // prettier-ignore
  sfx(n ? "blockShut" : "noBreath", null, 0.5);
  if (n && id === "limpet") lean("throw.at", n);
}
const AFO = v3(), AFD = v3(); // prettier-ignore
function armFlyTick(e, dt) {
  const F = FLIES[e.id];
  e.t += dt;
  if (e.foe) {
    // it sits on somebody
    const f = e.foe, C = f.p.chest || f.p.neck; // prettier-ignore
    if (f.off) return armFlyEnd(e);
    f.rag ? vset(AFO, f.rag.a[6], f.rag.a[7], f.rag.a[8]) : toWorld(AFO, C, e.off[0], e.off[1], e.off[2]);
    [e.x, e.y, e.z] = AFO;
  } else if (!e.rest) {
    e.vy -= (e.id === "knife" ? 4 : 9.8) * dt;
    const v = len3(e.vx, e.vy, e.vz) || 1e-6, l = v * dt; // prettier-ignore
    vset(AFO, e.x, e.y, e.z);
    vset(AFD, e.vx / v, e.vy / v, e.vz / v);
    const wall = armRay(AFO, AFD, l + 0.06), hit = e.t > 0.02 && foesRay(AFO, AFD, Math.min(l + 0.12, wall)); // prettier-ignore
    if (hit) {
      const f = hit.foe;
      [e.x, e.y, e.z] = [e.x + AFD[0] * hit.d, e.y + AFD[1] * hit.d, e.z + AFD[2] * hit.d];
      if (F.foe) F.foe(e, f);
      if (!e.on) return;
      if (F.stick) (dirWorldTo(e, f), (e.foe = f), sfx("stick", [e.x, e.y, e.z], 1));
      else ((e.vx *= -0.25), (e.vz *= -0.25), e.id !== "ball" && foeWake(f, false));
    } else if (wall < l + 0.05) {
      const q = Math.max(0, wall - 0.045);
      e.x += AFD[0] * q;
      e.y += AFD[1] * q;
      e.z += AFD[2] * q;
      e.n++;
      if (F.touch) F.touch(e);
      if (!e.on) return;
      sfx(e.id === "ball" ? "clank" : F.stick ? "stick" : "cellFall", [e.x, e.y, e.z], 0.7);
      if (e.n === 1 && !F.stick) noiseMake(e.x, e.z, 7, 0.4);
      if (F.stick) e.rest = true;
      else {
        const k = -(1 + F.keep) * (e.vx * AN[0] + e.vy * AN[1] + e.vz * AN[2]);
        const go = F.slide || 0.8;
        e.vx = (e.vx + AN[0] * k) * go;
        e.vy = (e.vy + AN[1] * k) * 0.8;
        e.vz = (e.vz + AN[2] * k) * go;
        if (AN[1] > 0 && Math.abs(e.vy) < 0.9)
          ((e.vy = 0), F.rests || len2(e.vx, e.vz) < 0.8 ? ((e.rest = true), (e.vx = e.vz = 0)) : 0);
      }
    } else {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.z += e.vz * dt;
      e.a -= e.spin * dt;
    }
    if (e.y < -3) return armFlyEnd(e);
  }
  if (F.tick) F.tick(e, dt);
  if (e.on && e.t > F.life) return armFlyEnd(e, () => F.end(e));
  if (!e.on) return;
  // how it lies in the air: tumbling, or along its way
  const M = e.m.mat,
    dir = e.id === "knife" && !e.foe && !e.rest ? Math.atan2(e.vy, len2(e.vx, e.vz)) : e.a,
    c = Math.cos(e.yaw), s = Math.sin(e.yaw), p = Math.cos(dir), q = Math.sin(dir); // prettier-ignore
  if (e.id === "knife") e.a = dir;
  M[0] = c * p;
  M[1] = q;
  M[2] = s * p;
  M[4] = -c * q;
  M[5] = p;
  M[6] = -s * q;
  M[8] = -s;
  M[9] = 0;
  M[10] = c; // prettier-ignore
  M[12] = e.m.at[0] = e.x;
  M[13] = e.m.at[1] = e.y;
  M[14] = e.m.at[2] = e.z;
  e.m.hidden = false;
}
// remember where on somebody's chest it sits
function dirWorldTo(e, f) {
  const C = f.p.chest || f.p.neck;
  dirLocal(e.off, C, e.x - C.p[0], e.y - C.p[1], e.z - C.p[2]);
}
// a burst: who is near is hurt and thrown, shots near it go out; you are thrown, not hurt (`you`: how hard)
function armBurst(x, y, z, r, n, you) {
  sfx(you ? "burst" : "slam", [x, y, z], 1);
  for (let i = 0; i < 16; i++) fxSpark(x, y, z, 0, 2.5, 0, 9, 0.45);
  foesHear(x, z, 26);
  for (const s of FOES.shots) if (s.on && !s.mine && len3(s.x - x, s.y - y, s.z - z) < r * 1.2) foeShotEnd(s, false);
  let hits = 0;
  for (const f of FOES.list) {
    if (f.dead || f.off || f.state === "held") continue;
    const h = f.K.fly ? f.p.neck.p[1] : clamp(y, 0.3, 1.5), d = len3(f.p.x - x, h - y, f.p.z - z); // prettier-ignore
    if (d > r) continue;
    vset(AR, f.p.x - x, 0, f.p.z - z);
    vunit(AR);
    vset(AS, f.p.x, h, f.p.z);
    hits++;
    if (f.shield && d < r * 0.55) foeUnshield(f, AR);
    foeHurt(f, n * lerp(1, 0.4, d / r), AR, AS, false, true);
    if (!f.dead) foeStagger(f, AR, 2.6);
  }
  if (hits) FIGHT.mark = 1;
  gunLightAt(x, y + 0.3, z, 2);
  const dx = BODY.x - x, dy = BODY.y + 0.9 - y, dz = BODY.z - z, d = len3(dx, dy, dz) || 1; // prettier-ignore
  if (you && d < r + 0.6) {
    const k = you * lerp(1, 0.55, d / (r + 0.6));
    moveShove((dx / d) * k * 1.1, Math.max(3.4, (dy / d) * k), (dz / d) * k * 1.1);
    MOVE.airLeft = airMost();
    MOVE.dipV -= 0.5;
    if (hits) lean("throw.at", hits);
  }
  return hits;
}
// the lamp of your gun, somewhere else for a moment
function gunLightAt(x, y, z, k) {
  const l = GUN.light;
  GUN.flash = Math.max(GUN.flash, 0.99);
  GUN.away = 0.12;
  l.on = k;
  vset(l.at, x, y, z);
  vset(l.dir, 0, -1, 0);
  l.mat = lampMat(l);
  l.stale = true;
}
function armFlash(e) {
  sfx("flash", [e.x, e.y, e.z], 1);
  gunLightAt(e.x, e.y + 0.4, e.z, 6);
  for (let i = 0; i < 12; i++) fxSpark(e.x, e.y + 0.1, e.z, 0, 1, 0, 6, 0.3);
  for (const f of FOES.list) {
    if (f.dead || f.off || f.state === "held") continue;
    const dx = e.x - f.p.x, dz = e.z - f.p.z, d = len2(dx, dz); // prettier-ignore
    if (d > 13 || Math.abs(turnTo(f.p.yaw, Math.atan2(dz, dx))) > 1.35) continue;
    vset(LOOK_O, f.p.x, 1.6, f.p.z);
    vset(LOOK_D, dx, e.y + 0.15 - 1.6, dz);
    const l = len3(LOOK_D[0], LOOK_D[1], LOOK_D[2]);
    vunit(LOOK_D);
    if (stillRay(LOOK_O, LOOK_D, l) < l - 0.2) continue;
    vset(AR, -dx / d, 0, -dz / d);
    foeStagger(f, AR, 0.4);
    f.wait = 3.2;
    f.blind = 3.2;
    lean("throw.steam");
  }
  // and you, if you look
  gunAim();
  vset(AT, e.x - EYEP[0], e.y + 0.1 - EYEP[1], e.z - EYEP[2]);
  const l = len3(AT[0], AT[1], AT[2]);
  vunit(AT);
  if (l < 13 && vdot(AT, AIMD) > 0.62 && useRay(EYEP, AT, l) > l - 0.3) ARMS.dazzle = clamp(1.25 - l / 16, 0.4, 1);
}
function armSteam(x, y, z) {
  STEAM.all.push({ at: [x, Math.max(0, y), z], r: 2.3, thick: 0, life: 9, seed: Math.random() * 9, lit: [] });
  sfx("cloud", [x, y + 0.5, z], 1);
  for (const f of FOES.list) if (!f.dead && !f.off && f.awake && f.state !== "held" && len2(BODY.x - x, BODY.z - z) < 2.2 && len2(f.p.x - BODY.x, f.p.z - BODY.z) > 1.5) ((f.lost = Math.max(f.lost, 2.4)), (f.see = false), (f.seeT = 0.6)); // prettier-ignore
}
// shots bend into it, iron people are dragged along the floor
function armMagnet(e, dt) {
  if (!e.hum || (e.hum -= dt) <= 0)
    ((e.hum = 0.5), sfx("magnet", [e.x, e.y, e.z], 0.8), armBolt([e.x - 0.1, e.y + 0.1, e.z], [e.x + 0.1, e.y + 0.1, e.z], 0.1));
  for (const s of FOES.shots) {
    if (!s.on || s.mine) continue;
    const x = e.x - s.x, y = e.y + 0.1 - s.y, z = e.z - s.z, d = len3(x, y, z); // prettier-ignore
    if (d > 5.5) continue;
    if (d < 0.35) (foeShotEnd(s, true), (e.ate = (e.ate || 0) + 1));
    else {
      const k = Math.min(1, dt * (9 - d));
      s.h = -1;
      s.vx += ((x / d) * 8 - s.vx) * k;
      s.vy += ((y / d) * 8 - s.vy) * k;
      s.vz += ((z / d) * 8 - s.vz) * k;
    }
  }
  for (const f of FOES.list) {
    if (f.dead || f.off || !(f.K.plate || f.shield || f.K.fly)) continue;
    const x = e.x - f.p.x, z = e.z - f.p.z, d = len2(x, z); // prettier-ignore
    if (d > 6 || d < 0.6) continue;
    f.kickX = (x / d) * 3.6;
    f.kickZ = (z / d) * 3.6;
    if (f.K.fly) f.sink = 0.3;
    if (f.shield && d < 1.2) foeUnshield(f, vset(AR, x / d, 0, z / d));
  }
}
function armKnifeHit(e, f) {
  const quiet = !f.awake;
  vset(AR, e.vx, 0, e.vz);
  vunit(AR);
  vset(AS, e.x, e.y, e.z);
  ARMS.quiet = true;
  foeHurt(f, quiet ? 6 : 2.4, AR, AS, false, quiet);
  if (!f.dead && f.K.poise < 4 && !f.shield) (foeStagger(f, AR, 0.9), (f.wait = 1.5));
  ARMS.quiet = false;
  FIGHT.mark = 1;
  lean("throw.at");
}
// where it lies you can pick it up by walking over it
function armKnifeBack(e) {
  if (!e.rest && !e.foe) return;
  if (e.t > 0.5 && len2(e.x - BODY.x, e.z - BODY.z) < 1.1 && Math.abs(e.y - BODY.y - 0.8) < 1.7)
    armFlyEnd(e, () => ((GUN.load.knife = 1), sfx("blade", null, 0.8)));
}

// ---- the Gyre ----
function armGyre(g, mine) {
  const L = GUN.load, v = len2(BODY.vx, BODY.vz); // prettier-ignore
  const gain = MOVE.kind === "slide" ? 26 : !BODY.ground ? 15 : v > 3.6 ? 13 : v > 1.2 ? 3.5 : skill("gyreKeep") ? 0 : -5;
  if (GUN.state !== "reload") L.gyre = clamp(L.gyre + gain * mine, 0, g.load);
  if (GUN.firing && GUN.state === "ready" && GUN.rest <= 0 && !FIGHT.down && !ACT) {
    if (L.gyre >= 3) {
      gunFire(g);
      GUN.rest = lerp(0.3, 0.07, L.gyre / g.load);
      L.gyre -= 0.9;
    } else if (v < 1.2) gunReload();
  }
}
// all of it into your legs: you shoot forward, through who is there
function armGyreGo() {
  const L = GUN.load;
  if (L.gyre < 8 || GUN.state !== "ready") return void sfx("noBreath", null, 0.5);
  const k = L.gyre / 40;
  L.gyre = 0;
  if (!moveWish()) ((MOVE.dx = Math.cos(BODY.yaw)), (MOVE.dz = Math.sin(BODY.yaw)));
  moveShove(MOVE.dx * (6 + 9 * k), 2.2, MOVE.dz * (6 + 9 * k));
  MOVE.airLeft = airMost();
  MOVE.safe = Math.max(MOVE.safe, 0.25);
  ARMS.rush = 0.45;
  ARMS.rushed = [];
  sfx("gyreGo", null, 1);
}
// ---- the Tie ----
function armTie(g) {
  vcopy(SHOT, AIMD);
  const wall = useRay(EYEP, SHOT, 26), hit = foesRay(EYEP, SHOT, wall), f = hit && hit.foe; // prettier-ignore
  vadd(AS, EYEP, SHOT, hit ? hit.d : wall);
  if (f) foeHurt(f, g.hurt, SHOT, AS, false);
  else fxSparks(AS, SHOT, 3);
  sfx("stick", [AS[0], AS[1], AS[2]], 1);
  const T = ARMS.tie;
  if (!T || T.b) ARMS.tie = { a: { f, at: [AS[0], AS[1], AS[2]] }, b: null, t: 0 };
  else ((T.b = { f, at: [AS[0], AS[1], AS[2]] }), (T.t = 0), armTieGo(T));
  return f ? 1 : 0;
}
const armEnd = q =>
  q.f && !q.f.off
    ? q.f.rag
      ? vset(q.at, q.f.rag.a[6], q.f.rag.a[7], q.f.rag.a[8])
      : vset(q.at, q.f.p.x, q.f.K.fly ? q.f.p.neck.p[1] : 1.25, q.f.p.z)
    : q.at;
// the line goes tight: whoever is on it flies to the other end
function armTieGo(T) {
  const a = armEnd(T.a), b = armEnd(T.b), x = b[0] - a[0], z = b[2] - a[2], d = len2(x, z) || 1, both = T.a.f && T.b.f; // prettier-ignore
  sfx("ironPull", null, 1);
  for (const [q, s] of [
    [T.a, 1],
    [T.b, -1],
  ]) {
    const f = q.f;
    if (!f || f.dead || f.off || T.a.f === T.b.f) continue;
    vset(AR, (x / d) * s, 0, (z / d) * s);
    if (f.shield) foeUnshield(f, AR);
    foeStagger(f, AR, 0.4);
    f.wait = 2.2;
    const k = Math.min(46, Math.max(4, (both ? d / 2 : d) - 0.35) * 7.4) * (f.K.poise > 3 ? 0.7 : 1);
    f.kickX = AR[0] * k;
    f.kickZ = AR[2] * k;
    f.tied = 0.7;
    f.tiedN = both ? 2.4 : 3;
    if (f.K.fly) f.sink = 0.8;
  }
  FIGHT.mark = 1;
  lean("throw.fool");
}
// the first end only: whoever hangs on it comes to you
function armTiePull() {
  const T = ARMS.tie;
  if (!T || T.b || !T.a.f || T.a.f.dead) return void sfx("noBreath", null, 0.4);
  T.b = { f: null, at: [BODY.x + Math.cos(BODY.yaw) * 1.2, BODY.y + 1.2, BODY.z + Math.sin(BODY.yaw) * 1.2] };
  T.t = 0;
  armTieGo(T);
}
// ---- the Arc ----
function armArc(g) {
  let from = null,
    best = 0.34;
  for (const f of FOES.list) {
    if (f.dead || f.off || f.state === "held") continue;
    const d = len2(f.p.x - BODY.x, f.p.z - BODY.z), a = armOff(f.p.x, f.p.z); // prettier-ignore
    if (d < g.far && a < best && seesYou(f.p.x, f.K.fly ? f.p.neck.p[1] : 1.3 + (f.p.base || 0), f.p.z)) ((best = a), (from = f));
  }
  vcopy(AS, GUN.muz);
  if (!from) {
    vadd(AR, EYEP, AIMD, useRay(EYEP, AIMD, 4));
    armBolt(AS, AR);
    return 0;
  }
  // who has just been met does not get it again
  const met = [];
  let f = from;
  gunLightAt(f.p.x, 1.6, f.p.z, 0.9);
  while (f && met.length < 6) {
    const h = f.K.fly ? f.p.neck.p[1] : 1.25, one = !met.length; // prettier-ignore
    vset(AR, f.p.x, h, f.p.z);
    armBolt([AS[0], AS[1], AS[2]], [AR[0], AR[1], AR[2]]);
    vset(AT, f.p.x - AS[0], 0, f.p.z - AS[2]);
    vunit(AT);
    met.push(f);
    const T = [f.p.x, h, f.p.z];
    foeHurt(f, (f.K.fly ? 2 : 1) * (g.hurt + (met.length - 1) * 0.6), [AT[0], 0, AT[2]], T, false, true);
    if (!f.dead && !one) foeStagger(f, [AT[0], 0, AT[2]], 0.6);
    [AS[0], AS[1], AS[2]] = T;
    let n = null, d = 4.6; // prettier-ignore
    for (const q of FOES.list) if (!q.dead && !q.off && q.state !== "held" && !met.includes(q)) { const l = len2(q.p.x - T[0], q.p.z - T[2]); if (l < d) ((d = l), (n = q)); } // prettier-ignore
    f = n;
  }
  if (met.length > 1) (lean("shoot.through"), !met[0].dead && foeStagger(met[0], [0.01, 0, 0], 0.3));
  ARMS.leapt = met.length;
  return met.length;
}
function armArcRing() {
  if (GUN.load.arc < 1 || GUN.rest > 0 || GUN.state !== "ready") return void sfx("noBreath", null, 0.5);
  const n = GUN.load.arc, r = 1.6 + n * 0.45; // prettier-ignore
  GUN.load.arc = 0;
  GUN.rest = 0.6;
  sfx("arcRing", null, 1);
  gunLightAt(BODY.x, BODY.y + 0.5, BODY.z, 1.5);
  for (let i = 0; i < 4; i++) {
    const a = Math.random() * 6.283;
    armBolt([BODY.x, BODY.y + 0.1, BODY.z], [BODY.x + Math.cos(a) * r, BODY.y + 0.08, BODY.z + Math.sin(a) * r], 0.2);
  }
  for (const s of FOES.shots) if (s.on && !s.mine && len2(s.x - BODY.x, s.z - BODY.z) < r) foeShotEnd(s, true);
  for (const f of FOES.list) {
    const d = len2(f.p.x - BODY.x, f.p.z - BODY.z);
    if (f.dead || f.off || f.state === "held" || d > r) continue;
    vset(AR, (f.p.x - BODY.x) / (d || 1), 0, (f.p.z - BODY.z) / (d || 1));
    vset(AS, f.p.x, 0.6, f.p.z);
    foeHurt(f, 1, AR, AS, false, true);
    if (!f.dead) (foeStagger(f, AR, 1), (f.wait = 2));
  }
}
// ---- the relics ----
// one of the swallowed shots goes out, `a` beside your look
function armEcho(a) {
  gunAim();
  const s = FOES.shots[(FOES.si = (FOES.si + 1) % FOES.shots.length)];
  vcopy(AT, GUN.muz);
  Object.assign(s, { x: AT[0], y: AT[1], z: AT[2], by: false, ate: true });
  armSend(s, 45);
  if (a) {
    const c = Math.cos(a), q = Math.sin(a), x = s.vx; // prettier-ignore
    s.vx = x * c - s.vz * q;
    s.vz = x * q + s.vz * c;
  }
}
function armEchoAll() {
  const n = Math.floor(GUN.load.echo);
  if (!n || GUN.state !== "ready" || GUN.rest > 0) return void sfx("noBreath", null, 0.5);
  for (let i = 0; i < n; i++) armEcho((i - (n - 1) / 2) * 0.075 + 1e-6);
  GUN.load.echo = 0;
  GUN.rest = 0.5;
  gunKick(GUNS.echo.kick, 1 + n * 0.25);
  sfx("echoAll", null, 1);
}
function armSwap(g) {
  const wall = useRay(EYEP, AIMD, 30), hit = foesRay(EYEP, AIMD, wall); // prettier-ignore
  vadd(AS, EYEP, AIMD, hit ? hit.d : wall);
  armBolt(GUN.muz, AS, 0.2);
  if (!hit) return (fxSparks(AS, AIMD, 3), 0);
  const f = hit.foe, x = BODY.x, z = BODY.z, y = BODY.y; // prettier-ignore
  if (!navOk(x, z) && !f.K.fly) return (sfx("noBreath", null, 0.5), 0);
  if (f.shield) foeUnshield(f, AIMD);
  armPuff(x, y, z);
  armPuff(f.p.x, 0, f.p.z);
  armGoTo(f.p.x, f.K.fly ? Math.max(0, f.p.neck.p[1] - 1.2) : 0, f.p.z, turnTo(0, BODY.yaw + Math.PI));
  if (f.K.fly) ((f.p.x = x), (f.p.z = z));
  else {
    personPlace(f.p, x, z, BODY.yaw);
    f.body.at[0] = x;
    f.body.at[2] = z;
  }
  // (they don't know where they are; their own shots are still on their way)
  foeWake(f, false);
  foeStagger(f, AIMD, 0.2);
  f.wait = 1.3;
  for (const s of FOES.shots) if (s.on && !s.mine) s.lost = 1.5; // (22: these may hit their own)
  PACES.slow = Math.max(PACES.slow, 0.45);
  sfx("swap", null, 1);
  lean("throw.fool");
  return 1;
}
// you are somewhere else at once
function armGoTo(x, y, z, yaw) {
  BODY.x = x;
  BODY.y = y;
  BODY.z = z;
  if (BODY.old) BODY.old = [x, y, z];
  BODY.ground = y < 0.05;
  BODY.yaw = yaw;
  MOVE.kind = "";
  FIGHT.mercy = Math.max(FIGHT.mercy, 0.3);
}
function armPuff(x, y, z) {
  for (let i = 0; i < 8; i++) fxSpark(x, y + 0.2 + i * 0.2, z, 0, 0.6, 0, 2.6, 0.4);
}
function armAnchor() {
  const A = ARMS.anchor;
  if (!A) {
    if (!BODY.ground) return void sfx("noBreath", null, 0.5);
    ARMS.anchor = { x: BODY.x, y: BODY.y, z: BODY.z, yaw: BODY.yaw };
    return void sfx("relicTurn", null, 0.9);
  }
  if (GUN.load.swap < 1) return void sfx("noBreath", null, 0.5);
  GUN.load.swap--;
  armPuff(BODY.x, BODY.y, BODY.z);
  armGoTo(A.x, A.y, A.z, BODY.yaw);
  ARMS.anchor = null;
  PACES.slow = Math.max(PACES.slow, 0.35);
  sfx("swap", null, 1);
}
function armStill() {
  vcopy(SHOT, AIMD);
  const wall = useRay(EYEP, SHOT, 9), hit = foesRay(EYEP, SHOT, wall); // prettier-ignore
  let d = hit ? hit.d : wall - 0.6;
  // (among their shots, if there are any on the way)
  for (const s of FOES.shots) {
    if (!s.on || s.mine) continue;
    const t = (s.x - EYEP[0]) * SHOT[0] + (s.y - EYEP[1]) * SHOT[1] + (s.z - EYEP[2]) * SHOT[2];
    if (t > 1.2 && t < d && len3(s.x - EYEP[0] - SHOT[0] * t, s.y - EYEP[1] - SHOT[1] * t, s.z - EYEP[2] - SHOT[2] * t) < 1.4)
      d = t;
  }
  vadd(AS, EYEP, SHOT, Math.max(1, d));
  if (ARMS.zones.length > 1) ARMS.zones.shift();
  ARMS.zones.push({ x: AS[0], y: AS[1], z: AS[2], r: 2.6, t: 6, age: 0 });
  lean("shoot.far");
  return 0;
}
// everything that hangs flies on, where you look
function armLetGo() {
  let n = 0;
  for (const Z of ARMS.zones) {
    for (const s of FOES.shots) if (s.on && !s.mine && len3(s.x - Z.x, s.y - Z.y, s.z - Z.z) < Z.r) (armSend(s, 45), n++);
    Z.t = Math.min(Z.t, 0.25);
  }
  sfx(n ? "echoAll" : "noBreath", null, n ? 1 : 0.5);
  if (n) lean("shoot.answer");
  ARMS.sent = n;
}
// how fast time goes at a place: 22 asks for shots and for people
function armsPace(x, y, z, r = 0) {
  for (const Z of ARMS.zones) if (len3(x - Z.x, y - Z.y, z - Z.z) < Z.r + r) return r ? 0.14 : 0.012;
  return 1;
}

// ---- the clock ----
function armsTick(dt, mine) {
  if (GUN.id && GUNS[GUN.id].slot === "throw" && GUN.load[GUN.id] < 1 && GUN.state === "ready" && GUN.rest <= 0) gunReload(); // (the next one comes to hand by itself)
  const A = ARMS;
  A.t += dt;
  A.guard.t = Math.max(0, A.guard.t - mine);
  for (const L of [A.beams, A.lines]) for (let qI = 0, qL = L; qI < qL.length; qI++) {
    const q = qL[qI];
    if (q.t > 0 && (q.t -= dt) <= 0) q.m.hidden = true;
  }
  if (GUN.away > 0) GUN.away -= mine;
  const P = A.play;
  if (P) {
    P.t += mine / P.len;
    if (!P.done && P.t >= P.at) ((P.done = true), P.run());
    if (P.t >= 1 || GUN.state === "swap") A.play = null;
  }
  let gone = false;
  for (let i = 0; i < A.fly.length; i++)
    (A.fly[i].on && armFlyTick(A.fly[i], dt * armsPace(A.fly[i].x, A.fly[i].y, A.fly[i].z)), (gone ||= !A.fly[i].on));
  if (gone) A.fly = A.fly.filter(e => e.on);
  // the Echo listens as long as it is at your belt
  if (GUN.load.echo < GUNS.echo.load && GUN.have && (GUN.id === "echo" || GUN.belt.includes("echo")))
    for (let sI = 0, sL = FOES.shots; sI < sL.length; sI++) {
      const s = sL[sI];
      if (s.on && s.by && !s.ate && !s.mine) ((s.ate = true), (GUN.load.echo = Math.min(8, Math.floor(GUN.load.echo) + 1)), foeShotEnd(s, false), sfx("gulp", null, 0.8), lean("dodge.close"));
    } // prettier-ignore
  // the rattle
  const R = A.rattle;
  if (R && (R.t -= dt) <= 0)
    R.n-- > 0
      ? ((R.t = 0.45),
        sfx("rattle", [R.x, R.y, R.z], 1),
        noiseMake(R.x, R.z, 13, 0.7),
        fxSpark(R.x, R.y, R.z, 0, 0.5, 0, 1.5, 0.2))
      : (A.rattle = null);
  // fires on the floor
  for (let i = A.fires.length - 1; i >= 0; i--) {
    const f = A.fires[i];
    if ((f.t -= dt) <= 0) {
      A.fires.splice(i, 1);
      continue;
    }
    if (Math.random() < dt * 9)
      fxSpark(f.x + (Math.random() - 0.5) * 0.3, f.y + 0.03, f.z + (Math.random() - 0.5) * 0.3, 0, 1.7, 0, 0.9, 0.35);
    if ((f.s -= dt) > 0) continue;
    for (let qI = 0, qL = FOES.list; qI < qL.length; qI++) {
      const q = qL[qI];
      if (q.dead || q.off || q.K.fly || len2(q.p.x - f.x, q.p.z - f.z) > 0.7) continue;
      f.s = 0.5;
      vset(AR, q.p.x - f.x, 0, q.p.z - f.z);
      vunit(AR);
      foeHurt(q, 1.2, AR, vset(AS, q.p.x, 0.4, q.p.z), false, true);
      fireOn(q, 2.2); // (49b)
    }
  }
  // the rigger's line
  const T = A.tie;
  if (T) {
    T.t += dt;
    const a = armEnd(T.a);
    if (T.b) armBeamSet(A.lines[0], a, armEnd(T.b), 0.03);
    else if (GUN.id === "tie") armBeamSet(A.lines[0], GUN.muz, a, 0.03);
    if (T.t > (T.b ? 0.6 : 7) || (!T.b && GUN.load.tie < 1)) A.tie = null;
  }
  for (let fI = 0, fL = FOES.list; fI < fL.length; fI++) {
    const f = fL[fI];
    if (f.blind > 0) f.blind -= dt;
    if (!(f.tied > 0)) continue;
    f.tied -= dt;
    // at the end of the line: into each other, or into the wall
    if (f.tied < 0.32 && !f.dead) {
      f.tied = 0;
      vset(AR, f.vx, 0, f.vz);
      vunit(AR);
      foeHurt(f, f.tiedN, AR, vset(AS, f.p.x, 1.2, f.p.z), false, true);
      if (!f.dead) (foeStagger(f, AR, 0.2), (f.wait = 1.6));
      sfx("thud", AS, 1);
    }
  }
  // rushing on the Gyre's wheel
  if (A.rush > 0 && (A.rush -= mine)) {
    for (let fI = 0, fL = FOES.list; fI < fL.length; fI++) {
      const f = fL[fI];
      const d = len2(f.p.x - BODY.x, f.p.z - BODY.z);
      if (f.dead || f.off || d > 1.15 || A.rushed.includes(f)) continue;
      A.rushed.push(f);
      vset(AR, MOVE.dx, 0, MOVE.dz);
      foeHurt(f, 2.5, AR, vset(AS, f.p.x, 1.1, f.p.z), false);
      if (!f.dead) foeStagger(f, AR, 2.6);
      lean("run.into");
    }
  }
  // where things stand still
  for (let i = 0; i < 2; i++) {
    const Z = A.zones[i], m = A.motes && A.motes[i]; // prettier-ignore
    if (!m) break;
    m.hidden = !Z;
    if (!Z) continue;
    Z.t -= dt;
    Z.age += dt;
    const r = Z.r * smooth(clamp(Math.min(Z.age * 5, Z.t * 4), 0, 1)), M = m.mat, c = Math.cos(Z.age * 0.12) * r, s = Math.sin(Z.age * 0.12) * r; // prettier-ignore
    M[0] = c;
    M[2] = s;
    M[5] = r;
    M[8] = -s;
    M[10] = c; // prettier-ignore
    M[12] = m.at[0] = Z.x;
    M[13] = m.at[1] = Z.y;
    M[14] = m.at[2] = Z.z;
  }
  if (A.zones.length && A.zones[0].t <= 0) (A.zones.shift(), sfx("stillEnd", null, 0.7));
  if (A.markM) {
    const Q = A.anchor, M = A.markM.mat; // prettier-ignore
    A.markM.hidden = !Q;
    if (Q) {
      const c = Math.cos(A.t * 0.9), s = Math.sin(A.t * 0.9); // prettier-ignore
      M[0] = c;
      M[2] = s;
      M[8] = -s;
      M[10] = c; // prettier-ignore
      M[12] = A.markM.at[0] = Q.x;
      M[13] = A.markM.at[1] = Q.y + 0.05;
      M[14] = A.markM.at[2] = Q.z;
    }
  }
  // blinded by your own lamp
  if (A.dazzle > 0 || A.veilOn) {
    A.dazzle = Math.max(0, A.dazzle - mine * 0.42);
    A.veil ||= $("hud").appendChild(
      Object.assign(document.createElement("div"), {
        style: "position:absolute;inset:0;background:#fff6e6;pointer-events:none;opacity:0",
      }),
    );
    A.veil.style.opacity = Math.min(1, A.dazzle * 1.5).toFixed(2);
    A.veilOn = A.dazzle > 0;
  }
}

// ---- what you carry ----
// (the Tack is the one from the pawn shop: content/heist.js)
const armThing = id => (id === "tack" && THINGS.tack ? "tack" : "arm." + id);
// is it yours (in the bag, or in this place lent to you)
const armHas = id => !!(GUN.have && GUN.have.includes(id));
// a place's fight begins: what is at your belt. PLACE.guns: what the place gives you (without it: a Tack, if you own nothing).
// PLACE.arms === false: a place to try things; your own stay out of it and nothing of it is kept
function armsOpen() {
  const own = PLACE.arms === false ? [] : ARM_IDS.filter(id => gearHas(armThing(id))),
    give = PLACE.guns || (own.length ? [] : ["tack"]),
    F = PLACE.arms !== false && fact("arms");
  GUN.have = [...new Set([...own, ...give])];
  GUN.belt = [null, null];
  GUN.arm = GUN.bag = null;
  for (const id of GUN.have) ARMS.stock[id] = PLACE.arms === false ? GUNS[id].stock || 0 : Math.max(0, gearHas(armThing(id)) - 1);
  for (const id of (F || []).concat(GUN.have)) if (GUN.have.includes(id)) armsBelt(id, true);
  if (GUN.belt[1] && !GUN.belt[0]) GUN.belt.reverse();
  Object.assign(ARMS, { play: null, rush: 0, dazzle: 0, rattle: null, said: {} });
  ARMS.guard.t = 0;
  armsLay();
}
// put it at your belt: guns in one of two places (the one in your hand makes room), a hand weapon, a thrown thing. `fill`: only if there is room
function armsBelt(id, fill) {
  const g = GUNS[id],
    B = GUN.belt;
  if (g.slot === "hand") return void ((!fill || !GUN.arm) && (GUN.arm = id));
  if (g.slot === "throw") return void ((!fill || !GUN.bag) && (GUN.bag = id));
  if (B.includes(id)) return;
  const free = B.indexOf(null);
  if (free >= 0) B[free] = id;
  else if (!fill) B[Math.max(0, B.indexOf(GUN.id))] = id;
  if (!fill && PLACE.arms !== false) factSet("arms", [B[0], B[1], GUN.arm, GUN.bag].filter(Boolean));
}
// keys 1 to 4
function armsSlot(n) {
  if (n < 2) return GUN.belt[n];
  const kind = n === 2 ? "hand" : "throw", L = GUN.have.filter(id => GUNS[id].slot === kind && (n === 2 || GUN.load[id] > 0 || ARMS.stock[id] > 0)); // prettier-ignore
  if (!L.length) return null;
  const now = n === 2 ? GUN.arm : GUN.bag;
  return GUN.id === now || !L.includes(now) ? L[(L.indexOf(now) + 1) % L.length] : now;
}
// a weapon becomes yours, n of it for thrown things. For shops, foes and floors: anywhere, also where there is no fight
function armGive(id, n = 1, o = {}) {
  if (!GUNS[id]) return console.warn("no such weapon: " + id);
  if (PLACE.arms !== false)
    (GUNS[id].slot === "throw" || !gearHas(armThing(id))) && gearGive(armThing(id), n, { quiet: true, ...o });
  if (!FIGHT.on || !GUN.have) return;
  if (GUNS[id].slot === "throw") ARMS.stock[id] = (ARMS.stock[id] || 0) + n - (GUN.load[id] > 0 && GUN.have.includes(id) ? 0 : 1);
  if (!GUN.have.includes(id)) GUN.have.push(id);
  GUN.load[id] = id === "echo" ? Math.max(2, GUN.load[id] || 0) : GUNS[id].load;
  if (!o.keep) gunTake(id);
}
// the first time you hold one: what is special about it, in a line
function armsSaid(id) {
  if (ARMS.said[id] || id === "tack") return;
  ARMS.said[id] = true;
  hudTell(`${GUNS[id].name}, ${GUNS[id].what.toLowerCase()}. ${GUNS[id].say}`, 6);
}
// what nobody may have on this ship: it bursts, or it kills a crowd. Guards keep it when they find it; only Tamo sells it, and only to some
const ARM_BANNED = ["lob", "gyre", "arc", "limpet"];
// what sort of thing it is, for whoever has never heard its name. plain: powder and lead, made by people who are alive today
const ARM_WHAT = {
  tack: "Pistol", maul: "Heavy machine gun", gate: "Double shotgun", needle: "Sniper rifle", rasp: "Automatic rifle",
  skip: "Bouncing ball gun", hush: "Silent bolt gun", lob: "Grenade launcher", gyre: "Hand-wound gun", tie: "Cable gun", torch: "Flamethrower", arc: "Lightning gun",
  echo: "Relic that swallows shots", swap: "Relic that changes places", still: "Relic that stops things",
  knife: "Knife", baton: "Shock stick", hammer: "Sledgehammer", iron: "Cargo hook", flash: "Blinding lamp", steam: "Steam bottle", magnet: "Magnet", limpet: "Sticky bomb",
}; // prettier-ignore
for (const id in ARM_WHAT) GUNS[id].what = ARM_WHAT[id];
for (const id of ["tack", "maul", "gate", "needle", "rasp"]) GUNS[id].plain = true;
// what the right button does, in a word for the thumb's button
const ARM_TRICK = { tack: "Aim", rasp: "Aim", maul: "Blast", gate: "Charge", needle: "Breath", skip: "Way", hush: "Rattle", lob: "Burst", gyre: "Legs", tie: "Pull", torch: "Gout", arc: "Ring", echo: "All", swap: "Mark", still: "Let go", knife: "Throw", baton: "Block", hammer: "Bat", iron: "Out", steam: "Feet", limpet: "Burst" }; // prettier-ignore
// each weapon is a thing for bags, shops and pockets (38), lying on its side
function armAsThing(id) {
  const g = GUNS[id];
  addThing(armThing(id), {
    name: g.slot === "throw" ? g.name : "The " + g.name, say: g.tale ? `${g.what}. ${g.say} ${g.tale}` : `${g.what}. ${g.say}`, kind: g.rare ? "relic" : ARM_BANNED.includes(id) ? "hot" : "tools", worth: g.worth || { tack: 12, maul: 30, gate: 26, needle: 34 }[id], bulk: g.slot ? 1 : 3, arm: id,
    big: !g.slot, grip: ["rod", g.slot === "throw" ? 0.03 : 0.018, 0],
    make: m => armBoxes(id, m, 0.11),
    use: [{ say: "Put it at your belt", keep: true, go: () => (gearPocket(true), FIGHT.on ? gunTake(id) : factSet("arms", [id, ...(fact("arms") || []).filter(q => q !== id)])), when: () => FIGHT.on || (fact("arms") || [])[0] !== id }],
  }); // prettier-ignore
}
ARM_IDS.forEach(armAsThing);
// all the boxes of a weapon in one body. flat: lying on its side, that high over the ground; else as it is held
function armBoxes(id, into, flat = 0) {
  const P = GUNS[id].places || {};
  GUNS[id].build(part => ({
    box(x0, y0, z0, x1, y1, z1, c, o = {}) {
      if (part === "cord" || (id === "skip" && part === "cell")) return {};
      const a = P[part] || [0, 0, 0],
        q = { ...o };
      if (q.pivot) q.pivot = q.pivot.map((v, i) => v + a[i]);
      else if (q.turn) q.pivot = [(x0 + x1) / 2 + a[0], (y0 + y1) / 2 + a[1], (z0 + z1) / 2 + a[2]];
      const A = [x0 + a[0], y0 + a[1], z0 + a[2]], B = [x1 + a[0], y1 + a[1], z1 + a[2]]; // prettier-ignore
      if (!flat) return into.box(...A, ...B, c, q);
      // on its side: y goes along the ground, z up
      if (q.turn) ((q.turn = [q.turn[0], -q.turn[2], q.turn[1]]), (q.pivot = [q.pivot[0], q.pivot[2] + flat * armFlat(id), -q.pivot[1]]));
      const h = flat * armFlat(id);
      return into.box(A[0], A[2] + h, -B[1], B[0], B[2] + h, -A[1], c, q);
    },
    set hidden(v) {},
  })); // prettier-ignore
  return into;
}
// (how high its middle lies when it is laid down: half its width, over 0.11)
const armFlat = id => ({ maul: 1.75, lob: 0.56, gyre: 0.4, tie: 0.95, echo: 0.72, gate: 0.6, limpet: 0.55, needle: 0.25, anvil: 0.3, thresher: 0.26, arc: 0.44, torch: 0.56, flash: 0.35, steam: 0.33, magnet: 0.26, hammer: 0.47 })[id] || 0.28; // prettier-ignore
// one body of it, for a rack, a foe's hands, the air
function armOne(id, room, flat) {
  const m = new Mover("arm:" + id, room, [0, -9, 0]);
  m.mat = matMove(0, -9, 0);
  return armBoxes(id, m, flat);
}
// ---- lying about: on the ground, on a rack ----
// where weapons lie in the world: place: [[id, x, y, z, yaw, how many]]. What you took once stays gone (fact "arms.got")
const ARMS_AT = {
  raid: [["broom", 8.35, 0.02, 2.4, 1.4], ["hush", 13.2, 2.82, 2.1, 0.3], ["limpet", 7.33, 0.02, 6.8, 0.6, 3], ["flash", 2.2, 0.02, 19.6, 2.2, 3], ["echo", 1.41, 0.02, 1.18, 0.8]], // prettier-ignore
  // the big ship: what her people hold on to. The still one lies where her dead heart was
  bigship: [["longhand", 57.2, 0.02, 23, 2.4], ["lob", 13.5, 0.02, 4.5, 0.5], ["flash", 14, 0.02, 20, 1.1, 2], ["knife", 40.6, 0.02, 1.5, 0.7], ["still", 41, 0.02, 43, 2.2]], // prettier-ignore
  // the dead hauler outside: what her crew cut plates with
  adrift: [["limpet", 2.2, -0.94, 21.4, 0.7, 2], ["elder", 2.2, -0.94, 20.7, 2.4]],
}; // prettier-ignore
function armLay(id, x, y, z, yaw = 0, n = 1, key = "") {
  const made = PLACE.lain && PLACE.lain[key],
    m = made || armLies(id, x, y, z, yaw),
    e = { id, m, on: true, key };
  if (made) delete PLACE.lain[key];
  armUse(e, [x, y + 0.08, z], n, () => (m.hidden = true));
  ARMS.lies.push(e);
  return e;
}
// weapon `id` as it lies there
function armLies(id, x, y, z, yaw = 0) {
  const m = armOne(id, PLACE.rooms[0], 0.11),
    c = Math.cos(yaw), s = Math.sin(yaw); // prettier-ignore
  Object.assign(m.mat, { 0: c, 2: s, 8: -s, 10: c, 12: x, 13: y, 14: z });
  Object.assign(m, { at: [x, y, z], room: roomAt(x, y + 0.2, z) || PLACE.rooms[0] });
  PLACE.movers.push(m);
  return m;
}
// those of a place that is still being made (17), so that none is made when you step in: armsLay finds them. PLACE.lain: by their keys
function* armsSteps() {
  PLACE.lain = {};
  for (const [i, [id, x, y, z, yaw]] of (ARMS_AT[PLACE.id] || []).entries()) {
    const key = PLACE.id + i;
    if (!(fact("arms.got") || {})[key]) ((PLACE.lain[key] = armLies(id, x, y, z, yaw)), yield);
  }
}
// the words to take it, and taking it
function armUse(e, at, n, away) {
  const g = GUNS[e.id];
  PLACE.uses.push({
    at, near: 2.1, floor: true,
    off: () => !e.on || (g.slot !== "throw" && armHas(e.id)),
    say: () => (g.slot === "throw" ? `Take ${n > 1 ? n + " " : "the "}${g.name}${n > 1 ? (/(s|sh|ch|x)$/.test(g.name) ? "es" : "s") : ""}` : !g.slot && GUN.belt[0] && GUN.belt[1] && !GUNS[GUN.id]?.slot ? `Take the ${g.name}, put the ${GUNS[GUN.id].name} away` : `Take the ${g.name}`), // prettier-ignore
    go() {
      e.on = false;
      away();
      if (e.key && PLACE.arms !== false) factSet("arms.got", { ...(fact("arms.got") || {}), [e.key]: 1 });
      sfx("pickup", null, 1);
      armGive(e.id, n);
    },
  }); // prettier-ignore
}
function armsLay() {
  if (ARMS.laidIn === PLACE) return;
  ARMS.laidIn = PLACE;
  (ARMS_AT[PLACE.id] || []).forEach(([id, x, y, z, yaw, n], i) => {
    const key = PLACE.id + i;
    if (!(fact("arms.got") || {})[key]) armLay(id, x, y, z, yaw, n, key);
  });
}
// what a foe held falls, and can be taken: tool: the mover that lies there, W: its frame
function armsFallen(f) {
  const id = f.K.drops;
  if (!id || f.gave || !GUNS[id]) return;
  f.gave = true;
  const e = { id, on: true };
  f.loot = e;
  armUse(e, () => (f.off || !f.dead ? [0, -99, 0] : [f.W.p[0] + f.W.x[0] * 0.2, f.W.p[1] + 0.05, f.W.p[2] + f.W.x[2] * 0.2]), 1, () => (f.tool.hidden = true, f.taken = true)); // prettier-ignore
}

// ---- how they sound ----
Object.assign(SFX, {
  skip: k => {
    k.tone("sine", 330, 96, 0.12, 0.6);
    k.nz(0.04, 2400, 700, 0.3, "lowpass", 0.8);
    k.tone("triangle", 720, 480, 0.09, 0.14, 0.01);
  },
  skipHit: k => (k.tone("sine", 520, 260, 0.08, 0.4), k.tone("triangle", 1080, 700, 0.05, 0.1)),
  pour: k => [0, 0.07, 0.13, 0.21, 0.27, 0.35].forEach((t, i) => (k.tone("sine", 480 + (i % 3) * 90, 300, 0.05, 0.22, t), k.nz(0.02, 2600, 1200, 0.1, "bandpass", 2, t))),
  hush: k => (k.nz(0.13, 900, 260, 0.2, "lowpass", 0.7, 0, 0.004), k.tone("sine", 150, 80, 0.06, 0.22), k.nz(0.02, 2800, 1500, 0.06, "bandpass", 2, 0.03)),
  pump: k => (k.nz(0.13, 500, 1500, 0.13, "bandpass", 1.6, 0, 0.05), k.nz(0.09, 1300, 500, 0.12, "bandpass", 1.6, 0.16, 0.02), k.tone("sine", 210, 140, 0.04, 0.12, 0.14)),
  rattle: k => [0, 0.06, 0.11, 0.17].forEach(t => (k.tone("triangle", 1300, 1240, 0.05, 0.16, t), k.nz(0.02, 3300, 1500, 0.18, "bandpass", 1.6, t))),
  lob: k => {
    k.tone("sine", 140, 42, 0.26, 0.95);
    k.nz(0.07, 1500, 400, 0.4, "lowpass", 0.8);
    k.tone("triangle", 260, 220, 0.3, 0.12, 0.01);
  },
  burst: k => {
    k.tone("sine", 105, 24, 0.6, 1);
    k.nz(0.1, 4200, 700, 0.55);
    k.nz(0.7, 1500, 130, 0.45, "lowpass", 0.7, 0.02);
    k.tone("triangle", 290, 270, 0.3, 0.05, 0.03);
  },
  gyre: k => {
    const r = 0.95 + Math.random() * 0.1;
    k.tone("triangle", 780 * r, 240, 0.07, 0.3);
    k.nz(0.05, 3600, 1300, 0.26, "bandpass", 1.2);
    k.tone("sine", 190, 80, 0.06, 0.35);
  },
  gyreGo: k => (k.tone("sawtooth", 480, 70, 0.5, 0.16, 0, 0.02, 1400), k.nz(0.5, 2600, 300, 0.4, "bandpass", 0.9), k.tone("sine", 120, 50, 0.4, 0.5)),
  cord: k => (k.nz(0.16, 700, 2900, 0.26, "bandpass", 2, 0, 0.05), k.tone("sawtooth", 60, 230, 0.35, 0.12, 0.05, 0.08, 900)),
  tie: k => (k.tone("sine", 240, 90, 0.11, 0.5), k.nz(0.05, 3200, 1100, 0.3, "bandpass", 1), k.nz(0.45, 1800, 4200, 0.09, "bandpass", 5, 0.04, 0.03)),
  ratchet: k => [0, 0.05, 0.1, 0.15].forEach(t => k.nz(0.018, 3000, 1500, 0.2, "bandpass", 2, t)),
  stick: k => (k.tone("triangle", 640, 600, 0.1, 0.16), k.nz(0.04, 2200, 700, 0.34, "bandpass", 1.2)),
  light: k => (k.nz(0.03, 3400, 1800, 0.2, "bandpass", 2), k.nz(0.22, 700, 1700, 0.26, "bandpass", 0.9, 0.05, 0.04)),
  arc: k => {
    for (let i = 0; i < 5; i++) k.nz(0.03, 3600 - i * 350, 1400, 0.32, "bandpass", 1.1, i * 0.024);
    k.tone("sawtooth", 210, 98, 0.18, 0.2, 0, 0.002, 1500);
    k.tone("sine", 160, 55, 0.12, 0.4);
  },
  arcRing: k => (k.tone("sine", 130, 32, 0.45, 0.8), k.tone("sawtooth", 300, 62, 0.4, 0.2, 0, 0.005, 1300), k.nz(0.45, 3800, 500, 0.4, "bandpass", 0.8)),
  crank: k => [0, 0.09, 0.18].forEach(t => (k.nz(0.02, 1900, 900, 0.18, "bandpass", 2, t), k.tone("triangle", 210 + t * 500, 230 + t * 500, 0.07, 0.1, t))),
  charged: k => (k.tone("sine", 520, 780, 0.22, 0.16, 0, 0.05), k.tone("sine", 780, 1170, 0.25, 0.07, 0.05, 0.05)),
  zap: k => (k.nz(0.05, 3400, 1500, 0.36, "bandpass", 1.2), k.nz(0.06, 2700, 1200, 0.26, "bandpass", 1.2, 0.05), k.tone("sawtooth", 140, 110, 0.13, 0.22, 0, 0.002, 1000)),
  parry: k => (k.tone("triangle", 940, 910, 0.4, 0.22), k.tone("triangle", 1415, 1390, 0.28, 0.1), k.tone("sine", 200, 70, 0.14, 0.6), k.nz(0.04, 4200, 1600, 0.3, "bandpass", 1.2)),
  whip: k => k.nz(0.17, 500, 1900, 0.3, "bandpass", 1.3, 0, 0.07),
  blade: k => (k.nz(0.1, 2400, 4200, 0.1, "bandpass", 3, 0, 0.04), k.tone("triangle", 1900, 1860, 0.14, 0.04, 0.05)),
  throwArm: k => k.nz(0.2, 400, 1200, 0.24, "bandpass", 1.1, 0, 0.08),
  flash: k => (k.nz(0.05, 5200, 1500, 0.5), k.tone("sine", 190, 60, 0.18, 0.6), k.tone("sine", 2100, 2050, 0.9, 0.035, 0.03, 0.05)),
  magnet: k => (k.tone("sine", 74, 78, 0.5, 0.4, 0, 0.12), k.tone("triangle", 148, 156, 0.5, 0.1, 0, 0.12)),
  relicUp: k => (k.tone("sine", 330, 440, 0.5, 0.13, 0, 0.12), k.tone("sine", 495, 660, 0.5, 0.06, 0.06, 0.12)),
  relicTurn: k => (k.tone("sine", 294, 392, 0.6, 0.15, 0, 0.1), k.nz(0.4, 600, 1500, 0.08, "bandpass", 3, 0, 0.12), k.tone("sine", 440, 588, 0.5, 0.06, 0.1, 0.1)),
  echo: k => (k.tone("sine", 220, 420, 0.13, 0.4), k.tone("triangle", 440, 830, 0.16, 0.12, 0.02), k.nz(0.12, 700, 1900, 0.16, "bandpass", 1.6)),
  echoAll: k => (k.tone("sine", 110, 220, 0.4, 0.6, 0, 0.02), k.tone("triangle", 330, 660, 0.45, 0.16, 0.02, 0.02), k.nz(0.5, 500, 2400, 0.3, "bandpass", 1, 0, 0.03)),
  gulp: k => (k.tone("sine", 620, 240, 0.12, 0.3), k.tone("sine", 930, 420, 0.09, 0.08, 0.02)),
  bellows: k => (k.nz(0.3, 350, 900, 0.22, "bandpass", 1, 0, 0.12), k.tone("sine", 196, 220, 0.3, 0.08, 0.05, 0.1)),
  swapShot: k => (k.tone("sine", 700, 350, 0.15, 0.24), k.tone("sine", 350, 700, 0.18, 0.16, 0.05)),
  swap: k => (k.tone("sine", 150, 460, 0.18, 0.4, 0, 0.03), k.tone("sine", 460, 150, 0.22, 0.4, 0.16, 0.02), k.nz(0.35, 2600, 400, 0.18, "bandpass", 1.4)),
  still: k => (k.tone("sine", 880, 220, 0.6, 0.2, 0, 0.02), k.tone("sine", 660, 165, 0.7, 0.16, 0.05, 0.05), k.nz(0.7, 2200, 200, 0.12, "bandpass", 1.5)),
  stillEnd: k => k.tone("sine", 220, 520, 0.35, 0.14, 0, 0.08),
}); // prettier-ignore

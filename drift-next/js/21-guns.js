// ===== guns: tools of this ship turned into weapons. A gun is data (GUNS): its parts in small boxes, how it is held, what it does, how it is loaded =====
// A gun's own axes: x along the barrel, y up, z to the right; zero is the top of its grip. Metres.
const GUN_STEEL = [0.25, 0.26, 0.31],
  GUN_WORN = [0.42, 0.4, 0.41],
  GUN_DARK = [0.1, 0.105, 0.14],
  GUN_WRAP = [0.3, 0.2, 0.14],
  GUN_BRASS = [0.5, 0.34, 0.17],
  GUN_PAINT = [0.5, 0.25, 0.11],
  GUN_LIT = [1, 0.62, 0.26],
  GUN_SHOWS = [0.62, 0.44, 0.2]; // (the brass of what is left, through a slit)
// a box of a gun: x0..x1 along it, y0..y1, half as wide as w round z (or from w[0] to w[1])
function gunBox(m, x0, x1, y0, y1, w, c, o) {
  const z = Array.isArray(w) ? w : [-w, w];
  return m.box(x0, y0, z[0], x1, y1, z[1], c, { solid: false, wear: 0.75, rim: 0.5, ...o });
}
// how a hand lies on a gun, in the gun's axes. p: the wrist, x: where the fingers point, y: out of the back of the hand
const GUN_HOLDS = {
  // the right hand round a grip that goes down, the first finger at the trigger
  grip: { carved: "pistol", p: [-0.078, -0.05, 0.022], x: [1, 0.42, -0.5], y: [0.3, 0.05, 1], curl: [[0.32, 0.75], [1.18, 1.5], [1.22, 1.5], [1.26, 1.5]], thumb: [0.35, 0.75, 0.7] }, // prettier-ignore
  // the left hand round the right one
  cup: { carved: "cup", p: [-0.062, -0.082, -0.052], x: [0.9, 0.42, 0.55], y: [0.38, -0.2, -0.92], curl: [[0.85, 1.15], [0.9, 1.2], [0.95, 1.2], [1.0, 1.2]], thumb: [0.3, 0.05, 0.1] }, // prettier-ignore
  // the left hand over a bar that runs along the gun
  bar: { carved: "bar", p: [0.205, 0.045, -0.1], x: [0.8, 0.35, 0.5], y: [-0.12, 1, 0.32], curl: [[1.1, 1.35], [1.15, 1.4], [1.18, 1.4], [1.2, 1.4]], thumb: [0.35, 0.5, 1.0] }, // prettier-ignore
  // the left hand on the side of the big drum, its fingers over the top (the drum: 0.074 round)
  drum: { p: [0.114, 0.007, -0.221], x: [0.1, 0.75, 0.65], y: [-0.1, 0.65, -0.75], curl: [[0.38, 0.5], [0.4, 0.5], [0.42, 0.52], [0.46, 0.55]], thumb: [0.7, 0.2, 0.55] }, // prettier-ignore
  // the left hand under what runs along the gun
  under: { carved: "under", p: [0.168, -0.052, -0.066], x: [0.8, 0.4, 0.5], y: [-0.45, -0.2, -0.85], curl: [[0.75, 0.95], [0.8, 1], [0.85, 1], [0.9, 1]], thumb: [0.2, 0.3, 0.95] }, // prettier-ignore
};
const GUNS = {
  // The Tack: a plate fastener cut down to one hand. Light, quick; a hit gives you your dodge back
  tack: {
    name: "Tack",
    say: "A hit gives you your breath and your dodge back.",
    fire: 1.15,
    swap: 0.38,
    heavy: 1,
    noise: 20,
    drop: 0,
    sparks: 4,
    up: "cellIn", // the size of its fire, how long to take it, how it drags
    load: 8,
    gap: 0.15,
    hurt: 1,
    kick: { back: 1.9, up: 4.2, cam: 0.016 },
    sight: 0.2, // (right button: look along it; the picture that much narrower)
    trick: () => gunSight(true),
    untrick: () => gunSight(false),
    sound: "tack",
    bore: 0.036,
    muzzle: [0.198, 0.036, 0],
    hold: {
      ready: [0.1, -0.132, 0.48],
      turn: [0, 0, -0.08],
      aim: [0, -0.074, 0.42],
      run: [0.1, -0.2, 0.33],
      runTurn: [-0.55, 0.35, 0.2],
    },
    right: GUN_HOLDS.grip,
    left: GUN_HOLDS.cup,
    build(part) {
      const m = part("body");
      gunBox(m, -0.03, 0.15, 0.004, 0.024, 0.0135, GUN_STEEL); // the frame
      gunBox(m, 0.03, 0.146, -0.002, 0.004, 0.009, GUN_DARK);
      gunBox(m, -0.034, 0.024, -0.092, 0.006, 0.0145, GUN_WRAP, { kind: "cloth", rim: 0, turn: [0, 0, -0.17], pivot: [0, 0, 0] }); // the grip and the cloth wound round it
      for (let i = 0; i < 5; i++) gunBox(m, -0.0355, 0.0255, -0.086 + i * 0.0165, -0.0745 + i * 0.0165, 0.0162, i % 2 ? [0.34, 0.23, 0.16] : [0.25, 0.165, 0.115], { kind: "cloth", rim: 0, turn: [0, 0, -0.17], pivot: [0, 0, 0] }); // prettier-ignore
      gunBox(m, -0.037, 0.027, -0.099, -0.09, 0.0165, GUN_WORN, { turn: [0, 0, -0.17], pivot: [0, 0, 0] });
      gunBox(m, 0.03, 0.074, -0.034, -0.029, 0.005, GUN_STEEL); // the trigger's guard
      gunBox(m, 0.07, 0.075, -0.03, 0.004, 0.005, GUN_STEEL);
      gunBox(m, 0.046, 0.051, -0.02, 0.004, 0.003, GUN_WORN, { turn: [0, 0, 0.25] });
      gunBox(m, 0.078, 0.12, -0.012, 0.004, 0.0155, GUN_DARK); // where the cell goes in
      gunBox(m, 0.1, 0.192, 0.028, 0.045, 0.0075, GUN_DARK); // the barrel
      for (let i = 0; i < 6; i++)
        gunBox(m, 0.118 + i * 0.0095, 0.1225 + i * 0.0095, 0.0245, 0.0485, 0.0115, GUN_BRASS, { rim: 0.7 }); // its spring
      gunBox(m, 0.176, 0.198, 0.0225, 0.0505, 0.013, GUN_WORN); // the nose
      gunBox(m, 0.1975, 0.1985, 0.031, 0.042, 0.0055, [0.02, 0.02, 0.03], { rim: 0 });
      gunBox(m, 0.18, 0.187, 0.05, 0.0585, 0.0022, GUN_PAINT, { rim: 0 }); // the front sight
      gunBox(m, -0.01, 0.012, 0.007, 0.021, [0.0135, 0.0165], GUN_WORN);
      const b = part("block"); // the hammer block that jumps back
      gunBox(b, -0.043, 0.104, 0.024, 0.053, 0.0155, GUN_STEEL);
      gunBox(b, -0.043, 0.09, 0.053, 0.0575, 0.0105, GUN_WORN);
      for (let i = 0; i < 5; i++) gunBox(b, -0.039 + i * 0.008, -0.0355 + i * 0.008, 0.027, 0.0505, 0.0172, GUN_DARK, { rim: 0 });
      gunBox(b, 0.02, 0.07, 0.03, 0.047, 0.0168, GUN_PAINT, { wear: 1 }); // old orange paint
      for (const s of [-1, 1]) gunBox(b, -0.038, -0.03, 0.0575, 0.0655, [s * 0.0045, s * 0.0105], GUN_DARK); // the notch you look through
      gunBox(b, 0.03, 0.05, 0.0535, 0.0578, [0.002, 0.0125], GUN_DARK, { rim: 0 });
      const c = part("cell"); // eight tacks in a tin
      gunBox(c, 0.082, 0.116, -0.082, 0, 0.0125, [0.33, 0.3, 0.29]);
      gunBox(c, 0.079, 0.119, -0.09, -0.078, 0.0145, GUN_BRASS);
      gunBox(c, 0.086, 0.112, -0.07, -0.012, 0.0138, GUN_DARK, { rim: 0 });
      gunBox(part("gauge"), -0.0045, 0.0045, 0, 0.052, 0.0144, GUN_SHOWS); // what is left shines through its side
      gunBox(part("lamp"), -0.0435, -0.0425, 0.031, 0.036, 0.004, GUN_LIT, { glow: 0.3 });
    },
    gauge: { at: [0.099, -0.067, 0] },
    reload: {
      time: 1.05,
      // the left hand's way: when, where
      hand: [
        [0, { ...GUN_HOLDS.cup }],
        [0.13, { p: [0.03, -0.14, -0.05], x: [0.75, 0.5, 0.2], y: [0.3, -0.6, -0.7], curl: [[0.5, 0.7], [0.5, 0.7], [0.55, 0.7], [0.6, 0.75]], thumb: [0.4, 0.5] }], // prettier-ignore
        [0.36, { p: [-0.12, -0.33, -0.1], x: [0.8, 0.3, 0.2], y: [0.1, -0.5, -0.8], curl: [[0.9, 1.1], [0.95, 1.1], [1, 1.1], [1, 1.1]], thumb: [0.1, 0.5] }], // prettier-ignore
        [0.6, { p: [0.035, -0.19, -0.03], x: [0.62, 0.75, 0.25], y: [0.45, -0.55, -0.7], curl: [[0.75, 0.95], [0.8, 1], [0.85, 1], [0.9, 1]], thumb: [0.25, 0.7] }], // prettier-ignore
        [0.71, { p: [0.03, -0.13, -0.03], x: [0.62, 0.75, 0.25], y: [0.45, -0.55, -0.7], curl: [[0.75, 0.95], [0.8, 1], [0.85, 1], [0.9, 1]], thumb: [0.25, 0.7] }], // prettier-ignore
        [0.8, { p: [0.026, -0.12, -0.035], x: [0.62, 0.7, 0.25], y: [0.45, -0.55, -0.7], curl: [[0.6, 0.8], [0.6, 0.8], [0.65, 0.8], [0.7, 0.8]], thumb: [0.4, 0.4] }], // prettier-ignore
        [1, { ...GUN_HOLDS.cup }],
      ],
      cell: { mid: [0.1, -0.06, 0], out: 0.12, grab: 0.36, on: 0.71, by: [0.065, 0.047, 0.04] }, // drops, is taken from the belt, is home
      tilt: [
        [0, 0, 0, 0],
        [0.16, 0.2, -0.75, 0.5],
        [0.62, 0.24, -0.85, 0.55],
        [0.71, 0.32, -0.8, 0.5],
        [0.86, 0.05, -0.12, 0.08],
        [1, 0, 0, 0],
      ], // when, muzzle up, to the left, over
      sounds: [
        [0.1, "cellOut"],
        [0.69, "cellIn"],
        [0.86, "blockShut"],
      ],
    },
  },
  // The Maul: a hull riveter with its stand cut off. It pushes back, and the push is how you move
  maul: {
    name: "Maul",
    say: "Its push moves you. Right button: all the pressure at once.",
    fire: 2.6,
    swap: 0.52,
    heavy: 1.7,
    noise: 30,
    drop: 3,
    sparks: 3,
    up: "drumIn",
    trick: () => gunBlast(gunNow()),
    load: 42,
    gap: 0.115,
    auto: 0.26, // the wheel must turn first, so many seconds
    hurt: 0.75,
    spread: 0.02,
    kick: { back: 1.1, up: 0.75, cam: 0.005 },
    push: { air: 0.62, slide: 0.42, floor: 0.1 },
    blast: { cost: 7, rest: 0.95, far: 3.6, wide: 0.75, you: 7.6 },
    sound: "maul",
    bore: 0.03,
    muzzle: [0.61, 0.03, 0],
    hold: { ready: [0.18, -0.225, 0.29], turn: [0.02, 0, 0], run: [0.16, -0.29, 0.22], runTurn: [0.35, -0.5, 0.15] },
    right: GUN_HOLDS.grip,
    left: GUN_HOLDS.bar,
    build(part) {
      const m = part("body");
      gunBox(m, -0.032, 0.02, -0.11, 0.0, 0.0155, GUN_WRAP, { kind: "cloth", rim: 0, turn: [0, 0, -0.2], pivot: [0, 0, 0] });
      for (let i = 0; i < 6; i++) gunBox(m, -0.034, 0.022, -0.105 + i * 0.0172, -0.093 + i * 0.0172, 0.017, i % 2 ? [0.33, 0.23, 0.16] : [0.24, 0.16, 0.115], { kind: "cloth", rim: 0, turn: [0, 0, -0.2], pivot: [0, 0, 0] }); // prettier-ignore
      gunBox(m, 0.028, 0.078, -0.036, -0.03, 0.006, GUN_STEEL);
      gunBox(m, 0.074, 0.08, -0.034, 0, 0.006, GUN_STEEL);
      gunBox(m, -0.13, 0.3, -0.002, 0.066, 0.034, GUN_STEEL, { wear: 0.9 }); // the housing
      gunBox(m, -0.135, 0.29, 0.066, 0.08, 0.026, GUN_WORN);
      gunBox(m, -0.138, -0.12, 0.004, 0.06, 0.028, GUN_DARK);
      for (const x of [-0.1, 0.02, 0.27]) for (const s of [-1, 1]) gunBox(m, x, x + 0.012, 0.046, 0.058, [s * 0.034, s * 0.038], GUN_BRASS); // prettier-ignore
      gunBox(m, 0.11, 0.25, 0.006, 0.05, [0.034, 0.04], GUN_PAINT, { wear: 1 });
      gunBox(m, -0.09, 0.0, 0.012, 0.05, [-0.04, -0.034], GUN_PAINT, { wear: 1 });
      for (let i = 0; i < 3; i++)
        gunBox(m, -0.086 + i * 0.032, -0.074 + i * 0.032, 0.012, 0.05, [-0.0412, -0.04], GUN_DARK, { rim: 0, wear: 1 });
      // the bar the left hand holds, out on its left side on two posts
      for (const x of [0.185, 0.335]) gunBox(m, x, x + 0.018, 0.032, 0.054, [-0.082, -0.03], GUN_STEEL);
      gunBox(m, 0.18, 0.358, 0.032, 0.054, [-0.084, -0.062], GUN_DARK);
      for (let i = 0; i < 8; i++) gunBox(m, 0.204 + i * 0.0165, 0.2155 + i * 0.0165, 0.0305, 0.0555, [-0.0855, -0.0605], i % 2 ? [0.31, 0.21, 0.15] : [0.24, 0.16, 0.12], { kind: "cloth", rim: 0 }); // prettier-ignore
      // the pressure bottle on the right, its pipe
      gunBox(m, -0.05, 0.2, -0.05, -0.012, [0.03, 0.068], [0.34, 0.25, 0.18], { wear: 1 });
      gunBox(m, -0.044, 0.194, -0.056, -0.006, [0.037, 0.061], [0.34, 0.25, 0.18], { wear: 1 });
      gunBox(m, 0.2, 0.215, -0.04, -0.022, [0.04, 0.058], GUN_BRASS);
      gunBox(m, 0.21, 0.31, -0.037, -0.025, [0.043, 0.055], GUN_BRASS);
      gunBox(m, 0.3, 0.312, -0.037, 0.03, [0.03, 0.05], GUN_BRASS);
      // the front: a cage of four rails round the pistons, a heavy nose
      for (const s of [-1, 1]) for (const y of [-0.008, 0.055]) gunBox(m, 0.3, 0.56, y, y + 0.013, [s * 0.026, s * 0.039], GUN_WORN, { wear: 1 }); // prettier-ignore
      for (const x of [0.3, 0.43]) gunBox(m, x, x + 0.018, -0.012, 0.072, 0.043, GUN_STEEL, { wear: 1 });
      gunBox(m, 0.3, 0.6, 0.017, 0.043, 0.013, GUN_DARK);
      gunBox(m, 0.548, 0.605, -0.014, 0.074, 0.044, GUN_STEEL, { wear: 1 });
      gunBox(m, 0.56, 0.592, -0.02, 0.08, 0.05, GUN_WORN, { wear: 1 });
      gunBox(m, 0.604, 0.612, 0.004, 0.056, 0.026, [0.02, 0.02, 0.03], { rim: 0 });
      gunBox(m, 0.57, 0.58, 0.08, 0.098, 0.004, GUN_PAINT, { rim: 0 });
      const w = part("wheel"); // four pistons that turn round the barrel
      for (const [y, z] of [[0.021, 0], [-0.021, 0], [0, 0.021], [0, -0.021]]) gunBox(w, 0.322, 0.54, y - 0.006, y + 0.006, [z - 0.006, z + 0.006], GUN_BRASS, { wear: 1 }); // prettier-ignore
      for (const x of [0.36, 0.5]) gunBox(w, x, x + 0.014, -0.027, 0.027, 0.027, GUN_DARK, { turn: [0.78, 0, 0] });
      const c = part("cell"); // the drum on its left side
      for (let i = 0; i < 4; i++) gunBox(c, 0.075, 0.185, -0.03, 0.03, 0.074, i % 2 ? [0.3, 0.28, 0.29] : [0.27, 0.255, 0.27], { turn: [(i * Math.PI) / 4, 0, 0], pivot: [0.13, 0, 0], wear: 1 }); // prettier-ignore
      for (let i = 0; i < 4; i++) gunBox(c, 0.068, 0.076, -0.02, 0.02, 0.05, GUN_PAINT, { turn: [(i * Math.PI) / 4, 0, 0], pivot: [0.07, 0, 0], wear: 1 }); // prettier-ignore
      gunBox(c, 0.06, 0.07, -0.014, 0.014, 0.014, GUN_BRASS);
      for (let i = 0; i < 8; i++) gunBox(c, 0.066, 0.0685, 0.056, 0.064, 0.004, GUN_LIT, { turn: [(i * Math.PI) / 4, 0, 0], pivot: [0.067, 0, 0], rim: 0 }); // prettier-ignore
      gunBox(part("gauge"), 0, 0.17, 0.0795, 0.0835, 0.0075, GUN_SHOWS); // a strip on top: what is left
      const l = part("lever");
      gunBox(l, -0.01, 0.004, -0.004, 0.004, [0, 0.03], GUN_WORN);
      gunBox(l, -0.012, 0.006, -0.008, 0.008, [0.03, 0.044], GUN_PAINT);
    },
    places: { wheel: [0, 0.03, 0], cell: [0, -0.012, -0.108], lever: [-0.06, 0.05, 0.034] },
    gauge: { at: [-0.11, 0, 0], long: true },
    reload: {
      time: 1.9,
      hand: [
        [0, { ...GUN_HOLDS.bar }],
        [0.14, { ...GUN_HOLDS.drum, p: [0.114, 0.033, -0.252] }],
        [0.2, { ...GUN_HOLDS.drum, p: [0.114, 0.007, -0.221] }],
        [0.4, { ...GUN_HOLDS.drum, p: [-0.05, -0.3, -0.33] }],
        [0.5, { ...GUN_HOLDS.drum, p: [-0.05, -0.34, -0.33] }],
        [0.68, { ...GUN_HOLDS.drum, p: [0.1, 0.007, -0.27] }],
        [0.75, { ...GUN_HOLDS.drum, p: [0.114, 0.007, -0.221] }],
        [0.92, { ...GUN_HOLDS.bar }],
        [1, { ...GUN_HOLDS.bar }],
      ],
      cell: { mid: [0.13, 0, 0], out: 0.21, grab: 0.21, on: 0.75, by: [0.06, 0.098, 0], held: true },
      tilt: [
        [0, 0, 0, 0],
        [0.14, 0.12, 0.12, 0.3],
        [0.22, 0.1, 0.16, 0.36],
        [0.68, 0.14, 0.14, 0.34],
        [0.75, 0.06, 0.22, 0.3],
        [0.9, 0.02, 0, 0],
        [1, 0, 0, 0],
      ],
      sounds: [
        [0.18, "drumOut"],
        [0.73, "drumIn"],
        [0.88, "blockShut"],
      ],
    },
  },
  // The Gate: two loading tubes behind a piece of a hatch. Its blast sweeps shots out of the air; the right button runs you in behind the plate
  gate: {
    name: "Gate",
    say: "Its blast sweeps shots away. Right button: a charge, and who you hit pays for the next load.",
    fire: 3.4,
    swap: 0.46,
    heavy: 1.5,
    noise: 30,
    drop: 0,
    sparks: 2,
    up: "gateShut",
    load: 2,
    gap: 0.34,
    hurt: 0.5,
    pellets: 9,
    spread: 0.105,
    far: 13,
    sweep: { far: 3.8, wide: 0.72 },
    kick: { back: 3.4, up: 4.6, cam: 0.03 },
    push: { air: 3.2, slide: 2.4, floor: 1.1 },
    sound: "gate",
    bore: 0.03,
    muzzle: [0.43, 0.03, 0],
    hold: { ready: [0.155, -0.2, 0.33], turn: [0, 0, 0], run: [0.13, -0.27, 0.27], runTurn: [0.45, -0.5, 0.2] },
    right: GUN_HOLDS.grip,
    left: GUN_HOLDS.under,
    trick: () => moveCharge(),
    build(part) {
      const m = part("body");
      gunBox(m, -0.034, 0.022, -0.1, 0.004, 0.0155, GUN_WRAP, { kind: "cloth", rim: 0, turn: [0, 0, -0.24], pivot: [0, 0, 0] }); // the grip
      for (let i = 0; i < 6; i++) gunBox(m, -0.036, 0.024, -0.096 + i * 0.0165, -0.0845 + i * 0.0165, 0.017, i % 2 ? [0.2, 0.25, 0.26] : [0.15, 0.19, 0.2], { kind: "cloth", rim: 0, turn: [0, 0, -0.24], pivot: [0, 0, 0] }); // prettier-ignore
      gunBox(m, -0.07, 0.085, 0, 0.056, 0.03, GUN_STEEL, { wear: 0.9 }); // the lock
      gunBox(m, -0.074, 0.06, 0.056, 0.066, 0.02, GUN_WORN, { wear: 1 });
      gunBox(m, -0.095, -0.07, 0.008, 0.05, 0.022, GUN_DARK);
      for (const s of [-1, 1])
        (gunBox(m, 0.074, 0.098, -0.02, 0.01, [s * 0.03, s * 0.038], GUN_BRASS, { wear: 1 }),
          gunBox(m, -0.05, 0.04, 0.014, 0.042, [s * 0.03, s * 0.0335], [0.24, 0.32, 0.32], { wear: 1 })); // its hinge, old green paint
      gunBox(m, 0.03, 0.076, -0.036, -0.03, 0.006, GUN_STEEL);
      gunBox(m, 0.072, 0.078, -0.033, 0, 0.006, GUN_STEEL);
      for (const z of [-0.006, 0.006])
        gunBox(m, 0.046 + z, 0.051 + z, -0.022, 0.002, [z - 0.002, z + 0.002], GUN_WORN, { turn: [0, 0, 0.25] });
      const t = part("tubes"); // (zero of these is the hinge, at [0.086, -0.006])
      for (const s of [-1, 1]) {
        const z = s * 0.024;
        gunBox(t, 0.004, 0.34, 0.012, 0.056, [z - 0.019, z + 0.019], GUN_STEEL, { wear: 1 });
        gunBox(t, 0.004, 0.34, 0.018, 0.05, [z - 0.0225, z + 0.0225], GUN_STEEL, { wear: 1 });
        gunBox(t, 0.002, 0.01, 0.018, 0.05, [z - 0.015, z + 0.015], [0.02, 0.02, 0.03], { rim: 0 });
        gunBox(t, 0.3405, 0.3485, 0.016, 0.052, [z - 0.017, z + 0.017], [0.02, 0.02, 0.03], { rim: 0 });
      }
      gunBox(t, 0.07, 0.24, -0.02, 0.014, 0.028, [0.27, 0.19, 0.14], { kind: "cloth", rim: 0 }); // where the left hand holds
      for (let i = 0; i < 8; i++)
        gunBox(t, 0.076 + i * 0.02, 0.09 + i * 0.02, -0.022, 0.015, 0.0295, i % 2 ? [0.2, 0.25, 0.26] : [0.16, 0.2, 0.21], {
          kind: "cloth",
          rim: 0,
        });
      gunBox(t, 0.02, 0.33, 0.056, 0.062, 0.006, GUN_WORN);
      for (const x of [0.05, 0.262]) gunBox(t, x, x + 0.016, 0.006, 0.064, 0.05, GUN_BRASS, { wear: 1 });
      // the piece of hatch at its front: a thick frame with cut corners, a yellow edge, bolts
      for (const s of [-1, 1]) {
        gunBox(t, 0.3, 0.322, -0.018, 0.088, [s * 0.048, s * 0.074], [0.33, 0.32, 0.36], { wear: 1 });
        gunBox(t, 0.296, 0.304, 0, 0.07, [s * 0.054, s * 0.068], GUN_PAINT, { wear: 1 });
        for (const y of [-0.01, 0.074]) gunBox(t, 0.294, 0.302, y, y + 0.008, [s * 0.057, s * 0.065], GUN_BRASS);
      }
      gunBox(t, 0.3, 0.322, 0.064, 0.1, 0.058, [0.33, 0.32, 0.36], { wear: 1 });
      gunBox(t, 0.3, 0.322, -0.032, 0.006, 0.058, [0.33, 0.32, 0.36], { wear: 1 });
      gunBox(t, 0.31, 0.318, 0.1, 0.114, 0.0035, GUN_PAINT, { rim: 0 });
      const c = part("cell"); // two loads: short tins with a brass foot
      for (const s of [-1, 1]) (gunBox(c, 0.092, 0.15, 0.012, 0.044, [s * 0.024 - 0.0145, s * 0.024 + 0.0145], [0.46, 0.2, 0.12], { wear: 0.6 }), gunBox(c, 0.084, 0.094, 0.01, 0.046, [s * 0.024 - 0.0165, s * 0.024 + 0.0165], GUN_BRASS)); // prettier-ignore
      for (const n of [0, 1])
        gunBox(part("shot" + n), -0.052, -0.034, 0.066, 0.0695, [n ? 0.004 : -0.014, n ? 0.014 : -0.004], GUN_LIT, {
          glow: 0.42,
        }); // a light for each load
    },
    places: { tubes: [0.086, -0.006, 0] },
    hinge: [
      [0, 0],
      [0.1, 0],
      [0.2, 0.62],
      [0.72, 0.62],
      [0.82, 0],
      [1, 0],
    ], // how far the tubes hang down while it is loaded
    reload: {
      time: 1.35,
      hand: [
        [0, { ...GUN_HOLDS.under }],
        [0.18, { ...GUN_HOLDS.under, p: [0.2, -0.14, -0.1] }],
        [0.36, { p: [-0.1, -0.33, -0.12], x: [0.8, 0.3, 0.2], y: [0.1, -0.5, -0.8], curl: [[0.9, 1.1], [0.95, 1.1], [1, 1.1], [1, 1.1]], thumb: [0.1, 0.5] }], // prettier-ignore
        [0.55, { p: [-0.045, 0.045, -0.085], x: [0.85, -0.1, 0.5], y: [-0.2, 0.75, -0.6], curl: [[0.55, 0.8], [0.6, 0.8], [0.7, 0.9], [0.8, 0.9]], thumb: [0.35, 0.6] }], // prettier-ignore
        [0.66, { p: [-0.005, 0.03, -0.085], x: [0.85, -0.2, 0.5], y: [-0.2, 0.75, -0.6], curl: [[0.55, 0.8], [0.6, 0.8], [0.7, 0.9], [0.8, 0.9]], thumb: [0.35, 0.6] }], // prettier-ignore
        [0.76, { ...GUN_HOLDS.under, p: [0.2, -0.12, -0.1] }],
        [0.84, { ...GUN_HOLDS.under }],
        [1, { ...GUN_HOLDS.under }],
      ],
      cell: { mid: [0.117, 0.028, 0], out: 0.2, grab: 0.36, on: 0.66, by: [0.11, 0.03, 0.03] },
      tilt: [
        [0, 0, 0, 0],
        [0.18, 0.28, 0.1, 0.12],
        [0.66, 0.3, 0.14, 0.16],
        [0.82, 0.06, 0, 0],
        [0.88, -0.05, 0, 0],
        [1, 0, 0, 0],
      ],
      sounds: [
        [0.12, "gateOpen"],
        [0.64, "cellIn"],
        [0.81, "gateShut"],
      ],
    },
  },
  // The Needle: it once shot safety lines across docks. One needle, one shot. Hold your breath and the world holds its own
  needle: {
    name: "Needle",
    say: "One shot, through all in its way. Through a head, or through two at once, and it comes back to you. Right button: hold your breath, and time slows.",
    fire: 1.5,
    swap: 0.5,
    heavy: 1.35,
    noise: 13,
    drop: -1,
    sparks: 5,
    up: "cellIn",
    load: 1,
    gap: 0.16,
    hurt: 5,
    through: true, // goes through everyone in its line, and through plates
    kick: { back: 2.6, up: 2.6, cam: 0.018 },
    sound: "needle",
    bore: 0.046,
    muzzle: [0.67, 0.046, 0],
    hold: {
      ready: [0.15, -0.185, 0.27],
      turn: [0, 0, 0],
      run: [0.13, -0.27, 0.2],
      runTurn: [0.4, -0.6, 0.15],
      aim: [0, -0.0935, 0.27],
    },
    right: GUN_HOLDS.grip,
    left: { ...GUN_HOLDS.under, carved: "underN", p: [0.18, -0.026, -0.034] },
    trick: () => breathHold(true),
    build(part) {
      const m = part("body");
      gunBox(m, -0.03, 0.018, -0.1, 0.004, 0.0145, GUN_WRAP, { kind: "cloth", rim: 0, turn: [0, 0, -0.2], pivot: [0, 0, 0] });
      for (let i = 0; i < 6; i++) gunBox(m, -0.032, 0.02, -0.096 + i * 0.0165, -0.0845 + i * 0.0165, 0.016, i % 2 ? [0.36, 0.33, 0.28] : [0.27, 0.25, 0.215], { kind: "cloth", rim: 0, turn: [0, 0, -0.2], pivot: [0, 0, 0] }); // prettier-ignore
      gunBox(m, -0.12, 0.17, 0.002, 0.034, 0.018, GUN_STEEL, { wear: 0.9 });
      gunBox(m, -0.15, -0.12, -0.012, 0.04, 0.015, GUN_DARK);
      gunBox(m, 0.028, 0.072, -0.034, -0.029, 0.005, GUN_STEEL);
      gunBox(m, 0.068, 0.074, -0.032, 0.002, 0.005, GUN_STEEL);
      gunBox(m, 0.044, 0.049, -0.02, 0.002, 0.003, GUN_WORN, { turn: [0, 0, 0.25] });
      for (const s of [-1, 1]) gunBox(m, -0.11, 0.66, 0.034, 0.05, [s * 0.007, s * 0.0135], GUN_WORN, { wear: 1 }); // two long rails with the needle's bed between
      gunBox(m, -0.11, 0.66, 0.03, 0.036, 0.0125, GUN_DARK);
      gunBox(m, 0.16, 0.36, 0.008, 0.03, 0.0145, [0.27, 0.19, 0.14], { kind: "cloth", rim: 0 });
      for (let i = 0; i < 9; i++)
        gunBox(m, 0.166 + i * 0.021, 0.18 + i * 0.021, 0.0065, 0.031, 0.016, i % 2 ? [0.36, 0.33, 0.28] : [0.28, 0.26, 0.22], {
          kind: "cloth",
          rim: 0,
        });
      // four coils that throw it, each a little smaller
      for (let i = 0; i < 4; i++) {
        const x = 0.4 + i * 0.066,
          w = 0.027 - i * 0.002;
        gunBox(m, x, x + 0.034, 0.044 - w, 0.044 + w, w * 0.72, [0.46, 0.24, 0.13], { wear: 1 });
        gunBox(m, x, x + 0.034, 0.044 - w * 0.72, 0.044 + w * 0.72, w, [0.46, 0.24, 0.13], { wear: 1 });
        for (const e of [x - 0.004, x + 0.034]) gunBox(m, e, e + 0.004, 0.044 - w - 0.003, 0.044 + w + 0.003, w * 0.8, GUN_STEEL);
      }
      gunBox(m, 0.655, 0.672, 0.026, 0.064, 0.017, GUN_STEEL, { wear: 1 });
      // a spool of line under it, left over from its old work
      for (let i = 0; i < 3; i++) gunBox(m, 0.09, 0.14, -0.032, 0.004, [-0.018, 0.018], [0.42, 0.36, 0.27], { kind: "cloth", rim: 0, turn: [0, 0, (i * Math.PI) / 6], pivot: [0.115, -0.014, 0] }); // prettier-ignore
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) gunBox(m, 0.092, 0.138, -0.037, 0.009, [s * 0.018, s * 0.022], GUN_PAINT, { wear: 1, turn: [0, 0, (i * Math.PI) / 6], pivot: [0.115, -0.014, 0] }); // prettier-ignore
      // a ring to look through, and a pin at the front
      for (const s of [-1, 1]) gunBox(m, -0.02, -0.014, 0.05, 0.109, [s * 0.014, s * 0.0158], GUN_DARK);
      for (const y of [0.05, 0.1075]) gunBox(m, -0.02, -0.014, y, y + 0.0018 + (y < 0.06) * 0.0085, 0.0158, GUN_DARK);
      gunBox(m, 0.6, 0.606, 0.064, 0.086, 0.0022, GUN_DARK);
      gunBox(m, 0.6, 0.606, 0.086, 0.092, 0.0016, GUN_LIT, { glow: 0.25 });
      const c = part("cell"); // the needle: as long as a forearm
      gunBox(c, -0.09, 0.24, 0.042, 0.05, 0.004, [0.62, 0.6, 0.6], { wear: 0.3 });
      gunBox(c, 0.24, 0.27, 0.0435, 0.0485, 0.0025, [0.7, 0.68, 0.66], { wear: 0.2 });
      for (const s of [-1, 1]) gunBox(c, -0.09, -0.04, 0.045, 0.047, [s * 0.004, s * 0.0125], [0.5, 0.25, 0.12]);
      gunBox(part("gauge"), 0, 0.24, 0.0265, 0.0305, 0.0135, GUN_SHOWS); // lights along it when it is ready
    },
    gauge: { at: [0.39, -0.01, 0], long: true },
    reload: {
      time: 1.35,
      hand: [
        [0, { ...GUN_HOLDS.under, p: [0.18, -0.026, -0.034] }],
        [0.24, { p: [-0.1, -0.3, -0.12], x: [0.8, 0.3, 0.2], y: [0.1, -0.5, -0.8], curl: [[0.9, 1.1], [0.95, 1.1], [1, 1.1], [1, 1.1]], thumb: [0.1, 0.5] }], // prettier-ignore
        [0.5, { p: [-0.13, 0.075, -0.075], x: [0.85, -0.1, 0.5], y: [-0.2, 0.75, -0.6], curl: [[0.65, 0.9], [0.7, 0.9], [0.8, 1], [0.9, 1]], thumb: [0.35, 0.7] }], // prettier-ignore
        [0.72, { p: [-0.02, 0.055, -0.075], x: [0.85, -0.1, 0.5], y: [-0.2, 0.75, -0.6], curl: [[0.65, 0.9], [0.7, 0.9], [0.8, 1], [0.9, 1]], thumb: [0.35, 0.7] }], // prettier-ignore
        [1, { ...GUN_HOLDS.under, p: [0.18, -0.026, -0.034] }],
      ],
      cell: { mid: [0.05, 0.046, 0], out: 0, grab: 0.24, on: 0.72, by: [0.1, 0.03, 0.03] },
      tilt: [
        [0, 0, 0, 0],
        [0.24, 0.12, 0.1, 0.1],
        [0.72, 0.1, 0.12, 0.14],
        [0.8, -0.02, 0, 0.02],
        [1, 0, 0, 0],
      ],
      sounds: [
        [0.46, "needleIn"],
        [0.72, "blockShut"],
      ],
    },
  },
};
const GUN_DOWN = 0.12; // seconds it takes to lower the one before you take the next
const GUN = {
  belt: [null, null], have: [], arm: null, bag: null, // (what you wear: before the first fight nobody has asked yet, and things that lie about do)
  id: null, next: null, kits: {}, load: {}, state: "ready", t: 0, rest: 0, wheel: 0, spin: 0, firing: false, up: 0, out: false, told: 0,
  aim: 0, back: 0, backV: 0, rise: 0, riseV: 0, roll: 0, rollV: 0, cam: 0, swayX: 0, swayY: 0, yaw: 0, pitch: 0, run: 0, tuck: 0, slide: 0, flash: 0,
  G: frameKept(), muz: v3(), hands: { 1: null, "-1": null }, light: null, blast: 0,
}; // prettier-ignore
const gunNow = () => GUNS[GUN.id];
const FX = { tracers: [], sparks: [], drops: [], ti: 0, si: 0 };

// ---- building ----
// one gun's movers: they hang in front of your eyes
function gunBuild(id, room) {
  const parts = {};
  GUNS[id].build(name => {
    const m = new Mover("gun:" + id + ":" + name, room, [0, 0, 0]);
    Object.assign(m, { eye: true, hidden: true, mat: matMove(0, -9, 0), frame: frameKept() });
    return (parts[name] = m);
  });
  return parts;
}
// a gun's movers for your hands, built when you first take it in this place
function gunKit(id) {
  if (GUN.kits[id]) return GUN.kits[id];
  const kit = (GUN.kits[id] = gunBuild(id, PLACE.rooms[0]));
  PLACE.movers.push(...Object.values(kit));
  return kit;
}
// what the fight needs in a place while it is made: sparks, lines of light, the lamp at the muzzle
function gunsReady(P) {
  const room = P.rooms[0];
  GUN.kits = {};
  armsReady(P);
  const add = (list, n, fill, extra) => {
    list.length = 0;
    for (let i = 0; i < n; i++) {
      const m = new Mover("fx", room, [0, -9, 0]);
      fill(m, i);
      Object.assign(m, { fx: true, hidden: true, mat: matMove(0, -9, 0) });
      list.push({ m, t: 0, life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ...extra });
      P.movers.push(m);
    }
  };
  const lit = { glow: 1, solid: false, lampless: true, noShadow: true };
  add(FX.tracers, 10, m => m.box(0, -0.006, -0.006, 1, 0.006, 0.006, [1, 0.78, 0.46], lit));
  add(FX.sparks, 40, (m, i) => m.box(-0.011, -0.011, -0.011, 0.011, 0.011, 0.011, i % 3 ? [1, 0.6, 0.25] : [1, 0.86, 0.6], lit));
  // empty cells and drums that fall
  add(FX.drops, 4, (m, i) => {
    if (i < 3) (gunBox(m, -0.04, 0.04, -0.0125, 0.0125, 0.017, [0.33, 0.3, 0.29]), gunBox(m, -0.045, -0.034, -0.0145, 0.0145, 0.02, GUN_BRASS));
    else for (let k = 0; k < 4; k++) gunBox(m, -0.03, 0.03, -0.055, 0.055, 0.074, [0.3, 0.28, 0.29], { turn: [0, (k * Math.PI) / 4, 0], pivot: [0, 0, 0], wear: 1 }); // prettier-ignore
  });
  // one lamp for the fire of your gun. It is built huge, so that every corner of the room keeps a place for it, and cut to size in gunsOpen
  GUN.light = room.lamp((room.bounds[0] + room.bounds[2]) / 2, 1.5, (room.bounds[1] + room.bounds[3]) / 2, { reach: 60, power: 60, cone: 150, c: [1, 0.66, 0.36], pure: true, fill: 0.3, on: 0, bare: true, dir: [1, 0, 0] }); // prettier-ignore
}
function gunsOpen() {
  if (!FIGHT.on) return void (GUN.id = null);
  armsOpen(); // (what you carry: 43)
  Object.assign(GUN, {
    id: GUN.belt[0] || GUN.belt[1] || GUN.arm || GUN.bag || null,
    aim: 0,
    held: false,
    next: null,
    state: "ready",
    t: 0,
    rest: 0,
    up: 0,
    firing: false,
    flash: 0,
    blast: 0,
    wheel: 0,
    tale: false,
  });
  for (const id in GUNS) GUN.load[id] = GUNS[id].slot === "throw" && !GUN.have.includes(id) ? 0 : GUNS[id].load;
  if (GUN.have.includes("echo")) GUN.load.echo = 2; // (it is not born with shots in it)
  if (GUN.id) gunKit(GUN.id);
  Object.assign(GUN.light, { reach: 9, power: 15, on: 0 });
}
// ---- what you ask of a gun ----
function fightMouse(button, down) {
  if (!FIGHT.on || !GUN.id) return false;
  if (FIGHT.down) return (down && FIGHT.down > 1.2 && fightAgain(), true);
  if (button === 0) {
    GUN.firing = down;
    if (down) GUN.asked = 0.22; // (a press a little too early still counts)
  } else if (button === 2) down ? gunTrick() : (breathHold(false), gunNow().untrick && gunNow().untrick());
  return true;
}
function gunKey(code) {
  if (code === "KeyR") return (askHand("load"), true); // (66b: pressed while you take a gun, it still counts)
  const n = "1234".indexOf(code.slice(5));
  if (code.startsWith("Digit") && n >= 0) return (askHand(armsSlot(n)), true); // (1, 2 your two guns, 3 the hand weapon, 4 what you throw, again: the next of those)
  return false;
}
// the next of the guns you have
function gunNext() {
  const L = [...GUN.belt, GUN.arm, GUN.bag].filter(id => id && GUN.have.includes(id));
  if (L.length) askHand(L[(L.indexOf(askGun()) + 1) % L.length]);
}
function gunTake(id) {
  if (!GUNS[id] || id === GUN.id || GUN.state === "swap" || !GUN.have.includes(id)) return;
  if (GRAB.f && GUNS[id].left !== GUN_HOLDS.cup && GUNS[id].left) return; // (one hand is busy)
  breathHold(false);
  armsBelt(id);
  gunKit(id);
  GUN.last = GUN.id;
  GUN.next = id;
  GUN.state = "swap";
  GUN.t = 0;
  GUN.firing = false;
  sfx("cloth", null, 0.7);
}
function gunReload() {
  const g = gunNow();
  if (!g || !g.reload || GUN.state !== "ready" || GUN.load[GUN.id] >= g.load || GRAB.f) return;
  if (g.slot === "throw" && !(ARMS.stock[GUN.id] > 0)) return void gunTake(GUN.belt[0] || GUN.belt[1] || GUN.arm); // (none left: back to your gun)
  GUN.state = "reload";
  GUN.t = 0;
  GUN.told = 0;
  GUN.dropped = GUN.filled = false;
}
// the right button: what only this gun can do
function gunTrick() {
  const g = gunNow();
  if (!g || FIGHT.down) return;
  if (GRAB.f) return grabThrow();
  if (GUN.state !== "swap" && g.trick) g.trick();
}
// the Needle's own: hold your breath, and time slows as long as you have any
function breathHold(on) {
  if (on && (GUN.id !== "needle" || FIGHT.breath < 0.6)) return void sfx("noBreath", null, 0.5);
  if (on && !GUN.held) sfx("breathIn", null, 0.8);
  if (!on && GUN.held) sfx("breathOut", null, 0.6);
  GUN.held = PACES.hold = on;
}
// the way you look: from your eyes; written into AIMD
const AIMD = v3(),
  EYEP = v3();
function gunAim() {
  const b = BODY,
    c = Math.cos(b.pitch);
  vset(AIMD, Math.cos(b.yaw) * c, Math.sin(b.pitch), Math.sin(b.yaw) * c);
  vset(EYEP, b.x, b.y + b.lift + lerp(WALK.eye, WALK.eyeLow, smooth(b.low)) + MOVE.dip, b.z);
  peekEye(EYEP);
  return AIMD;
}
const SHOT = v3(),
  HITP = v3(),
  THROUGH = [];
function gunFire(g) {
  const id = GUN.id,
    n = g.pellets || 1;
  if (!g.free) GUN.load[id]--;
  GUN.rest = g.gap;
  FIGHT.stats.shots++;
  gunAim();
  let hits = 0;
  THROUGH.length = 0;
  if (g.shoot)
    hits = g.shoot(g) || 0; // (43: a gun with a way of its own)
  else
    for (let i = 0; i < n; i++) {
      const s =
          (gunSteady() ? 0.2 : 1) *
          (g.spread || 0) *
          (g.sight ? lerp(1, g.scope ? 0.01 : 0.16, GUN.aim) : 1) *
          (n > 1 ? Math.sqrt((i + Math.random()) / n) : 0.5 + Math.random() * 0.5),
        a = n > 1 ? i * 2.4 : Math.random() * 6.283;
      vcopy(SHOT, AIMD);
      if (s) {
        const c = Math.cos(BODY.yaw),
          q = Math.sin(BODY.yaw);
        SHOT[0] += -q * Math.cos(a) * s;
        SHOT[1] += Math.sin(a) * s;
        SHOT[2] += c * Math.cos(a) * s;
        vunit(SHOT);
      }
      hits += gunLine(g, i);
    }
  if (hits) gunHits(id, hits);
  if (g.sweep) (foesSweep(EYEP, AIMD, g.sweep.far, g.sweep.wide), (GUN.wall = 0.3));
  if (g.through && GUN.held) shotsTurn(EYEP, AIMD);
  gunKick(g.kick, g.sight ? 1 - 0.35 * GUN.aim : 1);
  if (g.climb) gunClimb(g);
  if (!g.dark) gunLight(n > 1 ? 1.7 : 1);
  if (g.push) {
    const k = !BODY.ground ? g.push.air : MOVE.kind === "slide" ? g.push.slide : g.push.floor;
    if (MOVE.kind === "slide") MOVE.go = clamp(MOVE.go - (AIMD[0] * MOVE.dx + AIMD[2] * MOVE.dz) * k * 1.6, 0, 7.5);
    else if (MOVE.kind !== "charge" && !gunSteady()) moveShove(-AIMD[0] * k, BODY.ground ? 0 : -AIMD[1] * k * 1.35, -AIMD[2] * k);
  }
  if (g.sound) sfx(g.sound, null, 1);
  if (g.noise) foesHear(BODY.x, BODY.z, g.noise);
}
// one line of a shot along SHOT: whoever is first in it, or all of them (`through`). Says how many it met
function gunLine(g, i) {
  const wall = useRay(EYEP, SHOT, g.far || 40);
  let hits = 0,
    hit = foesRay(EYEP, SHOT, wall, THROUGH);
  vadd(HITP, EYEP, SHOT, hit && !g.through ? hit.d : wall);
  if (!g.plain) i % 3 || fxTracer(GUN.muz, HITP);
  // (lead is not a ray of light: a short thin streak, and not with every round)
  else if (g.pellets ? i % 3 === 0 : FIGHT.stats.shots % 3 === 0 || g.hurt > 2)
    Object.assign(fxTracer(GUN.muz, HITP), { v: 230, w: 0.35, l: 0.9 });
  if (!hit && wall < (g.far || 40) - 0.5)
    (fxSparks(HITP, SHOT, g.sparks), i % 2 || impactWall(HITP, SHOT, Math.min(1.6, 0.7 + g.hurt * 0.2)));
  while (hit) {
    const f = hit.foe;
    vadd(HITP, EYEP, SHOT, hit.d);
    foeHurt(f, g.hurt * (hit.head ? 2 : 1), SHOT, HITP, hit.head, g.through);
    if (g.pellets && hit.d < 3.4 && skill("skittle")) foeBall(f, SHOT);
    if (i % 3 === 0) fxSparks(HITP, SHOT, 3);
    hits++;
    if (GUN.id === "needle" && f.dead && (hit.head || hits > 1)) GUN.back1 = true; // (a head, or two in one line, gives the needle back)
    if (!g.through) break;
    THROUGH.push(f);
    hit = foesRay(EYEP, SHOT, wall, THROUGH);
  }
  return hits;
}
// what a hit gives you, by gun
function gunHits(id, hits) {
  FIGHT.mark = 1;
  if (GUNS[id].hits) GUNS[id].hits(hits);
  if (id === "tack") {
    // the Runner's gift: a hit is your next dodge
    FIGHT.breath = Math.min(FIGHT.most, FIGHT.breath + 1);
    MOVE.airLeft = airMost();
    MOVE.rest = 0;
    if (FIGHT.t - (MOVE.last ?? -9) < 1.2) lean("dodge.close");
  } else if (id === "gate" && MOVE.kind === "charge") lean("run.into");
  else if (id === "needle" && GUN.held) lean("shoot.far", hits);
  if (GUN.back1) ((GUN.back1 = false), (GUN.load.needle = 1), sfx("needleIn", null, 0.8));
}
// all the pressure at once: what is in front goes away, and so do you
function gunBlast(g) {
  const B = g.blast;
  if (GUN.blast > 0 || GUN.state !== "ready" || GUN.load[GUN.id] < B.cost) return void sfx("noBreath", null, 0.6);
  GUN.load[GUN.id] -= B.cost;
  GUN.blast = B.rest;
  GUN.rest = 0.3;
  gunAim();
  moveShove(-AIMD[0] * B.you, Math.max(2.4, -AIMD[1] * B.you * 0.95), -AIMD[2] * B.you);
  MOVE.kind = "";
  MOVE.airLeft = airMost();
  if (foesBlown(EYEP, AIMD, B.far, B.wide)) lean("run.heavy");
  gunKick(g.kick, 5);
  gunLight(1.7);
  for (let i = 0; i < 10; i++) fxSpark(GUN.muz[0], GUN.muz[1], GUN.muz[2], AIMD[0] * 9, AIMD[1] * 9, AIMD[2] * 9, 5, 0.35);
  sfx("blast", null, 1);
}
function gunKick(k, n) {
  GUN.backV += k.back * n;
  GUN.riseV += k.up * n;
  GUN.rollV += (Math.random() - 0.5) * k.up * 1.6 * n;
  feelPunch(k.cam * n); // (your eyes: 67)
}
// the fire at the muzzle lights the room, and throws one true shadow
function gunLight(k) {
  const l = GUN.light;
  GUN.flash = gunNow() && gunNow().dark ? 0.29 : 1;
  if (GUN.flash === 1) muzzleFire(k); // (67)
  l.on = k;
  for (let i = 0; i < 3; i++) ((l.at[i] = GUN.muz[i] + AIMD[i] * 0.12), (l.dir[i] = AIMD[i]));
  l.mat = lampMat(l);
  l.stale = true;
}
// ---- sparks and lines of light ----
function fxTracer(a, b) {
  const f = FX.tracers[(FX.ti = (FX.ti + 1) % FX.tracers.length)],
    d = vdist(a, b) || 1e-3;
  f.x = a[0];
  f.y = a[1];
  f.z = a[2];
  f.vx = (b[0] - a[0]) / d;
  f.vy = (b[1] - a[1]) / d;
  f.vz = (b[2] - a[2]) / d;
  f.life = d;
  f.t = 0.3;
  f.v = 0;
  f.w = 1;
  f.l = 2.4;
  return f;
}
function fxSpark(x, y, z, vx, vy, vz, wild, life) {
  const f = FX.sparks[(FX.si = (FX.si + 1) % FX.sparks.length)];
  f.x = x;
  f.y = y;
  f.z = z;
  f.vx = vx + (Math.random() - 0.5) * wild;
  f.vy = vy + (Math.random() - 0.3) * wild;
  f.vz = vz + (Math.random() - 0.5) * wild;
  f.t = f.life = life * (0.6 + Math.random() * 0.6);
}
function fxSparks(p, d, n) {
  for (let i = 0; i < n; i++)
    fxSpark(p[0] - d[0] * 0.03, p[1] - d[1] * 0.03, p[2] - d[2] * 0.03, -d[0] * 1.6, 0.8, -d[2] * 1.6, 3.4, 0.3);
}
function fxTick(dt) {
  for (let fI = 0, fL = FX.tracers; fI < fL.length; fI++) {
    const f = fL[fI];
    if (f.m.hidden && !f.life) continue;
    if (f.t < 0) {
      f.t += dt * (f.v || 160); // (it starts later: after the lines before it)
      continue;
    }
    // a line 2 m long that runs from the gun to what it hits
    const a = Math.max(0, f.t - (f.l || 2.4)),
      b = Math.min(f.life, f.t);
    if (!f.life || a >= f.life) ((f.life = 0), (f.m.hidden = true));
    else {
      const M = f.m.mat,
        l = b - a,
        h = Math.sqrt(f.vx * f.vx + f.vz * f.vz) || 1e-6;
      M[0] = f.vx * l;
      M[1] = f.vy * l;
      M[2] = f.vz * l; // prettier-ignore
      const w = f.w || 1;
      M[8] = (-f.vz / h) * w;
      M[9] = 0;
      M[10] = (f.vx / h) * w; // prettier-ignore
      M[4] = ((-f.vx * f.vy) / h) * w;
      M[5] = h * w;
      M[6] = ((-f.vz * f.vy) / h) * w; // prettier-ignore
      M[12] = f.m.at[0] = f.x + f.vx * a;
      M[13] = f.m.at[1] = f.y + f.vy * a;
      M[14] = f.m.at[2] = f.z + f.vz * a;
      f.m.hidden = false;
      f.t += dt * (f.v || 160);
    }
  }
  for (let fI = 0, fL = FX.sparks; fI < fL.length; fI++) {
    const f = fL[fI];
    if (f.t <= 0) {
      if (!f.m.hidden) f.m.hidden = true;
      continue;
    }
    f.t -= dt;
    f.vy -= 9 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.z += f.vz * dt;
    if (f.y < 0.012 && f.vy < 0 && f.y > -0.3) ((f.y = 0.012), (f.vy *= -0.4), (f.vx *= 0.7), (f.vz *= 0.7));
    const E = CAM.eye;
    fxPut(f, (0.35 + 0.65 * clamp(f.t / f.life, 0, 1)) * clamp(len3(f.x - E[0], f.y - E[1], f.z - E[2]) * 0.8 - 0.12, 0.02, 1)); // (small where it flies past your eye)
    f.m.hidden = false;
  }
  for (let fI = 0, fL = FX.drops; fI < fL.length; fI++) {
    const f = fL[fI];
    if (f.t <= 0) continue;
    if ((f.t -= dt) <= 0) f.m.hidden = true;
    if (f.still) continue;
    f.vy -= 9.8 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.z += f.vz * dt;
    f.spin += f.spinV * dt;
    const low = f.flat || 0.014;
    if (f.y < low && f.vy < 0 && f.y > -0.3) {
      if (f.vy < -0.8) sfx("cellFall", [f.x, f.y, f.z], 0.7);
      f.y = low;
      f.vy *= -0.32;
      f.vx *= 0.5;
      f.vz *= 0.5;
      f.spinV *= 0.35;
      if (Math.abs(f.vy) < 0.35) ((f.still = true), (f.spin = 0));
    }
    const M = f.m.mat,
      c = Math.cos(f.spin),
      s = Math.sin(f.spin),
      p = Math.cos(f.turn),
      q = Math.sin(f.turn);
    M[0] = p * c;
    M[1] = s;
    M[2] = q * c;
    M[4] = -p * s;
    M[5] = c;
    M[6] = -q * s;
    M[8] = -q;
    M[9] = 0;
    M[10] = p; // prettier-ignore
    M[12] = f.m.at[0] = f.x;
    M[13] = f.m.at[1] = f.y;
    M[14] = f.m.at[2] = f.z;
    f.m.hidden = false;
  }
}
function fxPut(f, k) {
  const M = f.m.mat;
  M[0] = M[5] = M[10] = k;
  M[12] = f.m.at[0] = f.x;
  M[13] = f.m.at[1] = f.y;
  M[14] = f.m.at[2] = f.z;
}
// an empty cell falls out of the gun
function gunDrop() {
  const g = gunNow(),
    M = g.reload.cell.mid;
  if (g.drop < 0) return;
  const n = g.drop || (FX.di = ((FX.di || 0) + 1) % 3),
    f = FX.drops[n],
    c = GUN.kits[GUN.id].cell.frame,
    q = handPut(c, M[0], M[1], M[2]);
  Object.assign(f, { x: q[0], y: q[1], z: q[2], vx: BODY.vx * 0.6 - Math.sin(BODY.yaw) * -0.5, vy: -0.5, vz: BODY.vz * 0.6 - Math.cos(BODY.yaw) * 0.5, t: 12, still: false, spin: 1.4, spinV: 5, turn: BODY.yaw, flat: n === 3 ? 0.056 : 0.014 }); // prettier-ignore
}
// ---- the clock ----
// `mine`: your own time
function gunsTick(dt, mine) {
  const g = gunNow(),
    G = GUN;
  fxTick(dt);
  armsTick(dt, mine);
  G.light.on = G.flash > 0.35 ? G.light.on * Math.exp(-mine * 14) : 0;
  G.flash = Math.max(0, G.flash - mine * 13);
  // (your first gun, out of empty hands)
  if (!g && G.state === "swap" && G.next) ((G.id = G.next), (G.next = null), (G.up = 0), sfx(GUNS[G.id].up, null, 0.5), armsSaid(G.id));
  if (!g) return;
  G.rest = Math.max(0, G.rest - mine);
  G.blast = Math.max(0, G.blast - mine);
  G.asked = Math.max(0, (G.asked || 0) - mine);
  if (G.state === "swap") {
    G.t += mine;
    if (G.next && G.t > GUN_DOWN) ((G.id = G.next), (G.next = null), (G.up = 0), sfx(GUNS[G.id].up, null, 0.5), armsSaid(G.id));
    if (!G.next && G.t > GUNS[G.id].swap * 0.75) G.state = "ready";
  } else if (G.state === "reload") {
    const R = g.reload;
    G.t += (mine / R.time) * loadPace();
    while (G.told < R.sounds.length && G.t >= R.sounds[G.told][0]) sfx(R.sounds[G.told++][1], null, 0.9);
    if (R.cell && !G.dropped && !g.each && G.t >= R.cell.out + (R.cell.held ? 0.2 : 0))
      ((G.dropped = true), poolOpen(), gunDrop(), poolShut());
    if (G.t >= (R.cell || R).on && !G.filled) {
      G.filled = true;
      if (g.slot === "throw") ARMS.stock[G.id]--;
      // (thrown things have a stock of their own; the rest comes out of your pockets: 69c)
      const has = G.load[G.id],
        most = g.each ? has + 1 : Math.max(has, g.refill || g.load);
      G.load[G.id] = has + ammoDraw(G.id, most - has);
    }
    if (G.t >= 1) {
      // (one by one: the next, until it is full or you want to shoot)
      if (g.each && G.load[G.id] < g.load && ammoLeft(G.id) > 0 && !G.firing && !(G.asked > 0)) ((G.t = g.each), (G.told = 0), (G.filled = false));
      else ((G.state = "ready"), (G.t = 0), g.slip && ((G.rest = Math.max(G.rest, g.gap * 0.95)), (PLAIN.pump = 0.2)));
    }
  }
  G.up = clamp(G.up + (TALK.on && !FOES.list.some(f => f.awake && !f.dead) ? -mine / 0.4 : mine / 0.2), 0, 1); // (down while you talk with somebody)
  if (g.tick) g.tick(g, mine, dt);
  const can = G.state === "ready" && G.rest <= 0 && !FIGHT.down && !ACT;
  if (g.own) {
    // (it does its own shooting in its tick)
  } else if (g.auto) {
    G.spin = clamp(G.spin + (G.firing && G.state === "ready" && G.load[G.id] > 0 ? mine / g.auto : -mine * 1.6), 0, 1);
    G.wheel += G.spin * G.spin * mine * 22;
    if (G.firing && !G.whine && !g.quiet && G.spin < 0.3) ((G.whine = true), sfx("whine", null, 0.8));
    if (!G.firing) G.whine = false;
    if (can && G.firing && G.spin >= 1 && G.load[G.id] > 0) gunFire(g);
  } else if (can && G.asked > 0 && G.load[G.id] > 0) ((G.asked = 0), gunFire(g));
  if (can && G.load[G.id] <= 0 && g.reload && (G.firing || G.asked > 0)) (ammoLeft(G.id) > 0 && sfx("noBreath", null, 0.4), gunReload());
  if (g.load === 1 && can && G.load[G.id] <= 0 && ammoLeft(G.id) > 0) gunReload();
  if (G.held && ((FIGHT.breath -= mine * 0.95), (FIGHT.calm = MOVE_SET.breath.wait), FIGHT.breath <= 0))
    ((FIGHT.breath = 0), breathHold(false));
  if (!g.sight || FIGHT.down) G.ads = false;
  if (G.wall > 0 && g.sweep) ((G.wall -= mine), gunAim(), foesSweep(EYEP, AIMD, g.sweep.far, g.sweep.wide)); // (rounds that come after it meet it too)
  G.aim += ((G.held || (G.ads && G.state === "ready") ? 1 : 0) - G.aim) * (1 - Math.exp(-21 * mine));
  // springs: the kick, and the weight that comes after your look
  const h = Math.min(mine, 0.033),
    n = 3,
    s = h / n;
  for (let i = 0; i < n; i++) {
    G.backV += (-G.back * 420 - G.backV * 30) * s;
    G.back += G.backV * s;
    G.riseV += (-G.rise * 260 - G.riseV * 24) * s;
    G.rise += G.riseV * s;
    G.rollV += (-G.roll * 300 - G.rollV * 26) * s;
    G.roll += G.rollV * s;
  }
  G.back = clamp(G.back, -0.02, 0.09);
  G.cam *= Math.exp(-13 * mine);
  const heavy = g.heavy,
    dy = turnTo(G.yaw, BODY.yaw),
    dp = BODY.pitch - G.pitch,
    ease = 1 - Math.exp((-13 / heavy) * mine);
  G.yaw = BODY.yaw;
  G.pitch = BODY.pitch;
  G.swayX = clamp(G.swayX - dy * 0.32, -0.09 * heavy, 0.09 * heavy) * (1 - ease);
  G.swayY = clamp(G.swayY - dp * 0.32, -0.07 * heavy, 0.07 * heavy) * (1 - ease);
  const run = BODY.ground && !MOVE.kind && BODY.pace > 1.35 && !G.ads && !G.firing && G.rest <= 0 && G.state === "ready" ? 1 : 0;
  G.run += (run - G.run) * (1 - Math.exp(-(run ? 6 : 16) * mine));
  G.slide += ((MOVE.kind === "slide" ? 1 : 0) - G.slide) * (1 - Math.exp(-11 * mine));
  G.tuck += (clamp((0.5 - (HANDS.room ?? 0.6)) / 0.4, 0, 1) - G.tuck) * (1 - Math.exp(-10 * mine));
  // your hands go to it when nothing else holds them
  for (let i = -1; i < 2; i += 2) {
    const a = HANDS.arms[i];
    if (!a) continue;
    G.hands[i] ||= { pose: { f: frameKept(), curl: [[0, 0], [0, 0], [0, 0], [0, 0]], thumb: [0, 0], at: v3(), n: v3(0, 1, 0) } }; // prettier-ignore
    if (i < 0 && !g.left && G.state !== "reload" && !GRAB.f && a.goal === G.hands[i])
      handFree(i, 0.25); // (that hand is free)
    else if (!a.goal && (i > 0 || g.left || GRAB.f || (G.state === "reload" && g.reload.hand)))
      Object.assign(a, { goal: G.hands[i], k: G.up < 0.5 ? 1 : 0, from: null, speed: 1 / 0.22 });
  }
}
function gunsCam(C, k) {
  C.pitch += GUN.cam * k;
  C.fov -= (gunNow()?.sight || 0.34) * smooth(GUN.aim);
}
// ---- where the gun is, and the hands on it ----
// turn frame f by a, the axis p towards the axis q
function gunTurn(f, p, q, a) {
  const c = Math.cos(a),
    s = Math.sin(a),
    P = f[p],
    Q = f[q];
  for (let i = 0; i < 3; i++) {
    const u = P[i],
      v = Q[i];
    P[i] = u * c + v * s;
    Q[i] = v * c - u * s;
  }
}
// read a row of keys [[t, a, b, c], ...] at t; column i, soft at every key
function gunKeys(K, t, i) {
  let k = 0;
  while (k < K.length - 2 && t > K[k + 1][0]) k++;
  return lerp(K[k][i], K[k + 1][i], smooth(clamp((t - K[k][0]) / (K[k + 1][0] - K[k][0]), 0, 1)));
}
// a hold (GUN_HOLDS) in the world, written into pose o
function gunHold(o, H, G) {
  const at = handPut(G, H.p[0], H.p[1], H.p[2]),
    X = vec.sub(handPut(G, H.x[0], H.x[1], H.x[2]), G.p),
    Y = vec.sub(handPut(G, H.y[0], H.y[1], H.y[2]), G.p);
  frameTo(o.f, handFrame(at, X, Y));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) o.curl[i][j] = H.curl[i][j];
  for (let j = 0; j < 3; j++) o.thumb[j] = H.thumb[j] || 0;
}
const HA = poseKept(),
  HB = poseKept();
function gunsPlace(cam, E, room) {
  const g = FIGHT.on && gunNow(),
    G = GUN.G,
    S = GUN;
  for (const id in S.kits) if (!g || id !== S.id) for (const n in S.kits[id]) S.kits[id][n].hidden = true;
  if (!g) return;
  const H = g.hold,
    parts = S.kits[S.id] || gunKit(S.id),
    W = armsPose(g), // (43: a swing, a throw, a thing taken from the belt: [right, up, ahead, muzzle up, right, over])
    r = smooth(S.run) * (0.75 + 0.25 * SET.bob),
    away = S.state === "swap" && S.next ? smooth(clamp(S.t / GUN_DOWN, 0, 1)) : 1 - smooth(S.up),
    // (66-feel: it goes from side to side with your steps and dips a moment after each foot lands; it comes after your look, and after your body)
    F = FEEL.now,
    loose = 1 - 0.75 * smooth(S.aim),
    swayX = F[FE.SWX] * loose,
    swayY = F[FE.SWY] * loose,
    step = (BODY.see.step - 0.12) * Math.PI,
    pace = Math.min(1.5, BODY.see.pace) * SET.bob * loose * (1 - smooth(clamp(MOVE.wide, 0, 1))),
    bx = -Math.sin(step) * 0.006 * pace * (1 + r) + F[FE.GX] * loose * SET.bob,
    by = -feelDip(BODY.see.step - 0.09, r) * 0.008 * pace * (1 + r) + F[FE.GY] * loose * (0.4 + 0.6 * SET.bob),
    breathe = Math.sin(time * 1.7) * 0.0016,
    dodge = MOVE.lean,
    down = FIGHT.down ? smooth(clamp(FIGHT.down * 2, 0, 1)) : 0;
  let R = 0, U = 0, L = 0; // prettier-ignore
  if (S.state === "reload")
    ((R = gunKeys(g.reload.tilt, S.t, 1)), (U = gunKeys(g.reload.tilt, S.t, 2)), (L = gunKeys(g.reload.tilt, S.t, 3)));
  const aim = H.aim ? smooth(S.aim) * (S.state === "reload" ? 0.35 : 1) : 0,
    A = H.aim || H.ready,
    x =
      lerp(lerp(H.ready[0], H.run[0], r), A[0], aim) -
      Math.abs(U) * 0.05 +
      bx +
      swayX * 0.35 -
      dodge * 0.03 -
      S.slide * 0.02 +
      W[0],
    y =
      lerp(lerp(H.ready[1], H.run[1], r), A[1], aim) +
      by +
      breathe +
      swayY * 0.3 -
      away * 0.34 -
      down * 0.4 +
      S.rise * 0.06 -
      S.tuck * 0.03 +
      Math.abs(U) * 0.06 +
      MOVE.dip * 0.25 +
      W[1],
    z = lerp(lerp(H.ready[2], H.run[2], r), A[2], aim) - S.back - S.tuck * 0.13 + W[2];
  for (let i = 0; i < 3; i++) {
    G.p[i] = E.p[i] + E.x[i] * x + E.y[i] * y - E.z[i] * z;
    G.x[i] = -E.z[i];
    G.y[i] = E.y[i];
    G.z[i] = E.x[i];
  }
  // the barrel looks at what you look at, 9 m away
  gunTurn(G, "x", "z", -Math.atan(x / 9) - swayX * 0.9 + H.runTurn[1] * r * -1 - U + W[4]);
  gunTurn(
    G,
    "x",
    "y",
    Math.atan((-y - g.bore) / 9) + S.rise * 0.9 + swayY * 0.7 + H.runTurn[0] * r + R - away * 0.9 + S.tuck * 0.55 - down + W[3],
  );
  gunTurn(
    G,
    "y",
    "z",
    H.runTurn[2] * r +
      S.roll +
      (F[FE.GROLL] + Math.sin(step) * 0.012 * pace) * loose * SET.bob +
      dodge * 0.22 +
      L +
      (H.turn[2] || 0) * (1 - aim) -
      S.slide * 0.3 * (S.id === "tack" ? 1 : 0.4) +
      W[5],
  );
  // the parts
  for (const n in parts) {
    const m = parts[n],
      f = m.frame,
      at = g.places && g.places[n];
    m.room = room;
    m.hidden = false;
    frameTo(f, G);
    if (at) vecTo(f.p, handPut(G, at[0], at[1], at[2]));
  }
  vecTo(S.muz, handPut(G, g.muzzle[0], g.muzzle[1], g.muzzle[2]));
  if (parts.block) {
    const open = S.load[S.id] <= 0 || (S.state === "reload" && S.t < 0.86 && S.t > 0.02 && S.load[S.id] < 1) ? 1 : 0,
      back = Math.max(clamp(S.back * 1.5, 0, 0.034), S.state === "reload" ? (S.t < 0.86 ? 0.034 * S.empty : 0) : open * 0.034);
    vecTo(parts.block.frame.p, handPut(G, -back, 0, 0));
  }
  if (parts.tubes) gunTurn(parts.tubes.frame, "y", "x", S.state === "reload" ? gunKeys(g.hinge, S.t, 1) : 0);
  for (let n = 0; n < 8 && parts["shot" + n]; n++) parts["shot" + n].hidden = S.load[S.id] <= n;
  if (g.move) g.move(parts, G, S);
  if (parts.cell && g.load === 1 && S.state !== "reload") parts.cell.hidden = S.load[S.id] < 1;
  if (parts.wheel) gunTurn(parts.wheel.frame, "y", "z", S.wheel);
  if (S.state !== "reload") S.empty = S.load[S.id] <= 0 ? 1 : 0;
  // the hands
  const RH = S.hands[1],
    LH = S.hands[-1];
  if (LH) LH.carved = GRAB.f || S.state === "reload" || !g.left ? "" : g.left.carved;
  if (RH) {
    RH.carved = g.right.carved;
    gunHold(RH.pose, g.right, G);
    const pull = g.auto ? +S.firing : clamp(S.back * 30, 0, 1);
    RH.pose.curl[0][0] += 0.15 * pull;
    RH.pose.curl[0][1] += 0.3 * pull;
  }
  if (LH) {
    if (GRAB.f) grabHand(LH.pose);
    else if (S.state === "reload" && g.reload.hand) {
      const K = g.reload.hand;
      let k = 0;
      while (k < K.length - 2 && S.t > K[k + 1][0]) k++;
      gunHold(HA, K[k][1], G);
      gunHold(HB, K[k + 1][1], G);
      poseMix(LH.pose, HA, HB, smooth(clamp((S.t - K[k][0]) / (K[k + 1][0] - K[k][0]), 0, 1)));
      const C = g.reload.cell,
        cell = parts.cell;
      // the new one comes in the left hand
      if (C && S.t >= C.out && S.t < C.on) {
        cell.hidden = S.t < C.grab;
        const f = LH.pose.f,
          home = smooth(clamp((S.t - C.on + 0.12) / 0.12, 0, 1)),
          h = handPut(f, C.by[0], -C.by[1], C.by[2] * -1),
          q = vec.sub(h, vec.add(vec.scale(G.x, C.mid[0]), G.y, C.mid[1]));
        vecTo(cell.frame.p, vec.mix(q, cell.frame.p, home));
      }
    } else if (g.left) {
      gunHold(LH.pose, g.left, G);
      if (g.slip) vadd(LH.pose.f.p, LH.pose.f.p, G.x, -plainSlip()); // (it goes with the pump)
    }
  }
  // what is left in it
  const u = g.gauge;
  if (u && parts.gauge) {
    const left = clamp(S.load[S.id] / g.load, 0, 1),
      f = parts.gauge.frame;
    vecTo(f.p, handPut(parts.cell && !g.gauge.long ? parts.cell.frame : G, u.at[0], u.at[1], u.at[2]));
    parts.gauge.hidden = left <= 0 || (!u.long && parts.cell && parts.cell.hidden);
    for (let i = 0; i < 3; i++) (u.long ? f.x : f.y)[i] *= Math.max(left, 0.02);
  }
  for (const n in parts) if (!parts[n].hidden) handEyeMat(parts[n].frame, E, parts[n].mat);
}
// look along the gun, or no more
function gunSight(on) {
  if (on && GUN.state === "swap") return;
  if (on && !GUN.ads) sfx("sight", null, 0.5);
  GUN.ads = on;
}
// a gun that keeps firing climbs: your own look goes up a little with every round
function gunClimb(g) {
  const k = 1 - 0.4 * GUN.aim;
  BODY.pitch = clamp(BODY.pitch + g.climb * k * (0.8 + Math.random() * 0.4), -1.45, 1.45);
  BODY.yaw += (Math.random() - 0.45) * g.climb * k;
}
function gunScale(f, k) {
  for (let i = 0; i < 3; i++) ((f.x[i] *= k), (f.y[i] *= k), (f.z[i] *= k));
}
// ---- how they sound: springs, plates and pressure, no thunder ----
Object.assign(SFX, {
  gate: k => {
    k.tone("sine", 135, 30, 0.4, 1);
    k.nz(0.09, 5200, 900, 0.7);
    k.nz(0.5, 1900, 220, 0.4, "lowpass", 0.7, 0.02);
    k.tone("triangle", 318, 300, 0.35, 0.1, 0.015); // the plate rings
    k.tone("triangle", 847, 830, 0.2, 0.05, 0.015);
  },
  gateOpen: k => {
    k.nz(0.04, 1500, 600, 0.34, "bandpass", 1.6);
    k.tone("sine", 190, 110, 0.08, 0.3);
    k.nz(0.2, 4200, 2200, 0.1, "highpass", 1, 0.05, 0.02);
  },
  gateShut: k => {
    k.tone("sine", 160, 66, 0.13, 0.55);
    k.nz(0.04, 2600, 700, 0.4, "bandpass", 1.2);
    k.tone("triangle", 430, 415, 0.16, 0.08, 0.01);
  },
  needle: k => {
    k.tone("sawtooth", 1900, 210, 0.09, 0.24, 0, 0.002, 5200); // four coils, one after another
    for (let i = 0; i < 4; i++) k.tone("square", 520 + i * 260, 480 + i * 260, 0.03, 0.12, i * 0.013, 0.002, 3000);
    k.tone("sine", 210, 48, 0.2, 0.6);
    k.nz(0.35, 6800, 1300, 0.2, "bandpass", 1.2, 0.03);
  },
  needleIn: k => {
    k.nz(0.14, 2600, 5200, 0.14, "bandpass", 4, 0, 0.05);
    k.tone("triangle", 1700, 1650, 0.1, 0.05, 0.12);
  },
  breathIn: k => k.nz(0.4, 500, 1700, 0.13, "bandpass", 1.4, 0, 0.25),
  breathOut: k => k.nz(0.45, 1300, 420, 0.13, "bandpass", 1.4, 0, 0.06),
  tack: k => {
    k.nz(0.03, 6200, 1800, 0.5, "bandpass", 0.9);
    k.tone("sine", 260, 62, 0.13, 0.6);
    k.tone("square", 1150, 420, 0.04, 0.09, 0, 0.002, 3200);
    k.tone("triangle", 1830, 1790, 0.16, 0.045, 0.012); // the plate rings
    k.nz(0.16, 1500, 300, 0.2, "lowpass", 0.7, 0.01);
    k.nz(0.03, 3800, 1700, 0.12, "bandpass", 2, 0.075); // the block comes home
  },
  maul: k => {
    const r = 0.94 + Math.random() * 0.12;
    k.tone("sine", 150 * r, 40, 0.13, 0.75);
    k.nz(0.05, 3400, 700, 0.42, "lowpass", 0.8);
    k.tone("square", 330 * r, 120, 0.05, 0.12, 0, 0.002, 1500);
    k.nz(0.1, 900, 200, 0.24, "bandpass", 1, 0.02);
    k.tone("triangle", 690 * r, 660, 0.09, 0.03, 0.015);
  },
  whine: k => {
    k.tone("sawtooth", 70, 300, 0.32, 0.12, 0, 0.1, 1100);
    k.nz(0.3, 500, 2400, 0.12, "bandpass", 3, 0, 0.12);
  },
  blast: k => {
    k.tone("sine", 120, 26, 0.55, 0.95);
    k.nz(0.12, 5000, 700, 0.6);
    k.nz(0.75, 2600, 240, 0.36, "bandpass", 0.7, 0.03, 0.02);
    k.tone("triangle", 410, 380, 0.3, 0.06, 0.02);
  },
  cellOut: k => {
    k.nz(0.03, 3600, 1500, 0.24, "bandpass", 2);
    k.nz(0.09, 1800, 700, 0.1, "bandpass", 2, 0.05);
  },
  cellIn: k => {
    k.nz(0.03, 2600, 900, 0.3, "bandpass", 1.5);
    k.tone("sine", 210, 120, 0.06, 0.3);
    k.tone("triangle", 940, 920, 0.07, 0.05, 0.02);
  },
  blockShut: k => {
    k.nz(0.025, 4200, 1600, 0.32, "bandpass", 1.6);
    k.tone("sine", 320, 150, 0.05, 0.25);
    k.tone("triangle", 1500, 1460, 0.09, 0.04, 0.01);
  },
  drumOut: k => {
    k.nz(0.05, 1800, 500, 0.34, "bandpass", 1.4);
    k.tone("sine", 160, 80, 0.09, 0.35);
    k.nz(0.22, 5200, 2600, 0.12, "highpass", 1, 0.05, 0.03); // the last of the pressure
  },
  drumIn: k => {
    k.tone("sine", 140, 58, 0.14, 0.55);
    k.nz(0.06, 1500, 400, 0.36, "lowpass", 0.8);
    k.tone("triangle", 520, 505, 0.16, 0.06, 0.02);
    k.nz(0.03, 3400, 1600, 0.2, "bandpass", 2, 0.12);
  },
  cellFall: k => {
    k.tone("triangle", 1250, 1190, 0.08, 0.08);
    k.nz(0.03, 3400, 1500, 0.14, "bandpass", 2);
  },
});

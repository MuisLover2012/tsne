// ===== reloads: one recipe for how each kind of gun is really loaded, its moving parts, its sounds =====
// RELOADS are tables like HANDS (13s): the gun's own track, both arms' keys, plus
//   parts  the gun's moving parts [t, offset [x, y, z] on the gun, turn [yaw, pitch, roll] about the hinge]
//   gone   when the magazine is off the gun [from, to]     toss  what falls [t, item, from, speed [f, r, u]]
//   extra  things lying on the gun [item, from, to, point, offset]   glow  lights running along it [from, to, a, b]
//   snd    one sound per step [t, name]
// reloadKind picks one for a gun from its body (how it is really loaded), then its type. handsDraw plays it; sounds are
// run from gunTick (reloadSounds) so they are right in either view.
// Key places beyond 13s's own: "along" [k, dx, dy, dz] the magazine's seat moved k voxels out the way it comes; any name
// in RPOINTS, a point on the gun.

// ---- points on a gun, in its own voxels [x right, y forward, z up]; g: the gun (r0, r1, top, gy, magY)
const RPOINTS = {
  slide: g => [30, g.r0 + 8, g.top + 1], // the back of the slide, from above
  handle: g => [22, g.r0 + 16, 21], // the charging handle, on the left
  bolt: g => [40, g.r0 + 6, 20], // the bolt's knob, on the right
  cyl: g => [30, g.r0 + 19, 20], // a revolver's cylinder
  breech: g => [30, g.r1 + 2, 22], // a break gun's open barrels
  gate: g => [30, g.gy + 28, 11], // the loading gate under a tube gun
  feed: g => [30, g.r0 + 26, g.top + 1], // a belt's feed, under the cover
  cover: g => [30, g.r0 + 9, g.top + 3], // the back of the top cover
  tip: g => [30, g.r1 + 16, 17], // under the barrels
};

// ---- the gun's moving parts: what to cut out of the gun (test on a voxel's place), the hinge it turns about, and what
// is left showing where it was
const PARTS = {
  slide: (g, b) => {
    const hi = b.sight === "scope" || b.sight === "longscope" ? g.top : b.recv === "wedge" ? g.top + 13 : g.top + 11;
    return {
      cut: (x, y, z) => y >= g.r0 - 3 && y < g.r1 && z >= 19 && z <= hi,
      hinge: [30, g.r0, g.top],
      fill: set => set(28, 32, g.r0, g.r1 - 1, 18, 21, 13), // the barrel bared
    };
  },
  cyl: g => ({
    cut: (x, y, z) => y >= g.r0 + 12 && y <= g.r0 + 26 && z >= 14 && z <= 23 && x >= 23 && x <= 37,
    hinge: [30, g.r0 + 19, 19],
  }),
  barrels: g => ({ cut: (x, y, z) => y >= g.r1 && z >= 10 && z <= g.top + 4, hinge: [30, g.r1, 13] }),
  pump: g => ({
    cut: (x, y, z) => y >= g.lh - 8 && y <= g.lh + 8 && z >= 9 && z <= 16,
    hinge: [30, g.lh, 12],
    fill: set => set(29, 31, g.lh - 8, g.lh + 8, 13, 15, 14), // the tube it rides on
  }),
  bolt: g => ({
    cut: (x, y, z) => x >= 37 && y >= g.r0 + 4 && y <= g.r0 + 8 && z >= 17 && z <= 22,
    hinge: [35, g.r0 + 6, 19],
    build: set => {
      set(0, 5, 1, 2, 1, 2, 13); // the stem, and the ball knob at its end
      set(5, 8, 0, 3, 0, 3, 12);
      return [35, g.r0 + 4, 18]; // where this box sits on the gun
    },
  }),
  handle: g => ({
    cut: (x, y, z) => x <= 26 && y >= g.r0 + 14 && y <= g.r0 + 18 && z >= 20 && z <= 22,
    hinge: [24, g.r0 + 16, 21],
  }),
  cover: g => ({
    cut: (x, y, z) => y >= g.r0 + 8 && y <= g.r1 - 8 && z >= g.top - 2,
    hinge: [30, g.r1 - 8, g.top - 2],
    fill: set => {
      set(27, 33, g.r0 + 8, g.r1 - 8, g.top - 4, g.top - 3, 0); // the feed tray under it
      set(28, 32, g.r0 + 22, g.r0 + 30, g.top - 3, g.top - 3, 13);
    },
  }),
};

// ---- small things the hands take and drop ([size, build, the hand's room round it])
Object.assign(HELD, {
  shell: [
    [6, 13, 6],
    set => {
      set(0, 5, 5, 12, 1, 4, 3);
      set(1, 4, 5, 12, 0, 5, 3);
      set(0, 5, 0, 4, 0, 5, 4);
    },
    [3, 6, 3, 6],
  ],
  shells2: [
    [11, 11, 5],
    set => {
      for (const x of [0, 6]) {
        set(x, x + 4, 3, 10, 1, 3, 3);
        set(x + 1, x + 3, 3, 10, 0, 4, 3);
        set(x, x + 4, 0, 2, 0, 4, 4);
      }
    },
    [6, 5, 3, 6],
  ],
  brass: [
    [3, 8, 3],
    set => {
      set(0, 2, 0, 7, 0, 2, 4);
      set(1, 1, 7, 7, 1, 1, 0);
    },
  ],
  // a round loader: six fresh rounds in a ring, and its knob
  loader: [
    [13, 9, 13],
    set => {
      for (let a = 0; a < 6; a++) {
        const x = 6 + Math.round(Math.cos(a * 1.047) * 4.5),
          z = 6 + Math.round(Math.sin(a * 1.047) * 4.5);
        set(x - 1, x + 1, 4, 8, z - 1, z + 1, 4);
      }
      set(3, 9, 2, 4, 3, 9, 15);
      set(5, 7, 0, 2, 5, 7, 13);
    },
    [5, 3, 6, 6],
  ],
  // a length of belt: brass rounds side by side in their links, flat over the feed and hanging down on the box's side
  belt: [
    [25, 9, 16],
    set => {
      for (let x = 0; x < 25; x += 3) {
        const z = 12 - Math.max(0, 12 - x);
        set(x, x + 1, 0, 8, z + 1, z + 2, 4);
        set(x, x + 1, 7, 8, z + 1, z + 2, 12);
        set(x, x + 2, 2, 3, z, z, 13);
      }
    },
    [18, 4, 13, 6],
  ],
  glow: [[4, 5, 4], set => set(0, 3, 0, 4, 0, 3, 27)],
});

// ---- the sounds of the steps (quiet; RL.pitch drops them for heavy guns)
const RL = { pitch: 1, i: 0, c: 0, name: "" };
const rlSfx = (name, fn) => (SFX["reload_" + name] = (nz, tone) => fn(nz, tone, RL.pitch));
rlSfx("out", (nz, tone, p) => {
  tone("square", 700 * p, 380 * p, 0.03, 0.06);
  nz(0.07, 2600 * p, 700 * p, 0.14, "bandpass", 3, 0.02);
});
rlSfx("drop", (nz, tone, p) => {
  nz(0.08, 1400 * p, 300 * p, 0.09, "bandpass", 2);
  tone("triangle", 520 * p, 300 * p, 0.07, 0.035);
});
rlSfx("in", (nz, tone, p) => {
  tone("sine", 190 * p, 80 * p, 0.09, 0.18);
  nz(0.04, 2200 * p, 900 * p, 0.14, "bandpass", 2);
  tone("square", 1100 * p, 700 * p, 0.025, 0.06, 0.04);
});
rlSfx("slap", (nz, tone, p) => {
  nz(0.06, 1800 * p, 500 * p, 0.3, "lowpass", 0.8);
  tone("sine", 150 * p, 60 * p, 0.08, 0.2);
});
rlSfx("back", (nz, tone, p) => {
  nz(0.09, 1500 * p, 3200 * p, 0.14, "bandpass", 4);
  tone("square", 620 * p, 900 * p, 0.04, 0.045, 0.06);
});
rlSfx("fwd", (nz, tone, p) => {
  nz(0.05, 3800 * p, 1500 * p, 0.18, "bandpass", 4);
  tone("square", 1250 * p, 480 * p, 0.04, 0.09);
  tone("sine", 160 * p, 70 * p, 0.07, 0.12);
});
rlSfx("click", (nz, tone, p) => {
  tone("square", 1500 * p, 900 * p, 0.02, 0.07);
  nz(0.025, 4200 * p, 2000 * p, 0.1, "highpass", 1);
});
rlSfx("shell", (nz, tone, p) => {
  nz(0.045, 1900 * p, 800 * p, 0.14, "bandpass", 2.5);
  tone("square", 480 * p, 260 * p, 0.04, 0.07, 0.03);
});
rlSfx("brass", (nz, tone, p) => {
  for (let i = 0; i < 4; i++) tone("triangle", (3100 + i * 260) * p, 2500 * p, 0.05, 0.03, i * 0.045 + 0.2);
});
rlSfx("thud", (nz, tone, p) => {
  tone("sine", 95 * p, 40 * p, 0.16, 0.32);
  nz(0.12, 700 * p, 160 * p, 0.2, "lowpass", 0.8);
});
rlSfx("hum", (nz, tone, p) => {
  tone("sine", 320 * p, 940 * p, 0.3, 0.05);
  tone("triangle", 640 * p, 1880 * p, 0.3, 0.018);
});
SFX.reload = nz => nz(0.1, 900, 500, 0.07, "bandpass", 1); // hands off the grip: a rustle

// ---- the recipes
const Z = [0, 0, 0];
// the right hand: stays on its grip with the elbow low while the gun rolls under it
const R_GRIP = [
  [0, "rest"],
  [0.1, "grip"],
  [0.9, "grip"],
  [1, "rest"],
];
const BELT = [88, -34, -46]; // where the belt pouches are, below the view
// a charging handle pulled and let go with the left hand, from at to at + 0.14, then home
const handleKeys = at => [
  [at, "handle", [0, -5, 3], null, "open"],
  [at + 0.04, "handle", [0, -3, 0], null, "pinch"],
  [at + 0.09, "handle", [-13, -3, 0], null, "pinch"],
  [at + 0.12, "handle", [-13, -10, 2], null, "open"],
  [1, "rest"],
];
const handlePart = at => [
  [0, Z],
  [at + 0.04, Z],
  [at + 0.09, [0, -13, 0]],
  [at + 0.11, Z],
];
const handleSnd = at => [
  [at + 0.08, "back"],
  [at + 0.11, "fwd"],
];

// a magazine swapped with the fresh one already coming: the new one knocks the old away, seats, and a tap. Works the
// same whichever way the magazine comes out; gun: how the gun is held to show it
const swapRecipe = gun => ({
  gun,
  L: [
    [0, "rest"],
    [0.1, "eye", BELT, null, "cup", "cell"],
    [0.27, "along", [34, -16, -4, -8], [0, 0, 0.3], "cup", "cell"],
    [0.37, "along", [15, -4, 0, -2], null, "cup", "cell"],
    [0.5, "along", [0], null, "cup"],
    [0.58, "along", [13], null, "cup"],
    [0.66, "along", [-2], null, "cup"],
    [0.72, "along", [3], null, "cup"],
    [1, "rest"],
  ],
  gone: [[0.36, 0.48]],
  toss: [[0.36, "cell", ["along", 8], [-25, -90, 20]]],
  snd: [
    [0.36, "out"],
    [0.48, "in"],
    [0.65, "slap"],
    [0.82, "click"],
  ],
});
const SWAP_GUN = [
  [0, Z, Z],
  [0.14, [-0.2, 0.28, 0.75], [-4, 2, 24]],
  [0.36, [-0.25, 0.3, 0.9], [-4, 4, 26]],
  [0.5, [-0.2, 0.34, 0.7], [-4, 2, 30]],
  [0.65, [-0.2, 0.28, 0.7], [-4, 2, 24]],
  [0.68, [-0.2, 0.42, 0.7], [-4, 2, 32]], // the tap from below
  [0.76, [-0.2, 0.25, 0.7], [-4, 2, 24]],
  [0.85, [0.1, 0.25, -0.75], [-2, 6, 24]], // the flick of the wrist
  [1, Z, Z],
];

// shells thumbed into the tube one at a time with the gun belly up, then the action worked: the pump, or the handle
const shellPush = t => [
  [t, "gate", [-14, -4, -18], [0, 0.3, 0], "cup", "shell"],
  [t + 0.07, "gate", [0, -2, -5], [0, 0.1, 0], "cup", "shell"],
  [t + 0.09, "gate", [7, -2, -4], null, "open"],
];
const shellNudge = t => [
  [t + 0.04, [-0.3, 0.45, 1.25], [10, 2, 26]],
  [t + 0.08, [-0.3, 0.52, 1.25], [12, 2, 30]],
];
const PUSHES = [0.14, 0.25, 0.36, 0.47];
const tubeRecipe = end => ({
  elbow: { "-1": [75, -42, -132], 1: [30, 66, -105] },
  gun: [
    [0, Z, Z],
    [0.11, [-0.3, 0.45, 1.25], [10, 2, 26]],
    ...PUSHES.flatMap(shellNudge),
    [0.6, [-0.3, 0.45, 1.25], [10, 2, 26]],
    ...end.gun,
  ],
  R: R_GRIP,
  L: [[0, "rest"], [0.08, "eye", BELT, null, "cup", "shell"], ...PUSHES.flatMap(shellPush), ...end.L],
  gone: [],
  parts: end.parts,
  snd: [...PUSHES.map(t => [t + 0.075, "shell"]), ...end.snd],
});
const PUMP_END = {
  gun: [
    [0.72, [-0.1, 0.12, 0.15], [-2, 0, 14]],
    [0.8, [-0.1, 0.02, 0.15], [-10, 0, 10]],
    [0.89, [-0.1, 0.16, 0.1], [2, 0, 16]],
    [1, Z, Z],
  ],
  L: [
    [0.66, "rest"],
    [0.72, "rest"],
    [0.8, "rest", [-22, 0, 0]],
    [0.88, "rest", [0, 0, 0]],
    [1, "rest"],
  ],
  parts: {
    pump: [
      [0, Z],
      [0.72, Z],
      [0.8, [0, -22, 0]],
      [0.88, Z],
    ],
  },
  snd: [
    [0.78, "back"],
    [0.87, "fwd"],
  ],
};
const HANDLE_END = {
  gun: [
    [0.72, [-0.15, 0.16, 0.35], [-2, 0, 16]],
    [0.85, [-0.15, 0.1, 0.35], [-6, 0, 14]],
    [0.92, [-0.15, 0.18, 0.35], [2, 0, 17]],
    [1, Z, Z],
  ],
  L: handleKeys(0.74),
  parts: { handle: handlePart(0.74) },
  snd: handleSnd(0.74),
};

const RELOADS = {
  // pistols: muzzle up and canted in, the cell drops free on its own, a fresh one slapped up, the slide thumbed forward
  grip: {
    gun: [
      [0, Z, Z],
      [0.1, [-0.15, 0.5, -0.55], [-2, -3, 28]],
      [0.56, [-0.15, 0.5, -0.55], [-2, -3, 28]],
      [0.61, [-0.15, 0.72, -0.55], [-2, -3, 40]], // the slap jolts it up
      [0.69, [-0.15, 0.48, -0.5], [-2, -3, 28]],
      [0.8, [-0.15, 0.25, -0.25], [0, -2, 20]],
      [0.85, [-0.15, 0.4, -0.25], [-9, -2, 22]], // the slide runs home
      [1, Z, Z],
    ],
    R: R_GRIP,
    L: [
      [0, "rest"],
      [0.18, "eye", BELT, null, "cup", "cell"],
      [0.27, "eye", BELT, null, "cup", "cell"],
      [0.46, "along", [16, -4, -2, 0], null, "cup", "cell"],
      [0.55, "along", [7], null, "cup", "cell"],
      [0.6, "along", [-1], null, "open"],
      [0.66, "along", [9], null, "open"],
      [0.77, "slide", [-4, -9, 4], [0, -0.2, 0], "pinch"],
      [0.82, "slide", [-1, -5, 0], [0, -0.2, 0], "pinch"],
      [0.88, "slide", [8, -12, 4], null, "open"],
      [1, "rest"],
    ],
    gone: [[0.1, 0.58]],
    parts: {
      slide: [
        [0, Z],
        [0.04, Z],
        [0.09, [0, -13, 0]],
        [0.82, [0, -13, 0]],
        [0.85, Z],
      ],
      cell: [
        [0, Z],
        [0.04, Z],
        [0.1, [16, 0, 0]],
        [0.57, [16, 0, 0]], // (off the gun by then)
        [0.58, Z],
      ],
    },
    toss: [[0.1, "dead", ["along", 16], [-10, -20, -40]]],
    snd: [
      [0.06, "out"],
      [0.3, "drop"],
      [0.59, "slap"],
      [0.83, "fwd"],
    ],
  },
  // corp smart guns: laid on its side, the dead cell slides out by itself, a live one is offered up and drawn in
  smart: {
    gun: [
      [0, Z, Z],
      [0.14, [-0.35, 0.2, 1.2], [8, 0, 24]],
      [0.66, [-0.35, 0.2, 1.2], [8, 0, 24]],
      [0.75, [-0.35, 0.2, 1.2], [8, 0, 24]],
      [0.78, [-0.35, 0.3, 1.25], [4, 0, 28]], // it snatches the cell home
      [0.9, [-0.3, 0.14, 1.0], [-4, -4, 20]],
      [1, Z, Z],
    ],
    R: R_GRIP,
    L: [
      [0, "rest"],
      [0.2, "eye", BELT, null, "cup", "live"],
      [0.32, "eye", BELT, null, "cup", "live"],
      [0.55, "along", [22, -6, -2, 0], null, "cup", "live"],
      [0.66, "along", [16], null, "cup", "live"],
      [0.68, "along", [16], null, "cup"],
      [0.76, "along", [22], null, "open"],
      [1, "rest"],
    ],
    gone: [[0.3, 0.67]],
    parts: {
      cell: [
        [0, Z],
        [0.1, Z],
        [0.28, [20, 0, 0]],
        [0.67, [16, 0, 0]],
        [0.71, [14, 0, 0]],
        [0.74, [9, 0, 0]],
        [0.77, Z],
      ],
    },
    dead: [0.1, 0.5],
    live: [0.67, 0.9],
    toss: [[0.3, "dead", ["along", 20], [-10, -25, -20]]],
    glow: [0.77, 0.97, ["slide", [-6, -4, -9]], ["tip", [-6, 0, -2]]],
    snd: [
      [0.1, "out"],
      [0.4, "drop"],
      [0.66, "hum"],
      [0.76, "in"],
      [0.9, "click"],
    ],
  },
  // small guns: the fresh magazine knocks the old one out in one sweep
  swap: swapRecipe(SWAP_GUN),
  // a magazine out of the side: the gun rolled to bring it up
  side: swapRecipe([
    [0, Z, Z],
    [0.14, [-0.25, 0.22, -1.2], [-4, -10, 18]],
    [0.36, [-0.3, 0.2, -1.3], [-4, -12, 18]],
    [0.5, [-0.25, 0.2, -1.15], [-4, -10, 20]],
    [0.65, [-0.25, 0.2, -1.15], [-4, -10, 18]],
    [0.68, [-0.34, 0.2, -1.15], [-4, -15, 18]], // the tap from the side
    [0.76, [-0.25, 0.2, -1.15], [-4, -10, 18]],
    [0.85, [-0.05, 0.3, 0.4], [-2, 2, 22]],
    [1, Z, Z],
  ]),
  // a magazine along the top: the gun stays low and nearly level, the hand comes over it
  top: swapRecipe([
    [0, Z, Z],
    [0.14, [-0.3, 0.1, -0.35], [-2, -2, 6]],
    [0.65, [-0.3, 0.1, -0.35], [-2, -2, 6]],
    [0.68, [-0.3, -0.02, -0.35], [-2, -2, -2]], // the tap from above
    [0.76, [-0.3, 0.1, -0.35], [-2, -2, 6]],
    [0.85, [0.05, 0.22, 0.45], [0, 0, 14]],
    [1, Z, Z],
  ]),
  // rifles: the magazine rocked forward and out, the new one hooked in front first, rocked back, the handle run
  rock: {
    gun: [
      [0, Z, Z],
      [0.12, [-0.15, 0.22, 0.55], [-4, 0, 22]],
      [0.62, [-0.15, 0.22, 0.55], [-4, 0, 22]],
      [0.68, [-0.15, 0.3, 0.55], [-4, 0, 27]],
      [0.74, [-0.2, 0.14, -0.25], [-2, 0, 18]], // level, for the handle
      [0.86, [-0.2, 0.18, -0.25], [-8, 0, 18]],
      [0.92, [-0.2, 0.02, -0.25], [3, 0, 16]], // the bolt slams and the gun nods
      [1, Z, Z],
    ],
    L: [
      [0, "rest"],
      [0.11, "along", [0], null, "cup"],
      [0.18, "along", [5, 0, 7, 0], [0, 0.55, 0], "cup"],
      [0.19, "along", [5, 0, 7, 0], [0, 0.55, 0], "cup", "cell"],
      [0.27, "along", [20, -4, 14, 0], [0, 0.7, 0], "cup", "cell"],
      [0.36, "eye", BELT, null, "cup"],
      [0.42, "eye", BELT, null, "cup", "cell"],
      [0.55, "along", [13, -2, 12, 0], [0, 0.5, 0], "cup", "cell"],
      [0.6, "along", [3, 0, 6, 0], [0, 0.45, 0], "cup", "cell"],
      [0.66, "along", [0], null, "cup"],
      ...handleKeys(0.73),
    ],
    gone: [[0.19, 0.6]],
    parts: {
      cell: [
        [0, Z],
        [0.12, Z],
        [0.18, [4, 0, 0], [0, 0.55, 0]],
        [0.19, Z],
        [0.59, [3, 0, 0], [0, 0.45, 0]],
        [0.6, [3, 0, 0], [0, 0.45, 0]],
        [0.66, Z],
      ],
      handle: handlePart(0.73),
    },
    toss: [[0.3, "cell", "hand", [-10, -40, 0]]],
    snd: [[0.16, "out"], [0.42, "drop"], [0.59, "in"], [0.66, "click"], ...handleSnd(0.73)],
  },
  // big cell-fed hand cannons: the gun sags muzzle down, the heavy cell rammed up, the slide hauled back hard
  slam: {
    gun: [
      [0, Z, Z],
      [0.16, [-0.2, -0.2, 0.95], [-4, 0, 28]],
      [0.52, [-0.2, -0.24, 0.95], [-4, 0, 26]],
      [0.57, [-0.2, 0.22, 0.9], [-4, 0, 36]], // rammed home
      [0.66, [-0.2, -0.05, 0.6], [-4, 0, 22]],
      [0.72, [0.05, 0.12, -0.35], [2, -2, 14]],
      [0.8, [0.05, 0.2, -0.35], [-12, -2, 14]], // hauled against
      [0.86, [0.05, -0.05, -0.35], [5, -2, 8]],
      [0.92, [0.02, 0.08, -0.2], [0, -1, 8]],
      [1, Z, Z],
    ],
    R: R_GRIP,
    L: [
      [0, "rest"],
      [0.13, "along", [0], null, "cup"],
      [0.19, "along", [3], null, "cup", "dead"],
      [0.26, "along", [18, -10, 0, 0], null, "cup", "dead"],
      [0.34, "eye", BELT, null, "cup", "cell"],
      [0.46, "along", [24, -2, -4, 0], null, "cup", "cell"],
      [0.52, "along", [20], null, "cup", "cell"],
      [0.56, "along", [0], null, "cup", "cell"],
      [0.62, "along", [6], null, "open"],
      [0.72, "slide", [-4, -14, 2], null, "open"],
      [0.76, "slide", [-4, -7, -2], null, "pinch"],
      [0.82, "slide", [-22, -7, -2], null, "pinch"],
      [0.86, "slide", [-30, -16, 2], null, "open"],
      [1, "rest"],
    ],
    gone: [[0.19, 0.55]],
    parts: {
      slide: [
        [0, Z],
        [0.76, Z],
        [0.82, [0, -18, 0]],
        [0.84, [0, -18, 0]],
        [0.86, Z],
      ],
    },
    toss: [[0.26, "dead", "hand", [-10, -30, 10]]],
    snd: [
      [0.17, "out"],
      [0.38, "drop"],
      [0.56, "slap"],
      [0.8, "back"],
      [0.86, "fwd"],
    ],
  },
  // revolvers: the cylinder swung out, muzzle up to drop the brass, a round loader, flicked shut
  revolver: {
    gun: [
      [0, Z, Z],
      [0.11, [-0.15, 0.15, -0.6], [-4, -6, 12]],
      [0.21, [-0.15, 1.15, -0.5], [-14, -4, 2]], // muzzle up: the brass falls
      [0.27, [-0.15, 1.3, -0.5], [-14, -4, 6]],
      [0.31, [-0.15, 1.1, -0.5], [-14, -4, 0]],
      [0.44, [-0.2, -0.28, -0.55], [0, -8, 28]], // muzzle down for the loader
      [0.66, [-0.2, -0.28, -0.55], [0, -8, 28]],
      [0.71, [-0.2, -0.36, -0.55], [3, -8, 24]],
      [0.8, [-0.2, 0.05, -0.55], [-2, -6, 20]],
      [0.85, [0.05, 0.2, 0.55], [-2, 2, 22]], // flicked shut
      [0.91, [0.02, 0.05, -0.1], [0, 0, 10]],
      [1, Z, Z],
    ],
    R: R_GRIP,
    L: [
      [0, "rest"],
      [0.08, "cyl", [0, -9, -4], null, "open"],
      [0.13, "cyl", [0, -17, -7], null, "open"],
      [0.3, "eye", BELT, null, "pinch", "loader"],
      [0.42, "eye", BELT, null, "pinch", "loader"],
      [0.56, "cyl", [-24, -14, 0], null, "pinch", "loader"],
      [0.65, "cyl", [-10, -12, -5], null, "pinch", "loader"],
      [0.71, "cyl", [-8, -12, -5], null, "pinch", "loader"],
      [0.72, "cyl", [-10, -14, -5], null, "open"],
      [0.8, "cyl", [-6, -20, -10], null, "open"],
      [1, "rest"],
    ],
    gone: [],
    parts: {
      cyl: [
        [0, Z],
        [0.07, Z],
        [0.13, [-12, 0, -5]],
        [0.82, [-12, 0, -5]],
        [0.86, Z],
      ],
    },
    toss: [
      [0.22, "brass", ["cyl", [-12, -8, -5]], [-60, -40, 30]],
      [0.23, "brass", ["cyl", [-8, -8, -2]], [-30, -10, 10]],
      [0.245, "brass", ["cyl", [-16, -8, -3]], [-80, -70, 0]],
      [0.26, "brass", ["cyl", [-12, -8, -9]], [-40, -55, -20]],
      [0.28, "brass", ["cyl", [-9, -8, -6]], [-70, -20, 20]],
      [0.73, "loader", ["cyl", [-24, -12, -4]], [-30, -60, 30]],
    ],
    snd: [
      [0.09, "click"],
      [0.23, "brass"],
      [0.66, "in"],
      [0.73, "drop"],
      [0.85, "fwd"],
    ],
  },
  // a tube under the barrel: shells one at a time, then the pump
  tube: tubeRecipe(PUMP_END),
  // the same with no pump to rack: the handle on its side
  tubeRack: tubeRecipe(HANDLE_END),
  // a break gun: the barrels dropped, both shells flicked out, two pushed in together, snapped shut
  break: {
    elbow: { "-1": [20, -70, -90], 1: [10, 66, -80] },
    gun: [
      [0, Z, Z],
      [0.1, [-0.3, 0.3, 0.45], [-4, -6, 16]],
      [0.16, [-0.3, 0.12, 0.45], [-4, -6, 8]], // the barrels drop
      [0.24, [-0.3, 0.5, 0.45], [-8, -6, 20]], // and the gun jerks up to throw the shells
      [0.36, [-0.3, 0.3, 0.45], [-4, -6, 16]],
      [0.72, [-0.3, 0.3, 0.45], [-4, -6, 16]],
      [0.79, [-0.25, 0.5, 0.3], [-6, -4, 24]], // snapped shut
      [0.86, [-0.2, 0.16, 0.25], [0, -4, 12]],
      [1, Z, Z],
    ],
    R: R_GRIP,
    L: [
      [0, "rest"],
      [0.09, "tip", [0, -12, -6], null, "open"],
      [0.3, "eye", BELT, null, "cup", "shells2"],
      [0.38, "eye", BELT, null, "cup", "shells2"],
      [0.54, "breech", [-16, -8, 8], null, "pinch", "shells2"],
      [0.64, "breech", [-4, 0, 3], null, "pinch", "shells2"],
      [0.66, "breech", [-6, -6, 6], null, "open"],
      [0.73, "tip", [0, -6, -20], null, "open"],
      [0.79, "tip", [0, -3, -2], null, "open"],
      [0.88, "tip", [0, -8, -6], null, "open"],
      [1, "rest"],
    ],
    gone: [],
    parts: {
      barrels: [
        [0, Z],
        [0.09, Z],
        [0.16, Z, [0, -0.72, 0]],
        [0.73, Z, [0, -0.72, 0]],
        [0.79, Z],
      ],
    },
    extra: [["shells2", 0.64, 0.75, "breech", [0, -4, -1]]],
    toss: [
      [0.19, "shell", ["breech", [-3, -6, 2]], [-90, -40, 170]],
      [0.2, "shell", ["breech", [3, -6, 2]], [-120, -10, 130]],
    ],
    snd: [
      [0.14, "click"],
      [0.2, "out"],
      [0.45, "drop"],
      [0.63, "shell"],
      [0.79, "fwd"],
    ],
  },
  // drums: twisted off, a new one offered up and twisted home
  drum: {
    gun: [
      [0, Z, Z],
      [0.13, [-0.2, 0.32, 0.95], [-4, 0, 30]],
      [0.66, [-0.2, 0.32, 0.95], [-4, 0, 30]],
      [0.72, [-0.2, 0.32, 1.25], [-4, 0, 30]], // the twist home
      [0.78, [-0.2, 0.16, -0.2], [-2, 0, 20]],
      [0.9, [-0.2, 0.1, -0.2], [-6, 0, 18]],
      [1, Z, Z],
    ],
    L: [
      [0, "rest"],
      [0.13, "along", [0], null, "cup"],
      [0.22, "along", [0], [0, 0, -1.1], "cup"],
      [0.29, "along", [12, 0, 0, 0], [0, 0, -1.1], "cup", "cell"],
      [0.35, "along", [28, -4, -8, 0], [0, 0, -1.3], "cup", "cell"],
      [0.44, "eye", BELT, null, "cup", "cell"],
      [0.56, "along", [22, 0, -8, 0], [0, 0, -1], "cup", "cell"],
      [0.65, "along", [0], [0, 0, -1], "cup"],
      [0.72, "along", [0], null, "cup"],
      ...handleKeys(0.78),
    ],
    gone: [[0.29, 0.65]],
    parts: {
      cell: [
        [0, Z],
        [0.14, Z],
        [0.22, Z, [0, 0, -1.1]],
        [0.29, [12, 0, 0], [0, 0, -1.1]],
        [0.64, Z, [0, 0, -1]],
        [0.66, Z, [0, 0, -1]],
        [0.72, Z],
      ],
      handle: handlePart(0.78),
    },
    toss: [[0.37, "cell", "hand", [-20, -60, 20]]],
    snd: [[0.21, "click"], [0.27, "out"], [0.48, "drop"], [0.64, "in"], [0.71, "click"], ...handleSnd(0.78)],
  },
  // bolt guns: the bolt thrown, the box changed with a two-handed shove, the bolt run home
  bolt: {
    gun: [
      [0, Z, Z],
      [0.1, [0, 0.1, -1.15], [18, 6, 6]], // right over, to show the bolt
      [0.24, [0, 0.12, -1.15], [16, 6, 6]],
      [0.34, [0.05, 0.3, 0.55], [20, 10, 18]],
      [0.6, [0.05, 0.3, 0.55], [20, 10, 18]],
      [0.68, [0.05, 0.42, 0.5], [18, 10, 30]], // the shove
      [0.76, [0, 0.12, -1.15], [18, 6, 6]],
      [0.86, [0, 0.08, -1.15], [24, 6, 4]],
      [0.91, [0, 0.04, -0.4], [14, 4, 0]],
      [1, Z, Z],
    ],
    R: [
      [0, "rest"],
      [0.08, "bolt", [-1, 5, 0], null, "open"],
      [0.12, "bolt", [0, 2, 0], null, "pinch"],
      [0.16, "bolt", [0, -2, 7], null, "pinch"],
      [0.22, "bolt", [-15, -2, 7], null, "pinch"],
      [0.3, "grip"],
      [0.7, "grip"],
      [0.76, "bolt", [-15, -2, 7], null, "pinch"],
      [0.83, "bolt", [0, -2, 7], null, "pinch"],
      [0.87, "bolt", [0, 2, 0], null, "pinch"],
      [0.94, "grip"],
      [1, "rest"],
    ],
    L: [
      [0, "rest"],
      [0.2, "rest"],
      [0.31, "along", [0], null, "cup"],
      [0.37, "along", [10], null, "cup", "cell"],
      [0.43, "along", [28, -12, 0, 0], null, "cup", "cell"],
      [0.5, "eye", BELT, null, "cup", "cell"],
      [0.6, "along", [18, -2, 0, 0], null, "cup", "cell"],
      [0.64, "along", [11], null, "cup", "cell"],
      [0.68, "along", [-1], null, "cup"],
      [0.74, "along", [6], null, "open"],
      [0.9, "rest"],
      [1, "rest"],
    ],
    gone: [[0.37, 0.66]],
    parts: {
      bolt: [
        [0, Z],
        [0.12, Z],
        [0.16, Z, [0, 0, -1.2]],
        [0.22, [0, -15, 0], [0, 0, -1.2]],
        [0.76, [0, -15, 0], [0, 0, -1.2]],
        [0.83, Z, [0, 0, -1.2]],
        [0.87, Z],
      ],
    },
    toss: [
      [0.21, "brass", ["bolt", [0, 0, 6]], [-80, 60, 140]],
      [0.43, "cell", "hand", [-10, -40, 0]],
    ],
    snd: [
      [0.15, "click"],
      [0.21, "back"],
      [0.37, "out"],
      [0.54, "drop"],
      [0.67, "in"],
      [0.82, "fwd"],
      [0.87, "click"],
    ],
  },
  // the rail lance: a charge cell slotted into its side, and the coils light one after another
  rail: {
    gun: [
      [0, Z, Z],
      [0.14, [-0.25, 0.18, -1.15], [-4, -10, 18]],
      [0.62, [-0.25, 0.18, -1.15], [-4, -10, 18]],
      [0.68, [-0.34, 0.18, -1.15], [-4, -16, 18]],
      [0.76, [-0.3, 0.25, -0.6], [-4, -6, 18]],
      [0.94, [-0.3, 0.28, -0.6], [-5, -6, 19]],
      [1, Z, Z],
    ],
    L: [
      [0, "rest"],
      [0.12, "along", [0], null, "cup"],
      [0.2, "along", [8], null, "cup", "dead"],
      [0.3, "along", [28, -12, 0, 0], null, "cup", "dead"],
      [0.4, "eye", BELT, null, "cup", "live"],
      [0.54, "along", [26, 0, 0, 0], null, "cup", "live"],
      [0.62, "along", [13], null, "cup", "live"],
      [0.67, "along", [-1], null, "open"],
      [0.73, "along", [8], null, "open"],
      [1, "rest"],
    ],
    gone: [[0.2, 0.66]],
    live: [0.66, 0.96],
    toss: [[0.3, "dead", "hand", [-10, -40, 0]]],
    glow: [0.7, 0.96, ["tip", [-6, -14, 3]], ["tip", [-6, 18, 3]]],
    snd: [
      [0.18, "out"],
      [0.4, "drop"],
      [0.66, "in"],
      [0.72, "hum"],
      [0.84, "hum"],
    ],
  },
  // belt-fed: down low with a thud, the cover up, the empty box heaved off, a new one swung up, the belt laid, slammed
  belt: {
    elbow: { "-1": [30, -74, -86], 1: [10, 66, -80] },
    gun: [
      [0, Z, Z],
      [0.09, [-0.2, 0.02, -0.2], [-8, -8, 0]], // the gun dropped low
      [0.12, [-0.2, 0.1, -0.2], [-8, -8, 5]],
      [0.26, [-0.2, 0.06, -0.45], [-8, -8, 4]],
      [0.34, [-0.2, 0.14, -0.45], [-8, -8, 10]], // lighter without the box
      [0.5, [-0.2, 0.08, -0.45], [-8, -8, 6]],
      [0.55, [-0.2, -0.08, -0.45], [-10, -8, -6]], // and it sags under the new one
      [0.62, [-0.2, 0.08, -0.3], [-8, -8, 4]],
      [0.78, [-0.2, 0.08, -0.3], [-8, -8, 4]],
      [0.8, [-0.2, -0.05, -0.3], [-10, -8, -3]], // the cover slapped down
      [0.86, [-0.15, 0.12, -0.2], [-4, -4, 8]],
      [0.92, [-0.15, 0.04, -0.2], [-9, -4, 6]],
      [1, Z, Z],
    ],
    R: R_GRIP,
    L: [
      [0, "rest"],
      [0.08, "cover", [0, -6, 4], null, "open"],
      [0.15, "cover", [6, -6, 22], null, "hook"],
      [0.19, "cover", [8, -12, 20], null, "open"],
      [0.25, "along", [0, -12, 0, 8], null, "cup"],
      [0.3, "along", [8, -10, 0, 12], null, "cup", "cell"],
      [0.37, "along", [24, -30, 0, 10], null, "cup", "cell"],
      [0.44, "eye", BELT, null, "cup", "cell"],
      [0.5, "along", [20, -16, 0, 4], null, "cup", "cell"],
      [0.55, "along", [0, -6, 0, 4], null, "cup"],
      [0.6, "feed", [0, 10, 3], null, "pinch", "belt"],
      [0.67, "feed", [0, -2, 6], null, "pinch", "belt"],
      [0.71, "feed", [0, -10, 12], null, "open"],
      [0.75, "cover", [6, -8, 22], null, "open"],
      [0.79, "cover", [0, -2, 1], null, "open"],
      ...handleKeys(0.83),
    ],
    gone: [[0.3, 0.54]],
    parts: {
      cover: [
        [0, Z],
        [0.09, Z],
        [0.16, Z, [0, -0.72, 0]],
        [0.74, Z, [0, -0.72, 0]],
        [0.79, Z],
      ],
      handle: handlePart(0.83),
    },
    extra: [["belt", 0.67, 0.79, "feed", [0, 0, 0]]],
    toss: [[0.37, "cell", "hand", [-30, -90, -20]]],
    snd: [
      [0.08, "thud"],
      [0.14, "click"],
      [0.29, "out"],
      [0.46, "thud"],
      [0.55, "in"],
      [0.67, "brass"],
      [0.79, "slap"],
      ...handleSnd(0.83),
    ],
  },
  // a pan on top: lifted off, a full one laid on
  pan: {
    elbow: { "-1": [50, -70, -92], 1: [10, 66, -80] },
    gun: [
      [0, Z, Z],
      [0.1, [-0.2, -0.04, -0.2], [-6, -6, -6]],
      [0.24, [-0.2, 0.0, -0.2], [-6, -6, -4]],
      [0.32, [-0.2, 0.1, -0.2], [-6, -6, 4]],
      [0.6, [-0.2, 0.04, -0.2], [-6, -6, 0]],
      [0.66, [-0.2, -0.1, -0.2], [-8, -6, -12]], // the weight lands on it
      [0.74, [-0.15, 0.08, 0.3], [-2, -2, 6]],
      [0.9, [-0.15, 0.04, 0.3], [-6, -2, 6]],
      [1, Z, Z],
    ],
    R: R_GRIP,
    L: [
      [0, "rest"],
      [0.12, "along", [2], null, "cup"],
      [0.2, "along", [2], [0, 0, -0.5], "cup"],
      [0.27, "along", [16], null, "cup", "cell"],
      [0.36, "along", [14, -12, -14, 0], [0, 0, -0.6], "cup", "cell"],
      [0.46, "eye", BELT, null, "cup", "cell"],
      [0.56, "along", [22, -8, -10, 0], null, "cup", "cell"],
      [0.61, "along", [14], null, "cup", "cell"],
      [0.66, "along", [0], null, "cup"],
      [0.7, "along", [6], null, "open"],
      ...handleKeys(0.77),
    ],
    gone: [[0.27, 0.65]],
    parts: {
      cell: [
        [0, Z],
        [0.14, Z],
        [0.2, Z, [0.5, 0, 0]],
        [0.27, Z],
      ],
      handle: handlePart(0.77),
    },
    toss: [[0.38, "cell", "hand", [-30, -30, -90]]],
    snd: [[0.19, "click"], [0.27, "out"], [0.48, "thud"], [0.65, "slap"], ...handleSnd(0.77)],
  },
  // a heavy box from underneath: dragged down and let fall, a new one swung up wide and punched home
  heavybox: {
    elbow: { "-1": [30, -74, -86], 1: [10, 66, -80] },
    gun: [
      [0, Z, Z],
      [0.11, [-0.2, 0.18, 0.55], [-8, -6, 14]],
      [0.14, [-0.2, 0.1, 0.55], [-8, -6, 8]],
      [0.28, [-0.2, 0.06, 0.65], [-8, -6, 4]], // the pull drags it down
      [0.35, [-0.2, 0.3, 0.55], [-8, -6, 20]],
      [0.56, [-0.2, 0.26, 0.55], [-8, -6, 18]],
      [0.66, [-0.2, 0.42, 0.55], [-10, -6, 30]], // punched home
      [0.74, [-0.2, 0.08, -0.25], [-4, -4, 4]],
      [0.9, [-0.2, 0.12, -0.25], [-6, -4, 8]],
      [1, Z, Z],
    ],
    R: R_GRIP,
    L: [
      [0, "rest"],
      [0.13, "along", [0], null, "cup"],
      [0.2, "along", [0], null, "cup"],
      [0.28, "along", [13], null, "cup", "cell"],
      [0.34, "along", [26, -8, -8, 0], null, "cup", "cell"],
      [0.44, "eye", BELT, null, "cup", "cell"],
      [0.55, "along", [24, -10, -6, 4], [0, 0, -0.6], "cup", "cell"],
      [0.61, "along", [14, -4, 0, 0], null, "cup", "cell"],
      [0.65, "along", [0], null, "cup"],
      [0.7, "along", [10], null, "open"],
      ...handleKeys(0.77),
    ],
    gone: [[0.28, 0.63]],
    parts: {
      cell: [
        [0, Z],
        [0.19, Z],
        [0.27, [11, 0, 0]],
        [0.28, Z],
      ],
      handle: handlePart(0.77),
    },
    toss: [[0.37, "cell", "hand", [-20, -50, -40]]],
    snd: [[0.08, "thud"], [0.22, "out"], [0.47, "thud"], [0.64, "in"], [0.66, "slap"], ...handleSnd(0.77)],
  },
};
// working the action after a shot: the bolt run with the right hand, or the pump racked (within the gun's fire cooldown)
const CYCLES = {
  bolt: {
    gun: [
      [0, Z, Z],
      [0.24, [0.04, 0.12, -1.15], [10, 4, 4]],
      [0.45, [0.04, 0.18, -1.15], [4, 4, 4]],
      [0.66, [0.04, 0.08, -1.15], [14, 4, 2]],
      [1, Z, Z],
    ],
    R: [
      [0, "rest"],
      [0.1, "rest"],
      [0.22, "bolt", [0, 3, 0], null, "pinch"],
      [0.32, "bolt", [0, -2, 7], null, "pinch"],
      [0.45, "bolt", [-15, -2, 7], null, "pinch"],
      [0.62, "bolt", [0, -2, 7], null, "pinch"],
      [0.72, "bolt", [0, 2, 0], null, "pinch"],
      [0.94, "rest"],
      [1, "rest"],
    ],
    parts: {
      bolt: [
        [0, Z],
        [0.22, Z],
        [0.32, Z, [0, 0, -1.2]],
        [0.45, [0, -18, 0], [0, 0, -1.2]],
        [0.62, Z, [0, 0, -1.2]],
        [0.72, Z],
      ],
    },
    toss: [[0.44, "brass", ["bolt", [-2, 4, 6]], [-60, 60, 130]]],
    snd: [
      [0.3, "click"],
      [0.42, "back"],
      [0.61, "fwd"],
      [0.71, "click"],
    ],
  },
  pump: {
    elbow: { "-1": [40, -120, -70], 1: [34, 68, -102] }, // the left elbow out wide, so the pump is seen
    gun: [
      [0, Z, Z],
      [0.3, [-0.35, 0.12, -0.5], [4, -4, 12]],
      [0.5, [-0.4, -0.08, -0.6], [-22, -4, 4]], // the whole gun comes back with it
      [0.72, [-0.35, 0.2, -0.45], [10, -4, 14]],
      [1, Z, Z],
    ],
    L: [
      [0, "rest"],
      [0.25, "rest"],
      [0.5, "rest", [-22, 0, 0]],
      [0.58, "rest", [-22, 0, 0]],
      [0.76, "rest", [0, 0, 0]],
      [1, "rest"],
    ],
    parts: {
      pump: [
        [0, Z],
        [0.25, Z],
        [0.5, [0, -22, 0]],
        [0.58, [0, -22, 0]],
        [0.76, Z],
      ],
    },
    toss: [[0.5, "shell", ["gate", [10, -6, 9]], [-50, 90, 90]]],
    snd: [
      [0.45, "back"],
      [0.73, "fwd"],
    ],
  },
};
// into the hands' own table, under names handsAction gives
const RL_ELBOW = { "-1": [60, -48, -135], 1: [34, 68, -102] };
for (const [k, a] of Object.entries(RELOADS))
  HANDS["reload:" + k] = Object.assign(a, { pivot: [30, 52, 14], reload: true, elbow: a.elbow || RL_ELBOW });
for (const [k, a] of Object.entries(CYCLES)) HANDS["cycle:" + k] = Object.assign(a, { pivot: [30, 52, 14], cycle: true });

// ---- choosing
// how a gun is loaded: by its body first (b), then its type. The first test that passes
const RELOAD_PICK = [
  [b => b.recv === "revolver", "revolver"],
  [b => b.barrel === "twin" && b.mag === "none", "break"],
  [(b, t) => b.mag === "tube" && b.fore === "pump" && t === "scatter", "tube"],
  [b => b.mag === "tube", "tubeRack"],
  [b => b.mag === "belt", "belt"],
  [b => b.mag === "pan", "pan"],
  [(b, t) => b.barrel === "rail" && t === "sniper", "rail"],
  [(b, t) => t === "smart", "smart"],
  [b => b.mag === "drum", "drum"],
  [b => b.mag === "top", "top"],
  [b => b.mag === "side", "side"],
  [b => b.bolt, "bolt"],
  [(b, t) => t === "pistol", "grip"],
  [(b, t) => t === "cannon", "slam"],
  [(b, t) => t === "smg", "swap"],
  [(b, t) => t === "heavy", "heavybox"],
  [() => true, "rock"],
];
// a gun's body and type, from how it was built (gunModel's args)
const gunBodyOf = g => ({ mag: "straight", fore: "none", ...((g.args && g.args[4] && g.args[4].body) || {}) });
const reloadKind = (g = GUNM) => {
  const b = gunBodyOf(g),
    t = (g.args && g.args[2]) || "pistol";
  return RELOAD_PICK.find(([test]) => test(b, t))[1];
};
// what a gun works after each shot, or null
const cycleKind = (g = GUNM) => {
  const b = gunBodyOf(g),
    t = g.args && g.args[2];
  return t === "sniper" && b.bolt ? "bolt" : t === "scatter" && b.fore === "pump" ? "pump" : null;
};
// the names of a gun's moving parts (the magazine apart)
const partNames = g => {
  const c = cycleKind(g);
  return [...new Set([RELOADS[reloadKind(g)], c && CYCLES[c]].flatMap(a => (a ? Object.keys(a.parts || {}) : [])))].filter(
    n => n !== "cell",
  );
};

// ---- cutting the parts out
// the gun's pieces for its moving parts: the two rest bodies with them taken out, and each part as its own model
function cutParts(g, kit) {
  const names = partNames(g),
    body = gunBodyOf(g),
    bare = gunPart(g, "bare").g,
    specs = names.map(n => ({ n, ...PARTS[n](g, body) })),
    at = i => [i % 60, (((i / 60) | 0) % 146) - YOFF, (i / 8760) | 0],
    boxes = specs.map(() => [99, -1, 999, -1, 99, -1]),
    owner = new Int8Array(bare.length).fill(-1);
  for (let i = 0; i < bare.length; i++) {
    if (bare[i] === 255) continue;
    const p = at(i),
      k = specs.findIndex(s => s.cut(...p));
    if (k < 0) continue;
    owner[i] = k;
    p.forEach(
      (v, j) => ((boxes[k][j * 2] = Math.min(boxes[k][j * 2], v)), (boxes[k][j * 2 + 1] = Math.max(boxes[k][j * 2 + 1], v))),
    );
  }
  const rest = from => {
    const src = gunPart(g, from).g,
      m = prop(60, 146, 40, (set, ell, out) => {
        for (let i = 0; i < src.length; i++) out[i] = owner[i] >= 0 && src[i] === bare[i] ? 255 : src[i];
        const fill = (x0, x1, y0, y1, z0, z1, c) => set(x0, x1, y0 + YOFF, y1 + YOFF, z0, z1, c);
        specs.forEach((s, k) => s.fill && boxes[k][1] >= 0 && s.fill(fill));
      });
    m.s = g.s;
    return m;
  };
  kit.parts = {};
  specs.forEach((s, k) => {
    let [x0, x1, y0, y1, z0, z1] = boxes[k],
      m;
    if (s.build) {
      m = prop(9, 4, 4, set => ([x0, y0, z0] = s.build(set)));
    } else if (x1 < 0) return;
    else
      m = prop(x1 - x0 + 1, y1 - y0 + 1, z1 - z0 + 1, (set, ell, out) => {
        for (let z = z0; z <= z1; z++)
          for (let y = y0; y <= y1; y++)
            for (let x = x0; x <= x1; x++) {
              const i = (z * 146 + y + YOFF) * 60 + x;
              if (owner[i] === k) out[((z - z0) * (y1 - y0 + 1) + y - y0) * (x1 - x0 + 1) + x - x0] = bare[i];
            }
      });
    m.s = HVOX;
    m.pivot = [s.hinge[0] - x0, s.hinge[1] - y0, s.hinge[2] - z0];
    kit.parts[s.n] = { m, at: s.hinge };
  });
  // (built when first wanted, or ahead by warmHands)
  for (const from of ["one", "bare"]) {
    let m = null;
    Object.defineProperty(kit, from, { get: () => m || (m = rest(from)), configurable: true });
  }
  return kit;
}
// a cell with a band of light round it (live), or with its lights dead
function cellVariant(cell, live) {
  const { X, Y, Z, g } = cell.m,
    m = prop(X, Y, Z, (set, ell, out) => {
      for (let i = 0; i < g.length; i++) {
        if (g[i] === 255) continue;
        const z = (i / (X * Y)) | 0;
        out[i] = live ? (z > Z * 0.25 && z < Z * 0.75 ? 27 : g[i]) : g[i] >= 16 ? 0 : g[i] === 15 ? 8 : g[i];
      }
    });
  m.s = HVOX;
  m.pivot = cell.m.pivot;
  return m;
}

// ---- playing
// the parts' places at time t: { name: [offset, turn] }; from: where they were when the action before was cut, blended u
function partState(act, t, from, u) {
  const out = {};
  for (const src of [act && act.parts, from])
    for (const n in src || {}) {
      if (out[n]) continue;
      let off = Z,
        rot = Z;
      const keys = act && act.parts && act.parts[n];
      if (keys) {
        const [a, b, k] = keysAt(keys, t, true);
        off = vMix(a[1], b[1], k);
        rot = vMix(a[2] || Z, b[2] || Z, k);
      }
      const was = from && from[n];
      if (was) ((off = vMix(was[0], off, u)), (rot = vMix(was[1], rot, u)));
      out[n] = [off, rot];
    }
  return out;
}
const inSpan = (spans, t) => !!spans && spans.some(([a, b]) => t >= a && t < b);
// a gun point (by name, and an offset on it) in view space
function gunAt(gun, name, off = Z) {
  const p = RPOINTS[name](gun);
  return vAdd(gun.o, along(gun.A, [p[0] + off[0], p[1] + off[1] + YOFF, p[2] + off[2]]));
}
// the gun drawn open: the rest of it, its magazine where it is, its parts where they are, what lies on it
function drawGunParts(kit, gun, act, t, parts, body, l) {
  body.pivot = GUNM.pivot;
  drawHeld(body, vAdd(gun.o, along(gun.A, GUNM.pivot)), gun.A, l);
  for (const n in kit.parts) {
    const p = kit.parts[n],
      [off, rot] = parts[n] || [Z, Z];
    drawHeld(
      p.m,
      vAdd(gun.o, along(gun.A, [p.at[0] + off[0], p.at[1] + off[1] + YOFF, p.at[2] + off[2]])),
      rot === Z ? gun.A : turned(gun.A, rot),
      l,
    );
  }
  const cell = kit.cell;
  if (cell.seen && !inSpan(act && act.gone, t)) {
    const [off, rot] = parts.cell || [Z, Z],
      s = seatOf(cell),
      k = off[0],
      p = [s[0] + cell.pull[1] * k, s[1] + cell.pull[0] * k, s[2] + cell.pull[2] * k],
      m = inSpan(act && act.dead && [act.dead], t)
        ? cell.dead
        : inSpan(act && act.live && [act.live], t)
          ? cell.live
          : k > 1 || !cell.seated
            ? cell.m
            : cell.seated;
    drawHeld(m, vAdd(gun.o, along(gun.A, p)), rot === Z ? gun.A : turned(gun.A, rot), l);
  }
  if (!act) return;
  for (const [item, a, b, at, off] of act.extra || [])
    if (t >= a && t < b) drawHeld(heldThing(item), gunAt(gun, at, off), gun.A, l);
  if (act.glow) {
    const [a, b, from, to] = act.glow,
      k = (t - a) / (b - a);
    if (k < 0 || k > 1) return;
    const p = gunAt(gun, ...from),
      q = gunAt(gun, ...to);
    for (let i = 0; i < 5; i++) if (i <= k * 7 && i >= k * 7 - 3) drawHeld(heldThing("glow"), vMix(p, q, i / 4), gun.A, l);
  }
}
// what was let go: flying on from where it left, falling
function drawTosses(act, t, ctx, len, l) {
  for (const [at, what, from, v] of act.toss || []) {
    const s = (t - at) * len;
    if (s < 0 || s > 0.35) continue;
    let p, A;
    if (from === "hand") {
      const arm = handArm(act.L, at - 0.001, -1, ctx, true);
      ((p = vAdd(arm.w, along(arm.A, arm.hand.hold))), (A = arm.A));
    } else {
      if (!ctx.gun) continue;
      const c = ctx.cell,
        k = from[1];
      p =
        from[0] === "along"
          ? vAdd(ctx.gun.o, along(ctx.gun.A, [c.c[0] + c.pull[1] * k, c.c[1] + YOFF + c.pull[0] * k, c.c[2] + c.pull[2] * k]))
          : gunAt(ctx.gun, from[0], from[1]);
      A = ctx.gun.A;
    }
    p = vAdd(p, [v[0] * s * HVOX, v[1] * s * HVOX, (v[2] - 700 * s) * s * HVOX]);
    drawHeld(handThing(what, ctx), p, turned(A, [s * 4, s * 7, -s * 5]), l);
  }
}
// the model for a thing a key or a toss names
const handThing = (item, ctx) =>
  item === "cell"
    ? ctx.cell.m
    : item === "live" || item === "dead"
      ? ctx.cell[item]
      : item === "can"
        ? heldThing(ctx.can)
        : heldThing(item);
const MAGSEAT = [22, 13, -1];
// a heavy gun sinks and sways while it is loaded, and settles at the end. heft 0 to 1 (WHEFT, 15a)
function weighed(turn, off, k, heft) {
  // held out a little and to the right while it is worked, so your view stays clear
  const out = smooth01(clamp(Math.min(k, 1 - k) / 0.12, 0, 1));
  off = [off[0] + MAGSEAT[0] * out, off[1] + MAGSEAT[1] * out, off[2] + MAGSEAT[2] * out];
  if (!heft) return [turn, off];
  const load = Math.sin(Math.PI * Math.min(1, k * 1.15)),
    end = k > 0.86 ? Math.sin((Math.PI * (k - 0.86)) / 0.14) : 0;
  return [
    [turn[0] + heft * 0.04 * Math.sin(k * 13) * load, turn[1], turn[2] + heft * 0.09 * Math.sin(k * 9) * load],
    [off[0], off[1] + heft * 3 * Math.sin(k * 11) * load, off[2] - heft * (4 * load + 7 * end)],
  ];
}

// ---- sound: each step once, as the reload (or the action) passes it. Run from gunTick (13-walk), so it is heard in
// either view; a jump (a dodge finishing it) passes the steps silently
function reloadSounds() {
  const rel = P.rel > 0,
    cyc = !rel && cycling();
  if (!rel && !cyc) return void (RL.name = "");
  const name = rel ? "reload:" + reloadKind() : "cycle:" + cycleKind(),
    k = rel ? 1 - P.rel / (P.relLen || relTime()) : 1 - P.cd / P.cycLen,
    list = HANDS[name].snd;
  if (name !== RL.name || k < RL.k - 0.3) Object.assign(RL, { name, i: 0, k: 0 });
  const jumped = k - RL.k > 0.25;
  while (RL.i < list.length && list[RL.i][0] <= k) {
    RL.pitch = 1.2 - 0.45 * stat("heft", 0);
    if (!jumped) sfx("reload_" + list[RL.i][1]);
    RL.i++;
  }
  RL.k = k;
}
// are you working the action of the gun in your hands after a shot
const cycling = () => P.cycGun === GUNM && P.cd > 0 && P.cycLen > 0 && P.rel <= 0 && S.mag > 0 && S.armed && P.gun >= 1;
// a shot fired (13-walk): the action to be worked, if this gun has one
function startCycle() {
  P.cycGun = cycleKind() ? GUNM : null;
  P.cycLen = P.cd;
}

// ---- your body in third person: the guards' reload poses (13t-acts) over your own legs
// the arms [left elbow, left hand, right elbow, right hand] of each moment, per class of gun; null: the guards' own
// (a long gun braced). short: held close and worked high; heavy: at the belly, slow and low
const RL_BODY = {
  short: {
    tip: [
      [-8.4, 1.5, 33],
      [-1.8, 8.5, 32],
      [8, 1, 33],
      [2.4, 8.5, 33.5],
    ],
    belt: [
      [-9.4, -1, 32],
      [-6.4, 2.4, 25],
      [8, 1, 33],
      [2.4, 8.5, 33.5],
    ],
    draw: [
      [-9.6, 1, 31],
      [-5.6, 7, 27.5],
      [8, 1, 33],
      [2.4, 8.5, 33.5],
    ],
    feed: [
      [-8.6, 2.5, 30],
      [0, 8.5, 29.5],
      [8, 1, 33],
      [2.4, 8.5, 33.5],
    ],
    seat: [
      [-8.6, 2.5, 31],
      [0.6, 8.2, 31.5],
      [8, 1, 33],
      [2.4, 8.5, 34],
    ],
  },
  long: null,
  heavy: {
    tip: [
      [-9, 2, 29],
      [-2, 8, 26],
      [9.6, -1, 29],
      [3.8, 4.5, 27],
    ],
    belt: [
      [-10, -1, 30],
      [-7.4, 2.5, 22],
      [9.6, -1, 29],
      [3.8, 4.5, 27],
    ],
    draw: [
      [-10.5, 2, 28],
      [-7, 8, 23],
      [9.6, -1, 28],
      [3.8, 4.5, 25.5],
    ],
    feed: [
      [-9.6, 3, 27],
      [-0.4, 7.5, 24],
      [9.6, -1, 28],
      [3.8, 4.5, 25],
    ],
    seat: [
      [-9.4, 3, 28],
      [0.6, 7, 27],
      [9.6, -1, 28.5],
      [3.8, 4.5, 26],
    ],
  },
};
// the moments of a reload on the body, and how far through it each lasts
const RL_MOMENTS = [
  ["tip", 0.14],
  ["belt", 0.36],
  ["draw", 0.52],
  ["feed", 0.8],
  ["seat", 1],
];
const rlClass = type =>
  type === "heavy" ? "heavy" : type === "rifle" || type === "sniper" || type === "scatter" ? "long" : "short";
// your body reloading in the pose `name` (its legs): built in spare time; the last one shown stands in until then
function reloadPose(name, cls, moment) {
  const C = PVOX.reloads || (PVOX.reloads = { m: new Map(), last: null }),
    id = `${name}|${cls}|${moment}`;
  let m = C.m.get(id);
  if (m === undefined) {
    C.m.set(id, null);
    warmLater(() => C.m.get(id) || buildReloadPose(C, id, name, cls, moment), true);
  }
  if (m) C.last = m;
  return m || C.last;
}
function buildReloadPose(C, id, name, cls, moment) {
  const own = RL_BODY[cls],
    pose = LOOP_POSES[moment],
    m = voxPerson(PVOX.armed.look, name, loopArms(own ? { ...pose, arms: own[moment] } : pose));
  if (LAZY[LAZY.length - 1] === m) LAZY.pop();
  if (m.lo) Object.assign(m.lo, { raw: m.raw, limbs: m.limbs });
  void m.faces;
  C.m.set(id, m);
  return m;
}
// the model for your body while you reload (playerBody, 13-walk), or null. ph, mv, cr, mode: as bodyPose takes them
function reloadBody(ph, mv, cr, mode) {
  if (!(P.rel > 0 && S.armed)) return null;
  const k = 1 - P.rel / (P.relLen || relTime()),
    // (every other frame of a walk is enough under busy arms)
    name = poseName(ph, mv, false, cr, mode)[0].replace(/\d+$/, d => d - (d % 2));
  return reloadPose(name, rlClass(gunKind()), RL_MOMENTS.find(([, end]) => k < end)?.[0] || "seat");
}
// (the standing ones made ahead as a reload starts in third person)
function warmReloadBody() {
  if (TPV && PVOX) for (const [moment] of RL_MOMENTS) reloadPose("idle", rlClass(gunKind()), moment);
}

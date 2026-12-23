// ===== acts: what a standing body does, and the small things that lie about or fly =====
// Guards on duty and the market's people are not one frozen model each: an act is a short loop of poses (ACTS, data),
// each pose a few numbers (LOOP_POSES: legs, hips, spine, head, arms, the rifle, a thing in the hand) that voxPerson
// turns into a posed body. A body is built once per look and pose, in spare time (13r warmLater) or, while nothing is
// wrong anywhere, one a frame when first wanted; never in a fight's frame (the plain pose stands in until it is made).
// Also here: the turn on the spot (small steps, the head leading), and the voxel pickups and thrown things.

// ---- poses ----
// sq: how far the hips sit down (plan voxels); sp: the trunk [lean, side, twist]; hip: the pelvis over the feet
// [across, forward]; sh: the shoulders lifted; hd: the head [yaw (their left), pitch (down), roll]; legs: [[knee,
// ankle] right, left], each [across, forward, height]; arms: [left elbow, left hand, right elbow, right hand] as in
// ARM_POSES, on the chest (they follow the spine) unless world; gun: [stock, muzzle] of the guard's gun (in the same
// frame as the arms), or null; item: what else the hands hold (LOOP_ITEMS)
const LEGS_STAND = [
    [
      [-2.3, 0.5, 13],
      [-2.3, 0, 2.6],
    ],
    [
      [2.3, 0.5, 13],
      [2.3, 0, 2.6],
    ],
  ],
  // on one knee, as the plain crouch
  LEGS_KNEEL = [
    [
      [-2.3, 5.5, 15],
      [-2.3, 4.5, 2.6],
    ],
    [
      [2.3, 1.5, 2.4],
      [2.3, -8.6, 2.8],
    ],
  ],
  // down on the heels
  LEGS_SQUAT = [
    [
      [-3.8, 11, 13],
      [-3.4, 5.5, 2.6],
    ],
    [
      [3.8, 11, 13],
      [3.4, 5.5, 2.6],
    ],
  ],
  // bent to something: the right foot forward, the left back
  LEGS_LUNGE = [
    [
      [-2.6, 7, 13],
      [-2.6, 7.5, 2.6],
    ],
    [
      [2.6, 2, 12],
      [2.6, -2.5, 2.6],
    ],
  ],
  // one foot off the deck, a small step of a turn
  stepLegs = i =>
    LEGS_STAND.map((l, k) =>
      k === i
        ? [
            [l[0][0] * 1.2, 2.6, 13.6],
            [l[1][0] * 1.3, 0.8, 4.4],
          ]
        : l,
    );
// the arms: a guard's rifle carried (voxRifleCarry's own numbers), and loose arms
const ARMS_CARRY = [
    [-8.6, 2.5, 32],
    [-2.6, 5.6, 35.8],
    [9, 0.5, 32.5],
    [3.4, 5, 31.6],
  ],
  GUN_CARRY = [
    [5.6, 4.6, 29.5],
    [-7.6, 6.6, 42.5],
  ],
  GUN_BACK = [
    [6, -6, 29],
    [-6, -6.5, 46],
  ],
  // lowered in the right hand, the muzzle down ahead
  GUN_LOW = [
    [8, -1.5, 30],
    [5.5, 13, 18],
  ],
  GRIP_LOW = [8, 3, 27.5],
  ELBOW_LOW = [9.8, -1.5, 32];
// the right arm holding the rifle lowered, with the left arm as given
const lowArm = (le, lh) => [le, lh, ELBOW_LOW, GRIP_LOW];
const POSE0 = {
  sq: 0,
  sp: [0, 0, 0],
  hip: [0, 0],
  sh: [0, 0],
  hd: [0, 0, 0],
  legs: LEGS_STAND,
  arms: ARMS_CARRY,
  gun: GUN_CARRY,
  item: null,
  world: false,
  back: false, // the gun slung on the back: it rides the trunk, whatever the arms do
  face: null,
};
// every pose by name (blends between two, "a|b", are added as they are wanted)
const LOOP_POSES = {};
const loopKey = (name, o, from) => (LOOP_POSES[name] = { ...(from ? LOOP_POSES[from] : POSE0), ...o });
// -- guards --
loopKey("carry", {});
loopKey("breath", { sh: [0.7, 0.7], gun: GUN_CARRY.map(p => [p[0], p[1], p[2] + 0.5]) });
loopKey("shift", { hip: [1.5, 0.3], sp: [0, -0.06, 0], hd: [0, 0.05, 0.06] });
loopKey("lookL", { hd: [0.65, 0, 0] });
loopKey("lookR", { hd: [-0.65, 0, 0] });
loopKey("wideL", { hd: [1.05, 0, 0], sp: [0, 0, 0.14] });
loopKey("wideR", { hd: [-1.05, 0, 0], sp: [0, 0, -0.14] });
// a hand shading the visor, the rifle in the other
loopKey("visor", { arms: lowArm([-10, 6, 41], [-2.6, 6.2, 49.2]), gun: GUN_LOW, hd: [0.25, -0.05, 0] });
loopKey("visor2", { hd: [-0.45, -0.05, 0] }, "visor");
// talking: the left hand makes the points, the rifle hangs in the right
loopKey("sayA", { arms: lowArm([-7.5, 2, 33], [-6, 9, 36]), gun: GUN_LOW, hd: [0.1, 0, 0] });
loopKey("sayB", { arms: lowArm([-8.5, 2.5, 33.5], [-9.6, 8, 34]), gun: GUN_LOW, hd: [-0.15, 0, 0.1] });
loopKey("sayC", { arms: lowArm([-7.5, 3, 34], [-3.5, 8, 39.5]), gun: GUN_LOW, hd: [0, 0.08, 0] });
loopKey("hear", { hd: [0, 0, 0] });
loopKey("nod", { hd: [0, 0.3, 0] });
// at a console: the rifle slung on the back, both hands on the keys, looking down at them
loopKey("typeA", {
  sp: [0.14, 0, 0],
  hd: [0, 0.32, 0],
  gun: GUN_BACK,
  back: true,
  world: true,
  arms: [
    [-7.4, 4, 34],
    [-3.6, 12.6, 35.2],
    [7.4, 4, 34],
    [3.6, 11.6, 36.6],
  ],
});
loopKey(
  "typeB",
  {
    hd: [0.05, 0.34, 0],
    arms: [
      [-7.4, 4, 34],
      [-4.8, 11.4, 36.6],
      [7.4, 4, 34],
      [2.6, 12.8, 35.2],
    ],
  },
  "typeA",
);
// up from the keys to the screen
loopKey("typeUp", { hd: [-0.2, 0.02, 0], sp: [0.05, 0, 0] }, "typeA");
// bent to the crates: a hand on the edge, the other on the thigh, the rifle on the back
loopKey("peer", {
  legs: LEGS_LUNGE,
  sq: 2,
  hip: [0, 9],
  sp: [0.5, 0, 0],
  hd: [0, 0.12, 0],
  gun: GUN_BACK,
  back: true,
  world: true,
  arms: [
    [-8, 8, 30],
    [-4.5, 14, 24],
    [9, 18, 36],
    [5, 34, 37],
  ],
});
loopKey(
  "peerLow",
  {
    sp: [0.62, 0, 0.08],
    hd: [0.3, 0.25, 0],
    arms: [
      [-8, 8, 29],
      [-4.5, 14, 23],
      [9, 18, 31],
      [4, 34, 31],
    ],
  },
  "peer",
);
// resting on the heels: elbows on the knees, the rifle across the thighs
loopKey("sit", {
  legs: LEGS_SQUAT,
  sq: 12,
  sp: [0.5, 0, 0],
  hd: [0, -0.3, 0],
  world: true,
  arms: [
    [-7.2, 9.5, 27],
    [-3.2, 14, 29],
    [7.2, 9.5, 27],
    [3.6, 13.5, 29],
  ],
  gun: [
    [8.5, 13, 28.5],
    [-10, 15, 31.5],
  ],
});
loopKey("sitLook", { hd: [0.55, -0.3, 0] }, "sit");
loopKey("sitDown", { hd: [-0.15, 0.1, 0.08], sp: [0.56, 0, 0], sh: [0.6, 0.6] }, "sit");
// on the radio: the left hand to the side of the helmet, the head tipped to it, the rifle lowered
loopKey("radio", { arms: lowArm([-10.5, 4, 40], [-5.6, 2.2, 47]), gun: GUN_LOW, hd: [0.1, 0.06, 0.22] });
loopKey("radio2", { hd: [-0.25, 0.16, 0.24] }, "radio");
loopKey("radioK", { legs: LEGS_KNEEL, sq: 8 }, "radio");
loopKey("radioK2", { legs: LEGS_KNEEL, sq: 8 }, "radio2");
// reloading: the rifle tipped down, the left hand takes a cell from the belt, seats it, and the rifle comes back up
const GUN_TIP = [
    [6, 3, 35],
    [-9, 10.5, 25],
  ],
  reloadArms = (le, lh) => [le, lh, [9.5, 0, 32], [3.6, 5, 31.4]];
loopKey("tip", { arms: reloadArms([-8.6, 3, 32], [-2.6, 8, 28.5]), gun: GUN_TIP, hd: [0, 0.4, 0] });
loopKey("belt", { arms: reloadArms([-9.6, -1, 33], [-6, 3.8, 26]), gun: GUN_TIP, hd: [0.3, 0.45, 0], item: "nomag" });
loopKey("draw", { arms: reloadArms([-10, 2, 31], [-6.5, 8, 28]), gun: GUN_TIP, hd: [0.25, 0.4, 0], item: "cellOut" });
loopKey("feed", { arms: reloadArms([-9, 3, 29], [-0.2, 7, 25.5]), gun: GUN_TIP, hd: [0, 0.45, 0], item: "cellOut" });
loopKey("seat", { arms: reloadArms([-9, 3, 30], [0.8, 6.4, 29]), gun: GUN_TIP, hd: [0, 0.45, 0] });
loopKey("raise", {
  arms: reloadArms([-8.6, 2.5, 32], [-1.6, 9, 32]),
  gun: [
    [5.4, 3.5, 33],
    [-3, 17, 34],
  ],
  hd: [0, 0.1, 0],
});
for (const n of ["tip", "belt", "draw", "feed", "seat", "raise"]) loopKey(n + "K", { legs: LEGS_KNEEL, sq: 8 }, n);
// searching: rifle low and ready, the head going side to side
loopKey("seek", {
  sq: 1.2,
  sp: [0.12, 0, 0],
  gun: [
    [5, 3, 34.5],
    [-2.5, 17, 28],
  ],
  arms: [
    [-8.4, 4, 32],
    [-0.6, 10.6, 30.4],
    [9.2, 0.5, 32.5],
    [3.8, 6, 32.6],
  ],
});
loopKey("seekL", { hd: [0.7, 0.04, 0], sp: [0.12, 0, 0.16] }, "seek");
loopKey("seekR", { hd: [-0.7, 0.04, 0], sp: [0.12, 0, -0.16] }, "seek");
// turning on the spot: a small step with each foot, the head already where it is going
for (const [side, yaw] of [
  ["L", 0.5],
  ["R", -0.5],
]) {
  loopKey("step0" + side, { legs: stepLegs(0), hd: [yaw, 0, 0] });
  loopKey("step1" + side, { legs: stepLegs(1), hd: [yaw, 0, 0] });
  loopKey("turn" + side, { hd: [yaw, 0, 0] });
}

// -- the market's people (no rifle; a warden's pistol stays on the hip) --
// a pose for one of them from its arm rows ([left elbow, left hand, right elbow, right hand])
const folk = (name, arms, o = {}, from) => loopKey(name, { gun: null, ...(arms ? { arms } : {}), ...o }, from);
folk("down", ARM_POSES.down);
folk("downB", null, { sh: [0.6, 0.6] }, "down");
folk("downL", null, { hd: [0.55, 0, 0], hip: [1.2, 0] }, "down");
folk("downR", null, { hd: [-0.55, 0, 0], hip: [-1.2, 0] }, "down");
folk("downNod", null, { hd: [0, 0.28, 0] }, "down");
for (const n of ["talkA", "talkB", "talkC", "talkD"]) folk(n, ARM_POSES[n], { hd: [n < "talkC" ? 0.12 : -0.1, 0, 0] });
// for the turn on the spot, loose arms
for (const [side, yaw] of [
  ["L", 0.5],
  ["R", -0.5],
]) {
  folk("pstep0" + side, null, { legs: stepLegs(0), hd: [yaw, 0, 0] }, "down");
  folk("pstep1" + side, null, { legs: stepLegs(1), hd: [yaw, 0, 0] }, "down");
  folk("pturn" + side, null, { hd: [yaw, 0, 0] }, "down");
}
// minding the stall: the hands busy at the counter's height, sorting stock
const counterArms = (lx, ly, lz, rx, ry, rz) => [
  [-7.4, 2.5, 33],
  [lx, ly, lz],
  [7.4, 2.5, 33],
  [rx, ry, rz],
];
folk("mindA", counterArms(-4.4, 9, 33, 3, 10.6, 35.6), { sp: [0.12, 0, 0], hd: [0.1, 0.32, 0] });
folk("mindB", counterArms(-2, 11, 35.6, 4.8, 8.6, 33), { sp: [0.12, 0, 0.1], hd: [-0.15, 0.32, 0] });
folk("mindC", counterArms(-4, 9, 33, 4, 9, 33), { hd: [0.2, -0.04, 0] });
// restocking: a box taken up from low on the stack and set on top
const boxArms = (z, y, x = 4) => [
  [-8, y * 0.35, (z + 36) / 2],
  [-x, y, z],
  [8, y * 0.35, (z + 36) / 2],
  [x, y, z],
];
folk("takeLow", boxArms(23, 25), {
  legs: LEGS_LUNGE,
  sq: 6,
  hip: [0, 7],
  sp: [0.7, 0, 0],
  hd: [0, -0.1, 0],
  item: "box",
  world: true,
});
folk("carryBox", boxArms(33, 9, 3.6), { sp: [0.04, 0, 0], hd: [0, 0.15, 0], item: "box", world: true });
folk("putHigh", boxArms(42, 24), {
  legs: LEGS_LUNGE,
  sq: 1,
  hip: [0, 8],
  sp: [0.2, 0, 0],
  hd: [0, -0.3, 0],
  item: "box",
  world: true,
});
// sweeping: both hands on the broom, its head going side to side on the deck
for (const [n, x, tw] of [
  ["sweepL", -8, 0.3],
  ["sweepC", -1, 0],
  ["sweepR", 6, -0.3],
])
  folk(
    n,
    [
      [-8.6, 4, 31],
      [-0.6 + x * 0.2, 9.4, 29],
      [8.6, 1.5, 32.5],
      [2.6 + x * 0.08, 5.6, 36],
    ],
    { sp: [0.22, 0, tw], sq: 1, hd: [0, 0.34, 0], item: { kind: "broom", x } },
  );
// eating on the heels, a bowl in the left hand
const eatArms = hand => [[-7.4, 6, 31], [-2.6, 9.6, 33], [7.6, 5.5, 32], hand];
folk("bowl", eatArms([0.6, 10.6, 35]), { legs: LEGS_SQUAT, sq: 12, sp: [0.28, 0, 0], hd: [0, 0.22, 0], item: "bowl" });
folk("spoon", eatArms([1.6, 8.4, 40.5]), { hd: [0, 0.14, 0] }, "bowl");
folk("mouth", eatArms([1.2, 7.2, 43.2]), { hd: [0, 0.06, 0] }, "bowl");
folk("chew", eatArms([0.6, 10.6, 35]), { hd: [0.3, -0.12, 0] }, "bowl");
// buying: pointing at what they want, weighing something in the hand, thinking it over
folk("point", ARM_POSES.point, { hd: [-0.1, 0.1, 0] });
const weighArms = z => [
  [-6.8, 0, 33.5],
  [-7, 0, 27],
  [7.6, 2.5, 33],
  [4.4, 9.4, z],
];
folk("weigh", weighArms(33.5), { hd: [-0.2, 0.34, 0], item: "goods" });
folk("weighUp", weighArms(36), { hd: [-0.2, 0.24, 0], item: "goods" });
const THINK = ARM_POSES.think.map((p, i) => (i === 3 ? [p[0], p[1] + 0.6, p[2] - 3.6] : p));
folk("think", THINK, { hd: [0, 0.06, 0.08] });
// looking: leaning in to see, a hand to the chin
folk("lean", THINK, { sp: [0.3, 0, 0], sq: 1.4, hip: [0, 1.5], hd: [0.15, -0.1, 0.1] });
folk("lean2", null, { hd: [-0.3, -0.06, -0.08] }, "lean");
// watching: arms crossed, or on the hips
folk("cross", ARM_POSES.cross);
folk("crossL", ARM_POSES.cross, { hd: [0.65, 0, 0] });
folk("hips", ARM_POSES.hips, { hip: [1.2, 0] });
folk("hipsR", ARM_POSES.hips, { hip: [1.2, 0], hd: [-0.65, 0, 0] });
// cowering: down small, the arms over the head, trembling
const cowerArms = d => [
  [-9.4, 6, 46 + d],
  [-1.8 + d, 2.4, 49.6 + d],
  [9.4, 6, 46 - d],
  [2 + d, 1, 50.4],
];
folk("cowerA", cowerArms(0), {
  legs: LEGS_SQUAT,
  sq: 13,
  sp: [0.66, 0, 0],
  hd: [0, 0.3, 0],
  face: { eyes: "shut", mouth: "open", brow: "worried" },
});
folk("cowerB", cowerArms(0.7), { sh: [0.7, 0.7] }, "cowerA");
// hands up and open, well clear of the head, swaying a little
const raisedArms = d => [
  [-10.6, 1, 40],
  [-10 + d, 2, 49.5],
  [10.6, 1, 40],
  [10 + d, 2, 49.5],
];
folk("upA", raisedArms(0), { face: { brow: "worried", mouth: "open" } });
folk("upB", raisedArms(0.9), { hip: [1, 0], sh: [0.5, 0.5] }, "upA");
folk("upC", raisedArms(-0.9), { hip: [-1, 0] }, "upA");

// ---- acts: loops of [seconds, pose]; a pose eases into the next through a half-way body ----
const ACTS = {
  stand: {
    k: [
      [1.3, "carry"],
      [1.2, "breath"],
      [1, "carry"],
      [1.4, "lookL"],
      [1.2, "shift"],
      [1.1, "breath"],
      [1.5, "lookR"],
      [1.2, "shift"],
    ],
  },
  watch: {
    k: [
      [1.5, "wideL"],
      [0.8, "carry"],
      [1.5, "wideR"],
      [0.7, "carry"],
      [1.6, "visor"],
      [1.4, "visor2"],
      [0.9, "carry"],
    ],
  },
  talk: {
    k: [
      [0.7, "sayA"],
      [0.6, "sayB"],
      [0.5, "sayA"],
      [0.8, "sayC"],
    ],
  },
  listen: {
    k: [
      [1.2, "hear"],
      [0.3, "nod"],
      [0.3, "hear"],
      [0.3, "nod"],
      [1.6, "hear"],
    ],
  },
  console: {
    k: [
      [0.4, "typeA"],
      [0.4, "typeB"],
      [0.3, "typeA"],
      [0.5, "typeB"],
      [1.2, "typeUp"],
      [0.4, "typeA"],
      [0.4, "typeB"],
    ],
  },
  inspect: {
    k: [
      [1.8, "peer"],
      [1.6, "peerLow"],
    ],
  },
  rest: {
    k: [
      [2.4, "sit"],
      [1.6, "sitLook"],
      [1.2, "sit"],
      [2, "sitDown"],
    ],
  },
  radio: {
    k: [
      [0.9, "radio"],
      [0.7, "radio2"],
    ],
  },
  radioK: {
    k: [
      [0.9, "radioK"],
      [0.7, "radioK2"],
    ],
  },
  // (timed by e.reload over TAC.reload: the seconds add to 1.8)
  reload: {
    once: true,
    fast: true,
    k: [
      [0.25, "tip"],
      [0.3, "belt"],
      [0.25, "draw"],
      [0.35, "feed"],
      [0.3, "seat"],
      [0.35, "raise"],
    ],
  },
  reloadK: {
    once: true,
    fast: true,
    k: [
      [0.25, "tipK"],
      [0.3, "beltK"],
      [0.25, "drawK"],
      [0.35, "feedK"],
      [0.3, "seatK"],
      [0.35, "raiseK"],
    ],
  },
  search: {
    k: [
      [0.9, "seek"],
      [1, "seekL"],
      [0.5, "seek"],
      [1, "seekR"],
    ],
  },
  mind: {
    k: [
      [0.5, "mindA"],
      [0.5, "mindB"],
      [0.4, "mindA"],
      [0.6, "mindB"],
      [1.4, "mindC"],
    ],
  },
  restock: {
    k: [
      [1, "takeLow"],
      [0.7, "carryBox"],
      [1.1, "putHigh"],
      [0.6, "carryBox"],
    ],
  },
  sweep: {
    k: [
      [0.35, "sweepL"],
      [0.25, "sweepC"],
      [0.35, "sweepR"],
      [0.25, "sweepC"],
    ],
  },
  eat: {
    k: [
      [0.8, "bowl"],
      [0.3, "spoon"],
      [0.5, "mouth"],
      [0.3, "spoon"],
      [0.6, "bowl"],
      [1.4, "chew"],
    ],
  },
  chat: {
    k: [
      [0.8, "talkA"],
      [0.7, "talkB"],
      [0.8, "talkC"],
      [0.9, "talkD"],
    ],
  },
  hear: {
    k: [
      [1.4, "down"],
      [0.3, "downNod"],
      [0.3, "down"],
      [1.2, "downB"],
      [1.5, "downL"],
    ],
  },
  buy: {
    k: [
      [1.2, "point"],
      [0.5, "weigh"],
      [0.4, "weighUp"],
      [0.4, "weigh"],
      [0.4, "weighUp"],
      [1.2, "think"],
    ],
  },
  look: {
    k: [
      [2.2, "lean"],
      [1.6, "lean2"],
      [1, "think"],
    ],
  },
  watchFolk: {
    k: [
      [2.4, "cross"],
      [1.6, "crossL"],
      [2, "hips"],
      [1.6, "hipsR"],
    ],
  },
  cower: {
    fast: true,
    k: [
      [0.1, "cowerA"],
      [0.1, "cowerB"],
    ],
  },
  surrender: {
    k: [
      [0.9, "upA"],
      [0.7, "upB"],
      [0.9, "upA"],
      [0.7, "upC"],
    ],
  },
  stepL: {
    k: [
      [0.1, "step0L"],
      [0.1, "turnL"],
      [0.1, "step1L"],
      [0.1, "turnL"],
    ],
    fast: true,
  },
  stepR: {
    k: [
      [0.1, "step0R"],
      [0.1, "turnR"],
      [0.1, "step1R"],
      [0.1, "turnR"],
    ],
    fast: true,
  },
  pstepL: {
    k: [
      [0.1, "pstep0L"],
      [0.1, "pturnL"],
      [0.1, "pstep1L"],
      [0.1, "pturnL"],
    ],
    fast: true,
  },
  pstepR: {
    k: [
      [0.1, "pstep0R"],
      [0.1, "pturnR"],
      [0.1, "pstep1R"],
      [0.1, "pturnR"],
    ],
    fast: true,
  },
};
const LOOP_CFG = { fps: 10, ease: 0.2, far: 9, turn: 0.44, turnRate: 3.6, step: 0.32, keep: 220 }; // far: cells; turn: radians before the feet move
// two poses mixed, k of the way from a to b (what can't be mixed is taken from the nearer one)
function mixPose(a, b, k) {
  const mix = (x, y) => (Array.isArray(x) ? x.map((v, i) => mix(v, y[i])) : x + (y - x) * k),
    near = k < 0.5 ? a : b,
    r = { ...near };
  for (const n of ["sq", "sp", "hip", "sh", "hd", "legs"]) r[n] = mix(a[n], b[n]);
  r.arms = mix(a.arms, b.arms);
  if (a.gun && b.gun && a.back === b.back) r.gun = mix(a.gun, b.gun);
  return r;
}
// the name of the body half way between two poses, made when first asked for
function midPose(a, b) {
  const id = a < b ? a + "|" + b : b + "|" + a;
  if (!LOOP_POSES[id]) LOOP_POSES[id] = mixPose(LOOP_POSES[a], LOOP_POSES[b], 0.5);
  return id;
}
// each act laid out as a line of pose names, LOOP_CFG.fps a second (so reading it costs nothing), and the bodies it needs
for (const A of Object.values(ACTS)) {
  A.line = [];
  A.k.forEach(([sec, pose], i) => {
    const next = A.k[(i + 1) % A.k.length][1],
      n = Math.round(sec * LOOP_CFG.fps),
      ease =
        A.fast || next === pose || (A.once && i === A.k.length - 1)
          ? 0
          : Math.min(n - 1, Math.round(LOOP_CFG.ease * LOOP_CFG.fps));
    for (let f = 0; f < n; f++) A.line.push(f < n - ease ? pose : midPose(pose, next));
  });
  A.ids = [...new Set(A.line)];
}
// the pose name of an act at time t
function loopPose(name, t) {
  const A = ACTS[name],
    n = A.line.length,
    f = Math.floor(t * LOOP_CFG.fps);
  return A.line[A.once ? (f < 0 ? 0 : f >= n ? n - 1 : f) : ((f % n) + n) % n];
}

// ---- building ----
// a guard's gun, from its stock to its muzzle: the rifle, or (a warden's) a pistol in the right hand
function loopGun(q, P, at, hand) {
  if (!P.gun || !q.o.gun) return;
  if (!q.o.rifle) return voxHandGun(q, hand);
  const { cap } = q,
    W = P.back && q.limbs.warp,
    on3 = p => (W ? W.body([q.cx + p[0], q.cy + p[1], q.T(p[2])]) : at(p)),
    a = on3(P.gun[0]),
    b = on3(P.gun[1]),
    on = k => a.map((v, i) => v + (b[i] - v) * k);
  cap(a, on(0.22), 1.5, 1.4, 15);
  cap(on(0.22), on(0.6), 1.3, 1.2, 14);
  cap(on(0.6), b, 0.9, 0.9, 0);
  if (P.item !== "nomag" && P.item !== "cellOut") {
    const m = on(0.36);
    cap([m[0], m[1], m[2] - 0.4], [m[0] + 0.4, m[1] + 0.4, m[2] - 3.4], 0.7, 0.7, 0);
  }
}
// what else the hands hold in a pose: q's plan tools, lh and rh the hands, at the pose's frame
const LOOP_ITEMS = {
  nomag: () => {},
  cellOut: (q, lh) => {
    q.cap([lh[0], lh[1] + 0.8, lh[2] - 0.6], [lh[0], lh[1] + 0.8, lh[2] + 2.8], 1, 1, 15);
    q.cap([lh[0], lh[1] + 1.5, lh[2] + 1.6], [lh[0], lh[1] + 1.5, lh[2] + 2.2], 0.9, 0.9, 27);
  },
  bowl: (q, lh, rh) => {
    q.ell(lh[0] + 0.6, lh[1] + 0.6, lh[2] + 1.9, 2.6, 2.6, 1.3, 13);
    q.ell(lh[0] + 0.6, lh[1] + 0.6, lh[2] + 3, 1.8, 1.8, 0.6, 3);
    q.cap([rh[0], rh[1], rh[2] + 1], [rh[0] - 1, rh[1] - 0.4, rh[2] + 2.8], 0.4, 0.4, 12);
  },
  goods: (q, lh, rh) => q.ell(rh[0], rh[1] + 0.4, rh[2] + 2.4, 1.6, 1.6, 1.6, 4),
  box: (q, lh, rh) => {
    const m = lh.map((v, i) => (v + rh[i]) / 2),
      [x, y, z] = m.map(Math.round);
    q.set(x - 3, x + 3, y - 2, y + 3, z - 2, z + 3, 7);
    q.set(x - 3, x + 3, y - 2, y + 3, z, z + 1, 15);
  },
  broom: (q, lh, rh, it) => {
    const head = [q.cx + it.x, q.cy + 17, 2],
      top = rh.map((v, i) => v + (v - head[i]) * 0.14);
    q.cap(head, top, 0.6, 0.6, 2);
    q.ell(head[0], head[1], 2.2, 3.4, 1.5, 1.2, 13);
    q.ell(head[0], head[1] + 0.4, 1.1, 3.8, 1.9, 1.1, 3);
  },
};
// the arms of a pose, hung off the shoulders the posed trunk gives (voxPerson's arms as a function)
function loopArms(P) {
  return (q, arm, sL, sR) => {
    const { cx, cy, T } = q,
      W = !P.world && q.limbs.warp,
      at = v => {
        const p = [cx + v[0], cy + v[1], T(v[2])];
        return W ? W.body(p) : p;
      },
      wide = v => (v[0] > 0 ? 1 : -1) * Math.abs(v[0]) * q.BW,
      elbow = v => at([wide(v), v[1], v[2]]),
      hangs = (e, h) => e[2] - h[2] > 5 && Math.hypot(e[0] - h[0], e[1] - h[1]) < 1.5, // a loose arm (voxArms)
      lh = arm(sL, elbow(P.arms[0]), at(P.arms[1]), false, !hangs(P.arms[0], P.arms[1])),
      rh = arm(sR, elbow(P.arms[2]), at(P.arms[3]), false, !hangs(P.arms[2], P.arms[3]));
    loopGun(q, P, at, rh);
    const it = P.item && (typeof P.item === "string" ? { kind: P.item } : P.item);
    if (it) LOOP_ITEMS[it.kind](q, lh, rh, it);
  };
}
// a look's body in one pose
function buildPose(look, id) {
  const P = LOOP_POSES[id];
  return voxPerson(look, "idle", loopArms(P), P.hd, {
    spine: P.sp,
    squat: P.sq,
    hip: P.hip,
    shrug: P.sh,
    legs: P.legs,
    far: (P.sp && P.sp[0] > 0.3) || P.legs === LEGS_LUNGE, // bent well over or reaching: a roomier grid, or the head is cut off at its edge
    face: P.face || undefined,
  });
}
// make a body and every face of it, outside the queue of models waiting to be meshed
function makePose(v, id) {
  const m = buildPose(v.look, id);
  if (LAZY[LAZY.length - 1] === m) LAZY.pop();
  if (m.lo) {
    Object.assign(m.lo, { raw: m.raw, limbs: m.limbs });
    void m.lo.faces;
  }
  void m.faces;
  m.seen = ++LOOP_SEEN;
  LOOP_LIVE.push([v, id, m]);
  if (LOOP_LIVE.length > LOOP_CFG.keep) dropStalest();
  return (v.acts[id] = m);
}
// the posed bodies kept (each is about half a megabyte): past LOOP_CFG.keep the one unseen the longest goes
const LOOP_LIVE = [];
let LOOP_SEEN = 0;
function dropStalest() {
  let k = 0;
  for (let i = 1; i < LOOP_LIVE.length; i++) if (LOOP_LIVE[i][2].seen < LOOP_LIVE[k][2].seen) k = i;
  const [v, id] = LOOP_LIVE.splice(k, 1)[0];
  delete v.acts[id];
}
// is anything wrong anywhere (then no body may be built in the frame it is wanted)
const fightOn = () => HOSTILE || ENEMIES.some(e => e.aggro && !e.dead);
let LOOP_MADE = -1; // the frame (TIME) a body was last built on demand
// a set's body in a pose, or null while it isn't made yet (it is queued, or built now when all is calm)
function gactModel(v, id) {
  const C = v.acts || (v.acts = Object.create(null)),
    m = C[id];
  if (m) {
    m.seen = ++LOOP_SEEN;
    return m;
  }
  if (LOOP_MADE !== TIME && !fightOn()) {
    LOOP_MADE = TIME;
    return makePose(v, id);
  }
  if (m === undefined) {
    C[id] = null; // queued
    warmLater(() => v.acts[id] || makePose(v, id), true);
  }
  return null;
}
// queue the bodies of some acts for a set, to be made in spare time
function warmActs(v, names) {
  const C = v.acts || (v.acts = Object.create(null)),
    ids = names.flatMap(n => ACTS[n].ids).filter(id => C[id] === undefined);
  for (const id of ids) {
    C[id] = null;
    warmLater(() => v.acts[id] || makePose(v, id));
  }
}
// what a fight or a fright needs is made ahead; the rest of the day's acts as they're first seen (memory)
on("reset", () => {
  for (const v of new Set(ENEMIES.map(e => e.vox || EV)))
    warmActs(v, ["stand", "reload", "reloadK", "radio", "radioK", "search"]);
  for (const v of new Set(PEOPLE.map(p => p.vox))) warmActs(v, ["cower", "surrender"]);
});

// ---- on the spot: turning, and which act ----
// the way a standing body is drawn facing: it holds until its real facing is more than LOOP_CFG.turn away, then comes round
// in small steps. free: moving, aiming or otherwise not standing, so it follows at once
function turnStep(e, fa, free) {
  let s = e.tn;
  if (!s) s = e.tn = { fa, on: false, ph: 0, t: TIME, d: 0 };
  const dt = TIME - s.t;
  if (dt === 0 && !free) return s;
  s.t = TIME;
  const d = angDiff(s.fa, fa);
  if (free || dt > 0.3 || dt < 0 || Math.abs(d) > 2.6) {
    s.fa = fa;
    s.on = false;
    s.d = 0;
    return s;
  }
  if (Math.abs(d) > LOOP_CFG.turn) s.on = true;
  if (s.on) {
    const a = Math.sign(d) * Math.min(Math.abs(d), LOOP_CFG.turnRate * dt);
    s.fa += a;
    s.ph += Math.abs(a);
    if (Math.abs(d) - Math.abs(a) < 0.04) s.on = false;
  }
  s.d = angDiff(s.fa, fa);
  return s;
}
// the body to draw for act `name` at time t: eased from what was shown before through a half-way body; null while
// the bodies aren't made. quick: no easing (a reload is timed)
function loopShow(e, v, name, t, from) {
  let s = e.an;
  if (!s) s = e.an = { name: null, id: from, mid: null, t: -9 };
  const id = loopPose(name, t);
  if (s.name !== name) {
    s.name = name;
    s.mid = !s.id || s.id === id || ACTS[name].fast ? null : midPose(s.id, id);
    s.t = TIME;
  }
  let m = null;
  if (s.mid && TIME - s.t < LOOP_CFG.ease && (m = gactModel(v, s.mid))) return m;
  m = gactModel(v, id);
  if (m) s.id = id;
  return m;
}
// which act a guard is in (null: the plain poses); its time is left in ACT_T (no allocation: this runs every frame)
let ACT_T = 0;
function guardAct(e, aim) {
  const war = HOSTILE || e.aggro,
    still = !e.mv,
    low = e.crk > 0.5 && e.task !== "rest";
  ACT_T = TIME + (e.sd || 0) * 1.7;
  if (e.tell > 0 || e.burst > 0) return null;
  if (war && e.reload > 0) {
    ACT_T = TAC.reload - e.reload;
    return still ? (low ? "reloadK" : "reload") : null;
  }
  if (still && ((!HOSTILE && e.aggro && e.callT > 0 && e.callT < 1e9) || (e.radioT > TIME && !aim)))
    return low ? "radioK" : "radio";
  if (!still || aim || low) return null;
  if (e.st === "search" || e.st === "hunt") return "search";
  if (war) return null;
  if (TALK.p === e) return speaking(e) ? "talk" : "listen";
  if (e.task === "talk" && e.talkT > 0 && !e.waitT) return TIME < (e.barkT || 0) - 1 ? "talk" : "listen";
  return e.task === "console" || e.task === "inspect" || e.task === "rest" || e.task === "watch" ? e.task : "stand";
}
// acts that stay where they are when the body turns under them
const ON_FEET = { stand: 1, watch: 1, talk: 1, listen: 1, search: 1, hear: 1, chat: 1, watchFolk: 1, mind: 1 };
// give a guard's drawn body (b, from enemyBody) its act: the model and the way it faces. aim: its gun is up
function actGuard(e, b, aim) {
  const slow = e.slideT > 0 || e.held,
    s = turnStep(e, b.fa, e.mv || aim || slow);
  b.fa = s.fa;
  if (slow || Math.hypot(e.x - CX, e.y - CY) > LOOP_CFG.far) return b;
  let name = guardAct(e, aim),
    t = ACT_T;
  if (!name) {
    if (e.an) ((e.an.name = null), (e.an.id = "carry"));
    if (!s.on) return b;
    name = "stand";
  }
  if (ON_FEET[name] && s.on) ((name = s.d > 0 ? "stepR" : "stepL"), (t = s.ph / LOOP_CFG.step / LOOP_CFG.fps));
  const v = e.vox || EV;
  // standing about, the head keeps to where they look while the body hasn't come round
  let m = null;
  if ((name === "stand" || name === "watch") && Math.abs(s.d) > 0.2) m = gactModel(v, s.d > 0 ? "lookR" : "lookL");
  m = m || loopShow(e, v, name, t, "carry");
  if (m) ((b.m = m), (b.oz = e.lift || 0));
  return b;
}
// is someone saying something now: to you in a talk (13k), or over their own head
const speaking = p => (TALK.p === p ? TIME >= TALK.say.t0 && TIME < TALK.say.t1 : TIME < (p.barkT || 0) - 1);
// which act one of the market's people is in (null: the plain poses)
function personAct(p) {
  if (p.act === "cower") return "cower";
  if (p.act === "hands") return "surrender";
  if (p.mv || p.act === "aim") return null;
  if (TALK.p === p || p.act === "chat") return speaking(p) ? "chat" : "hear";
  if (p.state !== "calm") return null;
  return (
    { mind: "mind", restock: "restock", sweep: "sweep", eat: "eat", buy: "buy", look: "look", watch: "watchFolk" }[p.act] || null
  );
}
// one of the people's act: the model (null: draw them plainly), and fa, the way they're drawn facing. The same object
// every time (no allocation: this runs every frame)
const PERSON_SHOW = { m: null, fa: 0 };
function actPerson(p) {
  const s = turnStep(p, p.fa, p.mv || p.act === "aim"),
    r = PERSON_SHOW;
  r.fa = s.fa;
  r.m = null;
  if (p.mv || Math.hypot(p.x - CX, p.y - CY) > LOOP_CFG.far) return r;
  let name = personAct(p),
    t = TIME + p.sd * 1.7;
  if (s.on && (!name || ON_FEET[name])) ((name = s.d > 0 ? "pstepR" : "pstepL"), (t = s.ph / LOOP_CFG.step / LOOP_CFG.fps));
  if (name) r.m = loopShow(p, p.vox, name, t, "down");
  return r;
}

// ---- pickups and thrown things: small voxel models ----
// one as a model: a grid [X, Y, Z] filled by fn (13s HELD's way, or ITEM_MODELS'), s: cells a voxel; lit: the blink's
// bright half, its lights glowing; dim: the other, the lights off
function thingModel(src, s, lit) {
  const g = src.g.slice();
  for (let i = 0; i < g.length; i++) if (g[i] >= 16 && g[i] !== 255 && !lit) g[i] = g[i] - 16;
  return { faces: greedy(g, src.X, src.Y, src.Z, true), X: src.X, Y: src.Y, Z: src.Z, s };
}
// a little lamp on top of a thing, so the blink can be seen from any side
function beacon(src, c) {
  const { X, Y, Z, g } = src,
    out = new Uint8Array(X * Y * (Z + 2)).fill(255);
  out.set(g);
  for (let y = (Y >> 1) - 1; y <= Y >> 1; y++)
    for (let x = (X >> 1) - 1; x <= X >> 1; x++) for (let z = Z; z < Z + 2; z++) out[(z * Y + y) * X + x] = c;
  return { X, Y, Z: Z + 2, g: out };
}
const heldGrid = name => {
    const [[X, Y, Z], build] = HELD[name];
    return { X, Y, Z, g: prop(X, Y, Z, build).g };
  },
  THING_KINDS = {
    stim: () => [beacon(heldGrid("stim"), 16 + 5), 0.0085],
    cells: () => [beacon(ITEM_MODELS.cells(), 16 + 11), 0.0075],
    decoys: () => [beacon(heldGrid("decoys"), 16 + 2), 0.011],
    can: () => [beacon(heldGrid("can"), 16 + 3), 0.011],
    charge: () => [
      beacon(
        {
          X: 9,
          Y: 9,
          Z: 4,
          g: prop(9, 9, 4, (set, ell) => {
            ell(4.5, 4.5, 4.5, 4.5, 0, 2, 15);
            ell(4.5, 4.5, 3, 3, 3, 3, 14);
            set(0, 8, 4, 4, 1, 1, 16 + 2);
          }).g,
        },
        16 + 2,
      ),
      0.014,
    ],
  },
  THING_MADE = {};
// a kind's two models [dim, lit], made once
function thingPair(kind) {
  if (!THING_MADE[kind]) {
    const [src, s] = THING_KINDS[kind]();
    THING_MADE[kind] = [thingModel(src, s, false), thingModel(src, s, true)];
  }
  return THING_MADE[kind];
}
// draw one at (x, y): floor the height of what it is on or over, z its middle above the deck. o: the thing itself, which
// keeps its own tumble. flying: it turns end over end the way it goes; else it comes to lie on its side
function drawThing(o, kind, x, y, z, floor, flying, blink) {
  const m = thingPair(kind)[blink ? 1 : 0];
  if (o.rot === undefined) ((o.rot = flying ? 0 : Math.PI / 2), (o.rfa = (o.x * 7 + o.y * 13) % 6.28), (o.rt = TIME));
  const dt = clamp(TIME - o.rt, 0, 0.05);
  o.rt = TIME;
  if (flying) {
    o.rot += dt * 11;
    if (o.vx || o.vy) o.rfa = Math.atan2(o.vy, o.vx);
    else if (o.tx !== undefined) o.rfa = Math.atan2(o.ty - o.sy, o.tx - o.sx);
  } else {
    // the nearest way of lying flat
    const lie = Math.PI / 2 + Math.round((o.rot - Math.PI / 2) / Math.PI) * Math.PI;
    o.rot += (lie - o.rot) * Math.min(1, dt * 14);
  }
  const hh = (m.Z * m.s) / 2,
    hw = (Math.max(m.X, m.Y) * m.s) / 2,
    c = Math.cos(o.rot),
    sn = Math.sin(o.rot),
    ext = Math.abs(c) * hh + Math.abs(sn) * hw, // half its height as it is turned
    mid = flying ? Math.max(z, floor + ext) : floor + ext,
    fx = Math.cos(o.rfa),
    fy = Math.sin(o.rfa),
    th = ((o.rot % 6.2832) + 6.2832) % 6.2832,
    tx = fx * th,
    ty = fy * th;
  o.tilt = o.tilt || [0, 0];
  o.tilt[0] = tx;
  o.tilt[1] = ty;
  // turned about its middle: the foot of the model goes the other way
  return drawVox(m, x - fx * Math.sin(th) * hh, y - fy * Math.sin(th) * hh, o.rfa, false, mid - Math.cos(th) * hh, o.tilt, 0.75);
}
// is the blink on
const blinkOn = seed => Math.sin(TIME * 4 + seed) > 0.35;
// a guard's bolt: a short bright streak along the way it flies
function boltStreak(b) {
  const len = 0.024,
    a = proj3(b.x, b.y, b.z),
    t = proj3(b.x - b.vx * len, b.y - b.vy * len, b.z - (b.vz || 0) * len);
  if (!a || !t || a[2] < 0.15) return;
  const n = Math.min(60, Math.ceil(Math.max(Math.abs(a[0] - t[0]), Math.abs(a[1] - t[1]), 1)));
  for (let i = n; i >= 0; i--) {
    const k = i / n, // 0 at the head
      x = a[0] + (t[0] - a[0]) * k,
      y = a[1] + (t[1] - a[1]) * k,
      d = a[2] + (Math.max(t[2], 0.15) - a[2]) * k,
      r = Math.max(1, Math.round(((0.05 * FV) / d) * (1 - k * 0.7)));
    for (let py = Math.round(y - r / 2), ey = py + r; py < ey; py++)
      for (let px = Math.round(x - r / 2), ex = px + r; px < ex; px++) {
        if (px < 0 || py < 0 || px >= W || py >= H || 1 / d < ZBUF[py * W + px]) continue;
        const core = k < 0.4 && px > x - r / 4 - 1 && px < x + r / 4;
        FB[py * W + px] = shade(core ? 20 : 19, d * 0.24, px, py);
      }
  }
}

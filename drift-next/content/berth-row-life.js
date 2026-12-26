// ===== what the people of Berth Row do: each has a short list of steps (13-scenes), most of them round and round =====
// Sill, who shares S4 with Vos and nurses dead charge packs back (his look as in content/people.js, where the rest are)
FOLK.sill = {
  voice: "old",
  name: "Sill",
  look: { h: 1.7, fat: -0.2, broad: 0.92, build: 0, skin: 12, hair: [0.55, 0.52, 0.48], style: "short", chin: "round", nose: "broad", wide: 1.02, gaunt: 0.35, old: true, beard: "short", top: "apron", suit: DYE.moss, patch: DYE.sand, dark: DYE.ink, side: 1, pushed: true, tools: true, hat: "knit", cap: DYE.umber },
  lines: ["Batteries weigh the same when they're empty.", "Leave me to it."],
}; // prettier-ignore
// the rest of the row: the two at N5, two who trade, the patcher, and Odd with the broom
Object.assign(FOLK, {
  tarn: { voice: "deep", name: "Tarn", look: { h: 1.84, fat: 0.12, broad: 1.04, build: 2, skin: 4, hair: [0.13, 0.1, 0.1], style: "buzz", chin: "square", nose: "broad", wide: 1.06, stubble: 0.4, top: "vest", suit: DYE.teal, under: DYE.umber, patch: DYE.mud, dark: DYE.ink, side: 1, knees: true }, lines: ["He owes. That's all."] },
  venn: { voice: "high", name: "Venn", look: { h: 1.72, fat: -0.8, broad: 0.9, build: 0, skin: 12, hair: [0.3, 0.2, 0.12], style: "short", chin: "pointed", nose: "straight", gaunt: 0.5, stubble: 0.3, top: "jersey", suit: DYE.sand, patch: DYE.rust, dark: DYE.mud, side: -1 }, lines: ["Don't look at me like that."] },
  seller: { voice: "woman", name: "Runner", look: { h: 1.67, fat: 0, broad: 0.92, fem: true, skin: 3, hair: [0.13, 0.1, 0.1], style: "bob", chin: "pointed", nose: "small", top: "coat", suit: DYE.plum, patch: DYE.ash, dark: DYE.ink, side: -1, hat: "knit", cap: DYE.teal }, lines: ["Not here to talk."] },
  buyer: { voice: "mid", name: "Runner", look: { h: 1.8, fat: 0.15, broad: 1.04, skin: 2, hair: [0.17, 0.13, 0.12], style: "short", chin: "strong", nose: "broad", beard: "short", top: "wrap", suit: DYE.moss, patch: DYE.umber, under: DYE.bone, dark: DYE.mud, side: 1 }, lines: ["Walk on."] },
  patch: { voice: "mid", name: "Runner", look: { h: 1.7, fat: 0.05, broad: 1.02, fem: true, skin: 4, hair: [0.3, 0.2, 0.12], style: "ponytail", chin: "strong", nose: "straight", top: "overall", suit: DYE.rust, patch: DYE.slate, dark: DYE.ink, side: 1, goggles: true, knees: true, tools: true, pushed: true }, lines: ["Stand clear of the sparks."] },
  odd: { voice: "old", name: "Odd", look: { h: 1.66, fat: -0.6, broad: 0.88, build: 0, skin: 4, hair: [0.55, 0.52, 0.48], style: "bald", chin: "long", nose: "broad", old: true, stubble: 0.6, gaunt: 0.5, top: "overall", suit: DYE.ash, patch: DYE.moss, dark: DYE.mud, side: -1 }, lines: ["Every day the same dirt.", "Something to do with my hands."] },
}); // prettier-ignore
// how each of them stands or carries their back (12-people: STANCE says what the words mean)
const STANCES = {
  maret: { rest: ["belt", "thigh"], shift: 0.03, width: 0.128, free: [0.02, 0.075], toe: 0.15 },
  ketch: { rest: ["belt", "belt"], on: -1, width: 0.142, free: [0.01, 0.02], toe: 0.18, stoop: -0.05 },
  w1: { rest: ["belt", "pocket"], shift: 0.055, free: [0.045, 0.075], heel: 0.32, toe: 0.12 },
  w2: { rest: ["pocket", "thigh"], on: -1, shift: 0.042, width: 0.092, free: [-0.025, 0.1], heel: 0.24, stoop: 0.08 },
  w3: { rest: ["thigh", "thigh"], shift: 0.025, free: [0, 0.035], stoop: -0.15, feet: 0.15, hips: 0.07 }, // shoulders against the wall
  hob: { on: -1, shift: 0.026, width: 0.155, free: [0.01, 0.04], toe: 0.26, stoop: 0.17, hips: 0.02 },
  ilse: { stoop: 0.2 },
  d1: { stoop: 0.07 },
  vos: { rest: ["pocket", "thigh"], shift: 0.038, free: [0.02, 0.06], heel: 0.16, stoop: 0.07 },
  sill: { stoop: 0.24, width: 0.12 },
  tarn: { width: 0.12, toe: 0.2, stoop: -0.05, rest: ["belt", "belt"] },
  venn: { on: -1, stoop: 0.14, free: [0.02, 0.07], heel: 0.2 },
  seller: { on: -1, shift: 0.04, free: [0.02, 0.06], rest: ["pocket", "thigh"] },
  buyer: { shift: 0.035, free: [0.03, 0.03], rest: ["belt", "pocket"] },
  patch: { width: 0.13 },
  odd: { stoop: 0.3, width: 0.13 },
};
addLife("berth-row", S => {
  const PI = Math.PI,
    N = -PI / 2,
    So = PI / 2,
    W = PI,
    who = id => PEOPLE.find(p => p.id === id),
    item = name => SCENES.items[name],
    // where each does their thing (metres, as the place's plan in NOTES.md has them; spots.people may say otherwise)
    maret = S.maret || { door: [13.36, -0.17], z: 0.26, yaw: N },
    // (on her own stool in the middle of her berth, side on to the door: from the hall you see the boot and the needle)
    ilse = S.ilse || { x: 24.15, z: -2.25, h: 0.43, yaw: 0 },
    ketch = S.ketch || { x: 2, z: 3.2, yaw: N },
    // (A sits at the table's east side, side on to the door: the middle of the table is open to anyone looking in)
    dA = S.diceA || { x: 36.96, z: 6.3, h: 0.45, yaw: W },
    dB = S.diceB || { x: 36.32, z: 6.84, h: 0.45, yaw: N },
    sl = S.sleeper || { x: 38.6, z: 3.07, h: 0.35, yaw: N },
    // Vos: on the stool in S4 to begin with, on the lobby's bench at the end
    vos = S.vos || { x: 23.9, z: 6.73, h: 0.45, yaw: 0 },
    vosBench = S.vosBench || { x: 53.1, z: -0.9, h: 0.46, yaw: So },
    // Sill: on the chair at the work bench along S4's back wall
    sill = S.sillSeat || { x: 25.05, z: 7.36, h: 0.45, yaw: So },
    // the washroom's door stands open: the first in line raps on its frame and calls in
    washDoor = S.washDoor || [18.23, 1.42, 3.33],
    line = S.line || [{ x: 18.45, z: 2.82, yaw: So }, { x: 19.7, z: 2.93, yaw: W }, { x: 20.6, z: 3.12, yaw: N }], // (the last leans on the wall) // prettier-ignore
    knockAt = S.knock || [(PLACE.story && PLACE.story.knock && PLACE.story.knock[0]) || 13.2, 2.95, So],
    rounds = S.rounds || [
      { x: 2, z: 0.32, yaw: N, knock: [2.16, 1.42, -0.17] },
      { x: 18.8, z: 0.32, yaw: N, knock: [18.96, 1.42, -0.17] },
      { x: 30, z: 3.02, yaw: So, knock: [29.84, 1.42, 3.57] },
      { x: 35.6, z: 0.32, yaw: N, knock: [35.76, 1.42, -0.17] },
      { x: 46.8, z: 3.02, yaw: So, knock: [46.64, 1.42, 3.57] },
    ];

  // ---------- Maret pounds on a door ----------
  const door = [maret.door[0], 1.43, maret.door[1]],
    into = [Math.cos(maret.yaw), 0, Math.sin(maret.yaw)],
    cock = ["hold", 1, [-0.27, 0.34, 0.17], [0, 1, 0.1], [0.3, 0, 1], 0.22, 1],
    bang = [
      cock,
      ["set", "leanWant", -0.04],
      ["wait", 0.06],
      ["set", "leanWant", 0.08],
      ["touch", 1, door, into, 0.13, 1, "fist", [0, 1, 0]],
      ["sfx", "knock", 0.9, door],
      ["wait", 0.05],
    ],
    crossed = [
      ["hold", 1, [0.08, 0.15, 0.278], [1, 0.25, -0.1], [0, 0, -1], 0.7, 0.3],
      ["hold", 0, [-0.085, 0.08, 0.27], [-1, 0.2, -0.1], [0, 0, -1], 0.7, 0.3],
    ],
    maretSteps = [
      ["walk", [[maret.door[0] - 0.12, maret.z]], 0.6, maret.yaw],
      ["look", door],
      ...bang,
      ...bang,
      ...bang,
      cock,
      ["set", "leanWant", 0.05],
      ["say", "Open up. I know you're in there.", 2.4],
      ["wait", 1.3],
      ...bang,
      ...bang,
      // her other hand flat on the door, her ear close to it
      ["all", ["touch", 0, [maret.door[0] - 0.33, 1.3, maret.door[1]], into, 0.8, 0.05, "palm", [0, 1, 0]], ["rest", 1, 0.8]],
      ["set", "leanWant", 0.18],
      ["set", "twistWant", -0.35],
      ["set", "tiltWant", 0.08],
      ["look", [maret.door[0] + 1.6, 1.35, maret.door[1] + 0.25]],
      ["wait", 2.6],
      ["say", "...I can hear you breathing.", 2.2],
      ["wait", 1.8],
      ["set", "leanWant", 0],
      ["set", "twistWant", 0],
      ["set", "tiltWant", 0],
      ["rest", 0, 0.7],
      ["look", "you"],
      ["wait", 1.2],
      ["all", ...crossed, ["look", door]],
      ["wait", 3.5],
      ["nod"],
      ["say", "Pay me, and I go.", 2],
      ["wait", 2],
      ["all", ["rest", 0, 0.7], ["rest", 1, 0.7]],
    ];

  // ---------- Ilse mends a boot: it is upside down in her left hand, her right sews the new sole on ----------
  const stitchEye = [0, 0, 0],
    sewAt = [0, 0, 0],
    sewL = [0.05, -0.06, 0], // where the thread last went in, on the boot
    sole = (dx, z) => o => toWorld(o, item("boot").F, dx, -0.058, z),
    downIn = [0, -1, 0],
    grip = ["hold", 0, [0.13, 0.07, 0.3], [-1, 0, 0.1], [0, 0, -1], 0.9, 0.55],
    pull = [-0.32, 0.27, 0.24],
    sew = (dx, z) => [
      ["set", "leanWant", 0.12],
      ["touch", 1, sole(dx, z), downIn, 0.6, 0.55, "needle", [0.45, -0.55, -0.7]],
      ["call", () => vset(sewL, dx, -0.06, z)],
      ["wait", 0.35],
      // the thread drawn out long to her side
      ["hold", 1, pull, [0.25, -0.1, 1], [0.6, -0.8, 0], 0.8, 0.6],
      ["sfx", "cloth", 0.25],
      ["wait", 0.3],
    ],
    ilseSteps = [
      ["look", () => item("boot").F.p],
      ...sew(0.03, -0.06),
      ...sew(0.03, -0.02),
      ...sew(0.03, 0.02),
      ...sew(0.03, 0.06),
      // she draws the thread tight and holds the boot up to look over the stitches
      ["set", "leanWant", 0.02],
      [
        "all",
        ["hold", 0, [0.16, 0.2, 0.34], [-1, 0, 0.1], [0, 0, -1], 0.9, 0.55],
        ["hold", 1, [-0.3, 0.4, 0.2], [0.2, 0.2, 1], [0.7, -0.6, 0], 0.9, 0.6],
      ],
      ["say", "The ninth pair this month.", 2.4],
      ["wait", 2.4],
      grip,
      ...sew(0.03, 0.09),
      ...sew(0.03, 0.05),
      ["look", "you"],
      ["wait", 1.6],
      ["look", () => item("boot").F.p],
      ...sew(0.03, 0.0),
    ];

  // ---------- Ketch counts cells out of his coat into a tin, and then back again ----------
  const slot = i => [-0.038 + (i % 2) * 0.076, 0.029, -0.024 + Math.floor(i / 2) * 0.048],
    inTin = i => () => toWorld([0, 0, 0], item("tin").F, ...slot(i)),
    atTin = () => item("tin").F.p,
    pocket = ["hold", 1, [-0.25, -0.02, 0.22], [0.5, -0.6, 0.5], [0.6, 0, -0.8], 0.6, 0.5],
    count = ["one", "two", "three", "four"],
    drop = i => [
      pocket,
      ["take", 1, "c" + i],
      ["wait", 0.2],
      ["look", atTin],
      ["put", 1, "c" + i, inTin(i), N, 0.9],
      ["call", p => (itemIn(item("c" + i), item("tin"), slot(i)), (p.nod = 0.5))],
      ["sfx", "cell", 0.8],
      ["say", count[i] + "...", 0.9],
      ["wait", 0.3],
    ],
    lift = i => [["look", atTin], ["grab", 1, "c" + i, 0.8], pocket, ["stow", 1, "c" + i], ["wait", 0.25]],
    ketchSteps = [
      ...drop(0),
      ...drop(1),
      ...drop(2),
      ...drop(3),
      ["hold", 1, [-0.24, -0.02, 0.26], [0.2, 0, 1], [0, -1, 0], 0.6, 0.3],
      ["look", atTin],
      ["wait", 2],
      ["say", "...four. Should be five.", 2.4],
      ["look", "you"],
      ["wait", 2.2],
      ...lift(3),
      ...lift(2),
      ...lift(1),
      ...lift(0),
      ["rest", 1, 0.7],
      ["wait", 2.5],
    ];

  // ---------- the line for the washroom ----------
  const [l1, l2, l3] = line,
    wash = [Math.cos(l1.yaw), 0, Math.sin(l1.yaw)],
    inside = [l1.x + 0.6, 1.4, 4.6],
    rap = [
      ["hold", 1, [-0.25, 0.32, 0.2], [0, 1, 0.1], [0.3, 0, 1], 0.28, 1],
      ["touch", 1, washDoor, wash, 0.14, 1, "fist", [0, 1, 0]],
      ["sfx", "knock", 0.7, washDoor],
    ],
    hips = [
      ["hold", 0, [0.23, 0.0, 0.03], [-0.35, -0.5, 0.8], [-1, 0, 0], 0.7, 0.35],
      ["hold", 1, [-0.23, 0.0, 0.03], [0.35, -0.5, 0.8], [1, 0, 0], 0.7, 0.35],
    ],
    w1Steps = [
      ["look", washDoor],
      ["wait", 2],
      ...rap,
      ...rap,
      ...rap,
      ["look", inside],
      ["set", "twistWant", 0.35],
      ["say", "Hurry up. I have to work.", 2.2],
      ["set", "leanWant", 0.18],
      ["set", "tiltWant", -0.1],
      ["rest", 1, 0.5],
      ["wait", 2.2],
      ["set", "leanWant", 0],
      ["set", "tiltWant", 0],
      ["set", "twistWant", 0],
      ["all", ...hips],
      ["look", () => who("w2").neck.p],
      ["wait", 3.5],
      ["look", washDoor],
      ["wait", 3],
      ["all", ["rest", 0, 0.7], ["rest", 1, 0.7]],
      ["wait", 4],
    ],
    low = ["hold", 1, [-0.19, 0.04, 0.24], [0.2, 0, 1], [1, 0, -0.2], 0.8, 0.6],
    sip = [
      ["hold", 1, [-0.085, 0.335, 0.215], [1, 0, 0.1], [0, -0.3, -1], 0.9, 0.6],
      ["hold", 1, [-0.08, 0.355, 0.2], [1, 0, 0.1], [0, -0.65, -0.75], 0.45, 0.6],
      ["wait", 0.8],
      low,
    ],
    w2Steps = [
      ["wait", 3],
      ...sip,
      ["look", () => who("w1").neck.p],
      ["wait", 4],
      ["say", "Water's rationed anyway.", 2.2],
      ["wait", 3],
      ["look", () => item("cup").F.p],
      ["wait", 2],
      ...sip,
      ["look", null],
      ["wait", 5],
    ],
    w3Steps = [
      ["wait", 5],
      // she leans out to see past the one ahead
      ["set", "tiltWant", 0.22],
      ["set", "leanWant", 0.1],
      ["look", washDoor],
      ["wait", 2.5],
      ["say", "Somebody's drowning in there.", 2.2],
      ["wait", 1.5],
      ["set", "tiltWant", 0],
      ["set", "leanWant", 0],
      ["wait", 2],
      // a yawn behind her hand, then she scratches her head
      ["set", "leanWant", -0.08],
      ["hold", 1, [0.0, 0.36, 0.19], [1, 0.35, 0], [0, 0, -1], 0.8, 0.15],
      ["set", "shut", true],
      ["wait", 1.4],
      ["set", "shut", false],
      ["set", "leanWant", 0],
      ["hold", 1, [-0.17, 0.5, 0.1], [0.5, 0.75, -0.3], [1, -0.4, 0], 0.8, 0.5],
      ["hold", 1, [-0.15, 0.53, 0.11], [0.5, 0.75, -0.3], [1, -0.4, 0], 0.18, 0.7],
      ["hold", 1, [-0.17, 0.5, 0.1], [0.5, 0.75, -0.3], [1, -0.4, 0], 0.18, 0.4],
      ["hold", 1, [-0.15, 0.53, 0.11], [0.5, 0.75, -0.3], [1, -0.4, 0], 0.18, 0.7],
      ["rest", 1, 0.9],
      ["look", null],
      ["wait", 5],
    ];

  // ---------- two at dice, across the round table ----------
  const TOP = 0.74,
    // the table's middle, between the two chairs
    mx = 36.4,
    mz = (dB.z + 5.76) / 2,
    on = (u, v, y = TOP) => [mx + u, y, mz + v],
    // a spot on the table as player `s` sees it (1 is A, -1 B): `back` from the middle towards them, `right` to their right
    pon = (s, back, right, y = TOP) => {
      const yaw = (s > 0 ? dA : dB).yaw,
        fx = Math.cos(yaw),
        fz = Math.sin(yaw);
      return [mx - fx * back - fz * right, y, mz - fz * back + fx * right];
    },
    CUP = TOP + 0.046,
    DIE = TOP + 0.024,
    cupAt = s => pon(s, 0.11, 0.16, CUP), // where the shaker stands, by the roller's right hand
    mouth = [0, 0, 0],
    // the shaker held out to the roller's right, at the height of the face, and rattled: seen from anywhere in the room
    shake = up => ["hold", 1, [-0.37, 0.34 + up, 0.25 + up * 0.5], [0.1, 0.15 + up * 5, 1], [1, 0, -0.1], 0.1, 0.75],
    rattle = ["sfx", "shaker", 0.8],
    fling = s => [
      // wound back high, then swung down and tipped out over the middle
      ["set", "leanWant", -0.02],
      ["hold", 1, [-0.34, 0.5, 0.12], [0, 0.8, 0.6], [1, 0, 0], 0.3, 0.75],
      ["wait", 0.12],
      ["set", "leanWant", 0.36],
      ["hold", 1, [-0.17, 0.17, 0.47], [0, -0.75, 0.65], [1, 0, 0], 0.17, 0.75],
      [
        "call",
        () => {
          const F = item("shaker").F;
          vadd(vcopy(mouth, F.p), mouth, F.y, 0.085);
          // (two throws of each roller: different faces, different places)
          for (let i = 0; i < 2; i++)
            itemThrow(
              item("die" + i),
              mouth,
              pon(s, i ? -0.07 : 0.02, i ? -0.07 : 0.03, DIE),
              i * 1.9 + s + SCENES.clock,
              0.62 + i * 0.13,
            );
        },
      ],
      ["wait", 0.37], // (they take that long to come down)
      ["sfx", "dice", 0.8],
    ],
    reachIn = [
      ["set", "leanWant", 0.48],
      ["set", "twistWant", 0.28],
      ["wait", 0.45],
    ],
    sitBack = [
      ["set", "leanWant", 0.06],
      ["set", "twistWant", 0],
    ],
    roll = s => [
      ["look", () => item("shaker").F.p],
      ...reachIn,
      ["grab", 1, "shaker", 0.8],
      ["show", "die0", false],
      ["show", "die1", false],
      ...sitBack,
      ["hold", 1, [-0.37, 0.34, 0.25], [0.1, 0.15, 1], [1, 0, -0.1], 0.6, 0.75],
      rattle,
      shake(0.08),
      shake(-0.05),
      shake(0.08),
      rattle,
      shake(-0.05),
      shake(0.08),
      shake(-0.05),
      rattle,
      shake(0.08),
      shake(-0.05),
      ...fling(s),
      ["wait", 0.45],
      ...reachIn,
      ["put", 1, "shaker", cupAt(s), 0, 0.6],
      ["lap", 1, 0.5],
      ...sitBack,
      ["signal", "rolled" + s],
    ],
    // both hands lying on the table in front of them
    onTable = s => [
      [
        "touch",
        0,
        pon(s, 0.27, -0.17),
        [0, -1, 0],
        0.6,
        0.3,
        "palm",
        [Math.cos((s > 0 ? dA : dB).yaw), 0, Math.sin((s > 0 ? dA : dB).yaw)],
      ],
      [
        "touch",
        1,
        pon(s, 0.27, 0.22),
        [0, -1, 0],
        0.6,
        0.3,
        "palm",
        [Math.cos((s > 0 ? dA : dB).yaw), 0, Math.sin((s > 0 ? dA : dB).yaw)],
      ],
    ],
    // won: both arms straight up over the head
    cheer = [
      ["set", "leanWant", -0.12],
      [
        "all",
        ["hold", 0, [0.34, 0.66, 0.08], [0.2, 1, 0], [0, 0, 1], 0.35, 0.95],
        ["hold", 1, [-0.34, 0.66, 0.08], [-0.2, 1, 0], [0, 0, 1], 0.35, 0.95],
      ],
      ["nod"],
      ["hold", 1, [-0.3, 0.56, 0.12], [-0.2, 1, 0], [0, 0, 1], 0.16, 0.95],
      ["hold", 1, [-0.34, 0.68, 0.08], [-0.2, 1, 0], [0, 0, 1], 0.16, 0.95],
      ["hold", 1, [-0.3, 0.56, 0.12], [-0.2, 1, 0], [0, 0, 1], 0.16, 0.95],
      ["hold", 1, [-0.34, 0.68, 0.08], [-0.2, 1, 0], [0, 0, 1], 0.16, 0.95],
      ["wait", 0.5],
    ],
    // lost: thrown back, both hands clutching the head, which shakes
    despair = [
      ["set", "leanWant", -0.16],
      [
        "all",
        ["hold", 0, [0.17, 0.52, 0.11], [-0.5, 1, 0], [-1, -0.3, 0], 0.45, 0.45],
        ["hold", 1, [-0.17, 0.52, 0.11], [0.5, 1, 0], [1, -0.3, 0], 0.45, 0.45],
      ],
      ["set", "tiltWant", 0.16],
      ["wait", 0.35],
      ["set", "tiltWant", -0.16],
      ["wait", 0.35],
      ["set", "tiltWant", 0.12],
      ["wait", 0.35],
      ["set", "tiltWant", 0],
      ["wait", 0.6],
    ],
    lookDice = ["look", () => item("die0").F.p],
    d1Steps = [
      ["say", "Double or nothing.", 1.8],
      ...roll(1),
      ["set", "leanWant", 0.3],
      lookDice,
      ["all", ...onTable(1)],
      ["until", "rolled-1"],
      ["set", "leanWant", 0.42],
      lookDice,
      ["wait", 0.7],
      ["say", "...No. Again.", 1.6],
      ...despair,
      ["set", "leanWant", 0.3],
      ["all", ...onTable(1)],
      ["wait", 1],
    ],
    d2Steps = [
      ["set", "leanWant", 0.3],
      ["all", ...onTable(-1)],
      ["look", () => item("shaker").F.p],
      ["until", "rolled1"],
      ["set", "leanWant", 0.42],
      lookDice,
      ["wait", 0.9],
      ["say", "You've nothing.", 1.8],
      // a finger at the dice, and back
      ["hold", 1, [-0.1, 0.16, 0.5], [0.2, -0.6, 0.8], [0, -1, -0.4], 0.35, 0.65],
      ["wait", 0.7],
      ...roll(-1),
      ["set", "leanWant", 0.4],
      lookDice,
      ["wait", 0.7],
      ["say", "Ha!", 1],
      ...cheer,
      ["set", "leanWant", 0.3],
      ["all", ...onTable(-1)],
      ["look", () => who("d1").neck.p],
      ["wait", 2.5],
    ];

  // ---------- asleep on a bedroll ----------
  const sleepSteps = [
    ["wait", 7],
    ["set", "dropWant", 0.32],
    ["set", "shut", false],
    ["nod"],
    ["say", "...no. Not that one.", 2.4],
    ["wait", 0.6],
    ["set", "shut", true],
    ["set", "dropWant", 0.7],
    ["set", "tiltWant", 0.1],
    ["wait", 6],
    ["hold", 1, [-0.05, 0.14, 0.22], [1, 0.1, 0.2], [0, 0, -1], 1.6, 0.4],
    ["wait", 5],
    ["set", "tiltWant", -0.04],
    ["lap", 1, 1.4],
  ];

  // ---------- S4: Sill at the bench nursing dead packs, Vos on the stool with one of them ----------
  // (when you come by the door they talk it over, and Vos goes to the shift: once only)
  const near = () => typeof QUEST !== "undefined" && QUEST.on && QUEST.dressed && BODY.z < 7.5 && Math.abs(BODY.x - 24.4) < 3.4,
    s4 = () => PLACE.doors.S4,
    lockBox = [25.38, 1.21, 3.33],
    BENCH = 0.74,
    workAt = [25.12, BENCH + 0.075, 7.9], // the open pack Sill works on
    leftAt = [24.6, BENCH, 7.9], // where Vos leaves the other one
    onWork = (dx, dz, up = 0) => [workAt[0] + dx, workAt[1] + up, workAt[2] + dz],
    probe = (dx, dz) => [
      ["touch", 1, onWork(dx, dz, 0.035), [0, -1, 0], 0.45, 0.55, "needle", [0.15, -0.6, 0.8]],
      ["touch", 1, onWork(dx, dz), [0, -1, 0], 0.16, 0.55, "needle", [0.15, -0.6, 0.8]],
      ["sfx", "cell", 0.25],
      ["wait", 0.5],
    ],
    atWork = [
      ["set", "leanWant", 0.2],
      ["set", "twistWant", 0],
      ["look", workAt],
      ["touch", 0, [workAt[0] + 0.15, BENCH + 0.012, workAt[2] - 0.05], [0, -1, 0], 0.7, 0.3, "palm", [-0.3, 0, 1]],
    ],
    sillwork = [
      ...atWork,
      ...probe(0.03, -0.02),
      ...probe(-0.02, 0.01),
      ...probe(0.0, -0.03),
      ["wait", 0.8],
      ...probe(-0.03, -0.01),
      // he sits back, shuts his eyes a moment, and bends to it again
      ["set", "leanWant", 0.0],
      ["hold", 1, [-0.16, 0.13, 0.3], [0.2, 0.2, 1], [1, 0, 0], 0.8, 0.5],
      ["set", "shut", true],
      ["wait", 1.3],
      ["set", "shut", false],
      ["wait", 0.6],
    ],
    lapPack = ["hold", 0, [0.1, 0.07, 0.3], [-0.45, 0, 1], [0, 1, 0], 0.8, 0.35],
    atSill = () => who("sill").neck.p,
    atVos = () => who("vos").neck.p,
    atPack = () => item("pack").F.p,
    vosSteps = [
      lapPack,
      ["look", atPack],
      ["when", near, 0.6],
      ["call", () => sceneStart("s4talk")],
    ],
    vosTalk = [
      // he lifts it where Sill can see it
      ["set", "leanWant", 0.06],
      ["hold", 0, [0.08, 0.22, 0.36], [-0.6, 0, 0.8], [0, 1, 0], 0.9, 0.35],
      ["wait", 0.5],
      ["say", "Your battery is cracked.", 1.8],
      ["wait", 0.7],
      ["look", atSill],
      ["signal", "vos1"],
      ["until", "sill1"],
      ["wait", 1.0],
      // and holds it out to him, his other hand open under it
      ["set", "twistWant", -0.4],
      ["set", "leanWant", 0.22],
      [
        "all",
        ["hold", 0, [-0.06, 0.2, 0.44], [-0.8, 0, 0.6], [0, 1, 0], 0.8, 0.35],
        ["hold", 1, [-0.28, 0.12, 0.34], [-0.2, 0.1, 1], [0, 1, 0], 0.8, 0.15],
      ],
      ["say", "It held four days. Last week.", 2.6],
      ["wait", 2.2],
      ["signal", "vos2"],
      ["until", "sill2"],
      // nothing comes. He takes it back, looks at it, drags a hand down his face
      ["wait", 0.9],
      ["set", "twistWant", 0],
      ["set", "leanWant", 0.14],
      ["all", lapPack, ["lap", 1, 0.8]],
      ["look", atPack],
      ["wait", 1.8],
      ["set", "shut", true],
      ["hold", 1, [-0.03, 0.43, 0.2], [0.5, 0.85, 0], [0, 0, -1], 0.8, 0.15],
      ["hold", 1, [-0.03, 0.33, 0.2], [0.5, 0.85, 0], [0, 0, -1], 0.9, 0.2],
      ["set", "shut", false],
      ["rest", 1, 0.5],
      ["wait", 0.5],
      // he gets up, leaves it on the bench and lays a hand on the old man's shoulder
      ["stand"],
      ["set", "gone", 1], // (from here on, a save puts Vos on the bench in the lobby)
      ["set", "leanWant", 0],
      ["walk", [[24.45, 7.42]], 0.5, 0.9],
      ["set", "leanWant", 0.3],
      ["put", 0, "pack", leftAt, 0.3, 0.9],
      ["set", "leanWant", 0.02],
      ["rest", 0, 0.6],
      ["face", 0.15],
      ["look", atSill],
      ["touch", 1, o => toWorld(o, who("sill").chest, -0.2, 0.34 * who("sill").k, 0), [0, -1, 0], 0.8, 0.25],
      ["signal", "vos3"],
      ["until", "sill3"],
      ["say", "...Shift. Right.", 1.8],
      ["wait", 1.0],
      ["rest", 1, 0.6],
      ["signal", "vos4"],
      ["look", null],
      [
        "walk",
        [
          [24.45, 6.0],
          [24.4, 4.3],
          [24.4, 2.95],
        ],
        0.9,
      ],
      ["walk", [[25.55, 2.88]], 0.6, So],
      // he pulls the door to behind him and sets the lock
      ["look", () => s4().at],
      [
        "call",
        () => {
          const d = s4();
          if (d.want) (sfx("doorShut", d.at), (d.want = 0));
        },
      ],
      ["when", () => s4().open === 0, 0.2],
      ["look", lockBox],
      ["touch", 1, lockBox, [0, 0, 1], 0.6, 0.55, "pinch"],
      ["wait", 0.2],
      ["call", () => ((s4().locked = true), sfx("locked", s4().at))],
      ["touch", 1, [lockBox[0], lockBox[1] - 0.05, lockBox[2]], [0, 0, 1], 0.14, 0.55, "pinch"],
      ["wait", 0.35],
      ["rest", 1, 0.6],
      // down the row to the lift lobby
      ["look", null],
      [
        "walk",
        [
          [26.6, 2.2],
          [50.2, 2.2],
          [52.2, 1.0],
          [53.1, -0.3],
        ],
        0.95,
      ],
      ["sit", vosBench],
      ["all", ["lap", 0, 0.8], ["lap", 1, 0.8]],
      ["call", () => sceneStart("voswait")],
    ],
    sillTalk = [
      // he hears, and finishes what he is at before he looks
      ...atWork,
      ["until", "vos1"],
      ...probe(0.02, 0.0),
      ["hold", 1, [-0.17, 0.12, 0.38], [0.15, 0, 1], [1, 0, 0], 0.5, 0.55],
      ["look", atVos],
      ["set", "twistWant", -0.2],
      ["wait", 1.1],
      ["say", "Then it's dead.", 1.8],
      ["wait", 1.5],
      ["signal", "sill1"],
      ["set", "twistWant", 0],
      ["look", workAt],
      ...probe(-0.02, -0.02),
      ["until", "vos2"],
      // a long look at the thing held out to him, and a shake of the head
      ["hold", 1, [-0.17, 0.1, 0.36], [0.15, 0, 1], [1, 0, 0], 0.5, 0.55],
      ["look", atPack],
      ["wait", 1.6],
      ["look", atVos],
      ["set", "tiltWant", 0.1],
      ["wait", 0.25],
      ["set", "tiltWant", -0.09],
      ["wait", 0.3],
      ["set", "tiltWant", 0],
      ["say", "Four days of nothing, now.", 2.4],
      ["wait", 1.8],
      ["signal", "sill2"],
      ["look", workAt],
      ...probe(0.02, -0.03),
      ...probe(-0.01, 0.02),
      // the hand on his shoulder: he stops, and does not turn round at once
      ["until", "vos3"],
      ["hold", 1, [-0.17, 0.08, 0.34], [0.15, 0, 1], [1, 0, 0], 0.6, 0.55],
      ["set", "leanWant", 0.08],
      ["wait", 0.9],
      ["look", atVos],
      ["wait", 0.7],
      ["nod"],
      ["say", "Go on. I'll look at it.", 2.2],
      ["wait", 1.6],
      ["signal", "sill3"],
      ["until", "vos4"],
      ["wait", 2.5],
      ["look", leftAt],
      ["wait", 2],
      ["call", () => sceneStart("sillwork")],
    ],
    voswait = [
      ["look", [56.2, 1.4, 1.7]],
      ["wait", 6],
      ["look", null],
      ["set", "leanWant", 0.16],
      ["wait", 4],
      ["set", "leanWant", -0.03],
      ["wait", 3],
      ["hold", 1, [-0.03, 0.36, 0.2], [0.6, 0.8, 0], [0, 0, -1], 0.8, 0.2],
      ["wait", 1.2],
      ["lap", 1, 0.9],
    ];

  // ---------- Hob goes from door to door with his rent tally ----------
  const tally = [
      ["hold", 0, [0.215, 0.05, 0.33], [-0.4, 0.05, 0.9], [0, 1, -0.1], 0.6, 0.15],
      ["hold", 1, [-0.31, -0.13, 0.16], [0.1, -0.5, 0.85], [1, 0, 0], 0.6, 0.55],
    ],
    onBoard =
      (x, z, up = 0.012) =>
      o =>
        toWorld(o, item("tally").F, x, up, z),
    tallyAt = () => item("tally").F.p,
    // the board brought up to read, one name on it found and tapped twice with the stylus, then back to you
    consult = (x, z) => [
      ["look", tallyAt],
      [
        "all",
        ["hold", 0, [0.16, 0.1, 0.33], [-0.6, 0.05, 0.8], [0, 1, -0.35], 0.6, 0.15],
        ["touch", 1, onBoard(x, z, 0.05), [0, -1, 0], 0.65, 0.55, "needle"],
      ],
      ["wait", 0.25],
      ["touch", 1, onBoard(x, z), [0, -1, 0], 0.11, 0.55, "needle"],
      ["touch", 1, onBoard(x, z, 0.055), [0, -1, 0], 0.16, 0.55, "needle"],
      ["touch", 1, onBoard(x, z), [0, -1, 0], 0.11, 0.55, "needle"],
      ["wait", 0.35],
      ["look", "you"],
      ["nod"],
      ["wait", 0.9],
    ],
    write = [
      ["look", () => item("tally").F.p],
      [
        "all",
        ["hold", 0, [0.16, 0.1, 0.33], [-0.6, 0.05, 0.8], [0, 1, -0.35], 0.6, 0.15],
        ["touch", 1, onBoard(-0.04, -0.02), [0, -1, 0], 0.7, 0.55, "needle"],
      ],
      ["touch", 1, onBoard(0.0, -0.015), [0, -1, 0], 0.18, 0.55, "needle"],
      ["touch", 1, onBoard(-0.02, 0.01), [0, -1, 0], 0.18, 0.55, "needle"],
      ["touch", 1, onBoard(0.035, 0.012), [0, -1, 0], 0.18, 0.55, "needle"],
      ["touch", 1, onBoard(0.015, 0.03), [0, -1, 0], 0.18, 0.55, "needle"],
      ["touch", 1, onBoard(0.055, 0.035), [0, -1, 0], 0.22, 0.55, "needle"],
      ["wait", 0.5],
      ["nod"],
      ["all", ...tally],
    ],
    hobTo = (x, z) => () => {
      const p = who("hob");
      return Math.abs(p.x - x) < 0.6
        ? [[x, z]]
        : [
            [p.x, 1.7],
            [x, 1.7],
            [x, z],
          ];
    },
    knocks = (at, yaw) => {
      const n = [Math.cos(yaw), 0, Math.sin(yaw)],
        one = [
          ["hold", 1, [-0.26, 0.33, 0.2], [0, 1, 0.1], [0.3, 0, 1], 0.3, 1],
          ["touch", 1, at, n, 0.16, 1, "fist", [0, 1, 0]],
          ["sfx", "knock", 0.8, at],
          ["wait", 0.04],
        ];
      return [...one, ...one, ...one, ["all", ...tally]];
    },
    visit = (r, words) => [
      ["all", ...tally],
      ["look", null],
      ["walk", hobTo(r.x, r.z), 0.8, r.yaw],
      ["look", r.knock],
      ...knocks(r.knock, r.yaw),
      ["say", words, 2],
      ["wait", 2.6],
      ...write,
      ["wait", 0.8],
    ],
    hobRound = [
      ...visit(rounds[0], "Rent."),
      ...visit(rounds[1], "Rent, Dena."),
      ...visit(rounds[2], "I know you're awake."),
      ...visit(rounds[3], "Rent day."),
      ...visit(rounds[4], "Don't make me come twice."),
    ],
    atYou = [knockAt[0] - 0.16, 1.4, 3.57],
    scenes = {
      maret: { auto: true, loop: true, acts: { maret: maretSteps } },
      mend: { auto: true, loop: true, acts: { ilse: ilseSteps } },
      count: { auto: true, loop: true, acts: { ketch: ketchSteps } },
      washline: { auto: true, loop: true, acts: { w1: w1Steps, w2: w2Steps, w3: w3Steps } },
      dice: { auto: true, loop: true, acts: { d1: d1Steps, d2: d2Steps } },
      sleep: { auto: true, loop: true, acts: { sleeper: sleepSteps } },
      vos: { auto: true, acts: { vos: vosSteps } },
      sillwork: { auto: true, loop: true, acts: { sill: sillwork } },
      s4talk: { acts: { vos: vosTalk, sill: sillTalk } },
      voswait: { loop: true, acts: { vos: voswait } },
      hobround: { auto: true, loop: true, acts: { hob: hobRound } },
      // ---- your story: the knock on your door, the talk, the five cells (15-quest asks for these) ----
      hobknock: {
        stand: knockAt,
        acts: {
          hob: [
            ["all", ...tally],
            ["walk", hobTo(knockAt[0], knockAt[1]), 0.95, knockAt[2]],
            ["look", atYou],
            ...knocks(atYou, knockAt[2]),
            ["wait", 0.4],
          ],
        },
      },
      hobdoor: {
        acts: {
          hob: [
            ["look", "you"],
            ["all", ...tally],
          ],
        },
        parts: {
          who: "hob",
          hello: [
            ["look", "you"],
            ["all", ...tally],
            ["wait", 0.9],
            ...consult(0, 0),
            ["hold", 1, [-0.24, 0.04, 0.33], [0.15, -0.1, 1], [0.7, 0.7, 0], 0.9, 0.45],
            ["set", "dropWant", 0.12],
            ["wait", 1.4],
            ["set", "dropWant", 0],
            ["all", ...tally],
          ],
          why: [
            ["look", "you"],
            ["set", "leanWant", 0.08],
            // he shuts his eyes and rubs at them: he has had this talk before
            ["set", "shut", true],
            ["hold", 1, [-0.04, 0.42, 0.2], [0.5, 0.85, 0], [0, 0, -1], 0.8, 0.45],
            ["wait", 0.9],
            ["set", "shut", false],
            ["hold", 1, [-0.3, -0.1, 0.18], [0.1, -1, 0.2], [1, 0, 0], 0.7, 0.55],
            ["wait", 0.8],
            ["look", [knockAt[0] - 4, 0.6, 1.7]],
            ["wait", 1.8],
            ["set", "leanWant", 0],
            ...consult(0.03, 0.015),
            ["all", ...tally],
          ],
          job: [
            ...consult(-0.03, -0.012),
            ["hold", 1, [-0.24, 0.03, 0.33], [0.2, -0.1, 1], [1, 0.2, 0], 0.8, 0.5],
            ["wait", 1.5],
            ["all", ...tally],
          ],
          where: [
            // he points down the row to the lift, then down
            ["look", [56, 1.4, 1.7]],
            ["set", "twistWant", 0.45],
            ["hold", 1, [-0.37, 0.17, 0.24], [-0.7, -0.1, 0.7], [0.6, -0.4, 0.6], 0.9, 0.6],
            ["wait", 1.8],
            ["set", "twistWant", 0],
            ["look", "you"],
            ["hold", 1, [-0.3, -0.05, 0.34], [0, -1, 0.3], [0, -0.3, -1], 0.7, 0.55],
            ["wait", 1.2],
            ["all", ...tally],
          ],
          bye: [
            ["look", "you"],
            // the stylus goes into his coat, and the cells come out of it
            ["hold", 1, [-0.24, 0.06, 0.26], [1, -0.2, 0], [0, 0, -1], 0.8, 0.5],
            ["stow", 1, "stylus"],
            ["take", 1, "cells"],
            ["wait", 0.2],
            ["hold", 1, [-0.215, 0.05, 0.38], [0.1, -0.05, 1], [0, 1, 0], 1.3, 0.2],
          ],
        },
      },
      hobleave: {
        acts: {
          hob: [
            ["hold", 1, [-0.24, 0.06, 0.26], [1, -0.2, 0], [0, 0, -1], 0.7, 0.5],
            ["stow", 1, "cells"],
            ["take", 1, "stylus"],
            ["nod"],
            ["all", ...tally],
            // out from your door into the middle of the hall, so you can get by
            ["walk", () => [[who("hob").x, 2.2]], 0.7, knockAt[2]],
            ...write,
            ["call", () => sceneStart("hobround")],
          ],
        },
      },
    };

  // ---------- the shove at N5: Venn is put out with a bag (once) ----------
  const nearN5 = () => typeof QUEST !== "undefined" && QUEST.on && QUEST.dressed && BODY.z > 0 && Math.abs(BODY.x - 30) < 13, // (early enough to see it as you come, not to hear it behind you)
    atTarn = () => who("tarn").neck.p,
    atVenn = () => who("venn").neck.p,
    backOf = dx => o => toWorld(o, who("venn").chest, dx, 0.22 * who("venn").k, -0.13),
    bagLies = [30.42, 0, 0.62],
    bagHeld = ["hold", 0, [0.27, -0.02, 0.1], [0, -1, 0.1], [-1, 0, 0], 0.7, 0.7],
    vennSteps = [
      ["set", "twistWant", -0.45],
      ["look", atTarn],
      ["when", nearN5, 0.3],
      ["hold", 1, [-0.2, 0.14, 0.24], [0, 0.6, 0.8], [0, -0.2, -1], 0.6, 0.15],
      ["say", "Give me one more day. Please.", 2],
      ["wait", 1.8],
      ["signal", "venn1"],
      ["until", "shoved"],
      ["set", "gone", 1],
      ["set", "twistWant", 0],
      ["set", "leanWant", 0.4],
      ["all", ["hold", 0, [0.34, 0.2, 0.3], [0.3, 0.2, 1], [0, -1, 0], 0.25, 0.1], ["hold", 1, [-0.34, 0.2, 0.3], [-0.3, 0.2, 1], [0, -1, 0], 0.25, 0.1]],
      ["walk", [[29.85, 0.95]], 1.3],
      ["all", ["rest", 0, 0.5], ["rest", 1, 0.5]],
      ["set", "leanWant", 0],
      ["face", N],
      ["look", atTarn],
      ["until", "thrown"],
      ["wait", 0.9],
      ["look", bagLies],
      ["wait", 0.8],
      ["set", "crouchWant", 1],
      ["set", "leanWant", 0.35],
      ["wait", 0.5],
      ["grab", 0, "bag", 0.9],
      ["set", "crouchWant", 0],
      ["set", "leanWant", 0],
      bagHeld,
      ["look", atTarn],
      ["say", "My bed's in there.", 1.8],
      ["until", "told"],
      ["wait", 1.6],
      ["look", null],
      ["set", "dropWant", 0.3],
      ["walk", [[27.9, 0.6]], 0.55, So],
    ],
    tarnSteps = [
      ["look", atVenn],
      ["until", "venn1"],
      ["say", "No more days. Out.", 2],
      ["wait", 0.7],
      ["set", "leanWant", 0.2],
      ["all", ["touch", 0, backOf(0.11), [0, 0, 1], 0.35, 0.1, "palm", [0, 1, 0]], ["touch", 1, backOf(-0.11), [0, 0, 1], 0.35, 0.1, "palm", [0, 1, 0]]],
      ["signal", "shoved"],
      ["all", ["hold", 1, [-0.2, 0.2, 0.46], [0, 0.8, 0.5], [0, -0.3, 1], 0.2, 0.1], ["hold", 0, [0.34, -0.02, 0.12], [0, -1, 0.1], [-1, 0, 0], 0.5, 0.7]],
      ["set", "leanWant", 0],
      ["walk", [[30, -0.62]], 0.7, So],
      // the bag after him
      ["hold", 0, [0.33, 0.05, -0.12], [0, -1, -0.2], [-1, 0, 0], 0.35, 0.7],
      ["hold", 0, [0.2, 0.2, 0.42], [0, -0.1, 1], [-1, 0, 0], 0.22, 0.4],
      ["call", p => ((p.arms[0].holding = null), itemThrow(item("bag"), item("bag").F.p, bagLies, 0.5, 0.55), (item("bag").by = null))],
      ["signal", "thrown"],
      ["rest", 0, 0.6],
      ["wait", 2.6],
      ["say", "Not my problem.", 1.8],
      ["signal", "told"],
      ["wait", 1.2],
      ["look", null],
      ["walk", [[30, -2.1]], 0.7, So],
    ],
    // ---------- two who trade: a small part for cells, a look round first (round and round, with long waits) ----------
    meet = (dz, up = 0) => [48 + dz * 0.12, 1.02 + up, 1.24 + dz],
    lookRound = [
      ["look", [43, 1.5, 1.8]],
      ["wait", 0.9],
      ["look", [53, 1.5, 1.6]],
      ["wait", 0.9],
    ],
    handTo = (name, to, arm) => [
      "call",
      () => {
        const it = item(name),
          p = who(to);
        if (it.by) it.by.arms[it.arm].holding = null;
        itemTake(it, p, arm);
        it.settle = 1;
      },
    ],
    sellerSteps = [
      ["wait", 2],
      ...lookRound,
      ["look", () => who("buyer").neck.p],
      ["signal", "clear"],
      ["hold", 1, [-0.17, 0.0, 0.14], [0.3, -0.8, 0.4], [1, 0, 0], 0.5, 0.6],
      ["take", 1, "part"],
      ["touch", 1, meet(0.07), [0, -1, 0], 0.8, 0.45, "palm", [1, 0, 0]],
      ["until", "offered"],
      ["look", () => item("pay").F.p],
      ["wait", 0.8],
      ["touch", 0, meet(-0.08, 0.04), [0, -1, 0], 0.6, 0.3, "palm", [1, 0, 0]],
      handTo("pay", "seller", 0),
      handTo("part", "buyer", 0),
      ["signal", "done"],
      ["rest", 1, 0.6],
      ["hold", 0, [0.17, -0.02, 0.14], [-0.1, -1, 0.2], [-1, 0, 0], 0.7, 0.6],
      ["stow", 0, "pay"],
      ["rest", 0, 0.6],
      ["look", [43, 1.5, 1.8]],
      ["wait", 9],
    ],
    buyerSteps = [
      ["look", () => who("seller").neck.p],
      ["until", "clear"],
      ...lookRound,
      ["look", () => item("part").F.p],
      ["hold", 1, [-0.17, 0.0, 0.14], [0.3, -0.8, 0.4], [1, 0, 0], 0.5, 0.6],
      ["take", 1, "pay"],
      ["touch", 1, meet(-0.08), [0, -1, 0], 0.8, 0.2, "palm", [-1, 0, 0]],
      ["signal", "offered"],
      ["touch", 0, meet(0.08, 0.04), [0, -1, 0], 0.7, 0.4, "palm", [-1, 0, 0]],
      ["until", "done"],
      ["rest", 1, 0.6],
      ["hold", 0, [0.1, 0.2, 0.24], [-0.6, 0.4, 0.6], [0, 0.3, -1], 0.6, 0.55],
      ["nod"],
      ["wait", 0.8],
      ["stow", 0, "part"],
      ["rest", 0, 0.6],
      ["look", [53, 1.5, 1.6]],
      ["wait", 8],
    ],
    // ---------- the patcher at the burnt panel (the sparks are the place's) ----------
    atPanel = [38.14, 1.3, 0.08],
    weld = (dx, dy) => [
      ["touch", 1, [38.08 + dx, 1.2 + dy, 0.17], [0, 0, -1], 0.3, 0.7, "needle", [0.1, 0.1, -1]],
      ["wait", 0.55],
    ],
    patchSteps = [
      ["set", "crouchWant", 0.45],
      ["look", atPanel],
      ["touch", 0, [37.62, 1.12, 0.08], [0, 0, -1], 0.8, 0.2, "palm", [0, 1, 0]],
      ...weld(0, 0),
      ...weld(0.06, 0.05),
      ...weld(0.04, -0.06),
      ...weld(-0.03, 0.02),
      // back on her heels to see it, the wrist across her brow
      ["set", "crouchWant", 0.15],
      ["hold", 1, [-0.06, 0.47, 0.2], [0.9, 0.2, 0], [0, 0, -1], 0.7, 0.3],
      ["wait", 1.4],
      ["say", "Hold, you piece of scrap.", 2],
      ["wait", 0.8],
    ],
    // ---------- Odd sweeps by the lift ----------
    broomTop = [0, 0, 0],
    broomEnd = [0, 0, 0],
    broomHead = [0, 0, 0],
    broomHead2 = [0, 0, 0],
    // the stick runs from the top hand through the other to the deck
    broomLine = () => {
      const a = who("odd").arms[0].touch,
        b = who("odd").arms[1].touch,
        u = clamp((a[1] - 0.07) / Math.max(0.12, a[1] - b[1]), 1, 3.5);
      for (let i = 0; i < 3; i++) broomEnd[i] = a[i] + (b[i] - a[i]) * u;
      broomEnd[1] = Math.max(0.07, broomEnd[1]);
      return broomEnd;
    },
    stroke = (side, dur) => [
      "all",
      ["hold", 0, [0.08 + side * 0.05, 0.2, 0.22], [-1, -0.2, 0.2], [0, 0, -1], dur, 0.75],
      ["hold", 1, [-0.09 + side * 0.13, -0.04, 0.3 + side * 0.03], [1, -0.3, 0.2], [0, 0, -1], dur, 0.75],
      ["set", "twistWant", side * 0.3],
    ],
    sweep = [stroke(-1, 0.8), ["sfx", "cloth", 0.2], stroke(1, 0.55)],
    oddSteps = [
      ["set", "leanWant", 0.18],
      ["look", [54, 0, 2.4]],
      ...sweep,
      ...sweep,
      ["walk", [[54.0, 2.3]], 0.3, 0.5],
      ...sweep,
      ...sweep,
      ["walk", [[54.7, 2.3]], 0.3, 2.4],
      ...sweep,
      ...sweep,
      ["set", "leanWant", 0],
      ["set", "twistWant", 0],
      ["look", "you"],
      ["wait", 1],
      ["say", "Every day the same dirt.", 2.2],
      ["wait", 2],
      ["set", "leanWant", 0.18],
      ["look", [54, 0, 2.4]],
      ["walk", [[53.4, 2.3]], 0.3, 0.8],
    ];
  Object.assign(scenes, {
    shove: { auto: true, acts: { venn: vennSteps, tarn: tarnSteps } },
    trade: { auto: true, loop: true, acts: { seller: sellerSteps, buyer: buyerSteps } },
    patch: { auto: true, loop: true, acts: { patch: patchSteps } },
    sweep: { auto: true, loop: true, acts: { odd: oddSteps } },
  });

  const P = (id, x, z, yaw, more) => ({ id, ...FOLK[id], x, z, yaw, stance: STANCES[id], ...more }),
    seated = (id, s, more) => P(id, s.x, s.z, s.yaw, { seat: s, ...more });
  const give = [0, 0, 0];
  return {
    furniture: S.furniture === false ? [] : [{ kind: "stool", x: ilse.x, z: ilse.z, h: ilse.h, w: 0.34, d: 0.32 }],
    people: [
      P("venn", 30, -1.05, So),
      P("tarn", 30, -1.85, So, { arms: [[[0.34, -0.02, 0.12], [0, -1, 0.1], [-1, 0, 0], 0.7]] }),
      P("seller", 47.6, 1.24, 0),
      P("buyer", 48.4, 1.24, W),
      P("patch", 37.95, 0.62, N),
      P("odd", 53.4, 2.3, 0.6),
      P("maret", maret.door[0] - 0.16, maret.z, maret.yaw),
      seated("ilse", ilse, {
        drop: 0,
        arms: [
          [[0.13, 0.07, 0.3], [-1, 0, 0.1], [0, 0, -1], 0.55],
          [pull, [0.25, -0.1, 1], [0.6, -0.8, 0], 0.6],
        ],
      }),
      P("ketch", ketch.x, ketch.z, ketch.yaw, { arms: [[[0.1, 0.07, 0.35], [-0.8, 0, 0.6], [0, 1, 0], 0.15], null] }),
      P("w1", l1.x, l1.z, l1.yaw),
      P("w2", l2.x, l2.z, l2.yaw, { arms: [null, [[-0.19, 0.04, 0.24], [0.2, 0, 1], [1, 0, -0.2], 0.6]] }),
      P("w3", l3.x, l3.z, l3.yaw, { arms: [[[0.29, -0.04, 0.1], [0, -0.1, 1], [-1, 0, 0], 0.55], null] }),
      seated("d1", dA),
      seated("d2", dB),
      seated("vos", vos, { arms: [null, "lap"] }),
      seated("sill", sill),
      seated("sleeper", sl, { arms: ["lap", "lap"], drop: 0.7, shut: true }),
      P("hob", rounds[0].x, 1.7, rounds[0].yaw, {
        give: () => vset(give, item("cells").F.p[0], item("cells").F.p[1] - 0.01, item("cells").F.p[2]),
        arms: [
          [[0.215, 0.05, 0.33], [-0.4, 0.05, 0.9], [0, 1, -0.1], 0.15],
          [[-0.31, -0.13, 0.16], [0.1, -0.5, 0.85], [1, 0, 0], 0.55],
        ],
      }),
    ],
    items: [
      { name: "bag", kind: "bag", at: [30, 0.6, -1.9], held: ["tarn", 0] },
      { name: "part", kind: "part", at: [47.6, 1, 0.9], hidden: true },
      { name: "pay", kind: "cells", at: [48.4, 1, 0.9], hidden: true },
      { name: "torch", kind: "stylus", at: [37.9, 1, 0.6], held: ["patch", 1] },
      { name: "broom", kind: "stick", at: [53.4, 1, 2.3], line: [() => vcopy(broomTop, who("odd").arms[0].touch), broomLine] },
      { name: "bristles", kind: "bristles", at: [53.4, 0.1, 2.3], line: [() => vset(broomHead, broomEnd[0], broomEnd[1] + 0.02, broomEnd[2]), () => vset(broomHead2, broomEnd[0], 0.005, broomEnd[2])] },
      { name: "boot", kind: "boot", at: [ilse.x + 0.3, 0.9, ilse.z], held: ["ilse", 0] },
      { name: "needle", kind: "needle", at: [ilse.x + 0.3, 0.9, ilse.z], held: ["ilse", 1] },
      {
        name: "thread",
        kind: "thread",
        at: [ilse.x + 0.3, 0.9, ilse.z],
        line: [
          () => toWorld(sewAt, item("boot").F, sewL[0], sewL[1], sewL[2]),
          () => toWorld(stitchEye, item("needle").F, 0, -0.035, 0),
        ],
      },
      { name: "tin", kind: "tin", at: [ketch.x, 1, ketch.z], held: ["ketch", 0] },
      ...[0, 1, 2, 3].map(i => ({ name: "c" + i, kind: "cell", at: [ketch.x, 0.9, ketch.z], hidden: true })),
      { name: "drape", kind: "drape", at: [l1.x, 1.4, l1.z], worn: ["w1", [-0.135, 0.345, 0]] },
      { name: "cup", kind: "cup", at: [l2.x, 1, l2.z], held: ["w2", 1] },
      { name: "towel", kind: "towel", at: [l3.x, 0.9, l3.z], held: ["w3", 0] },
      { name: "pack", kind: "pack", at: [vos.x + 0.3, 0.75, vos.z], held: ["vos", 0] },
      { name: "openpack", kind: "openpack", at: [workAt[0], BENCH, workAt[2]], yaw: 0.15 },
      { name: "probe", kind: "stylus", at: [sill.x, 1, sill.z + 0.3], held: ["sill", 1] },
      { name: "shaker", kind: "shaker", at: cupAt(1), yaw: dA.yaw },
      { name: "die0", kind: "die", at: on(-0.02, 0.03, DIE), yaw: 0.4 },
      { name: "die1", kind: "die", at: on(0.07, -0.07, DIE), yaw: 1.3 },
      { name: "tally", kind: "board", at: [rounds[0].x, 1, 1.7], held: ["hob", 0] },
      { name: "stylus", kind: "stylus", at: [rounds[0].x, 1, 1.7], held: ["hob", 1] },
      { name: "cells", kind: "cells", at: [rounds[0].x, 1, 1.7], hidden: true },
    ],
    scenes,
    // kept with the save: whether Vos has gone, and the lock left behind
    keeps: {
      // Venn is out for good once it has happened
      shove: {
        save: () => (who("venn")?.gone ? 1 : 0),
        load: gone => {
          if (!gone) return;
          const v = who("venn");
          personPlace(v, 27.9, 0.6, So);
          personPlace(who("tarn"), 30, -2.1, So);
          v.gone = 1;
          itemTake(item("bag"), v, 0);
          item("bag").settle = 1;
          armHold(v, 0, bagHeld[2], bagHeld[3], bagHeld[4], 0.05, 0.7);
          v.arms[0].t = 1;
          for (const id of ["venn", "tarn"]) delete SCENES.actors[id];
        },
      },
      vos: {
        save: () => (who("vos")?.gone ? 1 : 0),
        load: gone => {
          if (!gone) return;
          const p = who("vos"),
            d = s4();
          personSeated(p, vosBench);
          for (let i = 0; i < 2; i++) (armLap(p, i, 0.05), (p.arms[i].t = 1));
          p.gone = 1;
          itemPut(item("pack"), leftAt, 0.3);
          d.want = d.open = 0;
          d.locked = true;
          d.tick(0);
          sceneStart("voswait");
        },
      },
    },
  };
});

// ===== the people of the Dry Cell: who they are, and what each of them does all evening (steps: js/13-scenes.js) =====
// The three at the card table are moved by the game (js/25-cards.js) as soon as you sit; how each plays and what gives them away is CARD_FOLK
Object.assign(FOLK, {
  kesh: {
    voice: "low",
    name: "Kesh",
    look: { h: 1.79, build: 2, skin: 4, hair: [0.34, 0.32, 0.3], style: "short", chin: "square", nose: "broken", wide: 1.04, belly: 1, old: true, stubble: 0.5, top: "vest", suit: [0.24, 0.19, 0.17], under: [0.27, 0.2, 0.17], patch: DYE.rust, dark: DYE.ink, side: 1, pushed: true, wraps: true, keys: true },
    lines: ["Chair's empty. Cells first.", "Sit or stand. Not both."],
  },
  vash: {
    voice: "deep",
    name: "Vash",
    look: { h: 1.86, build: 2, skin: 3, hair: [0.12, 0.1, 0.1], style: "bald", chin: "strong", nose: "broad", wide: 1.1, beard: "short", top: "coat", suit: [0.2, 0.22, 0.24], patch: DYE.umber, under: DYE.ash, dark: DYE.ink, side: -1, glove: "open" },
    lines: ["Hm.", "I'm counting."],
  },
  imre: {
    voice: "high",
    name: "Imre",
    look: { h: 1.71, build: 0, skin: 4, hair: [0.3, 0.17, 0.1], style: "ponytail", chin: "pointed", nose: "hooked", gaunt: 0.5, wide: 0.96, top: "jersey", suit: [0.2, 0.25, 0.22], patch: DYE.umber, under: DYE.bone, dark: DYE.mud, side: 1, scarf: [0.34, 0.16, 0.13], pushed: true },
    lines: ["Tonight it turns. I can feel it.", "Make a fourth? Go on."],
  },
  keeper: {
    voice: "woman",
    name: "Brakka",
    look: { h: 1.76, fem: true, build: 2, skin: 12, hair: [0.44, 0.4, 0.36], style: "bun", chin: "square", nose: "broad", wide: 1.06, old: true, top: "apron", suit: [0.3, 0.2, 0.17], patch: DYE.sand, dark: DYE.mud, side: 1, pushed: true, hide: [0.26, 0.18, 0.13] },
    lines: ["Cells first. Then the cup.", "The good stuff's gone. This is the other stuff."],
  },
  drinker: {
    voice: "old",
    name: "Runner",
    look: { h: 1.72, skin: 2, hair: [0.4, 0.38, 0.36], style: "short", chin: "round", nose: "broad", wide: 1, old: true, beard: "short", top: "coat", suit: DYE.moss, patch: DYE.sand, under: DYE.ash, dark: DYE.ink, side: -1, hoodDown: true, cap: DYE.umber },
    lines: ["That one's empty too."],
  },
  b1: {
    voice: "mid",
    name: "Runner",
    look: { h: 1.77, skin: 4, hair: [0.14, 0.1, 0.1], style: "buzz", chin: "strong", nose: "straight", top: "overall", suit: DYE.rust, patch: DYE.slate, dark: DYE.mud, side: 1, knees: true, stubble: 0.4 },
    lines: ["We're talking."],
  },
  b2: {
    voice: "woman",
    name: "Runner",
    look: { h: 1.67, fem: true, skin: 3, hair: [0.12, 0.1, 0.1], style: "bob", chin: "pointed", nose: "small", top: "wrap", suit: DYE.slate, patch: DYE.rust, under: DYE.bone, dark: DYE.ink, side: -1, scarf: DYE.mud },
    lines: ["Later."],
  },
  man: {
    voice: "muffled",
    name: "Stranger",
    look: { h: 1.81, build: 0, skin: 3, hair: [0.2, 0.18, 0.18], style: "short", chin: "long", nose: "hooked", gaunt: 0.6, wide: 1, top: "coat", suit: [0.17, 0.17, 0.2], patch: DYE.ink, under: DYE.mud, dark: DYE.ink, side: 1, hood: true, cap: [0.13, 0.13, 0.16], scarf: [0.2, 0.17, 0.16] },
    lines: ["...", "Not here."],
  },
}); // prettier-ignore
// how each plays (tight 0..1: what they need to stay in; bluff 0..1: how often they bet with nothing) and what their body does when their
// cards are good ("strong") or when they bet with nothing ("weak"). `see`: what you notice, in words
const CARD_FOLK = {
  kesh: { tight: 0.4, bluff: 0.28, see: { strong: "Kesh leans in", weak: "Kesh rubs his wrist" } },
  vash: { tight: 0.75, bluff: 0.1, see: { strong: "Vash goes very still", weak: "Vash looks away" } },
  imre: { tight: 0.15, bluff: 0.32, see: { strong: "Imre sits back", weak: "Imre drums on the table" } },
};
Object.assign(HOLDS, {
  rag: { at: [0, 0.055, 0.014], y: [0, 0, -1], z: [0, 1, 0], curl: 0.12, grip: "palm" },
  flask: { at: [0, 0.06, 0.05], y: [1, 0, 0], z: [0, 1, 0], curl: 0.62, grip: "hold" },
  parcel: { at: [0, 0.056, 0.135], y: [1, 0, 0], z: [0, 1, 0], curl: 0.08, grip: "palm" },
  chip: { at: [0.0032, 0.1, 0.031], y: [0, 0, -1], z: [0, 1, 0], curl: 0.55, grip: "pinch" },
});
Object.assign(ITEM_SHAPES, {
  // a wet cloth, folded once
  rag: m => {
    m.box(-0.075, -0.008, -0.055, 0.075, 0.004, 0.06, [0.5, 0.45, 0.36], { kind: "cloth" });
    m.box(-0.06, 0.003, -0.045, 0.065, 0.011, 0.02, [0.42, 0.37, 0.3], { kind: "cloth", turn: [0, 0.2, 0] });
  },
  // a bottle with a paper band, zero in the middle of where a hand holds it
  flask: m => {
    const c = [0.42, 0.24, 0.1];
    m.box(-0.034, -0.085, -0.034, 0.034, 0.085, 0.034, c, { kind: "rubber" });
    m.box(-0.021, 0.085, -0.021, 0.021, 0.115, 0.021, c, { kind: "rubber" });
    m.box(-0.012, 0.115, -0.012, 0.012, 0.175, 0.012, c, { kind: "rubber" });
    m.box(-0.035, -0.045, -0.035, 0.035, 0.02, 0.035, PAPER, { kind: "cloth" });
  },
  // the package: a box in oiled cloth, two straps, a lead seal. Zero in its middle
  parcel: m => {
    const c = [0.4, 0.3, 0.19];
    m.box(-0.12, -0.085, -0.16, 0.12, 0.085, 0.16, c, { kind: "cloth" });
    m.box(-0.122, 0.02, -0.1, -0.119, 0.07, 0.12, [0.33, 0.24, 0.15], { kind: "cloth" });
    for (const z of [-0.09, 0.07]) m.box(-0.125, -0.0855, z, 0.125, 0.09, z + 0.024, [0.16, 0.12, 0.11], { kind: "rubber" });
    m.box(-0.012, -0.0855, -0.165, 0.012, 0.0895, 0.165, [0.16, 0.12, 0.11], { kind: "rubber" });
    m.box(-0.025, 0.089, -0.105, 0.025, 0.1, -0.055, [0.5, 0.17, 0.12], { kind: "rubber" });
  },
});
addLife("bar", S => {
  const PI = Math.PI,
    So = PI / 2,
    N = -PI / 2,
    CTR = 1.08, // the counter's top
    TOP = 0.74,
    P = (id, x, z, yaw, o) => ({ id, ...FOLK[id], x, z, yaw, ...o }),
    seated = (id, seat, o) => P(id, seat.x, seat.z, seat.yaw, { seat, ...o }),
    item = k => SCENES.items[k],
    down = [0, -1, 0],
    // ---- at the card table, as the place says where it is ----
    K = PLACE.cards,
    cardSeat = a => ({ x: K.at[0] + Math.cos(a) * 0.79, z: K.at[2] + Math.sin(a) * 0.79, h: 0.45, yaw: a + PI }),
    man = S.table ? S : PLACE.story.man,
    // ---- the keeper: wipes, takes the bottle, pours, sets it back ----
    wipeAt = (x, z) => ["touch", 1, [x, CTR + 0.026, z], down, 0.42, 0.12, "palm", [0, 0, 1]],
    // (between two jobs the hand is carried high, clear of the counter's edge)
    high = (secs = 0.45) => ["hold", 1, [-0.2, 0.17, 0.27], [0.05, 0.1, 1], [0, -1, 0.1], secs, 0.12],
    wipe = x => [
      high(),
      ["walk", [[x, 1.2]], 0.7, So],
      ["set", "leanWant", 0.3],
      ["look", [x, CTR, 1.8]],
      wipeAt(x - 0.24, 1.72),
      wipeAt(x + 0.06, 1.8),
      wipeAt(x + 0.16, 1.68),
      wipeAt(x - 0.1, 1.76),
      wipeAt(x - 0.26, 1.66),
      wipeAt(x + 0.1, 1.72),
      ["sfx", "cloth", 0.25],
      high(),
      ["set", "leanWant", 0.04],
    ],
    shelfAt = [5.9, 0.94 + 0.086, 0.3],
    cupAt = [4.05, CTR + 0.046, 1.82],
    keeperSteps = [
      ...wipe(5.6),
      ["look", null],
      ["wait", 1.6],
      ...wipe(3.9),
      ["call", p => personLook(p, "you")],
      ["wait", 1.4],
      // the cloth over to the other hand, the bottle from the back of the bar, a cup filled
      high(0.3),
      ["walk", [[5.9, 0.86]], 0.7, N],
      ["set", "leanWant", 0.46],
      ["put", 1, "rag", [6.15, 0.949, 0.35], 0.2, 0.8],
      high(0.4),
      ["look", shelfAt],
      ["grab", 1, "flask", 0.8],
      ["set", "leanWant", 0],
      ["hold", 1, [-0.2, 0.1, 0.3], [0.1, 0.1, 1], [1, 0, 0], 0.5, 0.62],
      ["walk", [[4.2, 1.2]], 0.7, So],
      ["look", cupAt],
      ["set", "leanWant", 0.18],
      ["hold", 1, [-0.02, 0.29, 0.4], [0.5, -0.1, 0.85], [0.62, -0.78, -0.1], 0.6, 0.62],
      ["sfx", "drip", 0.7],
      ["wait", 0.5],
      ["sfx", "drip", 0.6],
      ["wait", 0.5],
      ["hold", 1, [-0.2, 0.22, 0.28], [0.1, 0.1, 1], [1, 0, 0], 0.4, 0.62],
      ["set", "leanWant", 0],
      ["wait", 0.35],
      ["walk", [[5.9, 0.86]], 0.7, N],
      ["set", "leanWant", 0.46],
      ["put", 1, "flask", shelfAt, 0, 0.8],
      ["sfx", "cell", 0.4],
      high(0.4),
      ["grab", 1, "rag", 0.7],
      ["set", "leanWant", 0],
      ["wait", 0.8],
      high(),
    ],
    // ---- one at the counter: hands round a cup, a sip now and then ----
    dr = { x: 3.9, z: 2.72, h: 0.72, yaw: N },
    mugAt = [3.83, CTR + 0.046, 2.12],
    drinkerSteps = [
      ["set", "leanWant", 0.3],
      ["touch", 0, [3.62, CTR + 0.001, 2.12], down, 0.6, 0.3, "palm", [0.4, 0, -1]],
      ["look", mugAt],
      ["wait", 4],
      ["grab", 1, "mug1", 0.8],
      ["set", "leanWant", 0.12],
      ["hold", 1, [-0.05, 0.4, 0.22], [0.75, 0.25, 0.6], [0.6, 0, -0.8], 0.8, 0.62],
      ["set", "tiltWant", 0.02],
      ["wait", 1.1],
      ["put", 1, "mug1", mugAt, 0, 0.9],
      ["sfx", "cell", 0.25],
      ["touch", 1, [4.12, CTR + 0.001, 2.08], down, 0.6, 0.3, "palm", [-0.3, 0, -1]],
      ["look", null],
      ["wait", 5],
    ],
    // ---- two on the bench, heads together over a cell and what it is worth ----
    s1 = { x: 7.2, z: 8.42, h: 0.45, yaw: N },
    s2 = { x: 7.2, z: 7.17, h: 0.45, yaw: So },
    cellAt = z => [7.12, TOP + 0.02, z],
    near = [7.2, 1.1, 7.8],
    b1Steps = [
      ["set", "leanWant", 0.6],
      ["look", () => cellAt(7.88)],
      ["wait", 1],
      ["grab", 1, "cellA", 0.8],
      ["hold", 1, [-0.06, 0.26, 0.3], [0.4, 0.5, 0.75], [0.7, 0, -0.6], 0.7, 0.55],
      ["set", "leanWant", 0.2],
      ["wait", 2.2],
      ["set", "leanWant", 0.5],
      ["put", 1, "cellA", cellAt(7.88), PI / 2, 0.8],
      ["sfx", "cell", 0.35],
      ["lap", 1, 0.7],
      ["look", () => PEOPLE.find(p => p.id === "b2").head_],
      ["signal", "over1"],
      ["until", "over2"],
    ],
    b2Steps = [
      ["set", "leanWant", 0.42],
      ["look", () => PEOPLE.find(p => p.id === "b1").head_],
      ["until", "over1"],
      ["look", () => cellAt(7.88)],
      ["wait", 0.8],
      ["set", "tiltWant", 0.1],
      ["wait", 0.35],
      ["set", "tiltWant", -0.08],
      ["wait", 0.35],
      ["set", "tiltWant", 0],
      ["grab", 1, "cellA", 0.8],
      ["wait", 0.3],
      ["put", 1, "cellA", cellAt(7.88), PI / 2, 0.7],
      ["sfx", "cell", 0.35],
      ["touch", 1, [6.98, TOP + 0.001, 7.52], down, 0.6, 0.3, "palm", [0.2, 0, 1]],
      ["wait", 1.5],
      ["signal", "over2"],
    ],
    // ---- the man with the package: in at the door, to the round table, down with it ON the table, and then he waits ----
    pkg = [man.table[0] - 0.16, TOP + 0.086, man.table[2]],
    bothR = [[-0.13, 0.14, 0.27], [0, 0, 1], [1, 0, 0], 0.08], // (a hand flat on each side of it)
    bothL = [[0.13, 0.14, 0.27], [0, 0, 1], [-1, 0, 0], 0.08],
    front = [man.seat.x + 0.36, man.seat.z],
    lidR = ["touch", 1, [pkg[0] - 0.02, pkg[1] + 0.0905, pkg[2] + 0.03], down, 0.8, 0.15, "palm", [1, 0, -0.25]],
    manIn = [
      ["wait", 1],
      ["call", () => doorSet(PLACE.doors.street, true)],
      ["wait", 0.9],
      ["walk", [[2.1, 8.1]], 0.85, null],
      ["look", [9, 1.4, 4]],
      ["wait", 1.1],
      ["call", () => doorSet(PLACE.doors.street, false)],
      ["look", man.table],
      ["walk", [[2.7, 6.9], [front[0], man.seat.z + 0.95], front], 0.85, man.seat.yaw],
      ["set", "leanWant", 0.38],
      ["all",
        ["put", 1, "parcel", pkg, 0, 1.0],
        ["touch", 0, [pkg[0], pkg[1], pkg[2] - 0.121], [0, 0, 1], 1.0, 0.08, "palm", [1, 0, 0]],
      ],
      ["sfx", "locker", 0.35, pkg],
      ["wait", 0.35],
      ["set", "leanWant", 0.05],
      ["all", ["rest", 0, 0.7], ["rest", 1, 0.7]],
      ["wait", 0.3],
      ["sit", man.seat],
      ["set", "leanWant", 0.34],
      ["lap", 0, 0.6],
      lidR,
      ["signal", "manhere"],
      ["call", () => sceneStart("manwait")],
    ], // prettier-ignore
    // his hand stays on it; he watches the door, the room, you
    manWait = [
      ["look", [2.1, 1.5, 9]],
      ["wait", 4],
      ["look", null],
      ["wait", 3],
      ["look", "you"],
      ["wait", 2.5],
      ["touch", 1, [pkg[0] - 0.02, pkg[1] + 0.12, pkg[2] + 0.03], down, 0.14, 0.15, "palm", [1, 0, -0.25]],
      ["touch", 1, [pkg[0] - 0.02, pkg[1] + 0.0905, pkg[2] + 0.03], down, 0.12, 0.15, "palm", [1, 0, -0.25]],
      ["wait", 3],
    ];
  return {
    people: [
      ...K.seats.map(([id, a]) => seated(id, cardSeat(a), { arms: ["lap", "lap"] })),
      P("keeper", 5.6, 1.2, So, { stance: { width: 0.13, toe: 0.14, stoop: 0.05 } }),
      seated("drinker", dr, { arms: [[[0.2, 0.2, 0.3], [0, 0, 1], [0, -1, 0], 0.3], [[-0.2, 0.2, 0.3], [0, 0, 1], [0, -1, 0], 0.3]], stance: { stoop: 0.2 } }),
      seated("b1", s1, { arms: ["lap", "lap"], stance: { stoop: 0.1 } }),
      seated("b2", s2, { arms: ["lap", "lap"], stance: { stoop: 0.08 } }),
      P("man", 2.1, 10.5, N, { arms: [bothL, bothR], stance: { stoop: 0.1, width: 0.12 } }),
    ],
    items: [
      { name: "rag", kind: "rag", at: [5.6, 1.1, 1.7], held: ["keeper", 1] },
      { name: "flask", kind: "flask", at: shelfAt },
      { name: "cup1", kind: "cup", at: cupAt },
      { name: "mug1", kind: "cup", at: mugAt },
      { name: "cellA", kind: "cell", at: cellAt(7.88), yaw: PI / 2 },
      { name: "parcel", kind: "parcel", at: [2.1, 1.2, 10.2], held: ["man", 1], pose: bothR },
    ],
    scenes: {
      keeper: { auto: true, loop: true, acts: { keeper: keeperSteps } },
      drinker: { auto: true, loop: true, acts: { drinker: drinkerSteps } },
      bench: { auto: true, loop: true, acts: { b1: b1Steps, b2: b2Steps } },
      manin: { auto: true, acts: { man: [["wait", 5], ...manIn] } },
      manwait: { loop: true, acts: { man: manWait } },
    },
  };
});

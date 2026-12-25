// ===== who lives in the Well and what they do there. Everyone does one thing you can read from the other side of the hall =====
Object.assign(HOLDS, {
  can: { at: [0, 0.06, 0.052], y: [1, 0, 0], z: [0, 1, 0], curl: 0.6, grip: "hold" },
  trinket: { at: [0.0032, 0.1, 0.031], y: [0, 0, -1], z: [0, 1, 0], curl: 0.55, grip: "pinch" },
});
Object.assign(ITEM_SHAPES, {
  // a tin with a paper band, zero in its middle
  can: m => {
    m.box(-0.04, -0.07, -0.04, 0.04, 0.07, 0.04, [0.44, 0.42, 0.38]);
    m.box(-0.0415, -0.045, -0.0415, 0.0415, 0.035, 0.0415, [0.55, 0.3, 0.16], { kind: "cloth" });
    m.box(-0.034, 0.07, -0.034, 0.034, 0.073, 0.034, [0.56, 0.54, 0.5]);
  },
  // a small old thing with a glass eye and a brass ring: what is it?
  trinket: m => {
    m.box(-0.05, -0.02, -0.022, 0.03, 0.02, 0.022, [0.3, 0.3, 0.34]);
    m.box(0.03, -0.026, -0.027, 0.045, 0.026, 0.027, [0.62, 0.46, 0.22]);
    m.box(0.045, -0.018, -0.018, 0.05, 0.018, 0.018, [0.35, 0.7, 0.75], { glow: 0.05 });
    m.box(-0.03, 0.02, -0.006, 0, 0.032, 0.006, [0.6, 0.3, 0.16]);
  },
});
Object.assign(FOLK, {
  tess: { voice: "woman", name: "Water keeper", look: { h: 1.66, fat: 0.4, broad: 0.95, fem: true, skin: 3, hair: [0.17, 0.13, 0.12], style: "bun", chin: "round", nose: "broad", wide: 1.02, top: "apron", suit: DYE.teal, patch: DYE.ash, under: DYE.bone, dark: DYE.ink, side: 1, pushed: true, wraps: true }, lines: ["One cell, one cup.", "It's clean. Cleaner than you."] },
  bram: { voice: "mid", name: "Runner", look: { h: 1.8, fat: -0.6, broad: 0.98, skin: 12, hair: [0.13, 0.1, 0.1], style: "short", chin: "long", nose: "hooked", gaunt: 0.5, stubble: 0.5, top: "coat", suit: DYE.umber, patch: DYE.slate, under: DYE.ash, dark: DYE.mud, side: -1 }, lines: ["Last week it was half that."] },
  oke: { voice: "deep", name: "Mender", look: { h: 1.76, fat: 0.65, broad: 1.08, build: 2, skin: 2, hair: [0.13, 0.1, 0.1], style: "bald", chin: "square", nose: "broad", belly: 1, beard: "short", top: "apron", suit: DYE.slate, patch: DYE.umber, dark: DYE.ink, side: 1, pushed: true, goggles: true }, lines: ["If it moves, I can stop it.", "Leave it here. Come back after the shift."] },
  runa: { voice: "old", name: "Cook", look: { h: 1.6, fat: 0.75, broad: 0.9, fem: true, skin: 4, hair: [0.55, 0.52, 0.48], style: "bun", chin: "round", nose: "small", old: true, top: "apron", suit: DYE.rust, patch: DYE.sand, dark: DYE.mud, side: -1, pushed: true }, lines: ["Broth. Don't ask what of."] },
  pell: { voice: "high", name: "Runner", look: { h: 1.72, fat: -0.9, broad: 0.88, build: 0, skin: 13, hair: [0.17, 0.13, 0.12], style: "buzz", chin: "pointed", nose: "straight", gaunt: 0.6, top: "overall", suit: DYE.moss, patch: DYE.mud, dark: DYE.ink, side: 1, knees: true }, lines: ["Hot is hot."] },
  gorm: { voice: "deep", name: "Doorman", look: { h: 1.92, fat: 0.35, broad: 1.14, build: 2, skin: 4, hair: [0.13, 0.1, 0.1], style: "bald", chin: "square", nose: "broken", wide: 1.1, stubble: 0.4, top: "vest", suit: DYE.ink, under: DYE.umber, patch: DYE.mud, dark: DYE.ink, side: 1, glove: "open" }, lines: ["It's open. Hands where I see them.", "Straight through. Mind the leak."] },
  sava: { voice: "woman", name: "Stall keeper", look: { h: 1.68, fat: 0.15, broad: 1, fem: true, build: 1, skin: 4, hair: [0.13, 0.1, 0.1], style: "ponytail", chin: "strong", nose: "straight", top: "apron", suit: DYE.ink, patch: DYE.rust, under: DYE.bone, dark: DYE.mud, side: -1, pushed: true, scarf: DYE.rust }, lines: ["Hot. Red means hot.", "Two bites, one cell."] },
  hesk: { voice: "old", name: "Hesk", look: { h: 1.62, fat: -0.8, broad: 0.86, fem: true, build: 0, skin: 12, hair: [0.6, 0.58, 0.55], style: "bun", chin: "long", nose: "hooked", gaunt: 0.6, old: true, top: "apron", suit: DYE.ash, patch: DYE.teal, dark: DYE.ink, side: 1, pushed: true }, lines: ["Tins are not for you.", "Don't talk. I'm counting."] },
  tamo: { voice: "low", name: "Tamo", look: { h: 1.74, fat: 0.1, broad: 0.98, build: 1, skin: 4, hair: [0.2, 0.15, 0.12], style: "short", chin: "pointed", nose: "straight", beard: "short", top: "vest", suit: DYE.mud, under: DYE.sand, patch: DYE.rust, dark: DYE.ink, side: -1, pushed: true, goggles: true }, lines: ["You sell or you buy. Looking is extra.", "Found it. Didn't ask where."] },
  hale: { voice: "old", name: "Beggar", look: { h: 1.7, fat: -1, broad: 0.92, build: 0, skin: 3, hair: [0.55, 0.52, 0.48], style: "long", chin: "long", nose: "hooked", gaunt: 0.8, old: true, beard: "short", top: "coat", suit: DYE.ash, patch: DYE.umber, dark: DYE.mud, side: 1, hood: true, cap: DYE.mud }, lines: ["I walked these stairs before they were stairs.", "A cell for the cold?"] },
  dov: { voice: "mid", name: "Trader", look: { h: 1.78, fat: 0.28, broad: 1.06, build: 2, skin: 13, hair: [0.17, 0.13, 0.12], style: "short", chin: "strong", nose: "broken", stubble: 0.4, top: "wrap", suit: DYE.rust, patch: DYE.mud, under: DYE.bone, dark: DYE.ink, side: -1 }, lines: ["Ask them what they sold me. Go on."] },
  issa: { voice: "woman", name: "Trader", look: { h: 1.7, fat: -0.1, broad: 0.97, fem: true, skin: 2, hair: [0.13, 0.1, 0.1], style: "ponytail", chin: "strong", nose: "straight", top: "jacket", suit: DYE.slate, patch: DYE.sand, under: DYE.plum, dark: DYE.mud, side: 1, scarf: DYE.moss }, lines: ["It worked when it left my hands."] },
  noor: { voice: "woman", name: "Neighbour", look: { h: 1.65, fat: 0.3, broad: 0.92, fem: true, skin: 4, hair: [0.17, 0.13, 0.12], style: "bob", chin: "round", nose: "small", top: "jersey", suit: DYE.plum, patch: DYE.ash, dark: DYE.umber, side: 1, pushed: true }, lines: ["I watch. It's cheaper than drinking."] },
  joss: { voice: "muffled", name: "Porter", look: { h: 1.74, fat: 0.4, broad: 0.96, skin: 12, hair: [0.13, 0.1, 0.1], style: "short", chin: "round", nose: "small", stubble: 0.4, top: "overall", suit: DYE.sand, patch: DYE.mud, dark: DYE.ink, side: -1, knees: true, hat: "knit", cap: DYE.rust }, lines: ["...is it moving again?"] },
  wick: { voice: "mid", name: "Runner", look: { h: 1.77, fat: -0.4, broad: 1, skin: 3, hair: [0.13, 0.1, 0.1], style: "short", chin: "long", nose: "straight", top: "vest", suit: DYE.moss, under: DYE.umber, patch: DYE.slate, dark: DYE.ink, side: 1, hoodDown: true, cap: DYE.mud, strap: true }, lines: ["Long way down. Longer way up."] },
  tamsin: { voice: "woman", name: "Carrier", look: { h: 1.71, fat: 0.15, broad: 1.08, fem: true, build: 2, skin: 13, hair: [0.13, 0.1, 0.1], style: "buzz", chin: "strong", nose: "broad", top: "overall", suit: DYE.slate, patch: DYE.rust, dark: DYE.mud, side: 1, pushed: true, knees: true, tools: true }, lines: ["Mind your back."] },
  ulm: { voice: "mid", name: "Stall keeper", look: { h: 1.73, fat: 0.85, broad: 0.92, skin: 2, hair: [0.5, 0.47, 0.43], style: "monk", chin: "round", nose: "broad", belly: 1, old: true, top: "wrap", suit: DYE.moss, patch: DYE.rust, under: DYE.sand, dark: DYE.mud, side: 1 }, lines: ["Fresh. Nearly.", "Look, don't squeeze."] },
}); // prettier-ignore
addLife("well", () => {
  const PI = Math.PI,
    N = -PI / 2,
    So = PI / 2,
    W = PI,
    D = WELL.deck,
    M = WELL.mid,
    who = id => PEOPLE.find(p => p.id === id),
    face = id => () => who(id).neck.p,
    person = (id, x, z, yaw, o = {}) => ({ id, ...FOLK[id], x, z, yaw, ...o }),
    down = [0, -1, 0],
    // arms folded; both hands on the hips; a hand held out, its palm up
    folded = [["hold", 1, [0.078, 0.145, 0.262], [1, 0.25, -0.1], [0, 0, -1], 0.7, 0.3], ["hold", 0, [-0.085, 0.08, 0.27], [-1, 0.2, -0.1], [0, 0, -1], 0.7, 0.3]],
    hips = [["hold", 0, [0.23, 0, 0.03], [-0.35, -0.5, 0.8], [-1, 0, 0], 0.7, 0.35], ["hold", 1, [-0.23, 0, 0.03], [0.35, -0.5, 0.8], [1, 0, 0], 0.7, 0.35]],
    free = [["rest", 0, 0.7], ["rest", 1, 0.7]],
    off = ["hold", 1, [-0.24, 0.16, 0.16], [0, 0.1, 1], [0, -1, 0], 0.4, 0.4], // the hand up and back, so it does not go down through a counter
    bend = v => ["set", "leanWant", v],
    turn = v => ["set", "twistWant", v];

  // ---------- the water kiosk: she wipes the counter in long strokes, he waits with his hand on it ----------
  const cloth = (x, z) => ["touch", 1, [x, 0.985, z], down, 0.55, 0.1, "palm", [0, 0, 1]],
    tess = [
      ["look", [28.4, 1, -5.9]],
      bend(0.22),
      ...[0, 1, 2].flatMap(() => [cloth(28.34, -5.97), cloth(28.6, -5.87)]),
      off,
      bend(0),
      ...free,
      ["look", face("bram")],
      ["wait", 1.2],
      ["say", "Two cells. It was two yesterday.", 2.4],
      ["all", ...hips],
      ["wait", 3.4],
      ["all", ...free],
    ],
    bram = [
      ["look", face("tess")],
      ["touch", 1, [28.75, 0.985, -5.66], down, 0.7, 0.15, "palm", [0, 0, -1]],
      ["wait", 4],
      ["say", "It was one.", 1.8],
      ["hold", 0, [0.24, 0.12, 0.3], [0.2, 0.1, 1], [0, 1, 0], 0.6, 0.2],
      ["wait", 2],
      ["rest", 0, 0.6],
      ["nod"],
      ["wait", 4],
    ];
  // ---------- the mender beats a plate flat on the counter: up, down, up, down, then holds still and looks ----------
  const strike = [
      ["hold", 1, [-0.2, 0.42, 0.22], [0, 0.8, 0.6], [1, 0, 0], 0.32, 1],
      ["wait", 0.08],
      ["touch", 1, [21.45, 1.07, -5.84], down, 0.13, 1, "fist", [0, 0, 1]],
      ["sfx", "rattle", 0.8, [21.45, 1, -5.84]],
      ["wait", 0.12],
    ],
    oke = [
      ["look", [21.5, 1, -5.8]],
      bend(0.16),
      ["touch", 0, [21.81, 0.985, -5.88], down, 0.6, 0.1, "palm", [0, 0, 1]],
      ...strike, ...strike, ...strike, ...strike, ...strike,
      bend(0.3),
      ["wait", 1.6],
      off,
      bend(0.05),
      ["rest", 1, 0.5],
      ["wait", 1.5],
    ]; // prettier-ignore
  // ---------- the galley: the cook stirs a big pot, a runner eats standing ----------
  const pot = i => ["hold", 1, [-0.12 + 0.07 * Math.cos(i * 1.57), 0.13, 0.36 + 0.07 * Math.sin(i * 1.57)], [0.2, -0.75, 0.6], [1, 0, 0], 0.34, 0.8],
    runa = [["look", [32.1, 1.05, 6.4]], bend(0.14), ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(pot), ["look", face("pell")], bend(0), ["wait", 1.4], ["say", "Eat. It gets worse cold.", 2.2], ["wait", 1.2]],
    bowl = ["hold", 0, [0.09, 0.2, 0.26], [-0.6, 0.1, 0.8], [0, 1, 0], 0.7, 0.5],
    pell = [
      ["look", [31.7, 1.1, 6.5]],
      bowl,
      bend(0.12),
      ...[0, 1, 2, 3].flatMap(() => [
        ["hold", 1, [-0.09, 0.24, 0.33], [0.7, -0.4, 0.5], [0, -0.5, -1], 0.6, 0.7],
        ["wait", 0.25],
        ["hold", 1, [-0.07, 0.34, 0.28], [0.8, 0.3, 0], [0, -0.2, -1], 0.55, 0.7],
        ["wait", 0.5],
      ]),
      ["look", null],
      ["rest", 1, 0.6],
      ["wait", 2.5],
    ];
  // ---------- the doorman at the bar: arms folded; now and then he looks somebody over and shakes his head ----------
  const gorm = [["all", ...folded], ["look", null], ["wait", 5], ["look", "you"], ["wait", 2], turn(0.25), ["wait", 0.35], turn(-0.25), ["wait", 0.35], turn(0), ["wait", 2], ["look", [24, 2, 1.7]], ["wait", 5]];
  // ---------- the beggar at the foot of the stair, on the floor, a hand out to whoever comes down ----------
  const hale = [
    ["lap", 0, 0.8],
    ["hold", 1, [-0.16, 0.2, 0.4], [0.1, 0.15, 1], [0, 1, 0], 1.1, 0.2],
    ["look", "you"],
    ["wait", 5],
    ["say", "A cell. Half a cell.", 2.2],
    ["wait", 3],
    ["lap", 1, 1],
    ["set", "dropWant", 0.35],
    ["wait", 4],
    ["set", "dropWant", 0],
  ];
  // ---------- two traders fall out in the middle of the plaza: one jabs a finger, the other throws up both hands ----------
  const jab = [
      ["hold", 1, [-0.12, 0.3, 0.3], [0.1, 0.1, 1], [0, -1, 0], 0.22, 0.75],
      ["hold", 1, [-0.08, 0.28, 0.5], [0.1, -0.05, 1], [0, -1, 0], 0.14, 0.7],
      ["wait", 0.12],
    ],
    dov = [
      ["look", face("issa")],
      ["until", "yours"],
      bend(0.12),
      ...jab, ...jab,
      ["say", "Dead! Dead when I opened it!", 2.2],
      ...jab, ...jab, ...jab,
      ["wait", 0.6],
      bend(0),
      ["all", ...hips],
      ["signal", "hers"],
      ["wait", 1],
    ],
    shrug = [["hold", 0, [0.36, 0.24, 0.26], [0.5, 0.2, 0.8], [0, 1, 0], 0.4, 0.15], ["hold", 1, [-0.36, 0.24, 0.26], [-0.5, 0.2, 0.8], [0, 1, 0], 0.4, 0.15]],
    issa = [
      ["look", face("dov")],
      ["all", ...folded],
      ["signal", "yours"],
      ["until", "hers"],
      ["all", ...shrug],
      ["say", "Then you opened it wrong.", 2.2],
      ["wait", 1.6],
      ["all", ["hold", 0, [0.4, 0.34, 0.2], [0.5, 0.5, 0.6], [0, 1, 0.2], 0.3, 0.1], ["hold", 1, [-0.4, 0.34, 0.2], [-0.5, 0.5, 0.6], [0, 1, 0.2], 0.3, 0.1]],
      ["wait", 0.7],
      turn(0.5),
      ["look", [20, 1.2, 5]],
      ["wait", 1.4],
      turn(0),
    ]; // prettier-ignore
  // ---------- two who only look: from the middle gallery, and from the deck's rail by the stair; both hands on the bar ----------
  const railHands = (x, z, y, alongX, n) => [["touch", 0, alongX ? [x + 0.24 * n, y + 1.082, z] : [x, y + 1.082, z + 0.24 * n], down, 0.8, 0.55, "palm", alongX ? [0, 0, n] : [-n, 0, 0]], ["touch", 1, alongX ? [x - 0.24 * n, y + 1.082, z] : [x, y + 1.082, z - 0.24 * n], down, 0.8, 0.55, "palm", alongX ? [0, 0, n] : [-n, 0, 0]]],
    noor = [bend(0.2), ["all", ...railHands(26.3, -5.87, M, true, 1)], ["look", face("dov")], ["wait", 7], ["look", [13, 1, 3]], ["wait", 4], ["rest", 1, 0.8], ["wait", 2]],
    wick = [bend(0.16), ["all", ...railHands(44.07, -3.2, D, false, 1)], ["look", [18, 0.5, 1]], ["wait", 8], bend(0), ["all", ...free], ["look", "you"], ["wait", 3], ["look", [30, 12, 2]], ["wait", 3]];
  // ---------- the porter by the lift has nodded off sitting up; his head sinks, and comes up with a start ----------
  const joss = [["set", "shut", true], ["set", "dropWant", 0.2], ["wait", 2], ["set", "dropWant", 0.55], bend(0.12), ["wait", 5], bend(-0.04), ["set", "dropWant", 0], ["set", "shut", false], ["look", "you"], ["wait", 1.6], ["look", null], ["wait", 1.5], bend(0)];
  // ---------- a carrier goes round and round the plaza, a pack held before her ----------
  const tamsin = [
    ["hold", 0, [0.15, 0.1, 0.3], [-0.2, 0, 1], [-0.2, 1, 0], 0.5, 0.3],
    ["hold", 1, [-0.15, 0.1, 0.3], [0.2, 0, 1], [0.2, 1, 0], 0.5, 0.3],
    ["walk", [[23.4, -0.5], [9.6, -0.4], [8.8, 3.4], [23.2, 3.7]], 1.0],
    ["wait", 1.2],
  ]; // prettier-ignore
  // ---------- the stall keeper calls people over with a wide wave and holds his goods up ----------
  const wave = [["hold", 1, [-0.34, 0.5, 0.18], [-0.1, 0.9, 0.3], [0.2, 0, 1], 0.3, 0.1], ["hold", 1, [-0.2, 0.46, 0.3], [0.5, 0.6, 0.4], [0.2, 0, 1], 0.3, 0.4]],
    ulm = [["look", "you"], ...wave, ...wave, ["say", "Over here! Fresh! Nearly!", 2.4], ...wave, ["rest", 1, 0.6], ["wait", 2], ["look", [20.2, 1, -2]], bend(0.2), ["touch", 1, [19.98, 1.03, -1.97], down, 0.6, 0.4, "palm", [0, 0, 1]], ["wait", 1], ["touch", 1, [20.16, 1.03, -1.95], down, 0.5, 0.4, "palm", [0, 0, 1]], ["wait", 1], bend(0), ["rest", 1, 0.6], ["wait", 3]];

  // ---------- the red stall: she turns what lies on the hot plate, one after the other, shakes her fingers, looks who comes ----------
  const turnAt = x => [["touch", 1, [x, 1.09, 5.66], down, 0.35, 0.6, "palm", [0, 0, -1]], ["wait", 0.15], ["hold", 1, [-0.14, 0.12, 0.34], [0.2, -0.3, 0.9], [0.9, 0.3, 0], 0.25, 0.6], ["wait", 0.15]],
    sava = [["look", [13.4, 1, 5.4]], bend(0.16), ...turnAt(13.68), ...turnAt(13.54), ...turnAt(13.42), ...turnAt(13.6), bend(0.02), ["hold", 1, [-0.2, 0.34, 0.24], [0, 0.8, 0.4], [1, 0, 0], 0.2, 0.2], ["hold", 1, [-0.26, 0.3, 0.26], [0.1, 0.7, 0.5], [1, 0, 0], 0.12, 0.2], ["hold", 1, [-0.2, 0.34, 0.24], [0, 0.8, 0.4], [1, 0, 0], 0.12, 0.2], ["rest", 1, 0.6], ["look", "you"], ["wait", 3]];
  // ---------- Hesk's store: three tins from one end of the plank to the other, counted aloud, and back again ----------
  const [hx, hz] = STORE.count,
    canY = D + 0.92 + 0.071,
    canAt = (side, i) => [hx + side * 0.2 + (i - 1) * 0.11, canY, hz + 0.13 - (i % 2) * 0.05],
    move = (i, side, word) => [
      ["look", canAt(-side, i)],
      ["grab", 1, "can" + i, 0.7],
      ["hold", 1, [-0.12, 0.12, 0.34], [0.2, 0, 1], [1, 0, 0], 0.4, 0.6],
      ["look", canAt(side, i)],
      ["put", 1, "can" + i, canAt(side, i), 0, 0.7],
      ["sfx", "cell", 0.35, canAt(side, i)],
      ["say", word, 1.1],
      ["hold", 1, [-0.18, 0.12, 0.3], [0.1, 0, 1], [0, -1, 0], 0.4, 0.3],
    ],
    hesk = [
      bend(0.14),
      ["touch", 0, [hx - 0.52, D + 0.921, hz + 0.16], down, 0.7, 0.2, "palm", [0, 0, -1]],
      ...move(2, 1, "Nineteen."), ...move(1, 1, "Twenty."), ...move(0, 1, "Twenty-one."),
      bend(0),
      ["look", "you"],
      ["wait", 1.6],
      ["say", "...where was I.", 1.8],
      ["wait", 1.2],
      bend(0.14),
      ...move(0, -1, "Nineteen."), ...move(1, -1, "Twenty."), ...move(2, -1, "Twenty-one."),
      ["wait", 2],
    ]; // prettier-ignore
  // ---------- the pawn shop: he holds the thing to the lamp, turns it, sets it down and rubs its brass ----------
  const tx = PAWN.hatch - 0.02,
    tz = PAWN.cage - 0.16,
    oddAt = [tx + 0.05, 0.98 + 0.021, tz],
    rub = x => ["touch", 1, [oddAt[0] + x, 1.012, tz - 0.075], down, 0.24, 0.35, "palm", [0, 0, 1]],
    tamo = [
      ["look", oddAt],
      bend(0.16),
      ["grab", 1, "odd", 0.8],
      bend(0),
      ["look", () => vec.add(who("tamo").neck.p, [0.1, 0.3, 0.6])],
      ["hold", 1, [-0.07, 0.42, 0.34], [0.3, 0.7, 0.6], [1, 0, 0.2], 0.9, 0.55],
      ["wait", 1],
      ["hold", 1, [-0.05, 0.44, 0.32], [0.6, 0.6, 0.4], [0.3, 0, 1], 0.6, 0.55],
      ["wait", 1.2],
      ["set", "tiltWant", 0.12],
      ["wait", 0.9],
      ["set", "tiltWant", 0],
      ["look", oddAt],
      bend(0.16),
      ["put", 1, "odd", oddAt, 0, 0.8],
      ["sfx", "cell", 0.3, oddAt],
      rub(-0.05), rub(0.03), rub(-0.05), rub(0.03), rub(-0.05),
      ["rest", 1, 0.6],
      bend(0.04),
      ["look", "you"],
      ["wait", 2.4],
    ]; // prettier-ignore

  const loop = (id, steps) => [id, { auto: true, loop: true, acts: { [id]: steps } }];
  return {
    people: [
      { id: "man", ...FOLK.man, x: 2.1, z: 12.9, yaw: 0, hidden: true }, // (he comes with you from the bar: js/35-with.js)
      person("tess", 28.6, -6.43, So),
      person("bram", 28.7, -5.16, N, { stance: { shift: 0.045, free: [0.03, 0.06], heel: 0.2 } }),
      person("oke", 21.6, -6.42, So, { stance: { width: 0.14 } }),
      person("runa", 32.66, 6.4, W),
      person("pell", 31.3, 6.6, 0, { stance: { on: -1, shift: 0.05, free: [0.02, 0.05], heel: 0.2 } }),
      person("gorm", 7.0, 4.3, 0, { stance: { width: 0.17, toe: 0.2, stoop: -0.05 } }),
      person("hale", 27.4, 4.45, So, { arms: ["lap", "lap"], seat: { x: 27.4, z: 4.25, h: 0.06, yaw: So } }),
      person("dov", 18.3, 1.5, W),
      person("issa", 17.15, 1.55, 0, { stance: { on: -1, shift: 0.04, free: [0.03, 0.05] } }),
      person("noor", 26.3, -6.22, So, { y: M }),
      person("wick", 44.43, -3.2, W, { y: D, stance: { shift: 0.05, free: [0.03, 0.06], heel: 0.24 } }),
      person("joss", 55.2, -2.6, W, { y: D, seat: { x: 55.55, z: -2.6, h: D + 0.46, yaw: W } }),
      person("tamsin", 23.2, 3.7, N),
      person("ulm", 20.2, -2.46, So),
      person("sava", 13.4, 6.14, N),
      person("hesk", hx - 0.12, hz + 0.49, N, { y: D }),
      person("tamo", PAWN.hatch, PAWN.cage - 0.62, So, { stance: { width: 0.13 } }),
    ],
    items: [
      { name: "bowl", kind: "cup", at: [31.6, 1, 6.6], yaw: 0, held: ["pell", 0], pose: [[0.09, 0.2, 0.26], [-0.6, 0.1, 0.8], [0, 1, 0]] },
      ...[0, 1, 2].map(i => ({ name: "can" + i, kind: "can", at: canAt(-1, i), yaw: 0 })),
      { name: "odd", kind: "trinket", at: oddAt, yaw: 0 },
      { name: "load", kind: "pack", at: [23.2, 1, 3.7], yaw: 0, held: ["tamsin", 1], pose: [[-0.15, 0.1, 0.3], [0.2, 0, 1], [0.2, 1, 0]] },
    ],
    scenes: Object.fromEntries([loop("tess", tess), loop("bram", bram), loop("oke", oke), loop("runa", runa), loop("pell", pell), loop("gorm", gorm), loop("hale", hale), loop("dov", dov), loop("issa", issa), loop("noor", noor), loop("wick", wick), loop("joss", joss), loop("tamsin", tamsin), loop("ulm", ulm), loop("sava", sava), loop("hesk", hesk), loop("tamo", tamo)]), // prettier-ignore
  };
});
// errands (js/69b-town.js): now and then one of them leaves the stall, and what lies on it is watched by nobody
// place: [who, how long they stay there, x, z, yaw, what they say there]
const TOWN_ERRANDS = { well: [["sava", 7, 31.1, 5.8, 0.45, "A bowl. Quick, my stall's empty."], ["ulm", 5, 27.3, 5.4, -Math.PI / 2, "Here. Before it goes bad."]] }; // prettier-ignore
gearLay("well", [["water", 12.21, 0.92, 5.45, 0, "sava"], ["ration", 19.02, 0.92, -1.72, 1.5708, "ulm"]]);

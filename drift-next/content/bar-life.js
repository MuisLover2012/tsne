// ===== the people of the Dry Cell: who they are, and what each of them does all evening (steps: js/13-scenes.js) =====
// The three at the card table are moved by the game (js/25-cards.js) as soon as you sit; how each plays and what gives them away is CARD_FOLK
Object.assign(FOLK, {
  kesh: {
    voice: "low",
    name: "Kesh",
    look: { h: 1.79, fat: 0.6, broad: 0.98, build: 2, skin: 4, hair: [0.34, 0.32, 0.3], style: "short", chin: "square", nose: "broken", wide: 1.04, belly: 1, old: true, stubble: 0.5, top: "vest", suit: [0.24, 0.19, 0.17], under: [0.27, 0.2, 0.17], patch: DYE.rust, dark: DYE.ink, side: 1, pushed: true, wraps: true, keys: true },
  },
  vash: {
    voice: "deep",
    name: "Vash",
    look: { h: 1.86, fat: 0.3, broad: 1.12, build: 2, skin: 3, hair: [0.12, 0.1, 0.1], style: "bald", chin: "strong", nose: "broad", wide: 1.1, beard: "short", top: "coat", suit: [0.2, 0.22, 0.24], patch: DYE.umber, under: DYE.ash, dark: DYE.ink, side: -1, glove: "open" },
    lines: ["Hm.", "I'm counting."],
  },
  imre: {
    voice: "high",
    name: "Imre",
    look: { h: 1.71, fat: -0.7, broad: 0.92, build: 0, skin: 4, hair: [0.3, 0.17, 0.1], style: "ponytail", chin: "pointed", nose: "hooked", gaunt: 0.5, wide: 0.96, top: "jersey", suit: [0.2, 0.25, 0.22], patch: DYE.umber, under: DYE.bone, dark: DYE.mud, side: 1, scarf: [0.34, 0.16, 0.13], pushed: true },
    lines: ["Tonight it turns. I can feel it.", "Make a fourth? Go on."],
  },
  keeper: {
    voice: "woman",
    name: "Brakka",
    look: { h: 1.76, fat: 0.6, broad: 1.02, fem: true, build: 2, skin: 12, hair: [0.44, 0.4, 0.36], style: "bun", chin: "square", nose: "broad", wide: 1.06, old: true, top: "apron", suit: [0.3, 0.2, 0.17], patch: DYE.sand, dark: DYE.mud, side: 1, pushed: true, hide: [0.26, 0.18, 0.13] },
  },
  drinker: {
    voice: "old",
    name: "Runner",
    look: { h: 1.72, fat: 0.45, broad: 0.94, skin: 2, hair: [0.4, 0.38, 0.36], style: "short", chin: "round", nose: "broad", wide: 1, old: true, beard: "short", top: "coat", suit: DYE.moss, patch: DYE.sand, under: DYE.ash, dark: DYE.ink, side: -1, hoodDown: true, cap: DYE.umber },
    lines: ["That one's empty too."],
  },
  b1: {
    voice: "mid",
    name: "Runner",
    look: { h: 1.77, fat: 0.1, broad: 1.05, skin: 4, hair: [0.14, 0.1, 0.1], style: "buzz", chin: "strong", nose: "straight", top: "overall", suit: DYE.rust, patch: DYE.slate, dark: DYE.mud, side: 1, knees: true, stubble: 0.4 },
    lines: ["We're talking."],
  },
  b2: {
    voice: "woman",
    name: "Runner",
    look: { h: 1.67, fat: -0.2, broad: 0.92, fem: true, skin: 3, hair: [0.12, 0.1, 0.1], style: "bob", chin: "pointed", nose: "small", top: "wrap", suit: DYE.slate, patch: DYE.rust, under: DYE.bone, dark: DYE.ink, side: -1, scarf: DYE.mud },
    lines: ["Later."],
  },
  man: {
    voice: "muffled",
    name: "Man in the hood",
    look: { h: 1.81, fat: -0.9, broad: 0.95, build: 0, skin: 3, hair: [0.2, 0.18, 0.18], style: "short", chin: "long", nose: "hooked", gaunt: 0.6, wide: 1, top: "coat", suit: [0.29, 0.26, 0.24], patch: DYE.ink, under: DYE.mud, dark: DYE.ink, side: 1, hood: true, cap: [0.24, 0.21, 0.2], scarf: [0.44, 0.25, 0.13] },
  },
}); // prettier-ignore
// how each plays (tight 0..1: what they need to stay in; bluff 0..1: how often they bet with nothing) and what their body does when their
// cards are good ("strong") or when they bet with nothing ("weak"). bold: how much they bet; sticky: how badly they let go of a hand. `see`: what
// you notice, in words. Kesh pushes people about; Vash waits, and when they bet they mean it; Imre pays to see every card
const CARD_FOLK = {
  kesh: { tight: 0.35, bluff: 0.4, bold: 0.75, sticky: 0.5, see: { strong: "Kesh leans in", weak: "Kesh rubs his wrist" } },
  vash: { tight: 0.75, bluff: 0.12, bold: 0.5, sticky: 0.3, see: { strong: "Vash goes very still", weak: "Vash looks away" } },
  imre: { tight: 0, bluff: 0.35, bold: 0.6, sticky: 1.3, see: { strong: "Imre sits back", weak: "Imre drums on the table" } },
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
  // Kesh's pistol, lying on its side: zero at the top of its grip, the barrel along x
  pistol: m => {
    const flat = (x0, y0, z0, x1, y1, z1, c, o = {}) => m.box(x0, z0, -y1, x1, z1, -y0, c, { ...o, ...(o.turn && { turn: [o.turn[0], o.turn[2], -o.turn[1]], pivot: [o.pivot[0], o.pivot[2], -o.pivot[1]] }) });
    GUNS.tack.build(() => ({ box: (...a) => (a[7] && a[7].turn && !a[7].pivot ? null : flat(...a)) }));
  },
});
HOLDS.pistol = { at: [0, 0.07, 0.03], y: [0, 0, -1], z: [-1, 0, 0], curl: 0.4, grip: "palm" };
// who they are underneath (js/26-minds.js)
addMind("kesh", { greed: 75, pride: 65, nerve: 70, temper: 55, loyal: 40, ties: ["keeper"] });
addMind("vash", { greed: 35, pride: 50, nerve: 85, temper: 25, loyal: 70, ties: ["kesh", "imre"] });
addMind("imre", { greed: 60, pride: 30, nerve: 25, temper: 45, loyal: 45, trust: 52, ties: ["vash", "kesh"] });
addMind("keeper", { greed: 50, pride: 55, nerve: 70, temper: 50, loyal: 65, ties: ["kesh", "drinker"] });
addMind("man", { greed: 20, pride: 45, nerve: 22, temper: 35, loyal: 72, trust: 42, ties: [] });
addMind("drinker", { loyal: 60, nerve: 40, ties: ["keeper"] });
addMind("b1", { loyal: 30, ties: ["b2"] });
addMind("b2", { loyal: 45, ties: ["b1", "keeper"] });
// what goes on in the bar now (what must last is in MINDS.keep: tab, parcel, bank, odd, ban, lift)
const BARS = { cup: "", away: false, want: false, paid: false, tabT: 0, lay: false };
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
    cupYours = [4.36, CTR + 0.046, 2.03],
    over = ["hold", 0, [0.2, 0.3, 0.3], [0, 0.1, 1], [0, -1, 0.1], 0.45, 0.3], // (the other goes in and out high, clear of the edge)
    // the full hand up out of the way while the other reaches over the counter
    clear = ["hold", 1, [-0.24, 0.42, 0.16], [0.05, 0.5, 0.8], [1, 0, 0], 0.4, 0.6],
    // the cup you had comes back to where she pours
    fetch = [
      high(0.3),
      ["walk", [[3.98, 1.2]], 0.7, So],
      clear,
      over,
      ["set", "leanWant", 0.7],
      ["wait", 0.6],
      ["grab", 0, "cup1", 0.6],
      ["put", 0, "cup1", cupAt, 0, 0.6],
      ["hold", 0, [0.16, 0.52, 0.36], [0, 0.6, 1], [0, -1, 0.1], 0.35, 0.3],
      ["set", "leanWant", 0],
      over,
      ["rest", 0, 0.4],
      ["call", () => ((BARS.away = false), (BARS.cup = ""))],
    ],
    bottle = [
      high(0.3),
      ["walk", [[5.9, 0.8]], 0.7, N],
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
    ],
    back = [
      ["wait", 0.35],
      ["walk", [[5.9, 0.8]], 0.7, N],
      ["set", "leanWant", 0.46],
      ["put", 1, "flask", shelfAt, 0, 0.8],
      ["sfx", "cell", 0.4],
      high(0.4),
      ["grab", 1, "rag", 0.7],
      ["set", "leanWant", 0],
      ["wait", 0.8],
      high(),
    ],
    keeperSteps = [
      ["call", () => (BARS.want ? barPour() : BARS.away && !BARS.cup && actorRun("keeper", fetch, false, () => sceneStart("keeper")))],
      ...wipe(5.6),
      ["look", null],
      ["wait", 1.6],
      ...wipe(3.9),
      ["call", p => personLook(p, "you")],
      ["wait", 1.4],
      // the cloth over to the other hand, the bottle from the back of the bar, a cup filled
      ["call", () => (BARS.away || BARS.want) && sceneStart("keeper")],
      ...bottle,
      ...back,
    ],
    orderSteps = [...bottle, ["walk", [[3.98, 1.2]], 0.6, So], clear, over, ["set", "leanWant", 0.7], ["wait", 0.6], ["grab", 0, "cup1", 0.5], ["put", 0, "cup1", cupYours, 0, 0.6], ["sfx", "cell", 0.4], ["hold", 0, [0.16, 0.52, 0.36], [0, 0.6, 1], [0, -1, 0.1], 0.35, 0.3], ["set", "leanWant", 0], over, ["call", () => barServed()], ["wait", 0.3], ["rest", 0, 0.4], ...back],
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
    hisCup = [man.table[0] + 0.17, TOP + 0.046, man.table[2] - 0.08],
    bothR = [[-0.13, 0.14, 0.27], [0, 0, 1], [1, 0, 0], 0.08], // (a hand flat on each side of it)
    bothL = [[0.13, 0.14, 0.27], [0, 0, 1], [-1, 0, 0], 0.08],
    ahead = [Math.cos(man.seat.yaw), Math.sin(man.seat.yaw)],
    by = (f, r) => [man.seat.x + ahead[0] * f - ahead[1] * r, man.seat.z + ahead[1] * f + ahead[0] * r], // (from his chair: ahead, to his right)
    front = by(0.36, 0),
    turned = (f, r) => [ahead[0] * f - ahead[1] * r, 0, ahead[1] * f + ahead[0] * r],
    lidR = ["touch", 1, [pkg[0] - 0.02, pkg[1] + 0.0905, pkg[2] + 0.03], down, 0.8, 0.15, "palm", turned(1, -0.25)],
    manIn = [
      ["wait", 1],
      ["call", () => doorSet(PLACE.doors.street, true)],
      ["wait", 0.9],
      ["walk", [[2.1, 8.1]], 0.85, null],
      ["look", [9, 1.4, 4]], // (he looks round the room: who is here?)
      ["wait", 1.1],
      ["call", () => doorSet(PLACE.doors.street, false)],
      ["look", man.table],
      ["walk", [[2.7, 6.9], by(0.36, 0.95), front], 0.85, man.seat.yaw],
      ["set", "leanWant", 0.38],
      ["all",
        ["put", 1, "parcel", pkg, 0, 1.0],
        ["touch", 0, [pkg[0] + 0.121, pkg[1], pkg[2]], [-1, 0, 0], 1.0, 0.08, "palm", turned(1, 0)],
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
      ["touch", 1, [pkg[0] - 0.02, pkg[1] + 0.12, pkg[2] + 0.03], down, 0.14, 0.15, "palm", turned(1, -0.25)],
      ["touch", 1, [pkg[0] - 0.02, pkg[1] + 0.0905, pkg[2] + 0.03], down, 0.12, 0.15, "palm", turned(1, -0.25)],
      ["wait", 3],
      // now and then he looks at the cup he has not touched
      ["look", hisCup],
      ["wait", 2.2],
      ["look", [2.1, 1.5, 9]],
      ["wait", 5],
    ];
  // (in the story, and when you walk in from the Well, he is there before you; opened by itself, you see him come in)
  // (and as long as the story has you wait for him, he is still outside: barWait)
  const waits = barWaits(),
    there = !waits && (QUEST.on || !!(WORLD.next && WORLD.next.id === "bar"));
  return {
    people: [
      ...K.seats.map(([id, a]) => seated(id, cardSeat(a), { arms: ["lap", "lap"] })),
      P("keeper", 5.6, 1.2, So, { stance: { width: 0.13, toe: 0.14, stoop: 0.05 } }),
      seated("drinker", dr, { arms: [[[0.2, 0.2, 0.3], [0, 0, 1], [0, -1, 0], 0.3], [[-0.2, 0.2, 0.3], [0, 0, 1], [0, -1, 0], 0.3]], stance: { stoop: 0.2 } }),
      seated("b1", s1, { arms: ["lap", "lap"], stance: { stoop: 0.1 } }),
      seated("b2", s2, { arms: ["lap", "lap"], stance: { stoop: 0.08 } }),
      there ? seated("man", man.seat, { arms: ["lap", "lap"], stance: { stoop: 0.1, width: 0.12 } }) : P("man", 2.1, 10.5, N, { arms: [bothL, bothR], stance: { stoop: 0.1, width: 0.12 } }),
    ],
    items: [
      { name: "rag", kind: "rag", at: [5.6, 1.1, 1.7], held: ["keeper", 1] },
      { name: "flask", kind: "flask", at: shelfAt },
      { name: "cup1", kind: "cup", at: cupAt },
      { name: "pistol", kind: "pistol", at: [K.at[0] - 0.6, 0.5, K.at[2]], hidden: true },
      { name: "mug1", kind: "cup", at: mugAt },
      { name: "hiscup", kind: "cup", at: hisCup }, // (full, and it stays full)
      { name: "cellA", kind: "cell", at: cellAt(7.88), yaw: PI / 2 },
      there ? { name: "parcel", kind: "parcel", at: pkg } : { name: "parcel", kind: "parcel", at: [2.1, 1.2, 10.2], held: ["man", 1], pose: bothR },
    ],
    scenes: {
      keeper: { auto: true, loop: true, acts: { keeper: keeperSteps } },
      order: { acts: { keeper: orderSteps } },
      fetch: { acts: { keeper: [...fetch, ...orderSteps] } },
      drinker: { auto: true, loop: true, acts: { drinker: drinkerSteps } },
      bench: { auto: true, loop: true, acts: { b1: b1Steps, b2: b2Steps } },
      mancomes: { acts: { man: manIn } },
      manin: { auto: !waits, acts: { man: there ? [["set", "leanWant", 0.34], lidR, ["signal", "manhere"], ["call", () => sceneStart("manwait")]] : [["wait", 5], ...manIn] } },
      manwait: { loop: true, acts: { man: manWait } },
    },
  };
});

// ===== what you can do with them, and what comes of it =====
const barOne = id => PEOPLE.find(p => p.id === id);
// ---------- you wait for him: Hob told him you would be here ----------
// is it still before he walks in? (from the first morning until he does)
const barWaits = () => QUEST.on && !fact("bar.manIn") && STORY.findIndex(s => s.id === QUEST.step) >= 0 && STORY.findIndex(s => s.id === QUEST.step) <= STORY.findIndex(s => s.id === "wait");
// has he come, and does he sit?
const barCame = () => { const m = barOne("man"); return !!m && !m.hidden && !!m.sitting && !barWaits() && !BARS.walks; }; // prettier-ignore
const BAR_WAIT = { sat: 20, room: 70, hands: 3 }; // seconds in a chair, seconds in the room, the hand of cards during which he comes
function barWait(dt) {
  if (QUEST.step !== "wait") return;
  const m = barOne("man"),
    k = barOne("keeper"),
    W = (BARS.wait ||= { t: 0, sat: 0 });
  if (!m) return;
  if (!fact("bar.manIn")) {
    m.hidden = true;
    SCENES.items.parcel.show = false;
    if (BODY.z > 8.75) return; // (you are not in the room yet)
    W.t += dt;
    if (QUEST.seated && BODY.pose) W.sat += dt;
    if (!W.hello && W.t > 0.9 && !TALK.on) ((W.hello = true), personLook(k, "you"), say(k, "Hob's runner? Your man isn't here yet. Sit down, or play a hand.", 3.6), worldAfter(4, () => personLook(k, null)));
    if (CARDS.on && CARDS.on.hand === 2 && !W.word && !TALK.on) ((W.word = true), worldAfter(3, () => CARDS.on && !TALK.on && say(barOne("vash"), "A stranger came aboard yesterday. Hood up, all day.", 3.2)));
    // (not while you stand in the doorway, or talk)
    if (TALK.on || BODY.z > 7.6 || !(W.sat > BAR_WAIT.sat || W.t > BAR_WAIT.room * (CARDS.on ? 9 : 1) || (CARDS.on && CARDS.on.hand >= BAR_WAIT.hands))) return;
    factSet("bar.manIn", true);
    BARS.walks = true;
    m.hidden = false;
    SCENES.items.parcel.show = true;
    sceneStart("mancomes");
    worldAfter(3.2, () => { for (const id of ["keeper", "b1", "vash"]) mindGlance(barOne(id), m.head_, 4); if (!CARDS.on && !TALK.on) say(k, "There. That's him.", 2); }); // prettier-ignore
    MINDS.keep.met = true;
    return;
  }
  // he sits, with his hand on the case
  if (BARS.walks && m.sitting && m.sit > 0.97) BARS.walks = false;
}
const barTrust = (id, n) => mindOf(id).trust >= n;
// ---------- the keeper: a cup, paid or not ----------
// she goes and pours for you (as soon as she is done with what is in her hands)
function barPour() {
  BARS.want = false;
  sceneStart(BARS.away ? "fetch" : "order", () => sceneStart("keeper"));
}
function barOrder(paid) {
  Object.assign(BARS, { want: true, paid });
  if (paid) barPay(1);
  const a = SCENES.actors.keeper,
    first = a.steps.findIndex(s => s[0] === "walk" && s[1][0][1] < 1);
  if (a.steps === SCENES.list.keeper.acts.keeper && a.i < first) barPour(); // (she only wipes: at once)
}
function barPay(n) {
  QUEST.cells -= n;
  QUEST.showCells = 4;
  sfx("cell", null, 0.6);
}
// the cup stands before you
function barServed() {
  Object.assign(BARS, { cup: "full", away: true, tabT: 0 });
  personLook(barOne("keeper"), "you");
  if (BARS.paid) return;
  MINDS.keep.tab = 1;
  say(barOne("keeper"), "One cell.", 2.2);
}
function keeperTalk() {
  const k = barOne("keeper"),
    K = MINDS.keep,
    mood = mindMood("keeper"),
    owes = K.tab || 0,
    has = QUEST.cells,
    pay = () => (barPay(owes), (K.tab = 0), (K.told = false), mindDid("paid", "keeper")),
    cup = [];
  if (!BARS.want && BARS.cup !== "full" && !owes) {
    if (has > 0) cup.push(["A cup. Here, one cell", "paid", () => (barOrder(true), mindDid("paid", "keeper"))]);
    if (has > 1) cup.push(["A cup, and one for you. Two cells", "tip", () => (barPay(1), barOrder(true), mindDid("tip", "keeper"))]);
    if (mood === "calm" || mood === "warm") cup.push(["A cup. I'll pay after", "after", () => barOrder(false)]);
    else cup.push(["A cup. I'll pay after", "no"]);
  }
  // (at most three answers and one to leave: how you pay for a cup comes after you ask for one, and who he is only until you have met him)
  const no = ["Nothing", null],
    gun = ["I need a gun", "gun", null, { need: () => gunAsk() && !fact("story.asked.keeper") }],
    who = ["Who is the man in the hood?", "who", null, { need: () => !fact("story.gunWanted") && !barWaits() }],
    kesh = ["What about Kesh's table?", "kesh"],
    // what kind of place this is, and who to watch out for: while you wait for him, before anything else
    fresh = o => ({ ...o, need: () => !PUT_ONCE.has(o.key) && !gunAsk() }),
    place = ["What is this place?", "place", () => PUT_ONCE.add("place"), fresh({ key: "place" })],
    watch = ["Who should I watch out for?", "watch", () => PUT_ONCE.add("watch"), fresh({ key: "watch" })],
    met = K.met,
    drink = cup.length ? [["A cup of something", "cup"]] : [];
  const all = () => [...firstFew(3, [gun, who, place, watch, ...drink, kesh]), no];
  PUT_ONCE.clear();
  K.met = true;
  personLook(k, "you");
  k.nod = 1;
  talkOpen(k, {
    start: owes ? "owes" : "hello",
    nodes: {
      hello: { say: !met && mood === "calm" ? ["I'm Brakka. This is my bar.", "What'll it be?"] : [{ warm: "You. Good. Same again?", calm: "What'll it be?", cold: "Cells first. Then the cup.", angry: "You've some nerve, standing there.", afraid: "Take what you want. Then go." }[mood]], opts: all() }, // prettier-ignore
      place: { say: ["The bottom of the ship. Everybody comes down here to trade.", "And when the power runs short, it goes dark here first."], opts: all() },
      watch: { say: ["The guards. They stop who they want, and they search everything.", "And Kesh, at the card table. He lends cells, and he wants more back."], opts: all() },
      cup: { say: ["One cell."], opts: [...cup, no] },
      owes: {
        say: [K.told ? "You walked out on a cup. Folk heard about that." : "That cup's not paid."],
        opts: [
          ...(has >= owes ? [["Here. One cell", "thanks", pay]] : []),
          ["Later", "later", () => mindTake("keeper", "pressed", "keeper")],
          ["What cup?", "what", () => mindDid("insulted", "keeper")],
        ],
      },
      paid: { say: ["Coming."] },
      tip: { say: ["Hah. Coming. Sit where you like."] },
      after: { say: ["After, then. I count."] },
      no: { say: ["No. Not you. Cells first."], opts: [...cup.slice(0, -1), ["Then nothing", null]] },
      thanks: { say: ["That's how it's done."] },
      later: { say: ["Later gets longer every time I hear it."] },
      what: { say: ["Get off my counter."] },
      who: { say: barTrust("keeper", 50) ? ["He came aboard yesterday. He's polite, and he's scared.", "He never takes his hand off that case. Be kind to him."] : ["He came aboard yesterday. He's looking for a runner. More I don't know."], opts: [...firstFew(3, [place, watch, ...drink, kesh]), no] }, // prettier-ignore
      ...gunKeeper([...drink, kesh, no]),
      kesh: { say: barTrust("keeper", 50) ? ["Kesh deals. When he's losing, watch his right hand, not his face.", "You didn't hear that from me."] : ["Kesh deals. People lose. I sell to both."], opts: [...firstFew(3, [gun, who, place, watch, ...drink]), no] }, // prettier-ignore
    },
  }, () => personLook(k, null)); // prettier-ignore
}
// your cup: up to your mouth, and down again
function barDrink() {
  const it = SCENES.items.cup1,
    at = [...it.F.p],
    up = () => vec.add(USE_CAM.eye, [Math.cos(BODY.yaw) * 0.33, -0.16, Math.sin(BODY.yaw) * 0.33]);
  BARS.cup = "drinking";
  handsGrab(1, it.m, true);
  worldAfter(0.12, () => handTouch(1, { at: up, n: [0, 1, 0], form: "take" }, 0.55));
  worldAfter(0.85, () => sfx("drip", null, 0.8));
  worldAfter(1.15, () => sfx("drip", null, 0.6));
  worldAfter(1.6, () => handTouch(1, { at: vec.add(at, [0, 0.05, 0.03]), n: [0, 1, 0], form: "take" }, 0.5));
  worldAfter(2.15, () => ((HANDS.hold = null), itemSet(it, at, 0), sfx("cell", at, 0.4), handFree(1), (BARS.cup = "")));
}
// ---------- Kesh's table, beside the game ----------
const KESH_USUAL = { kesh: 120, vash: 90, imre: 90 };
// what Kesh lends, and what he wants back, in cells. The debt is the fact `card.debt` (cells you owe him, 0 when paid), `card.debtLate` once he has
// waited too long: then nobody deals to you, he says it for the whole bar to hear, and others may ask you for it (NOTES-4)
const KESH_LOAN = { gives: 10, wants: 13, more: 3, patience: 600 };
const GUN_LOAN = { gives: 15, wants: 18 }; // (while you need a gun: enough for it whatever you have, and it goes into your pocket, not on the table)
const keshOwed = () => fact("card.debt") || 0;
const keshGunLoan = () => (keshOwed() || mindMood("kesh") === "angry" ? [] : [[`Lend me ${GUN_LOAN.gives} cells`, "gunloan"]]);
function keshLend(L = KESH_LOAN) {
  factSet("card.debt", L.wants);
  factAdd("card.loans");
  MINDS.keep.debtAt = MINDS.clock;
}
function keshPaid() {
  factSet("card.debt", 0);
  factSet("card.debtLate", false);
  mindDid("paid", "kesh");
}
const barSeat = (on, id) => on.G.seats.find(p => p.id === id);
const keshRight = o => cardSpot(CARDS.T.dealer.a, 0.72, 0.2, -0.13, o); // under the rim, at his right knee
const barFaces = at => CARDS.T.seats.forEach(s => s.p && personLook(s.p, at));
// the pistol out from under the table and down on it, his hand over it; and away again
function keshPistol(out) {
  const D = CARDS.T.dealer,
    at = cardSpot(D.a, 0.4, 0.3, 0.018),
    near = keshRight();
  if (out)
    return [["look", "you"], ["set", "leanWant", 0.2], ["touch", 1, near, CARD_DOWN, 0.4, 0.5, "palm", D.f], ["wait", 0.25], ["take", 1, "pistol"], ["show", "pistol", true], ["put", 1, "pistol", at, Math.PI / 2, 0.6], ["sfx", "locker", 0.7, at], ["touch", 1, [at[0], at[1] + 0.022, at[2]], CARD_DOWN, 0.25, 0.3, "palm", D.f], ["wait", 0.4]]; // prettier-ignore
  return [["grab", 1, "pistol", 0.4], ["touch", 1, near, CARD_DOWN, 0.5, 0.5, "palm", D.f], ["stow", 1, "pistol"], ["set", "leanWant", 0], ["touch", 1, D.home, CARD_DOWN, 0.45, 0.3, "palm", D.f]]; // prettier-ignore
}
const pistolOut = () => SCENES.items.pistol.show;
// the card from under the rim: down goes his right hand while he looks at you, up it comes with a card under it, over his two on the table;
// one of them goes down in its place
function keshRim(on, G) {
  const D = CARDS.T.dealer,
    p = barSeat(on, "kesh"),
    near = keshRight();
  if (D.acting || !TALK.on || on.aside || p.folded || D.fan.length < 2 || pokerSwaps(G, p) < 0) return;
  G.tricked = true;
  const fresh = cardIt(G.stash);
  let old = null;
  cardsBeat(D, [
    ["look", "you"],
    ["set", "leanWant", 0.24],
    ["wait", 0.35],
    ["touch", 1, near, CARD_DOWN, 0.42, 0.45, "palm", D.f],
    ["look", () => CARDS.T.pot.F.p],
    ["wait", 0.4],
    ["call", () => (cardFlat(fresh.F, D.a, -1), vcopy(fresh.F.p, D.p.arms[1].touch), cardGo(fresh, { by: D, arm: 1, dur: 0.05 }))],
    ["touch", 1, onTop(D.lay, 0.012), CARD_DOWN, 0.6, 0.1, "palm", D.f],
    ["wait", 0.15],
    ["call", () => {
        const j = pokerSwap(G, p);
        G.cheated = true;
        if (j < 0) return;
        old = D.fan[j];
        const at = [...old.p];
        D.fan[j] = fresh;
        cardGo(old, { by: D, arm: 1, dur: 0.14 });
        cardGo(fresh, { p: at, way: D.a, face: -1, dur: 0.14, lift: 0 });
        fresh.j = j;
        sfx("cloth", D.lay, 0.45);
      }],
    ["wait", 0.18],
    ["touch", 1, near, CARD_DOWN, 0.5, 0.1, "palm", D.f],
    ["call", () => old && ((old.by = null), (old.k = 1), (old.m.hidden = true))],
    ["set", "leanWant", 0],
    ["touch", 1, D.home, CARD_DOWN, 0.42, 0.3, "palm", D.f],
  ]); // prettier-ignore
}
// a talk with somebody at the table; then the game goes on
const tableTalk = (id, nodes, start = "a") => (on => talkOpen(barOne(id), { start, nodes }, () => (on.next ||= null)))(CARDS.on);
const speaks = id => () => (TALK.person = barOne(id));
// you say it
function keshWord() {
  const on = CARDS.on;
  cardsLine(null, "What do you say?");
  cardsChoose([
    ["Out loud: you cheat, Kesh", null, () => (on.next = () => keshCalled(on, on.G))],
    ["Low, to him alone: I saw your hand", null, () => (on.next = () => keshQuiet(on, on.G))],
    ["Say nothing", null, () => 0],
  ]);
}
// the hand is broken off: what the others put in goes back to them, what you put in stays with Kesh
function cardsBroken(on) {
  const G = on.G;
  for (const p of G.seats) if (p.id !== "you") p.stack += p.put;
  if (!G.over) barSeat(on, "kesh").stack += barSeat(on, "you").put;
  for (const p of G.seats) p.put = p.bet = 0;
  Object.assign(G, { events: [], over: true, need: [], pot: 0 });
}
function keshOut(on, keeps) {
  const G = on.G,
    you = barSeat(on, "you"),
    k = barSeat(on, "kesh");
  cardsBroken(on);
  const n = Math.min(you.stack, keeps);
  you.stack -= n;
  k.stack += n;
  MINDS.keep.ban = MINDS.clock + 600;
  say(barOne("kesh"), n >= you.stack + n ? "Up. Your chips stay." : "Up. Out of my chair.", 2.6);
  on.thrown = true;
  cardsLeave();
}
function keshCalled(on, G) {
  const D = CARDS.T.dealer,
    you = barSeat(on, "you"),
    wasTrue = !!G.cheated,
    vash = barTrust("vash", 36),
    up = ["I'm getting up. Slowly", null, () => (on.next = () => (cardsBroken(on), (MINDS.keep.ban = MINDS.clock + 300), (on.thrown = true), cardsLeave()))],
    wrong = n => () => {
      if (wasTrue) mindDid("pressed", "kesh");
      else mindDid("accused", "kesh");
      on.next = () => (cardsBeat(D, keshPistol(false)), n && cardsGive("you", "kesh", n), barFaces(null), cardsLine(null, n ? `${n} chips to Kesh, for the word` : ""));
    };
  cardsLine(null, "Nobody moves");
  barFaces(D.p.head_);
  for (const s of CARDS.T.seats) if (s.p && s !== D) s.p.leanWant = -0.22;
  sfx("cell", D.stackAt, 0.3);
  cardsBeat(D, keshPistol(true));
  on.next = () => {
    barFaces(seatOf("you").eye);
    if (!wasTrue)
      return tableTalk("kesh", {
        a: { say: ["My hands are here. My cards are here.", "Where are yours, runner?"], opts: [[`I was wrong. ${Math.min(5, you.stack)} chips for the word`, null, wrong(5)], ["I know what I saw", null, () => (mindDid("accused", "kesh"), (on.next = () => keshOut(on, 10)))], up] }, // prettier-ignore
      });
    const win = pay => () => {
      G.shamed = true;
      barSeat(on, "kesh").gives = true;
      mindDid("called", "kesh");
      for (const id of ["vash", "imre"]) mindTake(id, "fair", "kesh");
      if (!pay) mindFeel("kesh", { trust: 26, anger: -30 });
      MINDS.keep.straight = true;
      // the card from his lap goes on the table for all to see
      const it = G.stash && cardIt(G.stash);
      on.next = () => {
        if (it) (thingAt(it, keshRight()), cardGo(it, { p: cardSpot(D.a, 0.27, 0.12), face: 1, dur: 0.5, lift: 0.1 }));
        cardsBeat(D, keshPistol(false));
        if (pay) cardsGive("kesh", "you", 10);
        barFaces(null);
        cardsLine(null, pay ? "Kesh pays you 10 chips and gives up his hand" : "Kesh gives up his hand. He nods to you");
        if (!pay) D.p.nod = 1;
      };
    };
    tableTalk("kesh", {
      a: { say: ["Say that again."], opts: [["Your hand went where it shouldn't. Turn it up", vash ? "vash" : "none"], ["I was wrong. Play on", null, wrong(0)], ["Go for the pistol", "fast"], up] }, // prettier-ignore
      vash: { run: speaks("vash"), say: ["Turn it up, Kesh."], next: "caught" },
      caught: { run: speaks("kesh"), say: ["...Old deck. Cards stick."], opts: [["Then pay for it", null, win(true)], ["Keep your chips. Deal straight", null, win(false)]] },
      none: { run: speaks("vash"), say: ["I saw nothing."], next: "alone" },
      alone: { run: speaks("kesh"), say: ["You hear that? Nobody saw a thing."], opts: [["Then I was wrong", null, wrong(5)], up] },
      fast: { say: ["Slow. Very slow."], opts: [["Take your hand back", null, () => (mindDid("threatened", "kesh"), (on.next = () => keshOut(on, 999)))]] },
    });
  };
}
function keshQuiet(on, G) {
  const k = barOne("kesh"),
    p = barSeat(on, "kesh");
  personLook(k, seatOf("you").eye);
  if (!G.cheated) {
    mindTake("kesh", "pressed", "kesh");
    return tableTalk("kesh", { a: { say: ["Look at your own cards."], opts: [["Play on", null]] } });
  }
  mindTake("kesh", "held", "kesh");
  MINDS.keep.straight = true;
  k.leanWant = -0.12;
  tableTalk("kesh", {
    a: {
      say: ["...What do you want?"],
      opts: [
        ["Fold this one. And stop it", null, () => ((p.gives = true), mindFeel("kesh", { trust: 10 }))],
        ["Ten chips, and I never saw it", null, () => (on.next = () => (cardsGive("kesh", "you", 10), mindFeel("kesh", { anger: 14 }), cardsLine(null, "Ten chips come over the table. Nobody asks")))],
      ],
    },
  });
}
Object.assign(CARD_HOST, {
  // what each of them has in chips; who was cleaned out has found some more after ten minutes
  bank() {
    const K = MINDS.keep;
    if (!K.bank || MINDS.clock - K.bankAt > 600) {
      const was = K.bank || {};
      K.bank = {};
      for (const id in KESH_USUAL) K.bank[id] = clamp(was[id] ?? 0, KESH_USUAL[id], 170);
      K.bankAt = MINDS.clock;
    }
    return K.bank;
  },
  // you want to sit: he says what it costs
  welcome() {
    const k = barOne("kesh"),
      has = QUEST.cells,
      mood = mindMood("kesh"),
      ban = (MINDS.keep.ban || 0) > MINDS.clock,
      least = mood === "angry" || mood === "cold" ? 4 : 2,
      buy = n => [`Put in ${n} cells: ${n * CARDS.per} chips`, null, () => (BARS.buy = n)],
      sums = [...new Set([Math.max(least, 4), 8, Math.min(has, 16)])].filter(n => n <= has && n >= least).sort((a, b) => a - b).slice(gunAsk() ? -1 : -3),
      no = ["Not tonight", null],
      owe = keshOwed(),
      late = fact("card.debtLate"),
      lend = gunAsk() ? keshGunLoan() : !owe && mood !== "angry" && !ban ? [[`Lend me ${KESH_LOAN.gives} cells`, "lend"]] : [],
      pay = owe && has >= owe ? [[`Here is what I owe: ${owe} cells`, "paid"]] : [],
      short = has < least || (late && has < owe),
      work = short && !lend.length && keshHasWork() ? [[owe ? "Then let me work it off" : "Is there work, then?", "work"]] : [], // (content/jobs.js: never a table with no way on)
      rich = Object.values(CARD_HOST.bank()).filter(n => n > 0).length;
    BARS.buy = BARS.lent = 0;
    const gun = ["Where does somebody get a gun?", "gun", null, { need: () => gunAsk() && !fact("story.asked.kesh") }], // (content/story.js)
      seats = gunAsk() // (at most three and one to leave)
        ? [gun, ...pay, ...lend, ...sums.map(buy), ["How does it go?", "how", null, { need: () => !!fact("story.asked.kesh") }], no]
        : [...pay, ...sums.map(buy), ...lend, ["How does it go?", "how"], no];
    personLook(k, "you");
    talkOpen(k, {
      start: late ? "late" : ban ? "ban" : !rich ? "dry" : has < least ? "poor" : "a",
      nodes: {
        a: { say: [MINDS.keep.straight ? "You. My hands stay on the table tonight. Cells?" : { warm: "Chair's yours. Cells?", calm: "Five chips to a cell. My deck, my deal.", cold: "Four cells or nothing. My deck, my deal.", angry: "You want to sit? Four cells. I'm watching you.", afraid: "Sit. Just sit." }[mood]], opts: seats }, // prettier-ignore
        ...gunKesh(no),
        how: { say: ["Two cards are yours. Five on the table are everybody's. Best five wins.", "Bet if you like yours. Bet if you don't, and look like you do."], opts: [["What beats what?", "beats"], ...seats.filter(o => o[1] !== "how")] }, // prettier-ignore
        beats: { say: ["Pair, two pair, three. Straight, flush, full house, four. Ace is the top card."], opts: seats.filter(o => o[1] !== "how") },
        poor: { say: [least > 2 ? "Four cells, from you. Come back when you have them." : "Come back when you've cells."], opts: [...lend, ...work, gun, no] },
        ...keshWork(no),
        gunloan: { say: [`Fifteen cells now, for your gun. You bring me eighteen back. I do ask for it.`], opts: [["Give me the fifteen", null, () => (keshLend(GUN_LOAN), barPay(-GUN_LOAN.gives))], ["No", null]] },
        lend: { say: [`Ten cells now. You bring me ${KESH_LOAN.wants} back. I do ask for it.`], opts: [["Give me the ten", null, () => (keshLend(), (BARS.buy = Math.min(has, 2)), (BARS.lent = KESH_LOAN.gives))], ["No. My own cells", "again"]] }, // prettier-ignore
        again: { say: ["As you like."], opts: seats.filter(o => o[1] !== "lend") },
        paid: { run: () => (barPay(owe), keshPaid()), say: ["All of it. Good. Then we're friends again."], opts: [no] },
        late: { say: [`You sit when I've seen my ${owe} cells. Not before.`], opts: [...pay, ...work, gun, ["You'll get them", null]] },
        dry: { say: ["You've had everything we brought. Come back later."], opts: [["Pleasure", null]] },
        ban: { say: ["Not in that chair. Not tonight."], opts: [...(has >= 2 ? [["Two cells says we forget it", null, () => ((MINDS.keep.said = mindPush("kesh", "cells", { hard: 30, n: 2 })), worldAfter(0.05, keshForget))]] : []), ...work, ["Fine", null]] }, // prettier-ignore
      },
    }, () => (personLook(k, null), (BARS.buy || BARS.lent) && cardsSit(Math.min(BARS.buy, QUEST.cells), BARS.lent))); // prettier-ignore
  },
  // cards are dealt: in some hands one is kept back. He does it when he is losing, or you have more than he likes; every third hand at most
  deal(on, G) {
    const k = barSeat(on, "kesh"),
      you = barSeat(on, "you");
    if (MINDS.keep.straight || on.hand < 2 || G.over || k.folded || G.board.length || on.hand - (on.tricked || 0) < 3) return;
    if (k.stack >= KESH_USUAL.kesh + 6 && you.stack <= on.start) return;
    on.tricked = on.hand;
    pokerStash(G);
    if ((on.tricks = (on.tricks || 0) + 1) % 2 === 0) {
      // out of the sleeve, as his second card
      const j = pokerSwap(G, k);
      if (j < 0) return;
      if (!j) k.hole.reverse();
      G.sleeve = G.cheated = G.tricked = true;
    }
  },
  // between two hands: he lends once, and takes back what you owe
  more(on) {
    const you = barSeat(on, "you"),
      k = barSeat(on, "kesh"),
      owe = keshOwed(),
      n = owe * CARDS.per,
      ten = KESH_LOAN.gives * CARDS.per,
      lent = () => ((k.stack = Math.max(k.stack, ten)), (on.next = () => cardsGive("kesh", "you", ten)));
    if (owe) return you.stack >= n + CARDS.blinds[1] ? [[`Pay Kesh back: ${n} chips`, null, () => (on.next = () => keshTakes(owe))]] : [];
    if (you.stack >= 5 * CARDS.per || QUEST.cells > 4 || mindMood("kesh") === "angry") return [];
    return [[`Borrow ${KESH_LOAN.gives} cells from Kesh`, null, () => (on.next = () => tableTalk("kesh", { a: { say: [`Ten cells now. You bring me ${KESH_LOAN.wants} back.`], opts: [["Done", null, () => (keshLend(), lent())], ["No", null]] } }))]]; // prettier-ignore
  },
  // while you think, from the open cards on
  trick(on, G) {
    if (G.stash && !G.tricked && G.board.length) yoursLater(0.9, () => keshRim(on, G));
  },
  ask: (on, G) => (barSeat(on, "kesh").folded || on.hand < 2 || G.shamed || barSeat(on, "kesh").gives ? [] : [["Say something about Kesh's hands", null, () => (on.next = keshWord)]]),
  // you want to get up: does somebody have a word first?
  rise(on) {
    if (on.rose) return false;
    on.rose = true;
    const you = barSeat(on, "you"),
      up = () => (on.next = cardsLeave),
      imre = barSeat(on, "imre");
    const owe = keshOwed();
    if (owe && you.stack >= owe * CARDS.per)
      return (tableTalk("kesh", { a: { say: [`${owe} of those cells are mine.`], opts: [[`Pay him: ${owe} cells`, null, () => ((on.rose = false), (on.next = () => keshTakes(owe)))], ["Later", "later"]] }, later: { say: [`Later costs. ${owe + KESH_LOAN.more}, then.`, "I know where runners sleep."], opts: [["Fine", null, () => (factSet("card.debt", owe + KESH_LOAN.more), mindFeel("kesh", { trust: -8, anger: 8 }), up())]] } }), true); // prettier-ignore
    if (you.stack <= 0 && !MINDS.keep.lift) {
      MINDS.keep.lift = true;
      return (tableTalk("kesh", { a: { say: ["That's all of it. Here. One, for the lift."], opts: [["Take it", null, () => (barPay(-1), up())], ["Keep it", null, () => (mindTake("vash", "fair", "kesh"), up())]] } }), true); // prettier-ignore
    }
    if (you.stack > on.start * 1.4 && on.hand < 4)
      return (tableTalk("kesh", { a: { say: ["Sit down. Nobody gets up that fast with my chips."], opts: [["One more, then", null, () => (on.rose = false)], ["I'm done", null, () => (mindDid("early", "kesh"), up())]] } }), true); // prettier-ignore
    if (!imre.stack && you.stack >= 15)
      return (tableTalk("imre", { a: { say: ["That was the month's air. All of it."], opts: [["Give two cells back", null, () => (cardsGive("you", "imre", 10), mindDid("helped", "imre"), mindTake("vash", "fair", "imre"), up())], ["That's the game", null, () => (mindTake("imre", "beaten", "imre", 100, 2), up())]] } }), true); // prettier-ignore
    if (you.stack > on.start * 1.4) return (tableTalk("vash", { a: { say: [barTrust("vash", 40) ? "Hm. Well played." : "Hm. Lucky."], opts: [["Good night", null, up]] } }), true);
    return false;
  },
  left(on) {
    const you = barSeat(on, "you");
    for (const id in KESH_USUAL) MINDS.keep.bank[id] = barSeat(on, id).stack;
    if (you.stack > on.start * 1.4 && !on.thrown) for (const id in KESH_USUAL) if (barSeat(on, id).stack < 20) mindTake(id, "beaten", id);
    if (pistolOut()) actorRun("kesh", keshPistol(false));
  },
});
// what you owe him goes over the table in chips
function keshTakes(owe) {
  cardsGive("you", "kesh", owe * CARDS.per);
  keshPaid();
  cardsLine(null, "You owe Kesh nothing");
}
function keshForget() {
  const k = barOne("kesh"),
    ok = MINDS.keep.said;
  if (ok) (barPay(2), (MINDS.keep.ban = 0), mindDid("paid", "kesh"));
  talkOpen(k, { start: "a", nodes: { a: { say: [ok ? "Two cells. Forgotten. Don't do it again." : "Put them away."] } } });
}

// ---------- the place asks for these: what you can use, every frame, and how it stands when you come back ----------
function barUses() {
  const U = PLACE.uses,
    head = id => () => barOne(id).neck.p,
    it = n => () => SCENES.items[n].F.p;
  Object.assign(BARS, { cup: "", away: false, want: false, tabT: 0, meetT: 0, wait: null, walks: false, place: PLACE });
  U.push({ at: head("keeper"), near: 2.7, say: () => (TALK.on ? "" : MINDS.keep.tab ? "Talk about the cup" : "Talk to the keeper"), go: keeperTalk });
  U.push({ at: it("cup1"), near: 1.8, say: () => (BARS.cup === "full" ? "Drink" : ""), touch: () => ({ at: vec.add(SCENES.items.cup1.F.p, [0, 0.05, 0.03]), n: [0, 1, 0], form: "take", hold: 0.05, s: 1 }), go: barDrink });
  U.push({ at: head("man"), near: 2.3, say: () => (barOne("man").hidden || !barOne("man").sitting || BODY.pose || WITH.on ? "" : "Sit down with him"), go: questSit });
  U.push({ at: head("kesh"), near: 1.9, say: () => (CARDS.on || BODY.pose || barOne("kesh").hidden ? "" : "Talk to Kesh"), go: CARD_HOST.welcome });
  barSettle();
}
// you come in to see him: the room is quiet, he lifts his head, and Brakka says who that is before he has said a word
function barMeet(dt) {
  if (QUEST.step !== "bar" || MINDS.keep.met || MINDS.keep.left || TALK.on || BODY.pose || BODY.z > 8.75) return;
  const m = barOne("man"),
    k = barOne("keeper"),
    was = BARS.meetT || 0,
    at = t => BARS.meetT >= t && was < t;
  BARS.meetT = was + dt;
  if (at(0.4)) actorRun("man", [["look", "you"], ["set", "leanWant", 0.12], ["wait", 9]], false, () => sceneStart("manwait")); // prettier-ignore
  if (at(0.9)) (personLook(k, "you"), say(k, "Hob's runner? That's him, in the hood.", 3));
  if (at(2.6)) personLook(k, m.head_);
  if (at(4.4)) armHold(m, 0, [0.28, 0.46, 0.34], [0.1, 1, 0.25], [0, -0.2, 1], 0.7, 0.2); // (he lifts a hand: over here)
  if (at(6.2)) (armLap(m, 0), personLook(k, null), (MINDS.keep.met = true));
}
function barTick(dt) {
  const K = MINDS.keep;
  if (SCENES.place !== PLACE || !SCENES.items.parcel) return; // (its people are not there yet)
  if (BARS.place !== PLACE) barUses();
  if (QUEST.on) (barWait(dt), barMeet(dt));
  // what you owe Kesh, too long: he says it for all to hear
  if (keshOwed() && !fact("card.debtLate") && !CARDS.on && !TALK.on && !BODY.pose && MINDS.clock - (K.debtAt || 0) > KESH_LOAN.patience) {
    factSet("card.debtLate");
    say(barOne("kesh"), `${keshOwed()} cells, runner! I'm still waiting!`, 3.4);
    mindGlance(barOne("kesh"), "you", 4);
    mindDid("unpaid", "kesh");
  }
  // the cup you have not paid: she waits a while, or until you are at the door
  if (K.tab && !K.told && !TALK.on && !BARS.want && (BARS.tabT += dt) > 0 && (BARS.tabT > 120 || BODY.z > 8.3 + (BARS.tabT > 1 ? 0 : 9))) {
    K.told = true;
    say(barOne("keeper"), BODY.z > 8.3 ? "Hey! That's one cell you owe!" : "I'm still counting, runner.", 3);
    mindGlance(barOne("keeper"), "you", 4);
    mindDid("unpaid", "keeper");
  }
}
// once he has gone with you, his chair is empty: only the full cup still stands there
const manGone = () => !!fact("bar.way") && !WITH.on && !["rise"].includes(QUEST.step);
function barSettle() {
  const m = barOne("man"),
    it = SCENES.items.parcel;
  if (!m || !it || !(WITH.on || manGone())) return;
  it.show = false;
  it.by = null;
  delete SCENES.actors.man;
  if (manGone()) m.hidden = true;
}

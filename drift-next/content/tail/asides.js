// The Scrap Tail: asides. Tiny scenes with no quest: something small that happened here once, told by three to eight things. A deck of them:
// none comes back until all have been seen (tailDeal in 56). How to write one: NOTES-5.md, "Teller".
//   addAside(id, { rooms: roles or kinds, size: [w, d], floor: in the open, hulls / not, build(L, K) })
//   L: a corner of the room. x along its back, z out to you, metres; L.box, L.table, L.boots, ... are in TAILPROP (56).
(() => {
  const S = TAIL_SOFT, P = TAIL_PLAIN, WOOD = [0.36, 0.26, 0.18], IRON = [0.42, 0.41, 0.44], PALE = [0.66, 0.6, 0.47], CHALK = [0.74, 0.72, 0.66], RED = [0.55, 0.17, 0.12]; // prettier-ignore
  const FLAT = { solid: false, rim: 0 };
  // look at it, and what you see
  const look = (L, a, y, b, label, words, o = {}) => L.use(a, y, b, label, () => hudTell(val(words), 2.4 + val(words).length * 0.055), o);
  // something to take, once: gone from then on. d: as in tailGet
  const take = (L, key, a, y, b, label, d, m, o = {}) => {
    if (m) m.hidden = !!tailDone("aside:" + key);
    L.use(a, y, b, () => (tailDone("aside:" + key) || (o.when && !o.when()) ? "" : label), () => (tailDone("aside:" + key, true), m && (m.hidden = true), tailGet(d), o.go && o.go()), o.use); // prettier-ignore
  };
  // six notes, for whatever can be struck
  [392, 440, 523, 587, 659, 784].forEach((f, i) => (SFX["tailPing" + i] = k => (k.tone("sine", f, f * 0.995, 0.16, 0.7), k.tone("sine", f * 2.76, f * 2.75, 0.04, 0.2))));

  // ---------- meals ----------
  // a table for six: five are done, one is still coming
  addAside("six", { rooms: ["side", "rest", "hall", "heart"], size: [2.3, 1.7], floor: true, build(L) {
    const y = L.table(0, 0, 1.7, 0.72);
    [[-0.6, -1], [0, -1], [0.6, -1], [-0.6, 1], [0, 1], [0.6, 1]].forEach(([x, s], i) => {
      L.stool(x, s * 0.6);
      if (i !== 4) return L.bowl(x, y, s * 0.22, { spoon: s });
      L.bowl(x, y, 0.22, { spoon: 1, food: [0.32, 0.24, 0.14] });
      disc((...a) => L.box(...a), x, 0.22, 0.085, y + 0.047, y + 0.056, [0.5, 0.48, 0.44], P);
    });
    look(L, 0, y, 0.2, "Look at the bowls", "Six places. Five bowls scraped clean. The sixth is full, with a plate on it to keep it warm.");
  } }); // prettier-ignore
  // a food bar in nine, cut with a thread
  addAside("nine", { rooms: ["side", "rest", "way"], size: [1.3, 0.9], build(L) {
    const y = L.table(0, 0.42, 1.1, 0.6);
    for (let i = 0; i < 9; i++) if (i < 1) L.box(-0.32, y, 0.36, -0.2, y + 0.03, 0.44, [0.5, 0.38, 0.22], P); else L.box(-0.3 + i * 0.075, y, 0.34, -0.296 + i * 0.075, y + 0.002, 0.46, [0.2, 0.14, 0.1], FLAT); // prettier-ignore
    L.box(-0.3, y, 0.54, 0.34, y + 0.003, 0.544, PALE, S), L.box(-0.34, y, 0.52, -0.3, y + 0.02, 0.56, WOOD, S), L.box(0.34, y, 0.52, 0.38, y + 0.02, 0.56, WOOD, S);
    look(L, 0, y, 0.42, "Look at the crumbs", "One bar, cut in nine with a thread. Eight pieces are gone. The one that's left is the biggest.");
  } }); // prettier-ignore
  // a birthday nobody got round to
  addAside("candles", { rooms: ["rest", "side"], size: [1.2, 0.9], build(L) {
    const y = L.table(0, 0.42, 0.9, 0.6), key = "aside:candles"; // prettier-ignore
    disc((...a) => L.box(...a), 0, 0.42, 0.13, y, y + 0.07, [0.46, 0.36, 0.24], P);
    const f = L.mover("flames", 0, y, 0.42, b => { for (let i = 0; i < 7; i++) { const a = i * 0.9; b(Math.cos(a) * 0.09 - 0.005, 0.128, Math.sin(a) * 0.09 - 0.005, Math.cos(a) * 0.09 + 0.005, 0.15, Math.sin(a) * 0.09 + 0.005, [1, 0.74, 0.3], { glow: 0.7 }); } }); // prettier-ignore
    for (let i = 0; i < 7; i++) { const a = i * 0.9; L.box(Math.cos(a) * 0.09 - 0.006, y + 0.07, 0.42 + Math.sin(a) * 0.09 - 0.006, Math.cos(a) * 0.09 + 0.006, y + 0.125, 0.42 + Math.sin(a) * 0.09 + 0.006, CHALK, P); } // prettier-ignore
    L.toyship(0.3, y, 0.4);
    const lamp = L.lamp(0, y + 0.3, 0.45, { c: [1, 0.68, 0.34], power: 2, reach: 3 });
    const set = () => ((f.hidden = !tailDone(key)), lamp && (lamp.on = tailDone(key) ? 1 : 0.12));
    set();
    L.use(0, y + 0.1, 0.42, () => (tailDone(key) ? "" : "Light them"), () => (tailDone(key, 1), sfx("spark", L.at(0, y, 0.42), 0.6), set(), hudTell("Seven wicks, and none was ever lit. There. Somebody is seven.", 5)));
  } }); // prettier-ignore
  // the soup, in sixty letters
  addAside("complaints", { rooms: ["way", "side", "hall", "entry"], size: [0.8, 0.5], build(L) {
    L.box(-0.17, 1.0, 0.04, 0.17, 1.36, 0.22, [0.34, 0.3, 0.22]), L.box(-0.11, 1.27, 0.22, 0.11, 1.285, 0.223, BLACK, FLAT);
    for (let i = 0; i < 7; i++) L.sheet(-0.24 + i * 0.075, 0.002 + i * 0.002, 0.24 + 0.1 * hash(i), { turn: i * 1.7 });
    L.box(-0.06, 1.24, 0.19, 0.02, 1.33, 0.27, PALE, S);
    look(L, 0, 1.2, 0.22, "Read what's in the box", "A box for complaints, so full that they come out again. All in the same hand. It's about the soup.");
  } }); // prettier-ignore

  // ---------- coming and going ----------
  // boots by size; the smallest have never been worn
  addAside("boots", { rooms: ["entry", "way", "rest", "side"], size: [1.5, 0.5], build(L) {
    for (let i = 0; i < 4; i++) L.boots(-0.55 + i * 0.27, 0.22, 0, { c: [0.32 - i * 0.03, 0.21, 0.14] });
    for (const s of [-1, 1]) (L.box(0.58 + s * 0.045 - 0.028, 0, 0.17, 0.58 + s * 0.045 + 0.028, 0.02, 0.32, [0.8, 0.77, 0.7], S), L.box(0.58 + s * 0.045 - 0.025, 0.02, 0.172, 0.58 + s * 0.045 + 0.025, 0.12, 0.25, [0.6, 0.34, 0.2], S));
    L.box(-0.75, 0.5, 0.0, 0.75, 0.53, 0.16, WOOD, P);
    look(L, 0.45, 0.2, 0.3, "Look at the boots", "Four pairs with the heels gone. And one pair as long as your finger, with clean soles.");
  } }); // prettier-ignore
  // everyone kept their place with something
  addAside("queue", { rooms: ["way", "hall", "side", "heart"], size: [2.6, 0.8], build(L) {
    L.box(1.0, 0.95, 0.02, 1.28, 1.35, 0.07, [0.36, 0.33, 0.3], { wear: 1 }), L.box(1.12, 1.1, 0.07, 1.16, 1.2, 0.09, RIM, P);
    for (let i = 0; i < 5; i++) L.stool(0.85 - i * 0.48, 0.42);
    const y = 0.46;
    L.boots(0.85, 0.42, y, { one: true }), L.cup(0.37, y, 0.42), L.box(-0.2, y, 0.34, -0.02, y + 0.07, 0.5, [0.3, 0.35, 0.36], S), L.doll(-0.59, y, 0.42), L.box(-1.14, y, 0.37, -1.03, y + 0.07, 0.47, [0.34, 0.32, 0.31], { solid: false, wear: 1 });
    look(L, 0.1, 0.6, 0.42, "Look at the stools", "A queue for a hatch. A boot, a cup, a cap, a doll. Everybody left something to keep their place.");
    look(L, 1.14, 1.15, 0.1, "Try the hatch", () => (sfx("locked", L.at(1.14, 1.1, 0), 0.7), "Shut. There's a stone on the last stool. That one had nothing else."));
  } }); // prettier-ignore
  // packed, folded, by the door
  addAside("packed", { rooms: ["entry", "way", "rest"], size: [1, 0.7], build(L) {
    L.chest(0, 0.33, 0.62, 0.4, 0.3, true), L.cloth(0, 0.1, 0.33, 0.5, 0.3, 0.06, [0.36, 0.3, 0.34]);
    const m = L.mover("spoons", 0.05, 0.17, 0.33, b => { for (let i = 0; i < 9; i++) b(-0.2 + i * 0.04, 0, -0.09, -0.185 + i * 0.04, 0.012 + (i % 3) * 0.008, 0.08, [0.62, 0.62, 0.66], { turn: [0, (i % 4) * 0.12, 0] }); });
    look(L, -0.2, 0.3, 0.2, "Look in the case", () => (isFrom("thief") ? "A coat, folded well. Under it thirty spoons, all from different tables. You know the way that was done: one a night." : "A coat, folded well. Under it thirty spoons, and no two of them match."));
    take(L, "packed", 0.2, 0.25, 0.4, "Take the spoons", { parts: 3 }, m);
  } }); // prettier-ignore
  // shut from this side; a hole was cut later
  addAside("nailed", { rooms: ["way", "side", "rest", "heart"], size: [1.4, 0.8], build(L) {
    L.box(-0.45, 0, 0.02, 0.45, 2.0, 0.06, [0.28, 0.27, 0.27], { wear: 1 }), L.box(-0.14, 0.05, 0.06, 0.14, 0.22, 0.063, BLACK, FLAT);
    for (const [h, t] of [[1.55, 0.06], [1.05, -0.09], [0.6, 0.03]]) (L.box(-0.62, h - 0.06, 0.063, 0.62, h + 0.06, 0.09, WOOD, { ...P, turn: [0, 0, t] }), [-0.55, 0.55].forEach(x => L.box(x - 0.012, h - 0.01 + x * t, 0.09, x + 0.012, h + 0.014 + x * t, 0.1, IRON, P))); // prettier-ignore
    L.stool(0.45, 0.55), L.bowl(0, 0, 0.3, { spoon: 1 });
    look(L, 0, 1.1, 0.1, "Look at the planks", "Nailed shut, from this side. The hole at the bottom was cut later. It's as wide as a bowl.");
  } }); // prettier-ignore
  // up to the grille
  addAside("climb", { rooms: ["rest", "side", "heart", "set"], size: [1.4, 1], build(L) {
    const y = L.table(0, 0.45, 1.0, 0.7), W = [0.3, 0.27, 0.2]; // prettier-ignore
    L.box(-0.3, y, 0.2, 0.3, y + 0.4, 0.65, W), L.box(-0.2, y + 0.4, 0.25, 0.14, y + 0.66, 0.6, W.map(v => v * 1.15));
    L.box(-0.27, 1.75, 0.01, 0.27, 2.12, 0.04, BLACK, FLAT), L.box(0.34, 1.62, 0.03, 0.4, 2.1, 0.09, IRON, { ...P, turn: [0, 0, -0.2] });
    L.box(-0.05, y + 0.66, 0.37, 0.01, y + 0.685, 0.52, [0.12, 0.1, 0.1], S), L.box(-0.046, y + 0.685, 0.372, 0.006, y + 0.77, 0.45, [0.6, 0.34, 0.2], S), L.box(-0.046, y + 0.685, 0.45, 0.006, y + 0.725, 0.515, [0.6, 0.34, 0.2], S);
    look(L, 0, 1.3, 0.5, "Look up", "Table, chest, box, and a small shoe on top. The grille was taken off from inside.");
  } }); // prettier-ignore

  // ---------- two of them ----------
  // two bunks pushed together, and a line
  addAside("line", { rooms: ["rest", "side", "heart", "set"], size: [2.3, 1.9], build(L) {
    L.bunk(0, 0.46, "made", [0.3, 0.34, 0.4]), L.bunk(0, 1.24, "slept", [0.42, 0.28, 0.2]);
    for (let i = 0; i < 16; i++) if (i < 6 || i > 8) L.box(-0.92 + i * 0.115, 0.54, 0.845, -0.85 + i * 0.115, 0.548, 0.86, CHALK, FLAT);
    look(L, 0, 0.6, 1.3, "Look at the two beds", "Two beds pushed together, with a chalk line between. In the middle it's rubbed out. As wide as a hand.");
  } }); // prettier-ignore
  // room for one more under the blanket
  addAside("half", { rooms: ["rest", "side", "way", "heart"], size: [1.5, 1.2], build(L) {
    L.dead("half", -0.25, 0.3, "sit", Math.PI / 2, 1, { lean: 0.05 });
    L.box(0.05, 0, 0.12, 0.62, 0.05, 0.95, [0.34, 0.3, 0.38], S), L.box(0.1, 0.05, 0.2, 0.55, 0.075, 0.6, [0.38, 0.34, 0.42], S), L.cup(0.4, 0.05, 0.75, { full: [0.2, 0.13, 0.08] });
    look(L, 0.3, 0.25, 0.5, "Look at the blanket", "They only used half of it. The other half is folded open, with tea. Whoever it was for didn't come.");
  } }); // prettier-ignore
  // two chairs and thirty cups
  addAside("wedding", { rooms: ["hall", "heart", "side", "set"], size: [2, 1.1], build(L) {
    L.stool(-0.2, 0.6), L.stool(0.2, 0.6);
    for (let i = 0; i < 5; i++) L.box(-0.07, 0.12 + i * 0.012, 0.52, 0.07, 0.128 + i * 0.012, 0.535, RED, { ...S, turn: [0, 0, 0.1 * (i - 2)] });
    L.box(-0.9, 0.8, 0.02, 0.9, 0.84, 0.24, WOOD, P);
    for (let i = 0; i < 15; i++) L.cup(-0.82 + i * 0.117, 0.84, 0.1 + (i % 2) * 0.07, { c: [0.36 + 0.14 * hash(i), 0.4, 0.42 - 0.1 * hash(i + 4)] });
    for (let i = 0; i < 9; i++) { const u = i / 8; L.box(-0.88 + u * 1.76 - 0.04, 1.75 - 0.6 * u * (1 - u), 0.03, -0.88 + u * 1.76 + 0.04, 1.84 - 0.6 * u * (1 - u), 0.034, i % 2 ? RED : PALE, S); } // prettier-ignore
    look(L, 0, 0.5, 0.6, "Look at the chairs", "Two chairs tied together by a leg. Fifteen cups, a sip left in each. It was a small wedding, and it was loud.");
  } }); // prettier-ignore
  // sorry about the cup
  addAside("sorry", { rooms: ["rest", "way", "side", "entry"], size: [0.9, 0.6], build(L) {
    L.cloth(0, 0, 0.3, 0.4, 0.32, 0.015, [0.42, 0.38, 0.5]), L.cup(0, 0.03, 0.3, { c: [0.7, 0.66, 0.56] });
    for (let i = 0; i < 4; i++) L.box(-0.037 + i * 0.012, 0.035 + i * 0.016, 0.334, -0.03 + i * 0.014, 0.055 + i * 0.016, 0.337, [0.2, 0.13, 0.08], FLAT);
    for (let i = 0; i < 5; i++) L.box(0.24 + 0.09 * hash(i), 0, 0.2 + i * 0.04, 0.27 + 0.09 * hash(i), 0.012, 0.225 + i * 0.04, [0.7, 0.66, 0.56], { solid: false, turn: [0, i, 0] });
    L.sheet(-0.28, 0.002, 0.33, { turn: 0.3 });
    look(L, 0, 0.1, 0.3, "Look at the cup", "A cup, glued together with great care, and a letter that says sorry. Beside it lies the second cup.");
  } }); // prettier-ignore
  // the hair
  addAside("barber", { rooms: ["side", "rest", "hall"], size: [1.4, 1.3], build(L) {
    L.stool(0, 0.62), L.box(-0.2, 1.2, 0.02, 0.2, 1.7, 0.04, [0.5, 0.52, 0.55], { solid: false, wear: 0, wet: 0.8 }), L.box(-0.26, 1.02, 0, 0.26, 1.05, 0.16, WOOD, P);
    for (const [x, c] of [[-0.42, [0.14, 0.1, 0.09]], [0.42, [0.7, 0.68, 0.64]]]) for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.02 + 0.012 * i; L.box(x + Math.cos(a) * r - 0.05, 0.003 * i, 0.75 + Math.sin(a) * r - 0.008, x + Math.cos(a) * r + 0.05, 0.003 * i + 0.012, 0.75 + Math.sin(a) * r + 0.008, c, { ...S, turn: [0, a * 1.7, 0] }); } // prettier-ignore
    L.box(-0.05, 1.05, 0.06, 0.06, 1.062, 0.075, IRON, P), L.box(-0.05, 1.05, 0.09, 0.06, 1.062, 0.105, IRON, { ...P, turn: [0, 0.3, 0] });
    look(L, 0.2, 0.3, 0.75, "Look at the hair", "Two heaps, swept apart. One black, one white. They sat on the same stool and cut each other's.");
  } }); // prettier-ignore

  // ---------- games, and people with time on their hands ----------
  // one move from the end
  addAside("game", { rooms: ["rest", "side", "hall", "heart"], size: [1.7, 1.1], floor: true, build(L) {
    L.stool(-0.62, 0), L.stool(0.62, 0), L.box(-0.27, 0, -0.27, 0.27, 0.5, 0.27, [0.3, 0.27, 0.2]);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) L.box(-0.21 + i * 0.07, 0.5, -0.21 + j * 0.07, -0.14 + i * 0.07, 0.503, -0.14 + j * 0.07, (i + j) % 2 ? PALE : [0.2, 0.15, 0.12], FLAT); // prettier-ignore
    const bolt = (b, x, z, c) => (b(x - 0.018, 0, z - 0.018, x + 0.018, 0.016, z + 0.018, c, P), b(x - 0.009, 0.016, z - 0.009, x + 0.009, 0.05, z + 0.009, c, P)); // prettier-ignore
    for (const [i, j, c] of [[1, 1, 0], [4, 0, 0], [2, 4, 0], [5, 5, 1], [0, 3, 1]]) bolt((x0, y0, z0, x1, y1, z1, col, p) => L.box(x0, y0 + 0.503, z0, x1, y1 + 0.503, z1, col, p), -0.175 + i * 0.07, -0.175 + j * 0.07, c ? [0.6, 0.42, 0.2] : IRON);
    const key = "aside:game", m = L.mover("move", 0, 0.503, 0, b => bolt(b, 0, 0, [0.6, 0.42, 0.2])), set = () => { const q = L.at(tailDone(key) ? 0.105 : -0.035, 0.503, tailDone(key) ? -0.175 : 0.035); m.at[0] = q[0]; m.at[2] = q[2]; }; // prettier-ignore
    set();
    L.use(0, 0.52, 0, () => (tailDone(key) ? "" : "Make the last move"), () => (tailDone(key, 1), set(), sfx("cell", L.at(0, 0.5, 0), 0.8), hudTell("One move from the end, and it was brass's turn. There. Brass wins. Nobody argues.", 5)));
  } }); // prettier-ignore
  // four hands, five nines
  addAside("nines", { rooms: ["rest", "side", "hall"], size: [1.6, 1.5], floor: true, build(L) {
    const y = L.table(0, 0, 0.8, 0.8, 0.7), key = "aside:nines"; // prettier-ignore
    L.stool(-0.62, 0), L.stool(0, -0.58), L.stool(0, 0.58), L.stool(0.55, 0, true);
    const deal = (b, up) => [[-0.25, 0, 0], [0, -0.25, 1], [0, 0.25, 1], [0.25, 0, 0]].forEach(([x, z, t], h) => { for (let i = 0; i < 4; i++) { const a = x + (t ? (i - 1.5) * 0.07 : 0), c = z + (t ? 0 : (i - 1.5) * 0.07); b(a - 0.03, 0, c - 0.03, a + 0.03, 0.002 + i * 0.0005, c + 0.03, up ? PALE : RED, FLAT); if (up) for (let k = 0; k < (h === 3 ? 9 : i ? 2 + ((i * 3 + h) % 5) : 9); k++) b(a - 0.02 + (k % 3) * 0.016, 0.004, c - 0.02 + Math.floor(k / 3) * 0.016, a - 0.012 + (k % 3) * 0.016, 0.0046, c - 0.012 + Math.floor(k / 3) * 0.016, BLACK, FLAT); } }); // prettier-ignore
    const dn = L.mover("down", 0, y, 0, b => deal(b, 0)), up = L.mover("up", 0, y, 0, b => deal(b, 1)), set = () => ((dn.hidden = !!tailDone(key)), (up.hidden = !tailDone(key))); // prettier-ignore
    set();
    L.use(0, y, 0.2, () => (tailDone(key) ? "" : "Turn the cards over"), () => (tailDone(key, 1), set(), sfx("cloth", L.at(0, y, 0), 0.8), hudTell("Seven nines, in four hands. And one chair went over backwards.", 6)));
  } }); // prettier-ignore
  // tins on a rail
  addAside("tins", { rooms: ["way", "hall", "heart", "set"], size: [1.6, 0.5], build(L) {
    L.box(-0.7, 1.15, 0.03, 0.7, 1.18, 0.15, WOOD, P);
    [7, 12, 3].forEach((n, i) => L.tally(-0.62 + i * 0.44, 1.6, n, 5, { cross: true, per: 2, lean: i - 1 }));
    [-0.45, -0.1, 0.4].forEach((x, i) => {
      const key = "aside:tin" + i, m = L.mover("tin" + i, x, 1.18, 0.09, b => (disc((...a) => b(...a), 0, 0, 0.036, 0, 0.1, [0.44, 0.43, 0.4], P), b(-0.01, 0.045, 0.034, 0.012, 0.066, 0.038, BLACK, FLAT))), set = () => { const q = tailDone(key) ? L.at(x + 0.1, 0, 0.42) : L.at(x, 1.18, 0.09); m.at = q; }; // prettier-ignore
      set();
      L.use(x, 1.23, 0.09, () => (tailDone(key) ? "" : "Knock it off"), () => { tailDone(key, 1); set(); sfx("tailPing" + (i + 2), L.at(x, 1, 0.1), 0.9); noiseMake(BODY.x, BODY.z, 8, 0.5); if ([0, 1, 2].every(k => tailDone("aside:tin" + k))) hudTell("Three out of three. The best of them had twelve. From further off, probably.", 4.5); }, { near: 1.7 }); // prettier-ignore
    });
  } }); // prettier-ignore
  // water used to run here
  addAside("cups", { rooms: ["side", "rest", "way", "set", "heart"], size: [1.5, 0.6], build(L) {
    L.box(-0.75, 1.75, 0.04, 0.75, 1.81, 0.1, IRON, P), L.box(-0.7, 0.86, 0.02, 0.7, 0.9, 0.24, WOOD, P);
    for (let i = 0; i < 6; i++) { const x = -0.55 + i * 0.22; disc((...a) => L.box(...a), x, 0.13, 0.05, 0.9, 1.06, [0.32, 0.44, 0.42], { solid: false, wet: 0.6 }), disc((...a) => L.box(...a), x, 0.13, 0.052, 0.92, 1.03 - i * 0.02, [0.18, 0.28, 0.34], { solid: false, wet: 0.9 }); L.use(x, 1.05, 0.13, "Tap it", () => { const T = TAIL.run.mind; sfx("tailPing" + (5 - i), L.at(x, 1, 0.13), 0.8); T.cups = (T.cups || "") + i; if (T.cups.endsWith("543210") || T.cups.endsWith("012345")) hudTell("Somebody filled them until the row was in tune. That takes an evening. Or a lot of evenings.", 5.5); }, { near: 1.5 }); } // prettier-ignore
  } }); // prettier-ignore
  // one string
  addAside("string", { rooms: ["rest", "side", "heart"], size: [1, 0.8], build(L) {
    L.stool(-0.15, 0.45), L.box(0.22, 0.03, 0.06, 0.32, 0.18, 0.2, [0.5, 0.36, 0.2], P), L.box(0.25, 0.18, 0.1, 0.285, 0.95, 0.13, WOOD, { ...P, turn: [-0.05, 0, 0] }), L.box(0.265, 0.14, 0.135, 0.269, 0.93, 0.139, [0.8, 0.78, 0.7], { ...P, glow: 0.01 });
    let n = 0;
    L.use(0.27, 0.6, 0.14, "Pluck it", () => (sfx("tailPing" + [0, 2, 1, 4, 3, 0][n++ % 6], L.at(0.27, 0.5, 0.2), 0.7), n === 1 && hudTell("A food tin, a table leg, one string. Worn bright in just four places. They knew one song.", 5.5)));
  } }); // prettier-ignore

  // ---------- work ----------
  // the shelf, and then the other shelf
  addAside("shelf", { rooms: ["side", "rest", "way", "set"], size: [1.5, 0.45], build(L) {
    const t = 0.13;
    L.box(-0.65, 1.6, 0.02, 0.65, 1.63, 0.2, WOOD, { ...P, turn: [0, 0, -t] });
    for (let i = 0; i < 5; i++) { const x = 0.36 + (i % 3) * 0.085; disc((...a) => L.box(...a), x, 0.08 + 0.05 * (i > 2), 0.036, 1.63 - x * t, 1.73 - x * t, [0.5, 0.3 + 0.04 * i, 0.2], P); } // prettier-ignore
    L.box(-0.65, 1.1, 0.02, 0.65, 1.13, 0.2, [0.42, 0.31, 0.2], P), L.box(-0.1, 1.13, 0.06, 0.1, 1.16, 0.09, [0.7, 0.6, 0.2], P), L.box(-0.015, 1.142, 0.09, 0.015, 1.154, 0.092, [0.3, 0.8, 0.5], { solid: false, glow: 0.05 });
    look(L, 0, 1.3, 0.1, "Look at the shelves", "The top one is crooked, and everything on it has gone to the low end. The one under it is dead level. It's empty, except for the level.");
  } }); // prettier-ignore
  // every tool has its shape on the wall
  addAside("tools", { rooms: ["side", "way", "heart", "set", "hall"], size: [1.4, 0.45], build(L) {
    L.box(-0.62, 0.95, 0.01, 0.62, 1.75, 0.035, [0.24, 0.27, 0.27], P);
    const T = [[-0.45, 0.3], [-0.22, 0.22], [0.02, 0.34], [0.24, 0.26], [0.45, 0.3]], shape = (x, h, o, c, d) => (L.box(x - 0.018 - o, 1.35 - h / 2 - o, d, x + 0.018 + o, 1.35 + h / 2 + o, d + 0.003 + (o ? 0 : 0.02), c, FLAT), L.box(x - 0.05 - o, 1.35 + h / 2 - 0.05 - o, d, x + 0.05 + o, 1.35 + h / 2 + 0.02 + o, d + 0.003 + (o ? 0 : 0.03), c, FLAT)); // prettier-ignore
    T.forEach(([x, h], i) => (shape(x, h, 0.012, CHALK, 0.036), i !== 2 && shape(x, h, 0, IRON, 0.042)));
    const m = L.mover("wrench", 0.25, 0, 0.28, b => (b(-0.15, 0, -0.018, 0.13, 0.025, 0.018, IRON), b(0.12, 0, -0.05, 0.19, 0.03, 0.05, IRON)));
    look(L, 0, 1.35, 0.06, "Look at the tools", () => (isFrom("tinker") ? "Every tool has its shape on the wall. You'd like whoever did this. One shape is empty, and that would have kept them awake." : "Every tool has its shape on the wall. One shape is empty."), { near: 1.7 });
    take(L, "tools", 0.25, 0.05, 0.3, "Take the wrench", { thing: "wrench" }, m);
  } }); // prettier-ignore
  // eyes for the night watch
  addAside("eyes", { rooms: ["way", "side", "heart", "entry", "hall"], size: [1.1, 1], build(L) {
    L.stool(0, 0.35), L.box(-0.16, 0.46, 0.22, 0.16, 0.5, 0.5, [0.36, 0.3, 0.4], S), L.box(0.1, 1.42, 0.02, 0.13, 1.5, 0.09, RIM, P);
    L.box(0.0, 1.26, 0.04, 0.23, 1.38, 0.2, [0.27, 0.31, 0.36], S), L.box(-0.01, 1.255, 0.2, 0.24, 1.275, 0.27, [0.2, 0.23, 0.27], S);
    for (const s of [-1, 1]) (disc((...a) => L.box(...a), 0.115 + s * 0.05, 0.235, 0.028, 1.276, 1.282, [0.86, 0.84, 0.78], P), L.box(0.105 + s * 0.05, 1.282, 0.225, 0.125 + s * 0.05, 1.286, 0.245, BLACK, FLAT));
    look(L, 0.1, 1.3, 0.2, "Look at the cap", () => (isFrom("guard") ? "Two eyes painted on the peak, wide open. You had a sergeant who fell for that. For a year." : "Two eyes painted on the peak, wide open. Pull it down, and nobody has ever been so awake on watch."));
  } }); // prettier-ignore
  // the bottle on the string
  addAside("alarm", { rooms: ["rest", "side", "way", "set"], size: [1.2, 0.6], build(L) {
    L.box(-0.5, 0.95, 0.02, 0.5, 0.98, 0.2, WOOD, P), L.box(0.18, 0.98, 0.1, 0.182, 1.9, 0.102, PALE, S), L.box(-0.5, 1.9, 0.09, 0.2, 1.903, 0.093, PALE, S);
    for (let i = 0; i < 9; i++) L.box(-0.48 + i * 0.05, 1.74 - 0.03 * (i % 3), 0.08, -0.468 + i * 0.05, 1.89, 0.09, [0.62, 0.62, 0.66], P);
    const m = L.mover("tin", 0.18, 0.98, 0.1, b => (disc((...a) => b(...a), 0, 0, 0.04, 0, 0.1, [0.42, 0.41, 0.38], P), disc((...a) => b(...a), 0, 0, 0.041, 0.025, 0.075, [0.55, 0.28, 0.14], P)));
    let cut = false;
    L.use(0.18, 1.05, 0.1, () => (tailDone("aside:alarm") ? "" : cut ? "Take the tin" : "Look at the tin"), () => { if (!cut) return ((cut = true), hudTell("Their last tin. There's a string on it, and nine spoons on the string.", 4.5)); tailDone("aside:alarm", 1); m.hidden = true; for (let i = 0; i < 4; i++) worldAfter(i * 0.12, () => sfx("tailPing" + (5 - i), L.at(0, 1.8, 0.1), 1)); noiseMake(BODY.x, BODY.z, 16, 1); tailGet({ thing: "tin" }); }, { say2: () => (cut && !tailDone("aside:alarm") ? "Untie the string first" : ""), go2: () => tailBusy(3, L.at(0.18, 1.1, 0.1), 0, () => (tailDone("aside:alarm", 1), (m.hidden = true), tailGet({ thing: "tin" }))) }); // prettier-ignore
  } }); // prettier-ignore

  // ---------- children ----------
  // how tall
  addAside("marks", { rooms: ["way", "rest", "side"], size: [0.8, 0.5], build(L) {
    [0.82, 0.88, 0.94, 0.99, 1.05, 1.1, 1.1, 1.1].forEach((h, i) => (L.box(-0.12, h + i * 0.0001 + (i > 5 ? (i - 5) * 0.006 : 0), 0.02, 0.12, h + 0.004 + (i > 5 ? (i - 5) * 0.006 : 0), 0.024, CHALK, FLAT), i < 6 && digits((...a) => L.box(...a), i + 3, 0.18, h - 0.012, 0.02, 0.035, CHALK, 1)));
    L.box(-0.2, 0, 0.05, 0.2, 0.09, 0.3, WOOD, P);
    look(L, 0, 1.0, 0.05, "Look at the marks", "Somebody's height, every year a finger more. The last three marks are in the same place.");
  } }); // prettier-ignore
  // a shop
  addAside("shop", { rooms: ["rest", "side", "hall", "heart"], size: [1.5, 0.9], build(L) {
    for (const x of [-0.45, 0.45]) L.box(x - 0.14, 0, 0.3, x + 0.14, 0.38, 0.6, [0.32, 0.28, 0.2]);
    L.box(-0.65, 0.38, 0.28, 0.65, 0.41, 0.62, WOOD, P);
    L.toyship(-0.5, 0.41, 0.45), L.box(-0.3, 0.41, 0.4, -0.22, 0.47, 0.48, [0.34, 0.32, 0.31], P), L.cup(-0.05, 0.41, 0.45, { over: true }), L.box(0.13, 0.41, 0.4, 0.25, 0.425, 0.5, RED, S), L.doll(0.42, 0.41, 0.45);
    [2, 5, 1, 9].forEach((n, i) => digits((...a) => L.box(...a), n, -0.54 + i * 0.22, 0.24, 0.602, 0.1, CHALK, 1));
    digits((...a) => L.box(...a), 900, 0.36, 0.24, 0.602, 0.1, CHALK, 1);
    look(L, 0, 0.45, 0.6, "Look at the shop", "A stone for five. A cup for one. The doll is nine hundred. She was never for sale.");
  } }); // prettier-ignore

  // ---------- the last of things ----------
  // forty lamps, one alive
  addAside("lamps", { rooms: ["way", "side", "rest", "heart", "set"], size: [1.6, 0.6], build(L) {
    L.box(-0.75, 0.7, 0.02, 0.75, 0.73, 0.32, WOOD, P);
    for (let i = 0; i < 12; i++) L.handlamp(-0.66 + (i % 8) * 0.17, i < 8 ? 0.73 : 0, i < 8 ? 0.16 : 0.2, { dead: true });
    const key = "aside:lamps", lamp = L.lamp(0.68, 0.95, 0.17, { c: [1, 0.7, 0.38], power: 2.2, reach: 3.6 }), m = L.mover("last", 0.68, 0.73, 0.16, b => (b(-0.05, 0, -0.05, 0.05, 0.03, 0.05, [0.4, 0.3, 0.2], P), b(-0.035, 0.03, -0.035, 0.035, 0.12, 0.035, [1, 0.76, 0.42], { glow: 0.3 }), b(-0.045, 0.12, -0.045, 0.045, 0.14, 0.045, [0.4, 0.3, 0.2], P))); // prettier-ignore
    if (tailDone(key)) ((m.hidden = true), lamp && (lamp.on = 0));
    L.use(0.68, 0.85, 0.16, () => (tailDone(key) ? "" : "Take its cell"), () => { tailDone(key, 1); m.hidden = true; if (lamp) lamp.on = 0; tailGet({ cells: 2 }, true); hudTell("They burned them one after the other. This was the last. It's dark here now.", 5); }); // prettier-ignore
  } }); // prettier-ignore
  // what was left went to the plant
  addAside("plant", { rooms: ["rest", "side", "way", "heart"], not: ["green"], size: [1.2, 0.8], build(L) {
    const y = L.table(0, 0.38, 0.9, 0.55), key = "aside:plant"; // prettier-ignore
    L.sprout(0, y, 0.38, 1.5);
    const m = L.mover("cells", -0.28, y, 0.38, b => { for (let i = 0; i < 4; i++) b(-0.07 + i * 0.04, 0, -0.05, -0.04 + i * 0.04, 0.1, 0.05, [0.5, 0.4, 0.16], { wear: 0.8 }); }), lamp = L.lamp(0, y + 0.55, 0.4, { c: [0.95, 0.95, 0.7], power: 2.2, reach: 2.8 }); // prettier-ignore
    L.box(-0.25, y + 0.01, 0.42, 0.02, y + 0.018, 0.43, [0.12, 0.1, 0.1], S), L.box(-0.08, y + 0.56, 0.3, 0.08, y + 0.59, 0.46, IRON, P), L.box(-0.01, y + 0.58, 0.02, 0.01, y + 0.6, 0.32, IRON, P);
    if (tailDone(key)) ((m.hidden = true), lamp && (lamp.on = 0));
    look(L, 0.05, y + 0.2, 0.42, "Look at the plant", () => (tailDone(key) ? "It's still green. For now." : "Every cell on the shelf is wired to one lamp. They'd rather sit in the dark than let it."));
    L.use(-0.28, y + 0.06, 0.4, () => (tailDone(key) ? "" : "Take the cells"), () => { tailDone(key, 1); m.hidden = true; if (lamp) lamp.on = 0; tailGet({ cells: 4 }); }); // prettier-ignore
  } }); // prettier-ignore
  // one bottle, two breaths
  addAside("breath", { rooms: ["way", "side", "set", "heart", "rest"], size: [1.4, 1.1], build(L) {
    L.dead("breath", -0.2, 0.3, "sit", Math.PI / 2, 2, { lean: -0.06 });
    disc((...a) => L.box(...a), 0.42, 0.5, 0.07, 0, 0.5, [0.55, 0.42, 0.2], { solid: false, wear: 1 }), L.box(0.4, 0.5, 0.48, 0.44, 0.56, 0.52, IRON, P);
    for (let i = 0; i < 4; i++) L.box(0.34 + 0.02 * i, 0.5 - 0.02 * i, 0.4 + i * 0.02, 0.4 + 0.02 * i, 0.53 - 0.02 * i, 0.46 + i * 0.02, [0.13, 0.11, 0.12], S);
    look(L, 0.42, 0.55, 0.5, () => (tailDone("aside:breath") ? "" : "Look at the bottle"), "There's a knot in the hose. Air left, and still a knot in it. They were keeping it for somebody.");
    L.use(0.42, 0.3, 0.55, () => (tailDone("aside:breath") ? "" : "Undo the knot and breathe"), () => tailBusy(2.5, L.at(0.42, 0.5, 0.5), 1, () => (tailDone("aside:breath", 1), tailAirAdd(80), hudTell("Good air. A bit of oil in it.", 3))));
  } }); // prettier-ignore
  // three mirrors
  addAside("mirrors", { rooms: ["rest", "way", "side"], size: [1.3, 0.4], build(L) {
    const g = [0.5, 0.52, 0.55], M = { solid: false, wear: 0, wet: 0.8 }; // prettier-ignore
    L.box(-0.5, 1.45, 0.02, -0.22, 1.85, 0.035, g, M), L.box(-0.12, 0.8, 0.02, 0.1, 1.1, 0.035, g, M), L.box(0.24, 1.4, 0.02, 0.5, 1.8, 0.035, [0.3, 0.24, 0.18], P);
    for (const s of [-1, 1]) L.box(0.37 + s * 0.09, 1.4, 0.036, 0.38 + s * 0.09, 1.8, 0.04, [0.22, 0.17, 0.13], P);
    L.box(0.24, 1.59, 0.036, 0.5, 1.605, 0.04, [0.22, 0.17, 0.13], P);
    look(L, 0.1, 1.3, 0.04, "Look in the mirror", "One for somebody tall. One for somebody small. The third hangs with its face to the wall.");
  } }); // prettier-ignore
  // the wash, and where the patches come from
  addAside("wash", { rooms: ["rest", "side", "hall", "heart", "set"], size: [2, 0.6], build(L) {
    L.box(-0.95, 1.86, 0.29, 0.95, 1.868, 0.298, PALE, S), L.box(-0.96, 1.84, 0, -0.93, 1.88, 0.31, IRON, P), L.box(0.93, 1.84, 0, 0.96, 1.88, 0.31, IRON, P);
    [[-0.68, 0.42, 0.62, [0.32, 0.36, 0.42]], [-0.18, 0.34, 0.5, [0.4, 0.36, 0.28]], [0.22, 0.22, 0.32, [0.36, 0.42, 0.34]]].forEach(([x, w, h, c], i) => { L.box(x - w / 2, 1.87 - h, 0.28, x + w / 2, 1.87, 0.305, c, S); for (const s of [-1, 1]) L.box(x + s * (w / 2 + 0.03) - 0.04, 1.87 - h * 0.5, 0.282, x + s * (w / 2 + 0.03) + 0.04, 1.86, 0.303, c, { ...S, turn: [0, 0, s * 0.12] }); L.box(x - 0.06 + i * 0.02, 1.62 - h * 0.3, 0.306, x + 0.02 + i * 0.02, 1.7 - h * 0.3, 0.309, RED, S); }); // prettier-ignore
    L.box(0.45, 1.27, 0.285, 0.85, 1.87, 0.3, RED, S);
    for (const [u, v] of [[0.52, 1.7], [0.7, 1.55], [0.56, 1.4]]) L.box(u, v, 0.3, u + 0.08, v + 0.08, 0.303, BLACK, FLAT);
    look(L, 0.3, 1.6, 0.3, "Look at the wash", "Three shirts, large to small, all patched in red. And one good red dress, with three square holes in it.");
  } }); // prettier-ignore
  // pigeonholes
  addAside("post", { rooms: ["way", "entry", "side", "hall"], size: [1.2, 0.4], build(L) {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = -0.5 + i * 0.2, y = 1.0 + j * 0.2; L.box(x + 0.01, y + 0.01, 0.03, x + 0.19, y + 0.19, 0.034, BLACK, FLAT), L.box(x, y, 0.03, x + 0.2, y + 0.012, 0.18, WOOD, P), L.box(x, y, 0.03, x + 0.012, y + 0.2, 0.18, WOOD, P); } // prettier-ignore
    L.box(0.5, 1.0, 0.03, 0.512, 1.8, 0.18, WOOD, P), L.box(-0.5, 1.8, 0.03, 0.512, 1.812, 0.18, WOOD, P);
    for (let i = 0; i < 6; i++) L.box(0.12, 1.42 + i * 0.026, 0.05, 0.28, 1.436 + i * 0.026, 0.2 + 0.02 * (i % 3), PALE, S);
    digits((...a) => L.box(...a), 14, 0.13, 1.385, 0.182, 0.028, CHALK, 1);
    look(L, 0.2, 1.5, 0.1, "Look at the letters", () => (isFrom("hauler") ? "Twenty boxes. Everybody has fetched their post but 14. You know how that goes: you haul it on till somebody signs." : "Twenty boxes. Nineteen are empty. Number 14 has had a lot of letters."));
  } }); // prettier-ignore
  // a bed for something small
  addAside("rat", { rooms: ["side", "rest", "way", "set", "heart"], size: [0.8, 0.6], build(L) {
    L.chest(0, 0.28, 0.4, 0.3, 0.16, true, [0.42, 0.34, 0.22]), L.cloth(0, 0.035, 0.28, 0.34, 0.24, 0.05, [0.5, 0.32, 0.3]);
    L.bowl(0.3, 0, 0.42, { r: 0.05 }), L.tally(-0.26, 0.6, 23, 5, { cross: true, per: 3, s: 0.7 });
    L.box(-0.13, 0.085, 0.25, 0.02, 0.12, 0.31, [0.34, 0.31, 0.3], S), L.box(0.02, 0.086, 0.27, 0.13, 0.093, 0.277, [0.5, 0.38, 0.36], { ...S, turn: [0, 0.4, 0] });
    look(L, 0, 0.12, 0.3, "Look in the box", "A rat, in a bed of its own, with a blanket up to its chin. Somebody marked the days on the wall. Twenty-three.");
  } }); // prettier-ignore
})();

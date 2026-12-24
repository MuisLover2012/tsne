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

  // ---------- ten more: somebody's afternoon ----------
  // a name, practised
  addAside("practice", { rooms: ["side", "way", "rest", "hall"], size: [1.4, 0.5], build(L) {
    L.box(-0.62, 0.95, 0.02, 0.62, 1.85, 0.05, [0.23, 0.22, 0.25], { wear: 0.7 });
    for (let i = 0; i < 24; i++) { const u = -0.56 + (i % 4) * 0.29, v = 1.76 - Math.floor(i / 4) * 0.13, k = 1 - i / 24; for (let j = 0; j < 5; j++) L.box(u + j * 0.04, v + (j % 2 ? 0.02 : -0.01) + (hash(i * 5 + j) - 0.5) * 0.05 * k, 0.05, u + j * 0.04 + 0.034, v + 0.012 + (j % 2 ? 0.02 : -0.01) + (hash(i * 5 + j) - 0.5) * 0.05 * k, 0.053, CHALK, { ...FLAT, turn: [0, 0, j % 2 ? 0.5 : -0.5] }); } // prettier-ignore
    L.box(-0.62, 0.92, 0.02, 0.62, 0.95, 0.1, WOOD, P), L.box(0.3, 0.95, 0.06, 0.36, 0.965, 0.075, CHALK, S);
    look(L, 0, 1.4, 0.06, "Look at the writing", "The same name, twenty-four times. The first ones are awful. The last one would get anybody paid.");
  } }); // prettier-ignore
  // a fleet of soap
  addAside("soap", { rooms: ["rest", "side", "set"], size: [1.3, 0.6], build(L) {
    const W = [0.7, 0.66, 0.55]; // prettier-ignore
    L.box(-0.6, 0.86, 0.02, 0.6, 0.9, 0.4, IRON, { wear: 0.8 }), L.box(-0.6, 0.6, 0.02, -0.56, 0.86, 0.34, IRON, P), L.box(0.56, 0.6, 0.02, 0.6, 0.86, 0.34, IRON, P);
    for (let i = 0; i < 6; i++) { const x = -0.48 + i * 0.15, k = 0.7 + 0.09 * i; L.box(x - 0.05 * k, 0.9, 0.12, x + 0.05 * k, 0.9 + 0.03 * k, 0.17, W, S), L.box(x - 0.02, 0.9 + 0.03 * k, 0.13, x + 0.02 * k, 0.9 + 0.05 * k, 0.16, W, S); } // prettier-ignore
    L.box(0.42, 0.9, 0.09, 0.55, 0.935, 0.2, W.map(v => v * 1.05), { ...S, turn: [0, 0.3, 0] });
    look(L, 0, 0.95, 0.2, "Look at the ships", "A fleet, cut out of soap, with every lock and mast. The biggest has been washed with. You can see the fingers.");
  } }); // prettier-ignore
  // something to eat, in the left boots
  addAside("caps", { rooms: ["side", "way", "rest", "set", "duct"], size: [1.6, 0.6], build(L) {
    const key = "aside:caps"; // prettier-ignore
    for (let i = 0; i < 5; i++) L.boots(-0.6 + i * 0.3, 0.26, 0, { one: true, c: [0.27 + 0.02 * (i % 3), 0.2, 0.15] });
    const m = L.mover("caps", 0, 0.27, 0.2, b => { for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { const x = -0.6 + i * 0.3 + (k - 1) * 0.026, z = (k % 2) * 0.03 - 0.02, h = 0.05 + 0.03 * hash(i * 3 + k); b(x - 0.005, 0, z - 0.005, x + 0.005, h, z + 0.005, PALE, S), b(x - 0.02, h, z - 0.02, x + 0.02, h + 0.016, z + 0.02, [0.62, 0.45, 0.32], S); } }); // prettier-ignore
    m.hidden = !!tailDone(key);
    look(L, -0.4, 0.3, 0.3, "Look at the boots", () => "Mushrooms, in left boots. Only left ones. " + (tailDone(key) ? "There'll be more in a week, if anybody comes." : "Whoever it was still needed the right."));
    L.use(0.3, 0.3, 0.26, () => (tailDone(key) ? "" : "Eat a few"), () => { tailDone(key, 1); m.hidden = true; FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 1); hudTell("They taste of boot. You feel better, though.", 4); }); // prettier-ignore
  } }); // prettier-ignore
  // sums
  addAside("sums", { rooms: ["side", "rest", "hall", "heart"], size: [1.5, 0.9], build(L) {
    const Z = 0.26; // (out from the wall, on legs: ribs would hide half of it)
    for (const x of [-0.56, 0.52]) L.box(x, 0, Z + 0.0, x + 0.04, 1.0, Z + 0.04, WOOD, P);
    L.box(-0.6, 1.0, Z + 0.02, 0.6, 1.75, Z + 0.05, [0.16, 0.19, 0.18], { wear: 0.5 });
    [[7, 5, 12], [9, 4, 14], [8, 8, 14], [6, 9, 14]].forEach(([a, b, c], i) => { const y = 1.57 - i * 0.16; [[a, -0.42], [b, -0.14], [c, 0.22]].forEach(([n, x]) => digits((...q) => L.box(...q), n, x, y, Z + 0.052, 0.09, CHALK, 1)); L.box(-0.31, y + 0.04, Z + 0.05, -0.25, y + 0.048, Z + 0.053, CHALK, FLAT), L.box(-0.284, y + 0.014, Z + 0.05, -0.276, y + 0.074, Z + 0.053, CHALK, FLAT); for (const h of [0.03, 0.055]) L.box(0.0, y + h, Z + 0.05, 0.06, y + h + 0.007, Z + 0.053, CHALK, FLAT); }); // prettier-ignore
    L.box(0.12, 1.45, Z + 0.054, 0.34, 1.462, Z + 0.056, RED, FLAT);
    L.stool(-0.1, 0.68);
    look(L, 0, 1.4, Z + 0.06, "Look at the sums", "Seven and five is twelve. After that it's fourteen, every time. Somebody has struck out the first fourteen, and then let it be. It's a big stool, for a pupil.");
  } }); // prettier-ignore
  // three wheels: hooks, cups, and the one still full
  addAside("wheels", { rooms: ["side", "rest", "heart", "hall"], size: [1.7, 0.9], build(L) {
    const key = "aside:wheels", set = [0, 0, 0], want = [7, 4, 2]; // prettier-ignore
    L.box(-0.75, 1.32, 0.2, 0.75, 1.62, 0.23, [0.2, 0.18, 0.2], P), L.box(-0.72, 0, 0.2, -0.68, 1.32, 0.23, WOOD, P), L.box(0.68, 0, 0.2, 0.72, 1.32, 0.23, WOOD, P);
    for (let i = 0; i < 7; i++) { const x = -0.63 + i * 0.21; L.box(x - 0.012, 1.46, 0.23, x + 0.012, 1.53, 0.28, [0.72, 0.6, 0.34], P); if ([0, 2, 3, 6].includes(i)) (L.box(x - 0.035, 1.35, 0.235, x + 0.035, 1.43, 0.305, i === 2 || i === 3 ? RED : [0.42, 0.42, 0.44], P), L.box(x - 0.008, 1.43, 0.25, x + 0.008, 1.475, 0.28, IRON, P)); } // prettier-ignore
    L.sheet(0.58, 0.002, 0.5, { turn: 0.2 });
    L.box(-0.42, 0, 0.26, 0.42, 0.4, 0.69, [0.3, 0.3, 0.34], { wear: 0.9 });
    const lid = L.mover("lid", 0, 0.4, 0.26, b => b(-0.44, 0, -0.01, 0.44, 0.03, 0.45, [0.36, 0.33, 0.3], { wear: 0.9 })), wheel = [0, 1, 2].map(i => L.mover("wheel" + i, -0.2 + i * 0.2, 0.22, 0.695, b => (b(-0.05, -0.05, 0, 0.05, 0.05, 0.03, IRON, { solid: false, wear: 1 }), b(-0.006, 0.0, 0.03, 0.006, 0.045, 0.034, CHALK, FLAT)))); // prettier-ignore
    lid.hidden = !!tailDone(key);
    L.box(-0.38, 0.4, 0.3, 0.38, 0.401, 0.65, BLACK, FLAT);
    look(L, 0.58, 0.1, 0.5, "Read the note", "\"You always forget it, so: the hooks, the cups, the red ones. Don't write it down.\"");
    const names = ["first", "second", "third"];
    wheel.forEach((m, i) => L.use(-0.2 + i * 0.2, 0.24, 0.7, () => (tailDone(key) ? "" : `Turn the ${names[i]} wheel. It stands at ${set[i]}`), () => {
      set[i] = (set[i] + 1) % 10;
      sfx("switch", L.at(0, 0.3, 0.5), 0.5);
      if (set.every((v, k) => v === want[k])) { tailDone(key, 1); lid.hidden = true; sfx("doorOpen", L.at(0, 0.3, 0.4), 0.5); tailGet({ parts: 6, cells: 2 }, true); hudTell("It opens. Six parts, two cells, and another note: \"Now shut it again.\"", 6); }
    }, { near: 1.7 })); // prettier-ignore
  } }); // prettier-ignore
  // nine good locks
  addAside("locks", { rooms: ["side", "way", "hall", "rest"], size: [1.3, 0.8], build(L) {
    const c = [0.31, 0.32, 0.36]; // prettier-ignore
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = -0.39 + i * 0.27, y = 0.12 + j * 0.44; L.box(x - 0.125, y, 0.42, x + 0.125, y + 0.42, 0.45, c.map(v => v * (0.94 + 0.05 * ((i + j) % 3))), { wear: 0.9 }), L.box(x + 0.05, y + 0.17, 0.45, x + 0.095, y + 0.24, 0.475, [0.6, 0.46, 0.2], P), L.box(x + 0.068, y + 0.19, 0.475, x + 0.076, y + 0.215, 0.4765, BLACK, FLAT); } // prettier-ignore
    L.box(-0.54, 0, 0.1, 0.3, 0.12, 0.45, c, P), L.box(-0.54, 1.44, 0.1, 0.3, 1.47, 0.45, c, P), L.box(-0.54, 0.12, 0.1, -0.515, 1.44, 0.42, c, P);
    L.box(0.42, 0, 0.08, 0.46, 1.3, 0.4, c.map(v => v * 0.8), { wear: 1, turn: [0, 0, 0.09] });
    look(L, 0, 0.9, 0.45, "Look at the lockers", "Nine lockers, nine good locks, all still locked. The side of the cupboard is leaning on the wall next to it.");
  } }); // prettier-ignore
  // a tooth
  addAside("tooth", { rooms: ["side", "rest", "way", "set"], size: [1.5, 0.9], build(L) {
    L.stool(-0.35, 0.5), L.box(0.1, 0.0, 0.1, 0.66, 0.05, 0.7, [0.34, 0.31, 0.33], { wear: 1, turn: [0, 0.14, 0] }), L.box(0.18, 0.05, 0.34, 0.24, 0.1, 0.44, IRON, { solid: false, turn: [0, 0.14, 0] });
    L.box(-0.3, 0.462, 0.48, -0.287, 0.478, 0.492, [0.8, 0.77, 0.66], S);
    for (let i = 0; i < 6; i++) { const k = i / 6; L.box(lerp(-0.28, 0.2, k), lerp(0.462, 0.1, Math.min(1, k * 1.5)), 0.484 - 0.09 * k, lerp(-0.28, 0.2, k) + 0.085, lerp(0.462, 0.1, Math.min(1, k * 1.5)) + 0.004, 0.488 - 0.09 * k, PALE, FLAT); } // prettier-ignore
    look(L, 0, 0.4, 0.5, "Look at the thread", "A thread, with a tooth at one end and a hatch at the other. The tooth came out. So did the hatch.");
  } }); // prettier-ignore
  // one bunk, three shifts
  addAside("shifts", { rooms: ["rest", "side"], size: [2.1, 1.0], build(L) {
    const y = L.bunk(0, 0.46, "made", [0.34, 0.31, 0.27]), C = [[0.6, 0.2, 0.14], [0.24, 0.38, 0.5], [0.66, 0.56, 0.24]]; // prettier-ignore
    L.box(-0.4, 1.3, 0.02, 0.4, 1.62, 0.05, WOOD, P);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) L.box(-0.27 + i * 0.27 - 0.008, 1.36 + j * 0.09, 0.05, -0.27 + i * 0.27 + 0.008, 1.376 + j * 0.09, 0.056, BLACK, FLAT);
    [[0, 0], [0, 1], [0, 2]].forEach(([i, j]) => L.box(-0.27 + i * 0.27 - 0.022, 1.345 + j * 0.09, 0.05, -0.27 + i * 0.27 + 0.022, 1.39 + j * 0.09, 0.1, C[j], P));
    for (let i = 0; i < 9; i++) L.box(-0.3 + i * 0.13, y + 0.012, 0.44, -0.23 + i * 0.13, y + 0.02, 0.452, C[i % 3], S);
    look(L, 0, 1.45, 0.1, "Look at the board", "Three pegs, and three places to put them: bunk, watch, table. They took turns with the one bunk, all day long. Now all three pegs are on bunk.");
  } }); // prettier-ignore
  // which cup?
  addAside("wager", { rooms: ["side", "rest", "hall", "heart"], size: [1.4, 0.9], build(L) {
    const y = L.table(0, 0.42, 1.1, 0.6), key = "aside:wager", cup = (x, i) => L.mover("cup" + i, x, y, 0.42, b => disc((...a) => b(...a), 0, 0, 0.042, 0, 0.09, [0.42, 0.42, 0.44], P)), up = [cup(-0.28, 0), cup(0, 1), cup(0.28, 2)], was = [0, 0, 0]; // prettier-ignore
    L.box(-0.5, y - 0.12, 0.72, -0.3, y - 0.05, 0.735, [0.42, 0.3, 0.2], S);
    ["left", "middle", "right"].forEach((n, i) => L.use(-0.28 + i * 0.28, y + 0.08, 0.44, () => (was[i] ? "" : `Lift the ${n} cup`), () => { was[i] = 1; up[i].at[1] += 0.0; const q = L.at(-0.28 + i * 0.28, y, 0.26); up[i].at[0] = q[0]; up[i].at[2] = q[2]; sfx("switch", q, 0.4); hudTell(was.every(Boolean) ? "Nothing under that one either. No stone. That's how they always won." : "Nothing under it.", 4); }, { near: 1.7 })); // prettier-ignore
    take(L, "wager", -0.4, y - 0.06, 0.74, "Feel under the table", { cells: 2, say: "A pocket, nailed under the edge. A stone in it, and two cells." }, null, { when: () => was.every(Boolean) }); // prettier-ignore
  } }); // prettier-ignore
  // scales
  addAside("scales", { rooms: ["side", "hall", "heart", "set"], size: [1.3, 0.9], build(L) {
    const y = L.table(0, 0.42, 1.0, 0.6), B = [0.58, 0.46, 0.22], key = "aside:scales"; // prettier-ignore
    L.box(-0.08, y, 0.36, 0.08, y + 0.03, 0.48, B, P), L.box(-0.012, y + 0.03, 0.41, 0.012, y + 0.36, 0.43, B, P);
    const beam = L.mover("beam", 0, y, 0.42, b => { b(-0.26, 0.345, -0.008, 0.26, 0.36, 0.008, B, P); for (const s of [-1, 1]) { b(s * 0.25 - 0.002, 0.1, -0.002, s * 0.25 + 0.002, 0.35, 0.002, IRON, S); b(s * 0.25 - 0.075, 0.09, -0.075, s * 0.25 + 0.075, 0.1, 0.075, B, P); } b(-0.29, 0.1, -0.03, -0.21, 0.125, 0.03, [0.5, 0.38, 0.22], P); }); // prettier-ignore
    const w = L.mover("weight", 0.25, y + 0.1, 0.42, b => (b(-0.03, 0, -0.03, 0.03, 0.05, 0.03, [0.36, 0.35, 0.38], P), b(-0.01, 0.05, -0.01, 0.01, 0.07, 0.01, [0.36, 0.35, 0.38], P))); // prettier-ignore
    void beam;
    const at = L.at(0.4, y, 0.56), put = () => ((w.at[0] = at[0]), (w.at[1] = L.at(0, y, 0)[1]), (w.at[2] = at[2]));
    if (tailDone(key)) put();
    look(L, -0.2, y + 0.15, 0.44, "Look at the scales", () => (tailDone(key) ? "The bar hangs there by itself. The scales don't move. They're soldered." : "One bar on the left, one weight on the right. As level as can be."));
    L.use(0.25, y + 0.14, 0.44, () => (tailDone(key) ? "" : "Lift the weight off"), () => { tailDone(key, 1); put(); sfx("switch", at, 0.5); hudTell("You take the weight off, and nothing moves. It never did. Everybody here got the same, whatever they were told.", 7); }); // prettier-ignore
  } }); // prettier-ignore
  // a portrait of somebody who wouldn't
  addAside("sitter", { rooms: ["rest", "side", "hall"], size: [1.6, 1.3], build(L) {
    L.stool(0.35, 0.34), L.box(-0.62, 0, 0.62, -0.58, 1.5, 0.66, WOOD, P), L.box(-0.1, 0, 0.62, -0.06, 1.5, 0.66, WOOD, P), L.box(-0.62, 0.8, 0.62, -0.06, 0.84, 0.74, WOOD, P);
    L.box(-0.6, 0.84, 0.66, -0.08, 1.46, 0.68, PALE, S), L.box(-0.44, 0.9, 0.68, -0.24, 1.12, 0.683, [0.3, 0.26, 0.24], FLAT), L.box(-0.4, 1.12, 0.68, -0.28, 1.3, 0.683, [0.6, 0.47, 0.36], FLAT), L.box(-0.42, 1.27, 0.683, -0.26, 1.35, 0.686, [0.2, 0.15, 0.12], FLAT);
    look(L, -0.34, 1.2, 0.7, "Look at the picture", "A good coat, good hands, very good hair. The face has been left out. On the stool, in chalk, somebody has written: sit STILL.");
  } }); // prettier-ignore

  // ---------- signs: somebody goes behind you (tale "hindmost"). `when`: laid out only then, one to a ship, before all the others. Seeing one counts ----------
  const seen = n => { const K = tailKept(); if ((K.shade || 0) < n) ((K.shade = n), tailSaveNow()); }; // prettier-ignore
  const sign = (n, size, by) => addAside("shade" + n, { sign: true, rooms: ["way", "side", "rest", "hall", "heart", "set"], size, when: K => K.runs >= 1 + n && (K.shade || 0) === n && !K.tales.hindmost, build(L) { by[tailShadeOf()](L, (a, y, b, label, words, o = {}) => look(L, a, y, b, label, () => (seen(n + 1), val(words)), o)); } }); // prettier-ignore
  const slip = (L, x, h) => L.pinned(x, h, 3);
  sign(0, [1.3, 0.8], {
    pup(L, see) {
      for (let i = 0; i < 3; i++) for (const [w, z] of [[0.05, 0.58], [0.032, 0.36]]) for (const [p, q] of [[-2.2, -1.0], [-0.6, 2.0]]) L.box(-0.5 + i * 0.4 + p * w, 0.001, z - w * 0.8, -0.5 + i * 0.4 + q * w, 0.004, z + w * 0.8, [0.12, 0.1, 0.09], FLAT);
      L.box(0.3, 0, 0.14, 0.38, 0.07, 0.22, [0.72, 0.68, 0.58], S), L.box(0.33, 0.0, 0.22, 0.35, 0.05, 0.223, RED, FLAT);
      see(0.3, 0.1, 0.24, "Look at the bandage", "A bandage, rolled up tight. You lost one like it a while ago. Yours wasn't rolled up.");
    },
    clerk(L, see) {
      slip(L, 0, 1.45);
      see(0, 1.42, 0.05, "Read the slip", "\"In. Goes left first. Stood a long time looking at nothing. Out, heavy.\" The ink comes off on your thumb.");
    },
    widow(L, see) {
      L.covered(-0.3, 0.9 - 0.5, { bare: false }), L.bowl(0.35, 0, 0.4, { r: 0.12, food: [0.25, 0.28, 0.3] }), L.box(0.3, 0, 0.6, 0.48, 0.02, 0.7, [0.6, 0.57, 0.5], S);
      see(0.35, 0.1, 0.42, "Look at the bowl", "Water, still warm, and a wet cloth. Somebody has washed this one's face. Everybody else in here has been dead for years.");
    },
  }); // prettier-ignore
  sign(1, [1.4, 0.8], {
    pup(L, see) {
      L.cloth(-0.3, 0, 0.35, 0.7, 0.5, 0.05, [0.33, 0.27, 0.24]), L.tins(0.15, 0, 0.3, 1), L.box(0.3, 0, 0.27, 0.36, 0.03, 0.33, [0.5, 0.49, 0.46], S), L.coil(0.5, 0, 0.34, 0.07), L.box(0.2, 0, 0.5, 0.26, 0.012, 0.56, PALE, S);
      see(0.3, 0.1, 0.36, "Look at the row of things", "An empty tin. A bit of tape. The end of a line. They're all yours. They lie in the order you dropped them in.");
    },
    clerk(L, see) {
      const key = "aside:shade1"; // prettier-ignore
      L.box(-0.006, 1.3, 0.02, 0.006, 1.315, 0.1, IRON, P), L.box(-0.06, 1.14, 0.04, 0.06, 1.3, 0.12, [0.46, 0.44, 0.38], P);
      see(0, 1.24, 0.12, "Look in the tin", () => (tailDone(key) ? "Only the paper now. \"Was it alone?\"" : "Two cells, and a strip of ruled paper: \"Was it alone?\" You have the feeling that you're 'it'."));
      L.use(0, 1.12, 0.12, () => (tailDone(key) ? "" : "Take the two cells"), () => { tailDone(key, 1); tailKept().tin = true; tailGet({ cells: 2 }); }); // prettier-ignore
    },
    widow(L, see) {
      for (let i = 0; i < 4; i++) { const x = -0.45 + i * 0.3; L.box(x - 0.05, 0.17, 0.3, x + 0.05, 0.19, 0.46, [0.33, 0.28, 0.25], S), L.box(x - 0.05, 0.17, 0.2, x + 0.05, 0.205, 0.27, [0.33, 0.28, 0.25], S), L.box(x - 0.045, 0.06, 0.21, x + 0.045, 0.17, 0.45, [0.31, 0.21 + 0.02 * i, 0.15], S), L.box(x - 0.045, 0, 0.21, x + 0.045, 0.06, 0.33, [0.31, 0.21 + 0.02 * i, 0.15], S); } // prettier-ignore
      see(0, 0.2, 0.36, "Look at the boots", "Left boots, soles up. Somebody has gone along every seam with a thumb, and you can see where the dust is off.");
    },
  }); // prettier-ignore
  sign(2, [1.5, 0.9], {
    pup(L, see) {
      const man = (x, k) => (L.box(x - 0.05 * k, 1.0, 0.05, x - 0.02 * k, 1.0 + 0.2 * k, 0.053, CHALK, FLAT), L.box(x + 0.02 * k, 1.0, 0.05, x + 0.05 * k, 1.0 + 0.2 * k, 0.053, CHALK, FLAT), L.box(x - 0.05 * k, 1.0 + 0.2 * k, 0.05, x + 0.05 * k, 1.0 + 0.42 * k, 0.053, CHALK, FLAT), L.box(x - 0.035 * k, 1.0 + 0.44 * k, 0.05, x + 0.035 * k, 1.0 + 0.54 * k, 0.053, CHALK, FLAT)); // prettier-ignore
      L.box(-0.6, 0.94, 0.02, 0.6, 1.72, 0.05, [0.23, 0.22, 0.25], { wear: 0.7 }), man(-0.2, 1.15), man(0.25, 0.62);
      L.box(-0.13, 1.24, 0.05, -0.04, 1.36, 0.053, RED, FLAT), L.box(0.29, 1.06, 0.05, 0.45, 1.26, 0.053, RED, FLAT);
      see(0, 1.3, 0.06, "Look at the drawing", "Somebody tall, with a bag. And right behind them somebody small, with a bag as big as they'd like it to be.");
    },
    clerk(L, see) {
      for (const s of [-1, 1]) (L.box(s * 0.08 - 0.045, 0, 0.3, s * 0.08 + 0.045, 0.025, 0.58, [0.13, 0.11, 0.1], S), L.box(s * 0.08 - 0.042, 0.025, 0.31, s * 0.08 + 0.042, 0.08, 0.57, [0.26, 0.19, 0.15], S), L.box(s * 0.08 - 0.03, 0.08, 0.31, s * 0.08 + 0.03, 0.082, 0.43, BLACK, FLAT));
      see(0, 0.1, 0.44, "Look at the shoes", "A pair of thin shoes, side by side. They're warm. So somebody is going about in here in their socks.");
    },
    widow(L, see) {
      L.dead("washed", -0.35, 0.3, "sit", Math.PI / 2, 3, { lean: -0.04 });
      for (let i = 0; i < 4; i++) L.box(0.12, 1.1 - i * 0.09, 0.075, 0.3 + 0.24 * hash(i * 3), 1.112 - i * 0.09, 0.078, CHALK, FLAT);
      see(0.3, 1.0, 0.1, "Read the chalk", "\"There you are. A green coat. Two buttons, and one that isn't its sister. A good knife. Not you.\"");
    },
  }); // prettier-ignore
  // and once you know them: a hand's turn, left where you will come by
  const after = K => (K.tales.hindmost && K.tales.hindmost.end) || "", still = K => ({ pup: ["keep", "gave"], clerk: ["keep", "gave"], widow: ["keep"] }[tailShadeOf(K)].includes(after(K))); // prettier-ignore
  addAside("behind", { sign: true, rooms: ["way", "side", "rest", "hall", "heart", "set"], size: [1.2, 0.7], when: K => still(K) && (K.behind || 0) < 3 && K.runs - K.tales.hindmost.run >= 2 + (K.behind || 0) * 2, build(L) {
    const K = tailKept(), who = tailShadeOf(K), n = (TAIL.run.mind.behind ??= K.behind || 0), key = "aside:behind"; // prettier-ignore
    const words = { pup: [
      "A chalk arrow, and a small figure with both hands up. \"Been in. Floor's all right. J.\"",
      "\"I found this one first. J.\" And then, smaller: \"You can still have it.\"", "\"Found a ship by MYSELF. Not telling you which.\" It's this one."],
    clerk: ["\"I'm not to talk to you. So: this is a list of what I left lying here, for my own use. D.\"", "\"They've asked twice now what you are like. I wrote: punctual.\"", "\"No cells in the tin this month. I'm still writing. I find I'd like to know how it goes on.\""],
    widow: ["\"I did your three from the last ship. The old one had your bandage on. That was kind. S.\"", "\"Not him either. I left you something. You look thin from behind.\"", "\"I went in first today. I wanted to see if I could. S.\""] }[who][n % 3]; // prettier-ignore
    L.box(-0.3, 1.1, 0.02, 0.3, 1.5, 0.05, [0.23, 0.22, 0.25], { wear: 0.7 });
    for (let i = 0; i < 4; i++) L.box(-0.24, 1.42 - i * 0.08, 0.05, 0.02 + 0.2 * hash(i * 7 + n), 1.43 - i * 0.08, 0.053, CHALK, FLAT);
    const m = L.mover("gift", 0, 0, 0.3, b => (b(-0.13, 0, -0.1, 0.13, 0.12, 0.1, [0.34, 0.3, 0.26], S), b(-0.14, 0.1, -0.02, 0.14, 0.125, 0.02, RED, S)));
    look(L, 0, 1.3, 0.06, "Read the chalk", () => ((K.behind = Math.max(K.behind || 0, n + 1)), words));
    take(L, "behind", 0, 0.12, 0.3, "Take what's in the bundle", who === "pup" ? { parts: 4 } : who === "clerk" ? { cells: 2 } : { thing: "bandage" }, m);
  } }); // prettier-ignore
})();

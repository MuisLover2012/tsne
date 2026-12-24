// ===== tales: the stories of the Scrap Tail (how they are told: js/56-tail-tales.js; how to write one: NOTES-5.md, "Teller") =====
// Each is another kind of play. What really happened (truth) is drawn by the seed; the rooms, and what people say, follow it.
// after: what comes of it later, on the tug or elsewhere (js/55): { id, runs: how many runs later, until, when(e), letter: [from, lines], guest: { who, lines, talk }, bett: [lines], radio, gift: { parts, cells, thing } }
// Bett, whose tug it is (they; old, dry, practical). What they say: js/55
FOLK.bett = {
  voice: "old", name: "Bett",
  look: { h: 1.63, fat: 0.12, broad: 1.0, skin: 13, hair: [0.66, 0.64, 0.6], style: "bun", old: true, gaunt: 0.35, chin: "square", nose: "hooked", brow: "thick", top: "vest", suit: [0.42, 0.29, 0.16], under: [0.34, 0.38, 0.36], patch: [0.25, 0.24, 0.26], dark: [0.2, 0.19, 0.21], side: 1, knees: true, tools: true, glove: "open", pushed: true, scarf: [0.5, 0.24, 0.13] },
}; // prettier-ignore
{
const S0 = { kind: "cloth", solid: false }, IRON = [0.33, 0.33, 0.38], WOOD = [0.36, 0.26, 0.18], DUST = [0.3, 0.27, 0.24], AMB = [1, 0.62, 0.28]; // prettier-ignore
const cells = n => ((QUEST.cells = Math.max(0, (QUEST.cells || 0) + n)), (QUEST.showCells = 4));
const once = (T, k) => !T.mind[k] && (T.mind[k] = true);
const bye = [{ say: ["..."] }];
const lie = (T, right, wrong) => (T ? right : wrong);

// ==================================================================================================================
// 1. NOBODY'S PRISONER. Deduction: two men say they are the same guard. The board opens one gate, once.
// What happened: an order came to the cutter: hold your prisoners, air for the crew only. Corporal Rusk opened the cells and shut his own shift in the mess.
// booth: the man in the booth is Rusk. cell: the man in cell 6 is. neither: Rusk lies in the mess with the others; the two are Nine and Eight
// ==================================================================================================================
const isRusk = (T, who) => T.is(who); // who: "booth" | "cell"
const role = (T, who) => (T.is(who) ? "R" : T.is("neither") && who === "cell" ? "E" : "N");
// how each of them counts days: the guard in crossed fives, Nine in sevens that lean to the left, Eight in threes
const count = (L, x, h, n, who, o) => (who === "R" ? L.tally(x, h, n, 5, { cross: true, ...o }) : who === "N" ? L.tally(x, h, n, 7, { lean: -1, ...o }) : L.tally(x, h, n, 3, { lean: 0.3, ...o }));
const COATG = [0.24, 0.27, 0.33];
FOLK.ruskbooth = { name: "Booth", voice: "deep", look: { h: 1.8, fat: -0.35, broad: 1.02, skin: 3, hair: [0.3, 0.26, 0.23], style: "short", beard: "long", gaunt: 0.7, chin: "long", nose: "broken", brow: "thick", top: "coat", suit: COATG, patch: [0.2, 0.2, 0.24], under: [0.42, 0.38, 0.32], dark: [0.16, 0.16, 0.2], side: 1, strap: true } };
FOLK.ruskcell = { name: "Cell 6", voice: "mid", look: { h: 1.75, fat: -0.4, broad: 0.98, skin: 12, hair: [0.42, 0.36, 0.3], style: "buzz", beard: "short", gaunt: 0.8, chin: "square", nose: "hooked", top: "overall", suit: [0.42, 0.37, 0.28], patch: [0.3, 0.25, 0.2], under: [0.42, 0.38, 0.32], dark: [0.2, 0.18, 0.18], side: -1, knees: true } };
function prisonerTalk(T, who) {
  const R = role(T, who), other = who === "booth" ? "cell" : "booth", m = T.mind, met = m["met:" + who], taught = m.taught; // prettier-ignore
  const pick = (r, n, e) => ({ R: r, N: n, E: e })[R];
  const back = [
    tailIf("tape", ["What does the horn mean: four short, one long?", "horn"]),
    tailFrom("guard", "Guard", ["Late relief. Give me the horn for it.", "horn"]),
    tailIf("mess", ["How many are in the mess?", "mess"]),
    tailIf("mess", ["Who shut that door?", "door"]),
    tailIf("tape", ["What was the boy's name?", "boy"]),
    tailIf("book", ["Show me your hands.", "hands"]),
    tailFrom("thief", "Thief", ["Go on eating. Don't mind me.", "eat"]),
    tailFrom("fallen", "Fallen house", ["On your feet when a house speaks to you.", "stand"]),
    ["What does he say about you?", "him"],
    tailIf(["metbooth", "metcell"], ["I'm not opening either of you.", "neither"]),
    ["Let me look around first.", null],
  ];
  const say = (...q) => ({ say: q, opts: back });
  return {
    start: met ? "again" : "start",
    nodes: {
      start: {
        say: who === "booth"
          ? ["Tug? You're from a tug? Thirteen days. Corporal Rusk, lane guard.", "The board is out there with you. One throw left in it. Open the booth.", "That one in cell 6 is a prisoner. He'll tell you anything."]
          : ["Hey. Hey! Over here. Corporal Rusk. I'm a guard.", "He has my coat. He took the booth and I got the cell. Funny, no?", "There's one throw left in that board. Whoever stays shut, stays shut. So think."],
        run: () => T.learn("met" + who), opts: back,
      },
      again: { say: [T.back && once(T, "againsaid" + who) ? (who === "booth" ? "You went away. We talked, him and me. What else is there to do." : "You left. We had a long talk, him and me, through the wall.") : pick("Still here. Ask.", "Did you decide?", "Is it warm out there? On the tug?")], opts: back },
      horn: taught
        ? say(pick("Late relief. And so will he say, now. I got lonely. I told him.", "Late relief.", "Late relief. He told me. ... I shouldn't say that, should I."))
        : say(...pick(["Late relief. Four short, one long.", "Some of them never got the long one long enough."], ["Four short, one long. That's dinner."], ["The horn? It's... one long. No. Does it matter? It's broken."])),
      mess: say(...pick(["Eleven.", "I could tell you how each of them took his tea."], ["Twelve. A full shift is twelve."], ["I didn't look in. You look in."])),
      door: say(...pick(["I did.", "Write that down, if you're one who writes things down."], ["Nobody. The power went, and it fell shut."], ["He did. The guard. I heard him do it, and then I heard him sit down against it."])),
      boy: say(...pick(["Pim. He lies nearest the door. He would."], ["What boy? ... There was a young one who brought the water. He never said a name."], ["Pim. He used to give me the end of the bread."])),
      hands: say(...pick(["This one? A gate came down on it. It set like that. It still holds a cup."], ["What do you want with my hands?", "It's cold. They stay where they are."], ["There. Two of them. Both straight. Happy?"])),
      eat: say(...pick(["You're a strange one. All right.", "He eats like someone with all the time in the world, elbows out.".replace(/^He/, "(He") + ")"], ["(He eats with one arm round the bowl, and looks at the door.)"], ["(He eats with one arm round the bowl. When he sees you watching, he takes the arm away.)"])),
      stand: say(...pick(["(He is up before you have finished.) ... Old habits."], ["(He laughs.) They let your sort out here as well?"], ["(He looks round to see who else is standing.)"])),
      neither: { say: [pick("That's an answer too. I gave it once, through a thicker door.", "You can't. You can't just walk off. You've got a tug!", "Oh. ... Is that allowed?")], opts: [["(Go home, and leave the board as it is.)", null, () => ((m.warned = true), hudTell("If you go home now, they both stay where they are.", 5))], ["Wait. Let me ask you something.", "again"]] },
      him: say(...pick(["That he's me? Let him. It's no great thing to be."], ["That he's the guard. He would, wouldn't he. They hang the other kind."], ["He says I'm a prisoner. Well. Look where I am."])),
    },
  };
}
// the board: one throw, or two for whoever brings a fuse or a good arm
function prisonerThrow(T, who) {
  const m = T.mind;
  if (m.throws <= 0) return void hudTell("The needle lies on zero. There is nothing left in it.");
  if (!m.sure || m.sure !== who) return ((m.sure = who), hudTell(m.throws > 1 ? "There is enough in it for both gates. Again, and this one opens." : "One throw. This gate opens, and the other locks for good. Again, if you mean it.", 5));
  m.throws--;
  m.sure = "";
  (m.out ||= []).push(who);
  sfx("switch", null, 1);
  TAILT.gates[who] && TAILT.gates[who].open(true);
  worldAfter(1.2, () => {
    T.say(who, isRusk(T, who) ? "Thank you. I'll walk ahead. I don't like people behind me, these days." : "Good. Good. You won't be sorry.", 3);
    worldAfter(2.4, () => tailAboard(who));
    if (m.out.length === 1 && !m.throws) {
      const o = who === "booth" ? "cell" : "booth";
      worldAfter(4, () => T.say(o, { R: "Go on, then. I shut a door on eleven men. I can't complain about one.", N: "You got it wrong! Do you hear? You got it wrong!", E: "Oh. ... Well. It was a nice idea." }[role(T, o)], 5)); // (they all say what a man would say who was, and one who wasn't)
    }
  });
  if (m.throws <= 0 || m.out.length === 2) T.end(m.out.length === 2 ? "both" : who);
}
addTale("prisoner", {
  hull: "lockup", ship: "Straight Edge", name: "Nobody's prisoner",
  radio: "\"This is Corporal Rusk. Don't open the...\" Then another voice: \"No, this is Corporal Rusk.\"",
  truths: { booth: {}, cell: {}, neither: {} },
  want: { rooms: [9, 13], company: ["nobody", "strippers"], decks: [1, 1] },
  beats: [
    { id: "book", room: ["side", "way", "rest"], size: [1.8, 1.3], build: L => {
      const h = L.table(0, 0.5, 1.5, 0.66);
      L.box(-0.34, h, 0.3, 0.3, h + 0.035, 0.74, [0.4, 0.26, 0.17], S0); L.box(-0.32, h + 0.035, 0.32, -0.03, h + 0.05, 0.72, [0.68, 0.62, 0.48], S0); L.box(-0.01, h + 0.035, 0.32, 0.28, h + 0.05, 0.72, [0.7, 0.64, 0.5], S0);
      for (let i = 0; i < 7; i++) L.box(-0.29, h + 0.05, 0.36 + i * 0.045, -0.13 + 0.06 * hash(i), h + 0.0515, 0.366 + i * 0.045, [0.35, 0.28, 0.22], S0), L.box(0.02, h + 0.05, 0.36 + i * 0.045, 0.16 + 0.07 * hash(i * 3), h + 0.0515, 0.366 + i * 0.045, [0.35, 0.28, 0.22], S0);
      L.stool(0.1, 1.05); L.handlamp(0.6, h, 0.34); L.pinned(-0.45, 1.5, 31); L.pinned(-0.12, 1.46, 57); L.pinned(0.5, 1.55, 12);
      L.see("book", 0, h + 0.05, 0.5, "Read the intake book", "Nine. Tall. No name given. Writes with the left. Under it a duty sheet: Rusk, corporal. Right arm set crooked, can hold a cup, can't hold a pen.");
    } },
    { id: "tape", room: ["way", "side", "hall"], after: "book", size: [1.6, 1], build: (L, T) => {
      const h = L.table(0, 0.42, 1.1, 0.5);
      L.box(-0.75, 1.2, 0.07, 0.75, 1.95, 0.1, [0.22, 0.22, 0.26], { solid: false, wear: 0.9 }); // the duty board: the shift's days in crossed fives
      L.tally(-0.62, 1.7, 40, 5, { cross: true, d: 0.1, per: 5 });
      L.box(0.2, h, 0.3, 0.34, h + 0.1, 0.5, [0.55, 0.42, 0.22], { solid: false, wear: 1 }); L.box(0.34, h + 0.02, 0.36, 0.52, h + 0.08, 0.44, [0.62, 0.48, 0.26], { solid: false, wear: 1 }); // the hand horn
      L.tape("tape", -0.25, h, 0.42, [["A boy", "high", "Four short, one long. Late relief. Four short, one long..."], ["A boy", "high", "Corporal? Is that long enough? ... It's never long enough."], ["A boy", "high", "Pim, he says, when you blow that horn, somebody has been waiting an hour for you."]]);
      L.see("fives", -0.1, 1.6, 0.12, "Look at the duty board", "The shift's days, in fives, each bundle struck through. Every guard on every ship counts like that.");
    } },
    { id: "nine", room: ["side", "way", "rest"], size: [2.2, 1.7], build: (L, T) => {
      const y = L.bunk(-0.1, 0.46, "made");
      L.box(-1, 0, 0.16, 0.7, 0.06, 0.78, [0.3, 0.28, 0.25], S0); // a bed under the bed
      L.number(0.85, 1.95, 9);
      count(L, -0.95, 1.55, 77, "N", { per: 5, s: 0.9 });
      L.cup(0.85, 0, 0.35, { over: true });
      L.see("nine", -0.1, 1.35, 0.1, "Look at the tally", "Sevens. All of them fall to the left. Nobody else counts in sevens.");
      L.see("under", 0, 0.12, 0.8, "Look under the bunk", () => (tailDone("fuse9") ? "A blanket, folded very small. Whoever had this cell slept under the bunk, never on it." : "A blanket on the floor, and in the blanket a fuse, warm from nobody. You take it."), { go: () => tailDone("fuse9") || (tailDone("fuse9", true), gearGive("fuse"), sfx("pickup", null, 0.7)) });
    } },
    { id: "mess", room: ["hall", "rest", "set", "side"], after: "tape", size: [3.6, 2.6], build: (L, T) => {
      const h = L.table(0, 1.9, 3, 0.7), all = T.is("neither") ? 12 : 11;
      for (let i = 0; i < 12; i++) L.bowl(-1.25 + (i % 6) * 0.5, h, i < 6 ? 1.72 : 2.08, { spoon: 0, food: i % 5 === 2 ? [0.3, 0.26, 0.18] : null });
      for (let i = 0; i < all; i++) L.boots(-1.62 + (i % 6) * 0.3, 0.2 + (i > 5 ? 0.36 : 0), 0, { iron: true, c: [0.2, 0.17, 0.17] });
      for (let i = 0; i < 3; i++) L.covered(0.42 + i * 0.6, 0.98, { bare: true, c: COATG });
      if (T.is("neither")) {
        L.dead("rusk", -1.45, 1.1, "sit", Math.PI / 2, { h: 1.78, fat: -0.4, skin: 13, hair: [0.36, 0.32, 0.3], style: "short", gaunt: 1, beard: "short", top: "jacket", suit: COATG, patch: [0.2, 0.2, 0.24], dark: [0.16, 0.16, 0.2], side: 1 });
        L.see("collar", -1.45, 0.7, 1.2, "Look at him", "He sits apart from the others. His badge is gone: somebody has torn it off, after. His right arm was broken once, and set crooked.");
      }
      L.see("mess", -0.8, 0.3, 0.4, "Count the boots", `${T.is("neither") ? "Twelve" : "Eleven"} pairs, heels to the wall. They took them off before they lay down. There are twelve bowls on the table.`);
      L.see("shut", 0.4, h, 1.9, "Look round", "The door of this mess has its bolt on the outside. The scratches are on the inside. Nobody ate the last meal.");
    } },
    { id: "cell", room: ["heart", "hall", "goal", "way", "side"], after: "nine", apart: "booth", who: true, size: [2.4, 2.1], build: (L, T) => {
      const w = role(T, "cell");
      L.barsOut(0.06, 1.9, -1.15); L.barsOut(0.06, 1.9, 1.15); L.bars(-1.15, -0.05, 1.9); L.gate("cell", -0.05, 1.15, 1.9);
      L.bunk(-0.1, 0.4, w === "N" ? "made" : "slept", [0.34, 0.33, 0.3], 1.75); L.number(0.95, 1.9, 6);
      L.box(-0.95, 0.4, 1.42, -0.5, 0.44, 1.8, WOOD); L.box(-0.75, 0, 1.55, -0.7, 0.4, 1.7, IRON);
      L.bowl(-0.72, 0.44, 1.6, { spoon: w === "N" ? -1 : 1, food: [0.36, 0.3, 0.2] });
      if (w === "N") L.cloth(0.1, 0, 0.42, 1.4, 0.5, 0.05);
      count(L, -0.3, 1.5, 13, w);
      L.lamp(0, 2.2, 1.2, { power: 1.4, reach: 3.5, c: AMB });
      L.see("six", -0.1, 1.55, 1.2, "Look at the marks on his wall", { R: "Thirteen strokes in crossed fives.", N: "Thirteen strokes: seven, and six. They fall to the left.", E: "Thirteen strokes, in threes, as if each time he had started again." }[w], { use: { near: 3 } });
      L.see("spoon6", -0.7, 0.5, 1.65, "Look at his bowl", w === "N" ? "The spoon lies to the left of the bowl." : "The spoon lies to the right of the bowl.", { use: { near: 2.4 } });
    } },
    { id: "booth", room: ["goal", "heart", "hall", "way"], after: "mess", who: true, size: [3, 2.4], build: (L, T) => {
      const w = role(T, "booth"), c = [0.3, 0.3, 0.35];
      // the booth: a counter with bars over it, its gate at the side
      L.box(-1.45, 0, 1.52, 0.5, 1.02, 1.62, c, { wear: 1 }); L.box(-1.45, 1.02, 1.42, 0.5, 1.06, 1.72, WOOD, { wear: 1 });
      for (let i = 0; i <= 13; i++) L.box(-1.43 + i * 0.146, 1.06, 1.56, -1.412 + i * 0.146, 2.1, 1.578, [0.45, 0.42, 0.42], { wear: 1, solid: false });
      L.box(-1.45, 2.1, 1.5, 1.45, 2.18, 1.64, c); L.barsOut(0.06, 1.6, -1.45); L.barsOut(0.06, 1.6, 1.45); L.gate("booth", 0.5, 1.45, 1.57);
      L.box(-1.2, 0.72, 0.1, -0.2, 0.76, 0.5, WOOD); L.number(-0.7, 1.8, 0);
      L.bowl(-0.3, 1.06, 1.53, { spoon: w === "N" ? 1 : -1, food: [0.36, 0.3, 0.2] }); // (he sits on the other side: his left is your right)
      count(L, -1.25, 1.35, 13, w);
      L.lamp(-0.5, 2.05, 0.8, { power: 1.6, reach: 4, c: AMB });
      L.see("spoon0", -0.3, 1.12, 1.6, "Look at his bowl", w === "N" ? "From where he sits, the spoon lies to the left." : "From where he sits, the spoon lies to the right.");
      L.see("marks0", -1, 1.4, 0.2, "Look at the marks behind him", w === "N" ? "Thirteen strokes: seven, and six. They fall to the left." : "Thirteen strokes in crossed fives.", { use: { near: 3.2 } });
      // the board stands outside it: two levers and a needle
      T.mind.throws ??= 1;
      L.box(0.62, 0, 1.75, 1.3, 1.12, 2.05, IRON, { wear: 1 }); L.box(0.6, 1.12, 1.72, 1.32, 1.16, 2.08, [0.44, 0.36, 0.28]);
      for (const [q, n] of [["booth", 0], ["cell", 6]]) {
        const a = q === "booth" ? 0.79 : 1.13;
        L.mover("lever:" + q, a, 1.16, 1.9, b => (b(-0.018, 0, -0.018, 0.018, 0.22, 0.018, [0.5, 0.5, 0.55], { wear: 1 }), b(-0.035, 0.2, -0.035, 0.035, 0.27, 0.035, [0.62, 0.24, 0.14])));
        digits((...z) => L.box(...z), n, a, 0.88, 2.054, 0.12, [0.95, 0.62, 0.26], 1);
        L.use(a, 1.3, 1.9, () => (T.ended() || (T.mind.out || []).includes(q) ? "" : q === "booth" ? "Open the booth" : "Open cell 6"), () => prisonerThrow(T, q), { near: 2 });
      }
      L.box(0.86, 0.62, 2.05, 1.06, 0.76, 2.056, [0.72, 0.66, 0.5], SOFT); L.box(0.955, 0.63, 2.056, 0.965, 0.74, 2.06, [0.6, 0.12, 0.08], { ...SOFT, turn: [0, 0, -0.9] });
      L.use(0.96, 0.7, 2.08, () => (T.ended() || T.mind.throws > 1 ? "" : gearHas("fuse") ? "Put a fuse in the board" : isFrom("tinker") ? "Coax more out of it" : isFrom("hauler") ? "Look at the hinge of cell 6" : "Look at the needle"), () => {
        if (gearHas("fuse")) (gearTake("fuse"), T.mind.throws++, sfx("spark", null, 0.8), hudTell("The needle climbs. There is enough for both gates now."));
        else if (isFrom("tinker")) (T.mind.throws++, sfx("spark", null, 0.8), hudTell("It was never empty, only asleep. Enough for both gates now."));
        else if (isFrom("hauler")) (T.mind.throws++, hudTell("One pin holds that gate, and you have lifted worse. You can do that one by hand."));
        else hudTell("One throw is left in it. Whatever you open, the other gate falls shut for good. A fuse would change that.", 5);
      }, { near: 1.7 });
    } },
  ],
  people: [
    { id: "booth", beat: "booth", who: "ruskbooth", x: -0.55, z: 1.05, may: T => !(T.mind.out || []).length || (T.mind.out || []).includes("booth"), talk: T => prisonerTalk(T, "booth"), near: 2.4 },
    { id: "cell", beat: "cell", who: "ruskcell", x: 0.35, z: 1.25, may: T => !(T.mind.out || []).length || (T.mind.out || []).includes("cell"), talk: T => prisonerTalk(T, "cell"), near: 2.4 },
  ],
  // you met them both, and went home with the board untouched: that is an answer too (being wound in is not)
  leave: (T, fell) => ((T.mind.out || []).length ? T.end(T.mind.out[0]) : !fell && T.know("metbooth") && T.know("metcell") && T.mind.warned && T.end("shut")),
  // they have had time to talk to each other: the horn tells you nothing any more
  moved: T => ((T.mind.taught = true), (T.mind.sure = "")),
  notes: [
    ["metbooth", "A man in the booth says he is Corporal Rusk, a guard."], ["metcell", "A man in cell 6 says he is Corporal Rusk, a guard."],
    ["book", "Nine writes with his left hand. Rusk's right arm was set crooked."], ["fives", "Guards count in fives, struck through."], ["nine", "Nine counts in sevens that fall to the left."],
    ["tape", "Four short, one long: late relief. The boy who learnt it was called Pim."], ["mess", "Twelve bowls in the mess. I counted the boots."], ["collar", "One of the dead has a crooked right arm and no badge."],
    ["six", "I have seen the marks in cell 6."], ["marks0", "I have seen the marks in the booth."], [T => T.know("metbooth") || T.know("metcell"), T => (T.mind.throws > 1 ? "The board has enough in it for both gates." : "The board opens one gate. The other then stays shut.")],
  ],
  ends: {
    booth: { say: "You opened the booth." }, cell: { say: "You opened cell 6." }, both: { say: "You opened both, and did not choose." }, shut: { say: "You left them both where they were." },
  },
  after: [
    // the one you let out
    { id: "r1", runs: 0, until: 3, when: e => e.end === e.truth, guest: { who: e => (e.end === "booth" ? "ruskbooth" : "ruskcell"), name: "Rusk", lines: ["I take the night watch. I don't sleep anyway.", "Your tug has no bolt on any door. I noticed that first.", "Eleven, I told you. Ask me again and it's still eleven."] }, bett: ["Your guard asked if he may sleep in the lock. Between two doors. I said it's his neck."] },
    { id: "r2", runs: 3, when: e => e.end === e.truth, letter: ["Rusk", ["I went to the lane and told them who shut the door.", "They wrote that the power failed. I said it again, slower. They thanked me for my years.", "So nobody knows but you. I put my pay in the tin under the bench."]], gift: { cells: 6 }, bett: ["He folded his blanket. Guards fold things so it hurts to look at."] },
    { id: "n1", runs: 0, when: e => ["booth", "cell"].includes(e.end) && e.end !== e.truth && !(e.truth === "neither" && e.end === "cell"), bett: ["Your corporal is gone. So are two tins, my good blanket and the little pan.", "He made the bunk, mind. Then he'd slept under it."] },
    { id: "n2", runs: 2, when: e => ["booth", "cell"].includes(e.end) && e.end !== e.truth && !(e.truth === "neither" && e.end === "cell"), letter: ["seven strokes, leaning left", ["You asked about the horn. I said dinner. I saw your face.", "You opened it all the same, or you didn't see. I'd like to know which.", "The pan is in here. So is what I made with it."]], gift: { parts: 9 } },
    { id: "e1", runs: 0, when: e => e.truth === "neither" && e.end === "cell", guest: { who: "ruskcell", name: "Eight", lines: ["I'm no guard. You knew that. Did you know that?", "I was in for a loaf. Well. For the man I hit with it.", "I do the pots. Bett says I may stay as long as there are pots."] }, bett: ["He can't guard anything, that one. But he scrubs."] },
    { id: "b1", runs: 0, when: e => e.end === "both", bett: ["Two corporals. One table. I had them sit at the ends.", "In the morning one had locked the other in the chain store. I put them both off at the low quay. Don't ask me which was which."] },
    { id: "s1", runs: 0, when: e => e.end === "shut", bett: ["The dish picks up a horn, out where that cutter is. Every six hours. Then every ten."] },
    // the one you didn't
    { id: "l1", runs: 1, until: 3, when: e => ["booth", "cell"].includes(e.end) && e.truth !== "neither" && e.end !== e.truth, radio: "Four short, one long. Four short, one long. Then nothing.", bett: ["There's a horn on the radio. Late relief, it means. I used to run with a guard ship.", "It stopped last night."] },
    { id: "l2", runs: 1, until: 3, when: e => e.end === e.truth, radio: "Somebody knocks on a pipe. Seven, and a pause. Seven.", bett: ["Knocking on the radio. In sevens. Who counts in sevens?"] },
  ],
});

// ==================================================================================================================
// 2. THE LONG QUIET. Somebody still lives here, and the pump you came for is what they breathe by. Finding, coaxing, deciding.
// Six people took a fuel rod that was meant for the upper rings and went quiet, eleven years ago. The recycler makes air for one and a bit.
// loyal: five of them walked out so that Isa could live; she slept. locked: Isa bolted the door on them. two: four walked out while Isa and Teo slept; each thinks the other did it, and hides
// ==================================================================================================================
FOLK.isa = { name: "Isa", voice: "woman", look: { h: 1.67, fat: -0.55, broad: 0.95, fem: true, build: 0, skin: 12, hair: [0.42, 0.34, 0.27], style: "long", gaunt: 0.6, chin: "pointed", nose: "straight", brow: "thick", top: "vest", suit: [0.42, 0.3, 0.2], under: [0.33, 0.38, 0.36], patch: [0.24, 0.24, 0.26], dark: [0.2, 0.19, 0.2], side: -1, scarf: [0.42, 0.24, 0.18], wraps: true, knees: true } };
FOLK.teo = { name: "Teo", voice: "old", look: { h: 1.72, fat: -0.5, broad: 0.95, skin: 3, hair: [0.52, 0.49, 0.45], style: "monk", beard: "long", gaunt: 0.7, chin: "long", nose: "broad", top: "jersey", suit: [0.28, 0.34, 0.33], patch: [0.22, 0.2, 0.2], dark: [0.2, 0.18, 0.18], side: 1, knees: true, glove: "open" } };
const isaTrust = T => (T.mind.trust || 0) + (FIGHT.stats.shots ? -1 : 1) + (T.know("whistle") ? 1 : 0);
function isaTalk(T) {
  const m = T.mind, met = m["met:isa"], teo = T.is("two") && T.know("teo"), // prettier-ignore
    ask = [
      ["Bett sent me. For the pump.", "pump"],
      tailIf("orlo", ["You took a fuel rod.", "rod"]),
      tailIf(() => T.know("boots") || T.know("dead5"), ["Where are the other five?", "five"]),
      tailIf(() => T.is("locked") && T.know("dead5") && T.know("bolt"), ["The bolt is on your side of that door.", "bolt"]),
      tailIf(() => T.is("two") && T.know("teo") && !m.teoSaid, ["Somebody lives forward. Teo.", "teo"]),
      tailIf(() => T.is("two") && T.know("letter"), ["I found Orlo's last tape. Neither of you did it.", "letter"]),
      tailFrom("hauler", "Hauler", ["That's a loader's knot in your scarf. Low quay?", "quay"]),
      tailFrom("choir", "Choir", ["How long have you kept the quiet?", "quiet"]),
      tailFrom("fallen", "Fallen house", ["I know whose seal is on that rod.", "seal"]),
      ["Come with me. There's a tug, and a bed.", "come"],
      ["I never saw you.", "secret"],
      ["I'll be back.", null],
    ],
    say = (...q) => ({ say: q, opts: ask }),
    up = (k, n = 1) => () => once(T, "up:" + k) && (m.trust = (m.trust || 0) + n);
  if (T.ended()) return { start: "x", nodes: { x: { say: [{ out: "I'm coming. I'm only looking.", together: "He walks so slowly. He always did.", secret: "Go on. Before I start to like it.", rod: "It's getting cold already. Feel.", pump: "Listen. ... No. It has stopped." }[T.ended()] || "..."], next: null } } };
  return {
    start: met ? "again" : "start",
    nodes: {
      start: { say: ["Stop there. Where I can see your hands.", "You're real. You make noise like a real one.", "Eleven years. Say something."], run: () => T.learn("isa"), opts: [["Hello.", "hello", up("hello")], ["Is anybody else here?", "alone"], ["That's my line.", "hello"]] },
      hello: say("Hello. ... It's a stupid word. I practised others.", "What did you come to take?"),
      alone: say(T.is("two") ? "Nobody. ... There's a sound in the pipe, some nights. I don't answer it." : "Nobody. I set the table for six. That's a habit, not a sickness.", "What did you come to take?"),
      again: say(isaTrust(T) > 2 ? "It's you. I kept a bit of tea." : "You again. The hands, please."),
      pump: { say: ["That one? It's turning. Do you hear it? That's my air.", "There's a worn one on the shelf in the tank room. Take that. Say it's all there was."], run: () => ((m.pump = true), T.learn("isair")), opts: ask },
      rod: { say: ["Six of us. Orlo carried it in his own arms. It was going up to somebody who already had two.", "We said: we go quiet a year, and then we bring it home. We were going to be loved for it."], run: up("rod"), opts: ask },
      five: T.is("loyal")
        ? { say: ["Out. All five. I slept. They let me sleep.", "They tied their laces. Who ties his laces for that?"], run: up("five"), opts: ask }
        : T.is("locked") ? say("They went out. One night. For me.", "... Is that a thing you check?")
        : say("Out, four of them. And the fifth is Teo. He sent them. I heard him walk about that night."),
      bolt: { say: ["Yes.", "It makes air for one and a bit. I counted it every night, and every night it was six of us.", "I waited until they were all in there. I knew who was asleep by the breathing. What would you have shut?"], opts: [["I don't know.", "bolt2", up("bolt", 2)], ["Something else.", "bolt3", up("bolt", -1)]] },
      bolt2: say("No. I don't either. I laid them straight, after. I did their boots."),
      bolt3: say("Then you've never counted breathing."),
      teo: { say: ["Forward? He's alive? ...", "He put them out. He puts half his tins on the table, did you see? He thinks that makes up for it."], run: () => ((m.teoSaid = true), T.learn("isateo")), opts: ask },
      letter: { say: ["Give me that. ... That's Orlo. That's how he breathes.", "They let us both sleep. And I've hated an old man through a wall for eleven years."], run: () => ((m.told = true), up("letter", 3)()), opts: [["Come and tell him.", "both"], ["Then come with me.", "come"]] },
      both: { say: ["He'll be deaf by now. He was half deaf then.", "Wait. I want to turn off the lamp myself."], run: () => T.end("together"), next: null },
      quay: { say: ["Number two crane. You know number two crane?", "It always pulled to the left. Oh. Oh, say something else about the quay."], run: up("quay", 2), opts: ask },
      quiet: { say: ["That's what it's called? I thought it was only being afraid.", "Say it again, the way they say it."], run: up("quiet", 1), opts: ask },
      seal: { say: ["Then you know they never missed it.", "Yours? Was it your house? ... Did you never wonder why it got colder below?"], run: up("seal", 1), opts: ask },
      get come() { return isaTrust(T) >= 3 // (asked when you ask it: what you said a moment ago counts)
        ? { say: ["If I go, the lamp goes out. It never went out. That was the whole job.", "... Is it a real bed?"], opts: [["It smells of Bett. But it's a bed.", "out"], ["You don't have to decide now.", null]] }
        : { say: ["With you? I've known you since the lock opened.", "I don't know what you'd do. Tell me something that isn't about the pump."], opts: ask }; },
      out: { say: ["Take the pump, then. I don't need it any more. That's a strange thing to say.", "I walk behind you. I'm not used to a back in front of me."], run: () => T.end("out"), next: null },
      secret: { say: ["Can you do that? Go home and say it was empty?", "They'll ask. Somebody always asks."], opts: [["It was empty. A worn pump on a shelf.", "sworn"], ["I'll think about it.", null]] },
      sworn: { say: ["Then go before I start to like it.", "Here. Tea. I grew it. It's terrible."], run: () => (gearGive("isatea"), T.end("secret")), next: null },
    },
  };
}
function teoTalk(T) {
  const m = T.mind, ask = [
    ["What happened to the others?", "others"],
    tailIf("isa", ["Isa is alive, aft.", "isa"]),
    tailIf("letter", ["I have Orlo's last tape. Listen.", "letter"]),
    ["Is there a pump here?", "pump"],
    ["Stay warm.", null],
  ]; // prettier-ignore
  return { start: m["met:teo"] ? "again" : "start", nodes: {
    start: { say: ["Hm? Speak up. I sleep on the good ear.", "You're not her. You walk like somebody with nothing to hide."], run: () => T.learn("teo"), opts: ask },
    again: { say: ["You again. Mind the bucket."], opts: ask },
    others: { say: ["She sent them out. Isa. Four grown people, and in the morning there were boots.", "I put half my food on the table. So she eats, and doesn't come looking for me."], opts: ask },
    isa: { say: ["Of course she's alive. I hear the pump. I lie here and I listen that it doesn't stop."], opts: ask },
    pump: { say: ["The good one is hers. If it stops I'd... Leave that one. There's a worn one in the tank room."], run: () => T.learn("isair"), opts: ask },
    letter: { say: ["Louder. ... Louder.", "That's Orlo. He says 'the two who sleep'. That's us. That's me and the girl.", "She was twenty-four. I should have knocked. Just once I should have knocked on that pipe."], run: () => (m.teoTold = true), opts: [["Then come and knock now.", "both", null, { need: () => T.know("isa") }], ["Get your boots on. There's a tug.", "boots2"]] },
    both: { say: ["Eleven years. What do I say? 'Good morning'?", "Yes. That'll do. Good morning."], run: () => T.end("together"), next: null },
    boots2: { say: ["Not without her. Go and tell her. She won't shoot, she never liked noise."], next: null },
  } };
}
addTale("quiet", {
  hull: "hauler", ship: "Marro Tan", name: "The long quiet",
  radio: "A man's voice, calm: \"From now on nobody answers. Whatever they say to you, nobody answers.\"",
  job: "Bett wants a coolant pump out of her. The tug's own is eating itself.",
  truths: { loyal: {}, locked: {}, two: {} },
  want: { rooms: [10, 14], company: ["nobody", "strippers", "rival"], decks: [1, 2] },
  beats: [
    { id: "lockers", room: ["way", "side", "rest"], size: [3, 1], build: (L, T) => {
      for (let i = 0; i < 6; i++) {
        const x = -1.2 + i * 0.48, mine = i === 4;
        L.box(x - 0.22, 0, 0.06, x + 0.22, 1.9, 0.08, IRON, { wear: 0.9 });
        for (const s of [-0.22, 0.2]) L.box(x + s, 0, 0.06, x + s + 0.02, 1.9, 0.5, IRON, { wear: 0.9 });
        for (const y of [0, 1.88]) L.box(x - 0.22, y, 0.06, x + 0.22, y + 0.02, 0.5, IRON, { wear: 0.9 });
        L.box(x + 0.21, 0.02, 0.5, x + 0.225, 1.88, 0.86, [0.3, 0.33, 0.33], { wear: 1 }); // its door, open
        if (T.is("loyal") || (T.is("two") && i !== 1)) mine || L.coat(x, 1.6, [[0.33, 0.24, 0.17], [0.25, 0.29, 0.3], [0.36, 0.32, 0.24], [0.27, 0.22, 0.24], [0, 0, 0], [0.24, 0.26, 0.2]][i], 0.1);
        digits((...q) => L.box(...q), i + 1, x, 1.68, 0.082, 0.1, [0.7, 0.55, 0.34], 1);
      }
      L.box(0.68, 1.3, 0.2, 0.76, 1.34, 0.3, [0.66, 0.54, 0.3], SOFT);
      L.see("lockers", -0.7, 1.4, 0.3, "Look in the lockers", T.is("locked") ? "Six lockers. Five stand empty: no coats, no boots. They had them on." : T.is("two") ? "Four coats, left hanging. Two lockers are empty: number two and number five." : "Five coats, left hanging. Nobody goes out without a coat, unless they don't mind any more.");
      L.see("whistle", 0.72, 1.35, 0.3, "Look in number five", "Things of somebody young. A ribbon, a loader's whistle, a crane ticket. You put the whistle in your pocket.", { when: () => !T.know("whistle"), go: () => (gearGive("whistle"), sfx("pickup", null, 0.6)) });
    } },
    { id: "six", room: ["rest", "hall", "side"], size: [2.6, 2], floor: true, build: (L, T) => {
      const h = L.table(0, 0, 1.9, 0.85), wet = [0.3, 0.27, 0.2];
      for (let i = 0; i < 6; i++) {
        const a = i % 3, x = -0.62 + a * 0.62, z = i < 3 ? -0.24 : 0.24, live = i === 5 || (T.is("two") && i === 0);
        L.bowl(x, h, z, { c: live ? [0.58, 0.56, 0.52] : [0.4, 0.38, 0.35], food: T.is("locked") && !live ? DUST : live ? wet : null, spoon: 1 });
        L.cup(x - 0.16, h, z, live ? { full: [0.24, 0.13, 0.06] } : {});
        L.stool(x, i < 3 ? -0.72 : 0.72, T.is("locked") && i % 2 === 1);
      }
      if (T.back) (L.stool(1.25, 0), L.bowl(0.84, h, 0, { spoon: 1 }), L.cup(0.84, h, 0.2)); // a seventh place: she has thought about you
      L.see("six", 0, h, 0, "Look at the table", T.back ? "It is set for seven now. The seventh cup is clean, and turned your way." : { loyal: "Set for six. Dust on five of them. The sixth bowl is wet.", locked: "Set for six. Five meals dried to dust in the bowls: nobody came back to finish. The sixth bowl is wet.", two: "Set for six. Two bowls are wet, at the two far corners. Each has half a tin put next to it, for somebody else." }[T.truth]);
      if (T.is("two")) (L.tins(-0.9, h, -0.05, 1), L.tins(0.8, h, 0.05, 1));
    } },
    { id: "orlo", room: ["side", "way", "rest"], after: "lockers", size: [1.6, 1], build: L => {
      L.chest(0.35, 0.36, 0.7, 0.42, 0.42); L.box(-0.6, 0, 0.12, -0.2, 0.5, 0.5, IRON, { wear: 1 }); L.box(-0.55, 0.5, 0.16, -0.25, 0.52, 0.46, [0.75, 0.6, 0.25], { solid: false, kind: "hazard" });
      L.see("cradle", -0.4, 0.5, 0.35, "Look at the empty case", "A case for a fuel rod, lined with lead. The seal on it is from the upper rings. It has been cut open with a kitchen knife.");
      L.tape("orlo", 0.35, 0.42, 0.36, [["Orlo", "deep", "This was for somebody's second bath. I looked it up. A bath."], ["Orlo", "deep", "One of these keeps the low quay warm for a year. So we have it now, and nobody has it."], ["Orlo", "deep", "We go quiet. A year, no more. Then we bring it down to them."]]);
    } },
    { id: "sum", room: ["side", "way", "hall"], after: "orlo", size: [1.8, 1], build: (L, T) => {
      L.box(-0.7, 0, 0.08, 0.7, 1.5, 0.5, [0.28, 0.32, 0.33], { wear: 1 }); for (let i = 0; i < 6; i++) L.box(-0.55 + i * 0.2, 0.9, 0.5, -0.43 + i * 0.2, 1.3, 0.53, i === 5 ? [0.3, 0.45, 0.35] : [0.13, 0.12, 0.13], { solid: false, glow: i === 5 ? 0.05 : undefined, lampless: true });
      L.tally(-0.6, 1.62, 6, 6, { d: 0.09 });
      L.see("sum", 0, 1.1, 0.55, "Look at the recycler", "Six filters, one for each of them. Five are black. It makes air for one now, and a bit.");
      L.tape("teosum", 0.45, 1.5, 0.28, [["Teo", "old", "I did the sum again. It's still the same sum."], ["Teo", "old", "One and a bit. Six of us. I haven't told the girl."], ["Isa", "woman", "Teo? Who are you talking to?"]]);
    } },
    { id: "boots", room: ["side", "way", "hall"], after: "sum", size: [2.2, 1], build: (L, T) => {
      const n = T.is("loyal") ? 5 : T.is("two") ? 4 : 0;
      L.box(-0.55, 0, 0.07, 0.55, 2.05, 0.13, [0.42, 0.3, 0.2], { wear: 1 }); L.box(-0.42, 0.14, 0.13, 0.42, 1.92, 0.16, [0.36, 0.26, 0.2], { wear: 1 }); disc((x0, y0, z0, x1, y1, z1, c, o) => L.box(x0, z0 + 1.1, 0.16 + y0, x1, z1 + 1.1, 0.16 + y1, c, o), 0, 0, 0.2, 0, 0.04, [0.6, 0.5, 0.3], TAIL_PLAIN);
      for (let i = 0; i < n; i++) L.boots(-0.95 + i * 0.32 + (i > 1 ? 0.3 : 0), 0.62, 0, { tied: true, c: [[0.3, 0.2, 0.14], [0.22, 0.2, 0.2], [0.34, 0.25, 0.15], [0.26, 0.17, 0.13], [0.2, 0.2, 0.24]][i] });
      if (n) {
        L.see("boots", 0.2, 0.2, 0.62, "Look at the boots", `${n === 5 ? "Five" : "Four"} pairs before the outer hatch, side by side, laces tied in bows. Nobody put them there in a hurry. Nobody came back for them.`);
        L.tape("letter", 0.8, 0, 0.35, T.is("two")
          ? [["Orlo", "deep", "We drew no lots. We just looked at each other. It wasn't even a long talk."], ["Orlo", "deep", "There are two who sleep, the old one and the girl. It's enough for two if they breathe small. Let them sleep."], ["Orlo", "deep", "Don't sit by the door and wait. That's all. ... Tie your laces, Bas."]]
          : [["Orlo", "deep", "She's asleep. Good. Nobody wakes her."], ["Orlo", "deep", "Isa, when you hear this: it isn't for the rod. The rod is only a rod."], ["Orlo", "deep", "Don't sit by the door and wait. ... Tie your laces, Bas."]], { label: "Play the recorder in the last boot" });
      } else L.see("nohatch", 0, 1.1, 0.2, "Look at the outer hatch", "The dust on the wheel is as old as the ship. Nobody went out here. Not one of them.");
    } },
    { id: "bolt", room: ["hall", "side", "way", "set"], after: "sum", size: [3.2, 2.2], build: (L, T) => {
      if (T.is("locked")) {
        for (let i = 0; i < 4; i++) L.covered(-1.3 + i * 0.62, 1.02, { c: [[0.33, 0.24, 0.17], [0.25, 0.29, 0.3], [0.36, 0.32, 0.24], [0.27, 0.22, 0.24]][i] });
        L.dead("bas", 1.25, 0.32, "sit", Math.PI / 2, 2);
        for (let i = 0; i < 9; i++) L.box(1.1 + 0.4 * hash(i), 0.9 + 0.5 * hash(i * 3), 0.075, 1.12 + 0.4 * hash(i), 1.05 + 0.5 * hash(i * 3), 0.079, [0.66, 0.64, 0.6], { ...SOFT, rim: 0, turn: [0, 0, hash(i * 7) - 0.5] });
        L.see("dead5", -0.4, 0.3, 1, "Look at them", "Five. Four lie straight under their coats, and somebody has tied their laces since. The fifth sits where the door was, with a wrench.");
        L.see("bolt", 1.25, 1.2, 0.1, "Look at the scratches", "They hit this door for a long time. It is bolted, and the bolt is on the other side. The aft side.");
      } else {
        L.bunk(-0.5, 0.46, "made"); L.box(0.7, 0, 0.1, 1.4, 0.8, 0.5, IRON, { wear: 1 });
        L.see("bolt", 0.2, 1, 0.3, "Look round", "Swept. Eleven years, and somebody still sweeps a room nobody sleeps in.");
      }
    } },
    { id: "fore", room: ["side", "way", "rest"], who: true, size: [2.4, 1.6], build: (L, T) => {
      L.bunk(-0.2, 0.46, T.is("two") ? "slept" : "bare", [0.3, 0.33, 0.28]);
      if (T.is("two")) { L.handlamp(0.95, 0, 0.3); L.tins(0.75, 0, 0.65, 3); L.box(-1.15, 1.2, 0.08, 1.15, 1.28, 0.16, [0.42, 0.34, 0.26], TAIL_PLAIN); L.see("pipe", 0.6, 1.24, 0.15, "Look at the pipe", "The paint is worn off in one spot, at the height of a man's ear."); }
      else L.see("den", -0.2, 0.5, 0.5, "Look at the bunk", "Bare, and the blanket gone. Somebody took it aft with them, long ago.");
    } },
    { id: "tank", room: ["side", "way"], size: [1.8, 0.9], build: (L, T) => {
      for (const y of [0.45, 1.0, 1.55]) L.box(-0.8, y, 0.08, 0.8, y + 0.03, 0.5, IRON, { wear: 1 }); for (const x of [-0.8, 0.77]) L.box(x, 0, 0.08, x + 0.03, 1.6, 0.5, IRON);
      L.tins(-0.6, 0.48, 0.28, 3, [0.3, 0.36, 0.3]); L.coil(0.45, 1.58, 0.28);
      const m = L.mover("oldpump", 0.1, 1.03, 0.28, b => PUMP(b, 1)); m.hidden = !!tailDone("oldpump");
      L.use(0.1, 1.15, 0.3, () => (tailDone("oldpump") ? "" : "Take the worn pump"), () => (tailDone("oldpump", true), (m.hidden = true), gearGive("oldpump"), sfx("pickup", null, 0.8), T.learn("oldpump"), hudTell("Its bearing is nearly gone. It would run a year, if you were kind to it." + (isFrom("tinker") ? " You could make that five." : ""))));
      if (T.back) L.tape("back", -0.3, 1.03, 0.3, [["Isa", "woman", "The pump is on the shelf. The old one. Take it. Please don't look for me."], ["Isa", "woman", "... The cup was for you, though. If you want."]]);
    } },
    { id: "rod", room: ["goal", "heart"], after: "bolt", who: true, size: [3.4, 2.4], build: (L, T) => {
      const h = 0.55;
      // the rod in its cradle: the only warm thing on the ship
      L.box(-1.5, 0, 0.1, -0.7, h, 0.6, IRON, { wear: 1 }); for (const x of [-1.45, -0.8]) L.box(x, h, 0.2, x + 0.06, h + 0.25, 0.5, [0.45, 0.36, 0.26], TAIL_PLAIN);
      const rod = L.mover("rod", -1.1, h + 0.16, 0.35, b => (b(-0.42, -0.045, -0.045, 0.42, 0.045, 0.045, [0.3, 0.75, 0.68], { glow: 0.35 }), [-0.46, 0.38].forEach(x => b(x, -0.06, -0.06, x + 0.08, 0.06, 0.06, [0.5, 0.42, 0.3])))),
        light = L.lamp(-1.1, 1.0, 0.75, { c: [0.45, 1, 0.86], power: 2.4, reach: 5 });
      // the pump, turning, and the pipe to her bed
      const pump = L.mover("pump", 0.1, h, 0.35, b => PUMP(b, 0)); L.box(-0.3, 0, 0.1, 0.5, h, 0.6, IRON, { wear: 1 }); L.box(0.4, 0.66, 0.2, 1.5, 0.72, 0.26, [0.44, 0.34, 0.24], TAIL_PLAIN);
      L.bunk(0.75, 1.35, "slept", [0.42, 0.24, 0.18], 1.7); for (let i = 0; i < 4; i++) L.sprout(0.7 + i * 0.2, 0.72, 0.24, 0.7 + 0.15 * i);
      L.box(0.55, 0.7, 0.12, 1.5, 0.72, 0.36, WOOD, TAIL_PLAIN); L.coat(1.55, 1.75, [0.33, 0.24, 0.17]);
      rod.hidden = !!tailDone("rod"); pump.hidden = !!tailDone("pump"); if (rod.hidden) light.on = 0;
      let hum = 0; const at = L.at(0.1, h + 0.2, 0.35);
      L.K.tick(dt => { if (!pump.hidden && (hum -= dt) < 0) ((hum = 1.6), sfx("hum", at, 0.35)); });
      const cold = () => ((rod.hidden = true), (light.on = 0), light.power !== undefined && (light.power = 0), sfx("lightsOut", null, 0.8));
      L.use(-1.1, h + 0.2, 0.5, () => (rod.hidden ? "" : T.ended() ? "Take the rod" : "Take the fuel rod"), () => {
        if (!T.ended() && !T.mind.sureRod) { T.mind.sureRod = true; T.say("isa", "No. No, no. It's cold without it in an hour. You don't know that cold.", 4); return hudTell("It keeps this room alive. Without it, nobody can stay here. Again, if you mean it.", 5); }
        tailDone("rod", true); cold(); gearGive("rod");
        if (!T.ended()) (T.end("rod"), worldAfter(1.4, () => T.say("isa", "Then I'm coming. Not with you. Behind you, until there's a door that isn't yours.", 5)), worldAfter(6, () => tailAboard("isa")));
        else hudTell("She looks at it, and at you, and says nothing.");
      });
      L.use(0.1, h + 0.25, 0.5, () => (pump.hidden ? "" : ["out", "together", "rod"].includes(T.ended()) ? "Take the pump" : T.ended() ? "" : "Take the good pump"), () => {
        if (!T.ended() && !T.mind.surePump) { T.mind.surePump = true; T.learn("isair"); return hudTell("It is running. The pipe from it goes to one bed. Take it, and whoever sleeps there has the air in this room and no more. Again, if you mean it.", 6); }
        tailDone("pump", true); pump.hidden = true; gearGive("pump"); sfx("liftStop", null, 0.7);
        if (!T.ended()) (T.end("pump"), worldAfter(1.2, () => T.say("isa", T.know("isa") ? "I'll sit down, I think. You use less sitting down." : "Who is... oh. Oh, no.", 5)));
      });
    } },
  ],
  people: [
    { id: "isa", beat: "rod", who: "isa", x: 0.15, z: 1.7, face: Math.PI / 2, talk: isaTalk },
    { id: "teo", beat: "fore", who: "teo", when: T => T.is("two"), seat: [-0.3, 0.62, 0.52, Math.PI / 2], talk: teoTalk },
  ],
  // she hears you long before you see her: the hum stops, a light goes out ahead of you, and once, a whistle from a pocket is answered
  tick: (dt, T) => {
    const p = T.who("isa");
    if (!p || p.hidden) return;
    const d = len2(p.x - BODY.x, p.z - BODY.z);
    if (d < 11 && d > 5 && once(T, "heard")) (sfx("locker", [p.x, 1, p.z], 0.5), worldAfter(1.1, () => sfx("switch", [p.x, 1, p.z], 0.6)), worldAfter(2, () => hudTell("Something ahead of you stopped, the moment you moved.")));
    if (T.mind.follow === undefined && ["out", "together"].includes(T.ended())) ((T.mind.follow = 1), worldAfter(2.5, () => (tailAboard("isa"), T.is("two") && T.ended() === "together" && tailAboard("teo", 0.8))));
  },
  moved: T => (T.mind.trust = (T.mind.trust || 0) + 1),
  notes: [
    [T => true, "Bett needs a coolant pump."], ["orlo", "The crew took a fuel rod that was meant for the upper rings, and went quiet."], ["sum", "The recycler makes air for one and a bit. There were six of them."],
    ["six", T => (T.is("two") ? "Two of the six bowls are still used." : "One of the six bowls is still used.")], ["boots", "Boots before the outer hatch, laces tied."], ["dead5", "Five lie in a bolted room."], ["bolt", T => (T.is("locked") ? "It was bolted from the aft side." : "Somebody still sweeps an empty room.")],
    ["isa", "Isa lives aft, alone, by the rod's heat."], ["teo", "Teo lives forward. He thinks Isa sent the others out."], ["isateo", "Isa thinks Teo did."], ["letter", "Orlo's tape: they went by themselves."], ["isair", "The good pump is what she breathes by. There is a worn one in the tank room."],
  ],
  ends: {
    out: { say: "Isa left the ship with you." }, together: { say: "Isa and Teo said good morning, and left together." }, secret: { say: "You said there was nobody." }, rod: { say: "You took the rod, and the warmth." }, pump: { say: "You took the pump that was running." },
  },
  after: [
    { id: "o1", runs: 0, until: 3, when: e => e.end === "out", guest: { who: "isa", lines: e => [e.truth === "locked" ? "May the door stay open? Any door. I don't mind the draught." : "It's so loud here. It's lovely. Don't stop.", "I counted. Bett breathes eleven times a minute.", "I set the table again. Sorry. I put the four away."] }, bett: ["Your Isa talks to my pump. My pump runs better. I'm not going to think about it."] },
    { id: "o2", runs: 3, when: e => ["out", "together"].includes(e.end), letter: ["Isa", ["I have a room on the low quay. Number two crane still pulls to the left.", "I told them where the rod went. They didn't love me for it. One woman gave me soup.", "I sleep with the lamp off now. Most nights. Come and be loud."]], gift: { cells: 4 } },
    { id: "t1", runs: 0, until: 3, when: e => e.end === "together", guest: [{ who: "teo", lines: ["Speak up.", "She tells me about each year, one by one. We're at the fourth.", "Good morning, I said. She hit me. Then she held on to my sleeve."] }, { who: "isa", lines: ["He snores. I heard it for eleven years and thought it was the hull.", "We're at the fourth year."] }], bett: ["Two of them. They don't stop. I've not had so much talk on this tug since I was married."] },
    { id: "t2", runs: 1, until: 3, when: e => e.end === "out" && e.truth === "two", radio: "Knocking on a pipe. Three slow knocks. It waits, and knocks again.", bett: ["There's a knock on the dish, out by your Marro Tan. Three, and a wait. I thought you said she was alone."] },
    { id: "s1", runs: 0, when: e => e.end === "secret", bett: ["Empty, was she. Hm. A worn pump on a shelf.", "You've got tea on your breath. I don't have tea."] },
    { id: "s2", runs: 2, when: e => e.end === "secret", letter: ["no name", ["The lamp is still on. I thought you might want to know that, some nights.", "Somebody came and knocked. I kept quiet. I'm good at that.", "There's a box in the lock. I had no use for it, and you have a tug."]], gift: { parts: 10 } },
    { id: "p1", runs: 0, when: e => e.end === "pump", bett: ["Listen to that. That's a pump that's been looked after. Every day, I'd say.", "... Who by?"] },
    { id: "p2", runs: 1, until: 4, when: e => e.end === "pump", radio: "A woman, slowly: \"... twenty-one. Twenty-two. Twenty-three.\" Then a long gap.", bett: ["I put the old pump back in. Don't ask me why. It sounded wrong, the good one."] },
    { id: "r1", runs: 0, when: e => e.end === "rod", bett: ["Do you know what that is? That's a street, that. That's a whole cold street in a tube.", "Not on my table. Put it in the drive, and shut the lid, and don't tell me its story."] },
    { id: "r2", runs: 2, when: e => e.end === "rod", letter: ["Isa", ["The door that wasn't yours was on the low quay. It's cold here this year.", "They ask me where it is. I say a tug has it. I didn't say which.", "I didn't say it for you."]], bett: ["Two men at the lock yesterday, asking after a rod. Polite. I don't like polite."], fact: ["tail.rodhunt", true] },
  ],
});
// a coolant pump the size of a loaf: a drum, a foot, two mouths. worn: with a rusty bearing
function PUMP(b, worn) {
  const c = worn ? [0.4, 0.28, 0.2] : [0.34, 0.42, 0.42];
  b(-0.14, 0, -0.1, 0.14, 0.03, 0.1, [0.25, 0.25, 0.29]); b(-0.1, 0.03, -0.08, 0.1, 0.2, 0.08, c); b(-0.08, 0.05, -0.1, 0.08, 0.18, 0.1, c); b(0.1, 0.08, -0.04, 0.17, 0.15, 0.04, [0.58, 0.46, 0.26]); b(-0.03, 0.2, -0.035, 0.03, 0.27, 0.035, [0.58, 0.46, 0.26]); if (worn) b(-0.102, 0.06, -0.05, -0.1, 0.16, 0.06, [0.5, 0.2, 0.1]);
}
const asThing = (id, d, f, size = 1) => addThing(id, { kind: "find", worth: 0, grip: ["palm"], make: m => f((x0, y0, z0, x1, y1, z1, c, o) => m.box(x0 * size, y0 * size, z0 * size, x1 * size, y1 * size, z1 * size, c, o)), ...d });
asThing("pump", { name: "Coolant pump", say: "It was still turning when you took hold of it.", worth: 9, bulk: 3 }, b => PUMP(b, 0));
asThing("oldpump", { name: "Worn pump", say: "Its bearing is nearly gone. It will do, for a while.", worth: 4, bulk: 3 }, b => PUMP(b, 1));
asThing("rod", { name: "Fuel rod", say: "Warm through the glove. It was meant for somebody's second bath.", worth: 24, bulk: 4 }, b => (b(-0.2, 0, -0.03, 0.2, 0.06, 0.03, [0.3, 0.75, 0.68], { glow: 0.3 }), b(-0.24, -0.0, -0.04, -0.18, 0.08, 0.04, [0.5, 0.42, 0.3]), b(0.18, -0.0, -0.04, 0.24, 0.08, 0.04, [0.5, 0.42, 0.3])));
asThing("whistle", { name: "Loader's whistle", say: "Two notes: stop, and mind your head. From locker five of the Marro Tan.", worth: 1 }, b => (b(-0.03, 0, -0.012, 0.03, 0.022, 0.012, [0.66, 0.54, 0.3]), b(-0.045, 0.004, -0.008, -0.03, 0.016, 0.008, [0.6, 0.5, 0.3])));
asThing("isatea", { name: "Isa's tea", say: "Grown by the light of a fuel rod. She said it was terrible. It is.", worth: 1, kind: "food", use: [{ say: "Drink it", how: "mouth", go: () => gearEat(2, "Terrible. You drink all of it."), sound: "cloth" }] }, b => (b(-0.03, 0, -0.03, 0.03, 0.08, 0.03, [0.42, 0.36, 0.26], { kind: "cloth" }), b(-0.032, 0.05, -0.032, 0.032, 0.06, 0.032, [0.42, 0.24, 0.18], { kind: "cloth" })));
// ==================================================================================================================
// 3. SIX HUNDRED TURNS. Work with your hands: a man turns a wheel and cannot stop to talk, so whoever wants to know something takes the other handle.
// When the feed was cut the crew of the Dray made their own power. One berth had to stay warm: Hedda's, nine years old, with bad lungs. That is thirty-one years ago.
// grown: she got well, she is forty, and lets him turn because it is what keeps him. knows: she died in the second winter, and he knows. blind: she left with the others, and he has never read her note
// ==================================================================================================================
FOLK.orm = { name: "Orm", voice: "old", look: { h: 1.77, fat: -0.2, broad: 1.14, build: 2, skin: 3, hair: [0.66, 0.64, 0.6], style: "monk", beard: "long", old: true, gaunt: 0.5, chin: "square", nose: "broad", brow: "thick", top: "vest", suit: [0.33, 0.24, 0.17], under: [0.46, 0.42, 0.34], patch: [0.22, 0.2, 0.2], dark: [0.19, 0.17, 0.17], side: 1, pushed: true, wraps: true, knees: true } };
FOLK.hedda = { name: "Hedda", voice: "woman", look: { h: 1.68, fat: -0.1, broad: 0.97, fem: true, build: 1, skin: 3, hair: [0.42, 0.28, 0.17], style: "bun", chin: "square", nose: "broad", brow: "thick", top: "jersey", suit: [0.44, 0.31, 0.2], patch: [0.28, 0.33, 0.32], dark: [0.2, 0.18, 0.18], side: -1, scarf: [0.3, 0.38, 0.38], knees: true } };
const TURNS = 6; // so many bouts of a hundred make a shift
function ormTalk(T) {
  const m = T.mind, n = m.turns || 0, ask = [
    tailIf(() => n >= 1, ["Who is it for?", "who"]),
    tailIf(() => n >= 1 && T.know("pegs"), ["Twelve pegs on the board.", "pegs"]),
    tailIf(() => n >= 2, ["When did you last sleep?", "sleep"]),
    tailIf(() => n >= 2 && T.know("post"), ["I saw the marks on the door post.", "post"]),
    tailIf(() => T.is("blind") && T.know("note"), ["There's a note from her. Listen to it.", "note"]),
    tailIf(() => T.is("grown") && T.know("hedda"), ["I've met Hedda. She's forty, Orm.", "grown"]),
    tailIf(() => T.is("knows") && T.know("berth"), ["The berth is empty.", "empty"]),
    tailFrom("hauler", "Hauler", ["You're lifting with your back. Use your legs, old man.", "legs"]),
    tailFrom("tinker", "Tinker", ["This bearing is dry. Give me one minute.", "oil"]),
    ["Come away with me. There's a tug.", "come"],
    [n ? "I'll take a turn." : "(Take the other handle.)", null, () => ormTurn(T)],
    ["I'll walk around a bit.", null],
  ], say = (...q) => ({ say: q, opts: ask }); // prettier-ignore
  if (T.ended()) return { start: "x", nodes: { x: { say: [{ told: T.is("knows") ? "Go on. I'll turn it down slowly. You don't just drop a thing." : "I don't know what to do with my hands.", knock: "She's taller than me. Did you see that? She's taller than me.", turn: "(He sleeps with his mouth open, one hand closed round nothing.)", cut: "It was four hundred and twelve. I was at four hundred and twelve." }[T.ended()]], next: null } } }; // prettier-ignore
  return { start: m["met:orm"] ? "b" : "a", nodes: {
    a: { say: ["Two hundred and nine. Two hundred and ten. Can't stop. If you want to talk, there's another handle.", "Two hundred and eleven."], run: () => T.learn("orm"), opts: ask },
    b: { say: [T.back && once(T, "backsaid") ? "You came back. I lost the count when you went. I started again at one." : n > 3 ? "Three hundred. You've a good arm. Go on, ask." : "Two hundred and forty. What?"], opts: ask },
    who: { say: ["The berth. My girl's in there. Hedda. Her lungs don't take the cold.", "Six hundred turns a shift keeps it at eighteen degrees. Five hundred, and it's twelve. We tried five hundred once."], run: () => T.learn("why"), opts: ask },
    pegs: { say: ["Twelve of us. We took it in shifts. Then ten. Then they started looking at the boat.", T.is("blind") ? "They went one night. I heard them go. I had two hundred still to do." : "I told them to go. You can't ask that of a man, for a child that isn't his."], opts: ask },
    sleep: { say: ["I sleep between. Eleven minutes, and it's still warm. Twelve, and it isn't.", "I dream I'm turning it. So that's no rest."], opts: ask },
    post: T.is("grown")
      ? { say: ["She stood there every birthday. Up to... well. She's a long child.", "I haven't been over there for a while. I hear her walk about. That's enough for me."], opts: ask }
      : T.is("knows") ? { say: ["Then you saw where they stop.", "Three hundred and one. Three hundred and two."], run: () => T.learn("stops"), opts: ask }
      : { say: ["She's in a mood with me. She doesn't say good night. She's twelve, they're like that at twelve.", "I put her bowl at the door. It's only a mood."], run: () => T.learn("mood"), opts: ask },
    note: { say: ["What note? She doesn't... give me that. No. You hold it. I can't let go."], opts: [["(Play it, next to his ear.)", "note2"], ["Another time.", "b"]] },
    note2: { say: ["(It is short. The wheel goes on by itself for a while, slower, and then it doesn't.)", "She knocked. I said, in an hour. I remember that. I remember saying it."], run: () => T.end("told"), opts: [["She asked you to come.", "note3"], ["You kept it warm.", "note4"]] },
    note3: { say: ["Thirty-one years late. She'll say something about that.", "Which way is your boat?"], next: null },
    note4: { say: ["For whom? ... Don't say it nicely.", "Which way is your boat?"], next: null },
    grown: { say: ["She's nine.", "She's... I put a mark on the post on her birthday. I had to reach up for it. I thought, that's funny."], opts: [["She's well. She's been well for years.", "grown2"], ["Go and see for yourself. I'll hold the wheel.", "grown2"]] },
    grown2: { say: ["Then who is it for?", "(He takes one hand off. He looks at it. Then he takes off the other.)"], run: () => (T.end("told"), ormGoes(T)), next: null },
    empty: { say: ["Yes.", "Did you think I didn't know? I carried her out of it myself. It was the second winter."], opts: [["Then why do you turn it?", "empty2"], ["I'm sorry.", "empty2"]] },
    empty2: { say: ["Because at the end of it I'd have to do something else.", "Say it once more. Nobody's said it out loud. I think it wants saying out loud."], opts: [["She's dead, Orm.", "empty3"], ["No. Turn. I'll do the next hundred with you.", null, () => ormTurn(T)]] },
    empty3: { say: ["Yes. ... Five hundred and ninety-eight. Five hundred and ninety-nine.", "I'll finish this one. You go and put your tug warm."], run: () => T.end("told"), next: null },
    legs: { say: ["Ha! Thirty-one years, and now somebody tells me.", "... That's better. Damn you, that's a lot better."], run: () => once(T, "legs") && (m.turns = n + 1), opts: ask },
    oil: { say: ["It's always squeaked. I sing to it."], opts: [["Now it doesn't.", "oil2"]] },
    oil2: { say: ["Listen to that. You can hear the ship. I don't know that I like it."], run: () => once(T, "oiled") && (m.turns = n + 1), opts: ask },
    come: { say: ["And who turns it?", n >= 2 ? "You're kind. You've got a good arm. But who turns it?" : "Take the handle, or let me count."], opts: ask },
  } }; // prettier-ignore
}
// a hundred turns: your hands on the wood, he talks, and it gets warm somewhere
function ormTurn(T) {
  const m = T.mind, W = TAILT.wheel; // prettier-ignore
  if (!W || W.busy || T.ended()) return;
  const [x, , z] = W.stand;
  bodyPlace(x, z, Math.atan2(W.at[2] - z, W.at[0] - x));
  W.busy = true;
  W.t = 0;
  hudTell(m.turns ? "You turn." : "You take the other handle. It is warm from him, and heavier than it looked.", 3);
  tailBusy(9, W.at, 7, () => {
    W.busy = false;
    m.turns = (m.turns || 0) + 1;
    T.learn("turned");
    if (m.turns >= TURNS) return ormSleeps(T);
    T.say("orm", ["That's a hundred. You don't talk while you do it. That's good.", "Two hundred. My mother had arms like yours.", "Another one. I can feel my fingers. I don't like it.", "You breathe on the pull. Breathe on the push.", "One more like that, and I'd fall asleep standing up."][Math.min(4, m.turns - 1)], 4);
  }, { every: 0.75, sound: "tailTurn" in SFX ? "tailTurn" : "rattle" });
}
// six bouts in a row make a whole shift, and he has slept through it
function ormSleeps(T) {
  T.end("turn");
  T.say("orm", "Six hundred. You... that's a shift. You did a shift. I'll only sit. I'll only sit for", 4.5);
  const p = T.who("orm"), W = TAILT.wheel; // prettier-ignore
  worldAfter(4.6, () => { if (!p) return; personSit(p, { x: W.sit[0], z: W.sit[2], h: 0.42, yaw: W.sitYaw }); Object.assign(p, { dropWant: 0.8, leanWant: 0.3, shut: true }); hudTell("He is asleep. It is warm where it should be warm. It will be, for eleven minutes.", 5); }); // prettier-ignore
}
function ormGoes(T) {
  worldAfter(2.5, () => { const b = TAILT.at.berth, q = b && b.at(0.2, 0, 1.5); if (q && b.K.W === TAIL.W) tailWalk("orm", q[0], q[2], 0.8, () => { T.say("orm", "Hedda?", 2); worldAfter(2.2, () => T.say("hedda", "Hello, Da. Sit down. I've made tea. I've made it every day.", 5)); worldAfter(9, () => (tailAboard("hedda"), tailAboard("orm", 0.8))); }); }); // prettier-ignore
}
function heddaTalk(T) {
  const m = T.mind, ask = [
    ["He's turning that wheel for you.", "wheel"],
    ["Why don't you tell him?", "why"],
    tailIf("post", ["The marks go up to your chin.", "post"]),
    tailIf(() => (m.turns || 0) >= 3, ["I've turned it with him. It's killing him.", "kill"]),
    tailFrom("fallen", "Fallen house", ["I know what it is to be kept warm by other people's arms.", "house"]),
    tailFrom("choir", "Choir", ["Some people pray like that. With a wheel.", "pray"]),
    ["Come with me. Now. Tell him yourself.", "come"],
    ["I'll say nothing.", null],
  ]; // prettier-ignore
  if (T.ended()) return { start: "x", nodes: { x: { say: [T.ended() === "cut" ? "It's gone quiet. Is he... did he fall? Tell me he didn't fall." : "It's so quiet. I keep waiting for it."], next: null } } };
  return { start: m["met:hedda"] ? "b" : "a", nodes: {
    a: { say: ["Close the door, you're letting it... oh.", "You're not from here. Nobody's from here. Sit down. Did he see you?"], run: () => T.learn("hedda"), opts: ask },
    b: { say: ["Is he still at it? No, I can hear that he is."], opts: ask },
    wheel: { say: ["I know. I'm warm. I've been warm for thirty-one years.", "My lungs were good again before I was twelve."], opts: ask },
    why: { say: ["I tried. When I was fifteen. I went and stood in front of him. He looked at me, and he said: tell Hedda I'm nearly done.", "And I thought: if he stops, what's left of him? So I put his bread by the wheel at night. That's what we do. He turns, and I bake."], run: () => T.learn("bread"), opts: ask },
    post: { say: ["He comes on my birthday. He puts the mark with his eyes shut, I think. He says: good girl."], opts: ask },
    kill: { say: ["You turned it? ... Nobody's turned it but him since I was ten.", "Then he's had somebody next to him. Did he talk? Does he still talk?"], run: () => (m.moved = true), opts: ask },
    house: { say: ["Then you know. You can't give it back, and you can't put it down."], run: () => (m.moved = true), opts: ask },
    pray: { say: ["Maybe. But I'm not God. I'm a woman of forty who wants to go outside."], run: () => (m.moved = true), opts: ask },
    come: m.moved || T.know("bread")
      ? { say: ["He'll say I'm nine.", "All right. If he says I'm nine, then I'm nine, and he can carry me."], run: () => { T.end("knock"); heddaGoes(T); }, next: null }
      : { say: ["I tried that. You don't know what you're asking.", "Go and stand next to him first."], opts: ask },
  } }; // prettier-ignore
}
function heddaGoes(T) {
  const W = TAILT.wheel;
  worldAfter(1.5, () => {
    if (!W || W.W !== TAIL.W || !tailWalk("hedda", W.stand[0], W.stand[2], 1, meet)) worldAfter(4, meet);
    function meet() {
      if (!once(T, "metat")) return;
      T.say("hedda", "Da. It's me. Let go of it.", 3);
      worldAfter(3.4, () => T.say("orm", "In an hour, I... No. No. Now. I'm here now.", 4));
      worldAfter(8, () => (tailAboard("hedda"), tailAboard("orm", 0.8)));
    }
  });
}
addTale("sixhundred", {
  hull: "crank", ship: "Dray", name: "Six hundred turns",
  radio: "No voice. A creak, and a creak, and a creak. As regular as breathing.",
  radioBack: "The same creak. A bit slower than it was.",
  job: "Something in there still turns. Bett wants to know what.",
  truths: { grown: {}, knows: {}, blind: {} },
  want: { rooms: [9, 13], company: ["nobody", "nobody", "strippers"], decks: [1, 1] },
  beats: [
    { id: "pegs", room: ["way", "side", "hall"], size: [1.6, 0.9], build: (L, T) => {
      L.box(-0.75, 0.95, 0.07, 0.75, 1.85, 0.1, WOOD, { wear: 0.9, solid: false });
      L.box(-0.005, 0.98, 0.1, 0.005, 1.82, 0.105, [0.6, 0.5, 0.34], SOFT);
      for (let i = 0; i < 12; i++) { const home = i === 0, x = home ? -0.4 : 0.14 + (i % 4) * 0.15, y = home ? 1.62 : 1.66 - Math.floor(i / 4) * 0.24; L.box(x - 0.012, y, 0.1, x + 0.012, y + 0.024, 0.16, [0.6, 0.46, 0.28], TAIL_PLAIN); L.box(x - 0.045, y - 0.13, 0.105, x + 0.045, y - 0.01, 0.115, [0.56, 0.4, 0.22], { solid: false, wear: 1 }); digits((...q) => L.box(...q), i + 1, x, y - 0.1, 0.116, 0.06, [0.14, 0.1, 0.08], 1); }
      const y = 1.24, x = T.is("blind") ? 0.59 : -0.4; // the small peg, for a child
      if (T.is("knows")) (L.box(-0.412, y, 0.1, -0.388, y + 0.024, 0.16, [0.6, 0.46, 0.28], TAIL_PLAIN), L.box(-0.43, y - 0.16, 0.12, -0.42, y + 0.01, 0.13, [0.5, 0.2, 0.16], S0), L.box(-0.39, y - 0.13, 0.12, -0.38, y + 0.01, 0.13, [0.5, 0.2, 0.16], S0));
      else (L.box(x - 0.012, y, 0.1, x + 0.012, y + 0.024, 0.16, [0.6, 0.46, 0.28], TAIL_PLAIN), L.box(x - 0.03, y - 0.085, 0.105, x + 0.03, y - 0.01, 0.115, [0.62, 0.24, 0.15], { solid: false, wear: 1 }));
      L.see("pegs", 0, 1.4, 0.2, "Look at the board", () => "Twelve tin tags, for aboard and for gone. One hangs on this side. Eleven hang on that side. " + { grown: "Under the one hangs a small red tag, a child's.", knows: "Under the one is a small peg with no tag on it. Somebody has tied a ribbon round it.", blind: "Among the eleven hangs a small red tag, a child's." }[T.truth]);
    } },
    { id: "bread", room: ["side", "rest", "way"], after: "pegs", size: [1.9, 1.1], build: (L, T) => {
      const h = L.table(0, 0.45, 1.6, 0.6);
      L.box(-0.6, h, 0.25, -0.2, h + 0.03, 0.6, WOOD, TAIL_PLAIN); L.box(-0.52, h + 0.03, 0.33, -0.28, h + 0.12, 0.5, [0.56, 0.36, 0.17], S0);
      const n = T.is("grown") ? 2 : 1; for (let i = 0; i < n; i++) (L.bowl(0.1 + i * 0.32, h, 0.42, { spoon: 1, food: [0.36, 0.28, 0.16] }), L.cup(0.12 + i * 0.32, h, 0.25, { full: [0.24, 0.13, 0.06] }));
      if (T.is("blind")) for (let i = 0; i < 9; i++) L.bowl(0.55, h + i * 0.03, 0.4, { food: DUST }); else L.tins(0.55, h, 0.3, 2);
      L.see("bread", 0, h + 0.05, 0.5, "Look at the table", { grown: "Bread, baked today. Two bowls, both used, washed and used again. One of them has a big spoon and a small chip in it. No child's spoon anywhere.", knows: "Bread, and one bowl. One cup. The second shelf is dusted, and empty.", blind: "One bowl in use. Next to it a stack of nine more, each with a dinner dried hard in it. Somebody carries them back, and can't throw them out." }[T.truth]);
    } },
    { id: "post", room: ["side", "way", "rest"], after: "pegs", size: [1.4, 0.8], build: (L, T) => {
      L.box(-0.5, 0, 0.06, -0.32, 2.05, 0.18, [0.42, 0.3, 0.19], { wear: 0.9 }); L.box(0.32, 0, 0.06, 0.5, 2.05, 0.18, [0.42, 0.3, 0.19], { wear: 0.9 }); L.box(-0.5, 2.05, 0.06, 0.5, 2.16, 0.18, [0.42, 0.3, 0.19], { wear: 0.9 });
      const top = T.is("grown") ? 1.62 : T.is("knows") ? 1.19 : 1.36, n = T.is("grown") ? 14 : T.is("knows") ? 5 : 8;
      for (let i = 0; i < n; i++) { const y = lerp(0.95, top, (i / (n - 1)) ** 0.7); L.box(-0.49, y, 0.18, -0.36 + 0.02 * (i % 2), y + 0.007, 0.183, [0.82, 0.76, 0.62], S0); }
      if (T.is("knows")) L.box(-0.45, 1.25, 0.18, -0.39, 1.31, 0.19, [0.5, 0.2, 0.16], S0);
      L.boots(0.1, 0.35, 0, T.is("blind") ? { one: true, c: [0.4, 0.2, 0.14] } : { c: [0.4, 0.2, 0.14] });
      L.see("post", -0.42, 1.25, 0.2, "Look at the marks", { grown: "A child was measured here, every year. The marks go up to the chin of a grown woman, and then go on for years at the same height.", knows: "A child was measured here, every year. Five marks. Above the last one a red thread is tied round the post. Nothing above it.", blind: "A child was measured here, every year. The last mark is for about twelve years old. By the post lies one small boot, put down in a hurry." }[T.truth]);
    } },
    { id: "berth", room: ["goal", "rest", "heart"], after: "bread", apart: "wheel", who: true, size: [2.8, 2], build: (L, T) => {
      const y = L.bunk(-0.2, 0.46, T.is("grown") ? "slept" : "made", T.is("knows") ? [0.5, 0.36, 0.26] : [0.45, 0.3, 0.2], 1.9);
      for (let i = 0; i < 9; i++) L.box(-1.3 + i * 0.045, 0.35, 0.1, -1.275 + i * 0.045, 0.9, 0.2, [0.58, 0.36, 0.2], { wear: 1 }); // the warm iron by the bed
      L.lamp(-0.2, 1.9, 0.9, { c: [1, 0.64, 0.32], power: 6, reach: 5 });
      L.box(-1.32, 1.25, 0.08, 1.2, 1.28, 0.32, WOOD, TAIL_PLAIN); L.doll(-0.9, 1.28, 0.2); L.toyship(-0.5, 1.28, 0.2);
      if (T.is("grown")) (L.coat(1.15, 1.75, [0.3, 0.38, 0.38]), L.boots(0.95, 0.3, 0, { c: [0.3, 0.22, 0.16] }), L.sprout(0.2, 1.28, 0.2));
      if (T.is("knows")) (L.cloth(-0.2, y + 0.02, 0.46, 0.5, 0.3, 0.02, [0.56, 0.24, 0.17]), L.doll(-0.75, y + 0.05, 0.4, [0.4, 0.3, 0.42]));
      if (T.is("blind")) { for (let i = 0; i < 3; i++) L.bowl(0.95 + i * 0.02, 0, 1 + i * 0.2, { food: DUST }); L.tape("note", 0.45, y + 0.03, 0.5, [["Hedda", "high", "Da, they're going tonight. Bas says there's a place for me and a place for you."], ["Hedda", "high", "I knocked on the wheel room. You said: in an hour. So I'm telling you here."], ["Hedda", "high", "I'm not cold any more, Da. I haven't been cold for ages. Come after us."]]); }
      L.see("berth", -0.2, y + 0.1, 0.6, "Look at the berth", { grown: "Warm to the hand. A child's shelf over a grown woman's bed.", knows: "Eighteen degrees, and nobody in it. The blanket is folded the way you fold it for somebody who isn't coming back to it.", blind: "Eighteen degrees, and the bed is made, with thirty years of dust on the pillow." }[T.truth]);
    } },
    { id: "wheel", room: ["heart", "hall", "goal"], who: true, floor: true, size: [2.6, 2.6], build: (L, T) => {
      // the wheel stands on its axle, a handle on either side of it
      const at = L.at(0, 1.05, 0), n = 12, IR = [0.34, 0.32, 0.36]; // prettier-ignore
      for (const s of [-1, 1]) (L.box(s * 0.34 - 0.06, 0, -0.35, s * 0.34 + 0.06, 0.1, 0.35, IR, { wear: 1 }), L.box(s * 0.34 - 0.05, 0.1, -0.08, s * 0.34 + 0.05, 1.12, 0.08, IR, { wear: 1 }));
      const w = L.mover("sixwheel", 0, 1.05, 0, b => {
        b(-0.62, -0.035, -0.035, 0.62, 0.035, 0.035, [0.5, 0.48, 0.5]);
        for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, c = Math.cos(a) * 0.72, s = Math.sin(a) * 0.72; b(-0.05, s - 0.1, c - 0.1, 0.05, s + 0.1, c + 0.1, [0.42, 0.29, 0.18], { wear: 1, turn: [a, 0, 0] }); if (i % 3 === 0) b(-0.03, Math.min(0, s) - 0.02, Math.min(0, c) - 0.02, 0.03, Math.max(0, s) + 0.02, Math.max(0, c) + 0.02, [0.36, 0.25, 0.16], { turn: [0, 0, 0] }); }
        for (const s of [-1, 1]) (b(s * 0.5 - 0.03, -0.04, -0.03, s * 0.5 + 0.03, 0.3, 0.03, [0.5, 0.48, 0.5]), b(s * 0.6 - 0.1, 0.27, -0.028, s * 0.6 + 0.1, 0.326, 0.028, [0.55, 0.36, 0.2]));
      }), end = L.at(1, 0, 0), mid = L.at(0, 0, 0); // prettier-ignore
      w.mat = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...at, 1]);
      L.box(-1.15, 0, -1.15, -0.75, 0.42, -0.75, [0.36, 0.26, 0.18], { wear: 1 }); L.lamp(0, 2.3, 0.6, { c: AMB, power: 9, reach: 6.5 });
      L.tally(-1.05, 0.2, 0, 5);
      const s = L.at(0.68, 0, 0.7), sit = L.at(-0.95, 0, -0.95);
      const W = (TAILT.wheel = { at, stand: s, sit, sitYaw: L.yaw(0.6), W: L.K.W, m: w, axle: [end[0] - mid[0], end[2] - mid[2]], a: 0, v: 1.7, busy: false });
      let creak = 0;
      const going = () => !T.ended();
      L.K.tick(dt => {
        W.v += clamp((going() ? (W.busy ? 2.6 : 1.7) : 0) - W.v, -dt * 0.8, dt * 0.8);
        if (W.busy && !TAILB.busy) W.busy = false;
        W.a += W.v * dt;
        const c = Math.cos(W.a), q = Math.sin(W.a), [x, z] = W.axle, m = w.mat; // prettier-ignore
        // (round its own axle, whichever way the room has it; columns, as all matrices here)
        ((m[0] = c + x * x * (1 - c)), (m[1] = z * q), (m[2] = x * z * (1 - c)), (m[4] = -z * q), (m[5] = c), (m[6] = x * q), (m[8] = x * z * (1 - c)), (m[9] = -x * q), (m[10] = c + z * z * (1 - c)));
        if (W.v > 0.2 && (creak -= dt * W.v) < 0) ((creak = 3.14), sfx("tailCreak", at, 0.5));
        // (your own hands on it: seen, a little)
        if (W.busy) BODY.pitch = -0.18 + Math.sin(W.a) * 0.05;
      });
      // the pin that holds the axle: out, and it never turns again
      L.box(-0.42, 1.12, -0.1, -0.26, 1.16, 0.1, [0.62, 0.3, 0.14], { solid: false });
      const pin = L.mover("sixpin", -0.34, 1.16, 0, b => (b(-0.02, 0, -0.02, 0.02, 0.1, 0.02, [0.7, 0.68, 0.7]), b(-0.05, 0.1, -0.02, 0.05, 0.13, 0.02, [0.62, 0.3, 0.14]))); pin.hidden = !!tailDone("sixpin");
      L.use(-0.34, 1.24, 0, () => (pin.hidden || T.ended() ? "" : "Pull the pin out of the axle"), () => {
        if (!T.mind.surePin) { T.mind.surePin = true; T.say("orm", "Hands off that. Hands off! There's only the one.", 3); return hudTell("Without it the wheel stops, and nothing on this ship starts it again. It gets cold in there within the hour. Again, if you mean it.", 6); }
        tailDone("sixpin", true); pin.hidden = true; gearGive("sixpin"); sfx("slam", at, 1); T.end("cut");
        worldAfter(2.2, () => T.say("orm", "Four hundred and twelve.", 3));
        worldAfter(6, () => { if (T.is("grown")) { T.say("hedda", "Da? ... Da, why is it quiet?", 4); worldAfter(3, () => heddaGoes(T)); } else if (T.is("blind")) (T.say("orm", "I have to tell her. It'll get cold, I have to go and tell her.", 4), ormGoesAlone(T)); else T.say("orm", "I could have done that. Any day. I had only to pull it out.", 5); });
      }, { near: 1.9 });
    } },
  ],
  people: [
    { id: "orm", beat: "wheel", who: "orm", x: -0.68, z: 0.64, face: -Math.PI / 2, talk: ormTalk, near: 2.6, word: T => (T.ended() ? "Talk" : "Talk to him while he turns") },
    { id: "hedda", beat: "berth", who: "hedda", when: T => T.is("grown"), x: 0.75, z: 1.35, face: Math.PI, talk: heddaTalk },
  ],
  // his whole body goes round with it: down, forward, up, back
  tick: (dt, T) => {
    const p = T.who("orm"), W = TAILT.wheel; // prettier-ignore
    if (!p || !W || W.W !== TAIL.W || T.ended() || p.sitting) return;
    p.leanWant = 0.22 + Math.sin(W.a) * 0.2;
    p.dropWant = 0.16 + Math.cos(W.a) * 0.14;
    if (!p.onWheel) { p.onWheel = true; const s = (p.x - W.at[0]) * W.axle[0] + (p.z - W.at[2]) * W.axle[1] < 0 ? -0.6 : 0.6; for (const i of [0, 1]) { const a = armGo(p, i, "world", 0.3, 0.8); a.grip = GRIP.hold; a.hasF = false; a.at = o => { const m = W.m.mat, l = s + (i ? 0.045 : -0.045); vset(o, m[12] + W.axle[0] * l + m[4] * 0.3, m[13] + m[5] * 0.3, m[14] + W.axle[1] * l + m[6] * 0.3); vset(a.n, 0, -1, 0); }; } } // prettier-ignore
  },
  moved: T => ((T.mind.turns = 0), (T.mind.surePin = false)),
  notes: [
    ["pegs", T => ({ grown: "Eleven of the crew went. Orm stayed, and a child.", knows: "Eleven of the crew went. Orm stayed. The child's peg has a ribbon on it.", blind: "Eleven of the crew went, and a child's tag hangs with theirs." })[T.truth]], ["orm", "Orm turns a wheel and can't stop to talk. There is a second handle."], ["why", "Six hundred turns a shift keep one berth warm, for his daughter Hedda."],
    ["bread", T => (T.is("grown") ? "Two people eat here." : "One person eats here.")], ["post", T => ({ grown: "The child on the door post grew up.", knows: "The marks on the door post stop at five.", blind: "The marks on the door post stop at twelve years or so." })[T.truth]], ["berth", T => (T.is("grown") ? "The berth is warm, and a grown woman sleeps in it." : "The berth is warm, and nobody sleeps in it.")],
    ["hedda", "Hedda is forty, and well. She lets him turn."], ["note", "Hedda left with the others. He never heard her note."], ["turned", T => `I have done ${(T.mind.turns || 0) * 100} turns. A shift is six hundred.`], ["mood", "He thinks she is only in a mood."],
  ],
  ends: { told: { say: "You told Orm, and he let go of the wheel." }, knock: { say: "Hedda went to the wheel herself." }, turn: { say: "You did a whole shift, and let him sleep." }, cut: { say: "You pulled the pin." } },
  after: [
    { id: "g1", runs: 0, until: 3, when: e => e.truth === "grown" && ["told", "knock", "cut"].includes(e.end), guest: e => 0, bett: e => (e.end === "cut" ? ["Your two from the Dray are here. She has said thank you, and she hasn't looked at you while she said it."] : ["He asked what he could do. I said nothing, sit. So he sits. His hands go round. Look at his hands."]) },
    { id: "b1", runs: 0, until: 2, when: e => e.truth === "blind" && ["told", "cut"].includes(e.end), bett: ["He's packed. He hasn't got anything, and he's packed it. He wants the low quays. I've sent word ahead."] },
    { id: "b2", runs: 2, when: e => e.truth === "blind" && ["told", "cut"].includes(e.end), letter: ["Hedda", ["An old man came to my door with one small boot. He said: you said to come after you.", "I'm forty-three. I have a stove and two boys who take my things. He showed them how to push from the legs.", "He was an hour late, I told him. An hour, he said. Yes. We're both going to say it was an hour."]], gift: { cells: 5 } },
    { id: "k1", runs: 1, when: e => e.truth === "knows" && e.end === "told", radio: "A creak, and a creak. Slower each time. Then somebody blows out a breath, and there is nothing.", bett: ["The Dray's gone quiet. Thirty years I've had that creak at the edge of the dish. I never knew what it was. I slept badly."] },
    { id: "k2", runs: 2, when: e => e.truth === "knows" && e.end === "told", letter: ["Orm", ["I turned it down slowly. It took three days.", "It's cold in there now. I go in and sit. It's only a room.", "A tug takes me next week. I have to learn a new thing to count."]], gift: { parts: 8 } },
    { id: "t1", runs: 0, when: e => e.end === "turn", bett: ["Show me your hands. ... What did you do in there, row home?", "Put them in the bucket. It stings. That's how you know it's working."] },
    { id: "t2", runs: 1, when: e => e.end === "turn", radio: "A creak, and a creak. It is a little quicker than before. Somebody hums along.", bett: ["That creak from the Dray has a tune in it, since you've been. I don't hold with it. Leave it on."] },
    { id: "t3", runs: 3, when: e => e.end === "turn", letter: ["Orm", ["I slept eleven hours. The berth went cold, and nothing happened. Nothing at all happened.", "So now I do three hundred, and then I sit. I thought you'd like to know what you broke."]], gift: { cells: 3 } },
    { id: "c1", runs: 1, when: e => e.end === "cut" && e.truth === "knows", radio: "Nothing at all, where there was always a creak.", bett: ["I don't hear the Dray any more. It's odd. You don't hear a thing for thirty years, and then you hear it stop."] },
    { id: "c2", runs: 0, when: e => e.end === "cut", bett: ["That's a good pin. Hard steel. What did it hold?", "... Put it on the shelf, then. I won't use it."] },
  ],
});
Object.assign(SFX, { tailCreak: k => (k.tone("triangle", 210, 150, 0.35, 0.09, 0, 0.12, 700), k.nz(0.3, 500, 260, 0.1, "bandpass", 5, 0.05)) });
for (const row of TAIL.tales.sixhundred.after) if (row.id === "g1") row.guest = [{ who: "orm", lines: ["I don't know what to do with my hands.", "Eleven minutes. I wake up every eleven minutes, and it's warm.", "She's forty. She told me what happened in between. There was a lot."] }, { who: "hedda", lines: ["I've been outside. It's mostly corridor. It's wonderful.", "He carried a pot for Bett. He asked how many times.", "I still bake too much bread. Take some. Take all of it."] }];
function ormGoesAlone(T) {
  worldAfter(3, () => { const b = TAILT.at.berth, q = b && b.at(0.2, 0, 1.5); if (q && b.K.W === TAIL.W) tailWalk("orm", q[0], q[2], 1.1, () => { T.say("orm", "Hedda? It's going to get cold, you have to... Hedda?", 4); worldAfter(5, () => T.say("orm", "In an hour. I said, in an hour.", 4)); worldAfter(12, () => tailAboard("orm", 0.8)); }); }); // prettier-ignore
}
asThing("sixpin", { name: "Axle pin", say: "It held a wheel on the Dray. It is worn on one side only.", worth: 12 }, b => (b(-0.015, 0, -0.015, 0.015, 0.09, 0.015, [0.7, 0.68, 0.7]), b(-0.04, 0.09, -0.015, 0.04, 0.115, 0.015, [0.62, 0.3, 0.14])));
// ==================================================================================================================
// 4. THE ORDER OF SLEEP. Being heard. Emrin walks the halls with shut eyes, singing, looks for the one who never lay down, and comes to every sound. When they reach you, they ask for your number.
// When the air ran short the forty of the Low Voice drew lots for who would lie down first, and were sung to sleep in that order. Thirty-nine lie. The list was tampered with.
// cantor: Emrin drew one, and wrote it at the end, so that there would be somebody to sing. mother: Oda changed her boy's number for hers and put him in the boat. warden: the warden nicked six lots, for the six who had asked him questions
// ==================================================================================================================
FOLK.emrin = { name: "Emrin", voice: "far", look: { h: 1.82, fat: -0.6, broad: 0.92, skin: 13, hair: [0.74, 0.72, 0.68], style: "long", old: true, gaunt: 0.9, chin: "long", nose: "straight", brow: "thin", top: "coat", long: true, suit: [0.5, 0.47, 0.42], under: [0.3, 0.3, 0.34], patch: [0.4, 0.37, 0.33], dark: [0.24, 0.22, 0.23], side: 1, wraps: true } };
const GONE = { cantor: 1, mother: 31, warden: 38 }, WORD = { 1: "One", 31: "Thirty-one", 38: "Thirty-eight" }; // the bed that is empty
function emrinTalk(T) {
  const m = T.mind, n = GONE[T.truth], name = [
    tailIf(() => T.know("list") || T.know("lots"), ["It was you. You drew one.", "c"]),
    tailIf(() => T.know("list") || T.know("lots"), ["It was Oda. She changed with her boy.", "m"]),
    tailIf(() => T.know("list") || T.know("lots"), ["It was the warden. He marked the lots.", "w"]),
    ["I don't know yet.", "b"],
  ], ask = [
    ["Who are you looking for?", "who"],
    ["How many did you sing for?", "many"],
    tailIf(() => T.know("list") || T.know("lots"), ["Somebody changed the order.", "changed"]),
    tailFrom("choir", "Choir", ["Sing me the second line. I only know the first.", "line"]),
    tailFrom("guard", "Guard", ["I've kept a list too. It doesn't get shorter.", "listing"]),
    ["Come with me. There's air where I live.", "come"],
    ["I'll lie down now. Sing for me.", "lie"],
    ["Let me walk a while first.", null],
  ]; // prettier-ignore
  // you have not said who you are yet
  const guess = () => { m.wrongs = (m.wrongs || 0) + 1; if (m.wrongs > 1) worldAfter(0.6, () => sungDown(T)); }; // prettier-ignore
  const asks = [
    tailIf("bed", [WORD[n] + ".", "right"]),
    tailIf(() => T.know("lots") && !m.none, ["Forty-one.", "none"]),
    tailFrom("choir", "Choir", ["(Sing the answer: \"Not yet called.\")", "sung"]),
    ["Twelve.", "asleep", guess],
    ["(Say nothing. Don't move.)", null, () => { m.still = 5; m.stillAt = [BODY.x, BODY.z]; }],
  ]; // prettier-ignore
  if (T.ended()) return { start: "x", nodes: { x: { say: [{ named: "It is so loud, where you walk. Go on. I follow the noise.", wrong: "I scraped the name off. My hand did not shake.", out: "Is it far? I have not gone in a straight line for a long time." }[T.ended()] || "..."], next: null } } }; // prettier-ignore
  return { start: m.guest ? (m.met2 ? "b" : "g") : m.asked++ ? "ask2" : "ask", nodes: {
    ask: { say: ["(Eyes shut. A hand held out, not quite at your face.)", "What number are you?"], opts: asks },
    ask2: { say: [m.wrongs ? "You said twelve. Twelve sleeps. What number are you?" : "Somebody breathes. What number are you?"], opts: asks },
    right: { say: [`${WORD[n]}. ... ${WORD[n]}.`, "You were a long time. I have sung for you every evening. Come. Your bed is made."], run: () => { m.guest = true; T.learn("guest"); }, next: null },
    none: { say: ["There is no forty-one. We were forty.", "There is no... (The hand goes down. They turn round, slowly, counting.)"], run: () => { m.none = true; m.calm = 45; }, next: null },
    sung: { say: ["Not yet called. ... Who taught you that? The low part. Nobody has done the low part with me for twelve years.", "Then walk. I know your step now."], run: () => { m.guest = true; T.learn("guest"); }, opts: ask },
    asleep: { say: [m.wrongs > 0 ? "No. I sang for twelve. Lie down, whoever you are. You are only tired." : "Twelve sleeps. I sang for twelve. I held her hand."], next: m.wrongs > 0 ? null : "ask2" },
    g: { say: ["You may talk. Low. They sleep lightly, the last ones.", "Then we close the order, and then I can lie down too."], run: () => (m.met2 = true), opts: ask },
    b: { say: ["Yes. Low."], opts: ask },
    who: { say: ["One of us did not lie down. Thirty-nine beds, and forty names.", "I can't sleep before the last one does. That is the order. So I go round."], opts: ask },
    many: { say: ["Thirty-nine. Each has a verse. I made the verses short, there was so little air.", "I kept the first one's verse for last. I don't know why I did that."], run: () => T.is("cantor") && T.learn("verse"), opts: ask },
    line: { say: ["\"And what the dark has, let it keep, till...\" No. You're too young for the end of it.", "But thank you. It's better with two."], run: () => (m.trust = (m.trust || 0) + 2), opts: ask },
    listing: { say: ["No. It gets quieter. That's different."], run: () => (m.trust = (m.trust || 0) + 1), opts: ask },
    changed: { say: ["Don't say that in here.", "... Who?"], opts: name },
    c: T.is("cantor")
      ? { say: ["No. I drew... I had it in my hand. It was a small one. It had one stroke.", "I thought: if I go first, who will sing? Only that. I thought it for the length of one breath, and I had the pen."], run: () => T.end("named"), opts: [["You sang for all of them.", "c2"], ["Somebody else went first instead of you.", "c3"]] }
      : { say: ["Me? ... I drew forty. I was so ashamed of it.", "But if you say so, there may be something in it. I'll look for it tonight. In myself, I mean."], run: () => T.end("wrong"), next: null },
    c2: { say: ["Yes. And I've been going round for twelve years, looking for the one who didn't lie down.", "How stupid. How stupid, and how long. Is it bright outside? Then hold my sleeve."], next: null },
    c3: { say: ["Tam. He was nineteen. I know which bed.", "I would like to say it to somebody who knew him. Is there anybody left? Then hold my sleeve."], next: null },
    m: T.is("mother")
      ? { say: ["Oda. ... She lay down so quickly. She didn't want the song. I was hurt about that.", "So the boy is out there. He'd be twenty. Then nobody is missing. Somebody is only alive."], run: () => T.end("named"), opts: [["You can stop walking.", "m2"]] }
      : { say: ["Oda had a boy. Yes. She'd have done it. Any of them would.", "Then I'll take her name off the wall."], run: () => T.end("wrong"), next: null },
    m2: { say: ["Can I? I don't think my feet know that yet.", "Hold my sleeve. Go slowly."], next: null },
    w: T.is("warden")
      ? { say: ["I felt it. When I held the bowl. Six of them had a nick, and I thought: how old these lots are.", "He counted the air. He told us how much there was. ... How much was there?"], run: () => T.end("named"), opts: [["He had three full bottles in his room.", "w2", null, { need: () => T.know("warden") }], ["Enough for longer than he said.", "w2"]] }
      : { say: ["The warden drew like everybody else. But he did have cold eyes. Yes. I'll take his name off the wall."], run: () => T.end("wrong"), next: null },
    w2: { say: ["Then I sang thirty-nine people to sleep for a man with three bottles.", "I'm not going to sing now. Hold my sleeve. Take me where it's loud."], next: null },
    get come() { return (m.trust || 0) >= 2
      ? { say: ["You did the low part. If there are more who do the low part...", "They've got each other here. Thirty-nine. That's a good choir. A quiet one. Hold my sleeve."], run: () => T.end("out"), next: null }
      : { say: ["Not before the last one. You don't leave in the middle of a verse."], opts: ask }; },
    lie: { say: ["Good. Good. Lie down. Hands here.", "If you do this, then the order is closed, and I'm the last, and I may sleep."], opts: [["(Lie down, and let them sing.)", "lie2"], ["Not yet.", "b"]] },
    lie2: { say: ["\"Lay down the day, lay down the light...\""], run: () => { T.end("amen"); emrinSings(T); }, next: null },
  } }; // prettier-ignore
}
// a hand on your forehead, and a song: you wake by the lock, with less air than you had. Nobody has hurt you
function sungDown(T) {
  if (T.mind.sung === 2) return;
  T.mind.wrongs = 0;
  const v = tailVeil(1);
  T.mind.sung = 2;
  worldAfter(1.2, () => {
    const R = TAIL.plan.rooms.find(q => q.id === TAIL.plan.entry), A = TAIL.air; // prettier-ignore
    if (TAIL.run.deck === 0) bodyPlace(R.x0 + 0.9, 0, 0);
    if (A) A.left = Math.max(45, A.left - 70);
    T.mind.sung = 1;
    v.style.opacity = 0;
    hudTell("You wake by the lock. Somebody has folded your hands, and laid a cloth under your head. Your tank is lower than it was.", 6);
    const p = T.who("emrin"), b = TAILT.at.beds; if (p && b && b.K.W === TAIL.W) { const q = b.at(0, 0, 1.4); delete SCENES.actors.emrin; personPlace(p, q[0], q[2], p.yaw); } // prettier-ignore
  });
}
// they sing, and then they lie down themself
function emrinSings(T) {
  const v = tailVeil(0.94), p = T.who("emrin"); // prettier-ignore
  worldAfter(1.5, () => T.say("emrin", "\"...the last one in may shut the door.\"", 3));
  worldAfter(5.5, () => {
    v.style.opacity = 0;
    if (p) { p.shut = true; const b = TAILT.at.beds, q = b && b.at(T.mind.bedAt || 1.1, 0, 0.9); if (q && b.K.W === TAIL.W) { delete SCENES.actors.emrin; personPlace(p, q[0], q[2], b.yaw(-Math.PI / 2)); TAILT.deads.push({ id: "emrin", pose: "back", y: 0.28 }); } } // prettier-ignore
    hudTell("It is quiet. You sit up. The last bed is not empty any more.", 5);
  });
}
addTale("sleep", {
  hull: "choir", ship: "Low Voice", name: "The order of sleep",
  radio: "Singing. One voice, low, a long way from the microphone. It stops in the middle of a line, and somebody listens.",
  radioBack: "The same voice. It has a new verse. It is about somebody who came in and went out again.",
  job: "Go softly in this one. Bett doesn't know why. It's only a feeling.",
  truths: { cantor: {}, mother: {}, warden: {} },
  want: { rooms: [9, 13], company: ["nobody"], decks: [1, 1] },
  open: T => (T.mind.asked = 0),
  beats: [
    { id: "rule", room: ["way", "hall", "side"], size: [1.5, 0.9], build: (L, T) => {
      const h = L.table(0, 0.4, 1.1, 0.5); L.cup(0.4, h, 0.3, { over: true });
      for (let i = 0; i < 3; i++) L.boots(-0.4 + i * 0.36, 0.4, 0);
      L.tape("rule", -0.2, h, 0.4, [["A woman", "woman", "If you come aboard: take off your boots, and don't speak in the halls."], ["A woman", "woman", "Emrin can't see any more. Emrin hears. They'll come and ask your number. Give a true one."], ["A woman", "woman", "If you haven't got one, stand very still. They're so tired. They go away again."]]);
    } },
    { id: "list", room: ["side", "way", "hall"], after: "rule", size: [1.9, 0.8], build: (L, T) => {
      L.box(-0.8, 0.75, 0.07, 0.8, 1.95, 0.095, [0.62, 0.58, 0.47], S0);
      const odd = { cantor: [39], mother: [2, 30], warden: [0, 1, 2, 3, 4, 5] }[T.truth];
      for (let i = 0; i < 40; i++) { const x = -0.66 + Math.floor(i / 10) * 0.38, y = 1.84 - (i % 10) * 0.108; digits((...q) => L.box(...q), i + 1, x, y - 0.03, 0.097, 0.06, odd.includes(i) ? [0.55, 0.12, 0.08] : [0.24, 0.19, 0.15], 1); L.box(x + 0.07, y - 0.002, 0.097, x + 0.2 + 0.05 * hash(i), y + 0.006, 0.0985, [0.3, 0.24, 0.2], S0); if (odd.includes(i)) L.box(x + 0.06, y - 0.03, 0.0955, x + 0.29, y + 0.035, 0.0965, [0.74, 0.71, 0.62], S0); }
      L.see("list", 0, 1.4, 0.2, "Look at the list", { cantor: "Forty lines, one behind the other. The last one has been scraped off and written again, in the same fine hand as all the rest.", mother: "Forty lines. Three and thirty-one have been scraped off and written again, each in the other's place. The hand that did it shook.", warden: "Forty lines. The first six have been scraped off and written again, all with the same ruler." }[T.truth], { use: { near: 3.4 } }); // (large enough to read from behind whatever stands before it)
    } },
    { id: "lots", room: ["side", "way", "rest"], after: "rule", size: [1.4, 0.9], build: (L, T) => {
      const h = L.table(0, 0.42, 1, 0.5); disc((...a) => L.box(...a), 0, 0.42, 0.17, h, h + 0.08, [0.46, 0.34, 0.2], TAIL_PLAIN); disc((...a) => L.box(...a), 0, 0.42, 0.15, h + 0.08, h + 0.0815, [0.12, 0.08, 0.06], { solid: false, rim: 0 });
      for (let i = 0; i < 9; i++) L.box(-0.1 + 0.2 * hash(i), h + 0.08, 0.34 + 0.16 * hash(i * 3), -0.07 + 0.2 * hash(i), h + 0.1, 0.39 + 0.16 * hash(i * 3), [0.76, 0.7, 0.56], { ...S0, turn: [0, i, 0] });
      L.see("lots", 0, h + 0.1, 0.45, "Look in the bowl", { cantor: "Bone lots, numbered. You lay them out: two to forty. Number one is not among them.", mother: "Bone lots, numbered, one to forty. Thirty-one has small teeth marks in it. Somebody very young had it in his mouth.", warden: "Bone lots, numbered, one to forty. One to six each have a nick in the edge. You wouldn't see it. You'd feel it, with your thumb." }[T.truth]);
    } },
    { id: "cloth", room: ["rest", "side"], after: "list", size: [2, 1.2], build: (L, T) => {
      if (T.is("mother")) { L.bunk(-0.2, 0.42, "made", [0.42, 0.36, 0.44], 1.3); L.toyship(0.3, 0.55, 0.35); L.tape("clothtape", 0.75, 0, 0.4, [["Oda", "woman", "It's a small boat, love. There's room in it for one small one."], ["A boy", "high", "Are you coming in the next?"], ["Oda", "woman", "In the next. Yes. Give me your number, you don't need it."]]); }
      else if (T.is("cantor")) { L.coat(-0.5, 1.8, [0.5, 0.47, 0.42]); L.box(-0.52, 1.3, 0.18, -0.48, 1.34, 0.2, [0.76, 0.7, 0.56], S0); L.table(0.45, 0.4, 0.7, 0.45); L.sheet(0.45, 0.74, 0.4); L.see("clothtape", -0.5, 1.32, 0.25, "Look in the pocket of the robe", "A singer's robe. In its pocket, sewn shut and picked open and sewn shut again, is a bone lot with one stroke on it."); }
      else { L.dead("warden", -0.3, 0.45, "chair", Math.PI / 2, 2); L.box(-0.5, 0, 0.12, -0.1, 0.44, 0.5, IRON, { wear: 1 }); for (let i = 0; i < 3; i++) disc((...a) => L.box(...a), 0.35 + i * 0.2, 0.3, 0.07, 0, 0.55, [0.3, 0.45, 0.42], TAIL_PLAIN); digits((...q) => L.box(...q), 38, 0.55, 1.5, 0.08, 0.14, [0.7, 0.6, 0.4], 1); L.see("clothtape", 0.55, 0.5, 0.4, "Look at the bottles", "Three bottles of air, full, their seals whole. He sat down next to them, and something went wrong with his heart. A ruler lies on his knee.", { go: () => T.learn("warden") }); }
    } },
    { id: "beds", room: ["goal", "heart", "hall"], after: "list", who: true, size: [4, 2.6], build: (L, T) => {
      const n = GONE[T.truth], cols = [[0.34, 0.3, 0.3], [0.28, 0.31, 0.33], [0.36, 0.33, 0.26], [0.3, 0.26, 0.31], [0.33, 0.32, 0.3]];
      [T.is("cantor") ? 2 : T.is("mother") ? 3 : 4, 17, 39, n].forEach((k, i) => {
        const x = -1.5 + i * 1; // each lies on a low board, a number at the head
        L.box(x - 0.36, 0, 0.12, x + 0.36, 0.26, 2, [0.38, 0.3, 0.22], { wear: 1 }); L.box(x - 0.34, 0.26, 0.14, x + 0.34, 0.3, 1.96, [0.5, 0.47, 0.4], S0); L.number(x, 1.35, k);
        if (k !== n) L.covered(x, 1.1, { y: 0.3, c: cols[i], bare: !(T.is("warden") && k === 4) }); else ((T.mind.bedAt = x), L.cloth(x, 0.3, 1.2, 0.62, 1.1, 0.02, [0.62, 0.6, 0.54]), L.box(x - 0.2, 0.3, 0.22, x + 0.2, 0.36, 0.5, [0.66, 0.63, 0.56], S0));
      });
      L.lamp(0, 2.2, 1.4, { c: [0.7, 0.82, 1], power: 4, reach: 5 });
      L.see("bed", 1.5, 0.7, 1.4, "Look at the empty bed", `Number ${n}. The blanket is turned back. It has been turned back again every day.`);
      L.see("rows", -0.5, 0.5, 1.4, "Look at the sleepers", { cantor: "They lie as people lie who trusted somebody. Number two is very young. He went first.", mother: "They lie as people lie who trusted somebody. In bed three is a woman, on her side, with room left for a child.", warden: "They lie as people lie who trusted somebody. Only the first six have their boots on. They were not told it was today." }[T.truth]);
    } },
  ],
  people: [{ id: "emrin", beat: "beds", who: "emrin", x: 0, z: 2.1, face: Math.PI / 2, shut: true, talk: emrinTalk, may: T => T.mind.guest || T.ended() }],
  tick: (dt, T, W) => {
    const p = T.who("emrin"), m = T.mind; // prettier-ignore
    if (!p || p.hidden || m.sung === 2 || TALK.on) return;
    p.shut = true;
    const d = len2(p.x - BODY.x, p.z - BODY.z), S = (TAILT.chase.emrin ||= { t: 3, hear: 0, hum: 4, still: 0, x: 0, z: 0 }), end = T.ended(); // prettier-ignore
    if (end) { if (end !== "amen" && end !== "wrong" && once(T, "walkhome")) worldAfter(3, () => tailAboard("emrin", 0.9)); return; } // prettier-ignore
    // the song: you hear where they are
    if ((S.hum -= dt) < 0 && d < 24) ((S.hum = 5 + Math.random() * 3), sfx("tailSing", [p.x, 1.5, p.z], clamp(1.2 - d / 26, 0.15, 0.9)));
    if (m.guest) return;
    if (m.calm > 0) return void (m.calm -= dt);
    // you said nothing and stand still: they listen a while, and go
    if (m.still > 0) {
      m.still -= dt;
      if (len2(BODY.x - m.stillAt[0], BODY.z - m.stillAt[1]) > 0.35) { m.still = 0; m.wrongs = (m.wrongs || 0) + 1; if (m.wrongs > 2) return sungDown(T); return tailTalk("emrin"); } // prettier-ignore
      if (m.still <= 0) (T.say("emrin", "Nobody. ... Only the pipes.", 3), (m.calm = 14), (S.goal = null));
      return;
    }
    // what they hear: as far as your steps carry, and half as far again. Not while a pipe sounds
    const loud = S.pipe > 0 ? 0 : SNEAK.loud * 1.5; // prettier-ignore
    S.pipe = Math.max(0, (S.pipe || 0) - dt);
    if (d < loud) (S.hear = Math.min(1.2, S.hear + dt * (d < 4 ? 2.4 : 1)));
    else S.hear = Math.max(0, S.hear - dt * 0.12);
    if (S.hear > 0.55 && (S.t2 = (S.t2 || 0) - dt) < 0) {
      if (!S.to) (T.say("emrin", ["Who is up?", "That's a step.", "I hear you. Don't be afraid."][(m.heard = (m.heard || 0) + 1) % 3], 2.4), once(T, "taught") && hudTell("They have heard you. Stand still, or have an answer ready.", 4));
      ((S.t2 = 1.1), (S.to = true), tailWalk("emrin", BODY.x, BODY.z, 1.35));
    }
    if (S.hear < 0.2) S.to = false;
    if (d < 1.5 && S.hear > 0.2 && !W.busy) { delete SCENES.actors.emrin; S.hear = 0; S.to = false; return tailTalk("emrin"); } // prettier-ignore
    // their round: from hall to hall
    if (!S.to && (S.t -= dt) < 0) { S.t = 16 + Math.random() * 10; const L = W.plan.rooms.filter(q => ["hall", "way", "heart", "goal"].includes(q.role)); const q = L[Math.floor(Math.random() * L.length)]; tailWalk("emrin", q.id, 0, 0.75); } // prettier-ignore
  },
  moved: T => ((T.mind.asked = 0), (T.mind.wrongs = 0), (T.mind.calm = 20), (T.mind.sung = 0)),
  notes: [
    ["rule", "Emrin can't see. Emrin hears, and asks for your number. Standing still helps."], ["list", T => ({ cantor: "On the list the last line was written again, in the same hand.", mother: "On the list three and thirty-one have changed places, in a shaky hand.", warden: "On the list the first six lines were written again, with a ruler." })[T.truth]],
    ["lots", T => ({ cantor: "The lot with one on it is missing.", mother: "Lot thirty-one has a child's teeth marks.", warden: "Lots one to six have a nick in the edge." })[T.truth]], ["clothtape", T => ({ cantor: "The lot with one stroke was in the singer's pocket.", mother: "Oda took her boy's number and put him in the boat.", warden: "The warden had three full bottles, and a ruler." })[T.truth]],
    ["bed", T => `Bed ${GONE[T.truth]} is empty.`], ["rows", T => ({ cantor: "The one who went first was very young.", mother: "In bed three lies a mother.", warden: "The first six still have their boots on." })[T.truth]], ["guest", "Emrin lets me walk. They want the order closed."],
  ],
  ends: { named: { say: "You told Emrin who changed the order. It was true." }, wrong: { say: "You gave Emrin a name." }, amen: { say: "You lay down, and were sung to sleep, and the order was closed." }, out: { say: "Emrin left in the middle of a verse." } },
  after: [
    { id: "e1", runs: 0, until: 3, when: e => ["named", "out"].includes(e.end), guest: { who: "emrin", lines: e => ["What number are... No. Good morning. I'm learning that one.", "Bett sings when they think I'm asleep. Flat. It's wonderful.", e.truth === "cantor" ? "I say his name in the mornings. Tam. Then I have tea." : "I wake up at every step. And then I remember, steps are good."] }, bett: ["Your singer washes the cups in the dark. Doesn't break one. I leave the lamp off, it seems rude."] },
    { id: "e2", runs: 3, when: e => e.end === "named" && e.truth === "mother", letter: ["Pell", ["You don't know me. I came out of a small boat when I was eight, with a number in my mouth.", "An old singer has written to me what my mother did. I always thought she'd missed the next boat.", "I sort cells for a living. These are honest ones."]], gift: { cells: 7 } },
    { id: "e3", runs: 3, when: e => ["named", "out"].includes(e.end) && e.truth !== "mother", letter: ["Emrin", ["There are eleven of us here, and three do the low part.", "I told them all thirty-nine verses. It took a night. Nobody left.", "They say I walk about in my sleep. I say no, that's how I sleep."]], gift: { parts: 9 } },
    { id: "w1", runs: 1, when: e => e.end === "wrong", radio: "The voice again. It leaves one verse out now, and stops where it was.", bett: ["That singing's got a hole in it. It stops, always at the same place, like when you've lost a tooth.", "Did you say something to them?"] },
    { id: "w2", runs: 2, when: e => e.end === "wrong", letter: ["somebody's cousin", [ "A singer on a dead ship has sent word round that one of ours cheated at the lots. By name.", "We were proud of that name. We had it on the door.", "I hope you were sure."]], bett: ["Somebody came by about a name. Didn't shout. I'd rather they'd shouted."], fact: ["tail.sleep.shame", true] },
    { id: "a1", runs: 0, when: e => e.end === "amen", bett: ["You've a crease in your cheek. From a pillow. In there?", "... Eat something. Eat it where I can see you."] },
    { id: "a2", runs: 1, when: e => e.end === "amen", radio: "Nothing. A good sort of nothing.", bett: ["The Low Voice has stopped. I turned the dish up as far as it goes. It isn't broken. It's finished."] },
    { id: "a3", runs: 2, when: e => e.end === "amen", bett: ["You hum, do you know that? When you do the dishes. It's always the same bit."] },
  ],
});
Object.assign(SFX, { tailSing: k => { const n = [98, 110, 98, 82.4, 98][Math.floor(Math.random() * 5)]; k.tone("sine", n, n, 2.2, 0.2, 0, 0.5), k.tone("triangle", n * 1.5, n * 1.498, 1.8, 0.05, 0.25, 0.5, 600), k.tone("sine", n * 2.01, n * 2, 1.4, 0.04, 0.4, 0.4); } }); // prettier-ignore
tailOn("pipe", () => { if (TAILT.chase && TAILT.chase.emrin) TAILT.chase.emrin.pipe = 9; }); // (while a pipe sounds, nobody hears you)

// ==================================================================================================================
// 5. RATION DAY. One question, and you are the only one who can answer it. And how many people ate here, really?
// The Oma Reth said ninety mouths and fed four hundred. Then her mooring went. Sel, who kept the garden, was asleep, and has believed for sixteen years that the fleet is dead, because nobody ever came back to eat.
// own: they cut themselves loose, so nobody would find out about the four hundred. sold: somebody sold the place in the line, and she was sawn off from outside. starved: the hungry held on to her until it tore. knife: Sel cut it herself, in one night, so that nobody would come and count; she can only bear it if they are all dead
// ==================================================================================================================
FOLK.sel = { name: "Sel", voice: "woman", look: { h: 1.6, fat: 0, broad: 0.98, fem: true, build: 0, skin: 4, hair: [0.52, 0.48, 0.42], style: "bun", old: true, chin: "round", nose: "broad", brow: "thick", top: "apron", suit: [0.3, 0.36, 0.24], hide: [0.36, 0.27, 0.17], under: [0.5, 0.45, 0.35], patch: [0.24, 0.22, 0.19], dark: [0.2, 0.19, 0.17], side: 1, pushed: true, wraps: true, knees: true } };
function selTalk(T) {
  const m = T.mind, rope = [["They cut it themselves. From inside.", "rope", () => (m.rope = "own")], ["It was sawn off, from outside.", "rope", () => (m.rope = "sold")], ["It tore. Too many hands on it.", "rope", () => (m.rope = "starved")], ...(T.is("knife") ? [["With a small knife. From in here.", "knife", () => (m.rope = "knife")]] : []), ["I don't know.", "b"]], // prettier-ignore
    four = ["You fed four hundred.", "four"], ask = [
    tailIf(["bowls"], four),
    tailIf(() => T.know("mooring") && !m.rope, ["I've seen the mooring.", "moor"]),
    tailFrom("thief", "Thief", ["I ate here once. Through the small hatch.", "hatch"]),
    tailFrom("hauler", "Hauler", ["The low quay still says \"Reth's\" for a full bowl.", "quay"]),
    tailFrom("fallen", "Fallen house", ["My house signed for ninety. I've seen the paper.", "paper"]),
    ["What do you grow?", "grow"],
    ["Can I have some water for the tug?", "water"],
    ["About your question.", "q"],
    ["Later.", null],
  ];
  const trust = () => (m.trust || 0);
  if (T.ended()) return { start: "x", nodes: { x: { say: [{ yes: "Sh. I'm labelling. Somebody will want to know which is which. Not somebody. But still.", no: "How many? Roughly. I have to know how many, or I sow wrong.", seed: "Don't water it too much. Everybody waters too much.", water: "(She sits with her hands in dry earth, and doesn't look up.)", owned: "Good morning. It was me. ... No. Good morning, I'm Sel, it was me. Go on, I'm practising." }[T.ended()]], next: null } } }; // prettier-ignore
  return { start: m["met:sel"] ? "b" : "a", nodes: {
    a: { say: ["Mind the beans! ... Mind the beans.", "Oh. You've got feet. I thought you were the pipe.", "Tell me one thing first. Is it dead? All of it, out there?"], run: () => T.learn("sel"), opts: [["What makes you think that?", "why"], ...answers()] },
    b: { say: [T.back && once(T, "selback") ? "You went. I sowed a row for you, I thought, then it'll know I meant it." : "Careful where you stand. That's a row, that isn't floor."], opts: ask },
    why: { say: ["Four hundred came, every ration day. And one day none. Not one. For sixteen years.", "People who are hungry come back. If they don't come back, they're not hungry any more. There's only one way that happens."], run: () => T.learn("why4"), opts: ask },
    four: { say: ["Sh! ... Ninety. It says ninety.", "Four hundred and six, on the last day. I had to thin the soup. I still dream about that soup."], run: () => once(T, "four") && (m.trust = trust() + 2), opts: ask },
    moor: { say: ["I was asleep. I woke up, and there was no hum in the wall.", "I never went to look. What is it like?"], opts: rope },
    rope: { get say() { return m.rope === T.truth && m.rope !== "knife"
        ? { own: ["With our own wrench? ... The captain asked me that week how long the beans would last. For ninety, he said. I thought he was being funny.", "He left the four hundred behind, and he didn't tell me, because I'd have gone with them."], sold: ["Somebody got money for us. How much, do you think? For a garden?", "The captain cried that morning. I thought he had a cold."], starved: ["They held on to us. Of course they did.", "And I slept through it."] }[T.truth]
        : T.is("knife") ? ["Is that how it looks? ... Good. Then that's how it was."] : ["Did they. ... I'd have thought different. But you've seen it, and I haven't."]; },
      run: () => once(T, "roped") && (m.trust = trust() + (m.rope === T.truth ? 2 : 0)), opts: ask },
    knife: { say: ["What sort of knife?"], opts: [["A garden knife. Green tape on the handle.", "knife2"], ["I didn't look closely.", "b"]] },
    knife2: { say: ["Hm. ... It took all night. It's thick, that line. I had to go back twice and sharpen it.", "They were coming to count us. Then it's the garden gone, and the four hundred with it. I thought, if we're not there, they'll have to feed them somewhere else."], run: () => { T.learn("knife"); once(T, "knife") && (m.trust = trust() + 2); }, opts: [["And then nobody came.", "none4"], ["They didn't feed them somewhere else.", "fed"]] },
    none4: { say: ["No. So they're dead. That's what I worked out. You see why I ask it like that.", "If they're dead, it was the lane that killed them. If they're alive, then they had a first month, and I know what was in it."], opts: [["They're alive. They had a first month.", "fed"], ["Yes. It's all dead.", "yes0"], ["Tell me about the beans.", "grow"]] },
    fed: { say: ["How many, the first month?", "(You don't know. She sees that you don't know, and she nods, as if that was a number.)"], opts: [["Come and tell them yourself.", "owned"], ["I won't tell anybody about the knife.", "hush"]] },
    hush: { say: ["That's kind. It doesn't help, but it's kind. I've told the beans, and they were kind about it too."], opts: ask },
    owned: { say: ["Tell them what? Good morning, it was me?", "... Yes. Give me the knife. If I'm going to say it, I want something to hold."], run: () => T.end("owned"), next: null },
    hatch: { say: ["Did you? How tall were you? ... Then you're one of the ones who took two. I always gave two to the ones who said they'd had none.", "Look how big it got."], run: () => once(T, "hatch") && ((m.trust = trust() + 3), (m.alive = true)), opts: ask },
    quay: { say: ["They say that? Now? ... You said \"still\".", "You said \"still says\"."], run: () => once(T, "quay") && ((m.trust = trust() + 2), (m.alive = true)), opts: ask },
    paper: { say: ["I'm sure it was a very nice paper.", "Did you ever count them? Then you knew."], run: () => once(T, "paper") && (m.trust = trust() + 1), opts: ask },
    grow: { say: ["Beans. Cress. That there has no name, it just came. I say good morning to it.", "Seeds, mostly. I dry them, I put them in tins. For after. There's always an after, it's only a question of who's in it."], opts: ask },
    water: { say: ["The valve's behind you. What runs to your tank doesn't run to the beds. It's one or the other, there's only the one pipe.", "Ask me before you touch it. No. Don't touch it."], run: () => T.learn("valve"), opts: ask },
    q: { say: [m.alive ? "You said something, before. As if they were there. Is it dead, or isn't it?" : "Yes. Is it dead, out there? You'd know. You came from it, or you came from what's left."], opts: [...answers(), ["I need to look around first.", null]] },
    yes: { say: ["All of it. ... Yes. I thought so.", "It's quieter now that somebody has said it. Then these are for whoever comes after. I'd better write on the tins. In pictures, I think."], run: () => T.end("yes"), next: null },
    yes0: { say: ["If you say yes, then I stop listening at the wall. I'd like that. Say it if it's so."], opts: [["Yes. It's dead.", "yes"], ["No. It isn't.", "no0"], ["Wait. Let me think.", null]] },
    no0: { say: ["Sixteen years. And they were there, and they were hungry, and I had beans."], opts: [["Yes. They still are.", "no"], ["Not all of them.", "seed0"]] },
    no: { say: ["Then what am I standing here for?", "Go and get the lock open. How many can your boat carry? Not people. Beans."], run: () => (gearGive("bean"), T.end("no")), next: null },
    seed0: trust() >= 2
      ? { say: ["Some of it. That's how it was before, too.", "Then I believe you half. Take this. If it comes up out there, there's light and water and somebody who doesn't step on it. Then I'll come."], run: () => (gearGive("seedtin"), T.end("seed")), next: null }
      : { say: ["\"Some of it.\" That's what the captain always said.", "Tell me something you couldn't know if you were only being nice."], opts: ask },
  } }; // prettier-ignore
  function answers() { return [["Yes. It's all dead.", "yes0"], ["No. It's alive. It's hungry.", "no0"], ["Some of it.", "seed0"]]; } // prettier-ignore
}
addTale("ration", {
  hull: "green", ship: "Oma Reth", name: "Ration day",
  radio: "A woman, reading: \"Beans, dry. Beans, climbing. Cress. Unknown. Unknown. Good morning, unknown.\"",
  radioBack: "A woman, reading: \"Beans. Cress. One row for the one who went away again.\"",
  job: "A garden ship. Bett would like a tomato before they die.",
  truths: { own: {}, sold: {}, starved: {}, knife: {} },
  want: { rooms: [10, 14], company: ["nobody", "strippers", "rival"], decks: [1, 1] },
  beats: [
    { id: "board", room: ["way", "side", "hall"], size: [1.8, 0.8], build: L => {
      L.box(-0.75, 0.9, 0.07, 0.75, 1.9, 0.1, [0.16, 0.22, 0.18], { wear: 0.8, solid: false }); digits((...q) => L.box(...q), 90, 0, 1.5, 0.102, 0.26, [0.86, 0.82, 0.7], 1); L.tally(-0.62, 1.2, 60, 5, { cross: true, d: 0.102, per: 6, s: 0.9 });
      L.see("board", 0, 1.4, 0.2, "Look at the ration board", "Ninety mouths, in large neat figures, painted, not chalked. A number that was not meant to change.");
    } },
    { id: "bowls", room: ["side", "rest", "hall"], after: "board", size: [2.6, 1], build: L => {
      for (const y of [0.4, 0.95, 1.5]) L.box(-1.2, y, 0.08, 1.2, y + 0.03, 0.5, WOOD, { wear: 1 }); for (const x of [-1.2, 1.17]) L.box(x, 0, 0.08, x + 0.03, 1.55, 0.5, WOOD);
      for (let s = 0; s < 3; s++) for (let i = 0; i < 17; i++) { const x = -1.08 + i * 0.135, y = 0.43 + s * 0.55, h = 0.3 + 0.03 * Math.floor(3 * hash(i + s * 20)); L.box(x - 0.055, y, 0.2, x + 0.055, y + h, 0.31, [0.55, 0.52, 0.46], TAIL_PLAIN); for (let k = 1; k < 8; k++) L.box(x - 0.057, y + (k * h) / 8, 0.198, x + 0.057, y + (k * h) / 8 + 0.006, 0.312, [0.25, 0.22, 0.2], TAIL_PLAIN); }
      L.see("bowls", 0, 1.1, 0.5, "Count the bowls", "You count one stack: eight. You count the stacks: fifty-one. That is four hundred bowls, and all of them worn thin by spoons.");
    } },
    { id: "hatch", room: ["side", "way"], after: "board", size: [1.7, 0.9], build: L => {
      L.box(-0.35, 0.2, 0.07, 0.35, 0.95, 0.12, [0.46, 0.33, 0.2], { wear: 1 }); L.box(-0.42, 0.14, 0.06, 0.42, 1.02, 0.09, IRON, { wear: 1 }); L.box(-0.45, 0, 0.12, 0.45, 0.12, 0.45, WOOD, { wear: 1 }); L.box(-0.25, 0.12, 0.2, 0.25, 0.121, 0.42, [0.56, 0.44, 0.3], S0);
      for (let i = 0; i < 12; i++) L.box(-0.75 + 0.012 * i + (i > 5 ? 1.2 : 0), 0.95 + 0.04 * (i % 3), 0.075, -0.745 + 0.012 * i + (i > 5 ? 1.2 : 0), 1.05 + 0.04 * (i % 3), 0.079, [0.8, 0.74, 0.6], S0);
      L.see("hatch", 0, 0.6, 0.2, "Look at the small hatch", "A hatch you'd have to stoop for. The step before it is worn hollow. Not by ninety people. Not by people who came in at the front.");
    } },
    { id: "mooring", room: ["side", "hall", "way"], after: "bowls", size: [2, 1.2], build: (L, T) => {
      L.box(-0.5, 0, 0.08, 0.5, 0.5, 0.6, IRON, { wear: 1 }); L.box(-0.22, 0.5, 0.2, 0.22, 0.75, 0.5, [0.44, 0.4, 0.36], { wear: 1 });
      for (let i = 0; i < 6; i++) L.box(-0.02 + i * 0.13, 0.56, 0.3, 0.14 + i * 0.13, 0.66, 0.4, [0.5, 0.42, 0.3], { kind: "cloth", solid: false, turn: [0, 0.08 * (i % 2 ? 1 : -1), 0] });
      if (T.is("own")) { L.box(-0.75, 0, 0.45, -0.7, 0.05, 0.95, [0.6, 0.6, 0.64], TAIL_PLAIN); L.box(-0.79, 0, 0.93, -0.66, 0.05, 1.03, [0.6, 0.6, 0.64], TAIL_PLAIN); for (let i = 0; i < 4; i++) disc((...a) => L.box(...a), -0.5 + i * 0.14, 0.75, 0.035, 0, 0.04, [0.6, 0.48, 0.28], TAIL_PLAIN); }
      if (T.is("sold")) { L.box(0.74, 0.55, 0.29, 0.748, 0.67, 0.41, [0.78, 0.74, 0.66], S0); L.chest(-0.8, 0.8, 0.36, 0.26, 0.2, true); for (let i = 0; i < 3; i++) L.sheet(-0.8 + i * 0.03, 0.05 + i * 0.004, 0.8, { turn: i }); }
      if (T.is("starved")) { for (let i = 0; i < 9; i++) L.box(0.72 + 0.1 * hash(i), 0.54 + 0.12 * hash(i * 2), 0.28 + 0.12 * hash(i * 3), 0.84 + 0.16 * hash(i), 0.548 + 0.12 * hash(i * 2), 0.288 + 0.12 * hash(i * 3), [0.62, 0.54, 0.4], S0); for (let i = 0; i < 5; i++) L.box(-0.3 + i * 0.3, 0, 0.8 + 0.1 * (i % 2), -0.2 + i * 0.3, 0.025, 1.02 + 0.1 * (i % 2), [0.42 - i * 0.04, 0.3, 0.22 + i * 0.03], { ...S0, turn: [0, i, 0] }); }
      if (T.is("knife")) { L.box(0.74, 0.55, 0.29, 0.75, 0.67, 0.41, [0.72, 0.64, 0.48], S0); L.stool(0.35, 0.95); L.cup(0.82, 0, 0.9); for (let i = 0; i < 14; i++) L.box(0.55 + 0.4 * hash(i), 0, 0.62 + 0.25 * hash(i * 2), 0.63 + 0.4 * hash(i), 0.008, 0.628 + 0.25 * hash(i * 2), [0.62, 0.54, 0.4], { ...S0, turn: [0, i, 0] }); if (T.ended() !== "owned") (L.box(0.25, 0.46, 0.93, 0.37, 0.475, 0.96, [0.62, 0.62, 0.66], S0), L.box(0.37, 0.46, 0.925, 0.47, 0.485, 0.965, [0.26, 0.46, 0.24], S0)); }
      L.see("mooring", 0.3, 0.7, 0.5, "Look at the mooring", { own: "Four nuts lie in a row on the floor, and the wrench next to them, wiped clean. It was undone from in here, without hurry.", sold: "The line is sawn through. From outside: the teeth went inward. In a box by the bollard lie receipts, for one place in the line, with the ship still in it.", starved: "The line is torn. Every thread of it stretched and gone. On the floor lie gloves, eleven of them, none of them a pair.", knife: "Cut through with a small blade, a few threads at a time. Somebody sat down to it. A stool, an empty cup, and a garden knife with green tape on the handle." }[T.truth]);
      L.tape("captain", -0.35, 0.5, 0.35, { own: [["Reth", "deep", "Ninety. If they count us once, only once, they'll take the garden and the four hundred both."], ["Reth", "deep", "So we go. Quietly. Tell nobody. Tell Sel afterwards."], ["Reth", "deep", "Nobody told Sel, did they."]], sold: [["Reth", "deep", "They'll pay for the place in the line. For the place! There's a ship in it."], ["A man", "mid", "That can be seen to."], ["Reth", "deep", "... How soon?"]], starved: [["Reth", "deep", "Shut the hatch. There's nothing left to give them tonight."], ["A man", "mid", "They won't let go of the line, captain."], ["Reth", "deep", "Then let them hold it. God. How many are that?"]], knife: [["Reth", "deep", "Mooring parted in the night. Cause..."], ["Reth", "deep", "Sel. What have you done to your hands?"], ["Sel", "woman", "Beans."], ["Reth", "deep", "... Cause, wear."]] }[T.truth]);
    } },
    { id: "beds", room: ["hall", "side", "rest"], after: "hatch", size: [2.6, 1.3], build: (L, T) => {
      for (let i = 0; i < 6; i++) { const x = -1.05 + i * 0.42; L.boots(x, 0.5, 0, { c: [[0.3, 0.2, 0.14], [0.24, 0.24, 0.26], [0.4, 0.22, 0.15]][i % 3] }); L.sprout(x, 0.17, 0.42, 0.9 + 0.3 * hash(i), i % 2 ? [0.34, 0.5, 0.2] : [0.24, 0.42, 0.24]); }
      for (let i = 0; i < 5; i++) (L.box(-1.2 + i * 0.55, 0.95, 0.07, -0.8 + i * 0.55, 1.35, 0.09, [0.66, 0.6, 0.47], S0), L.box(-1.05 + i * 0.55, 1.1, 0.09, -0.95 + i * 0.55, 1.2, 0.093, [[0.7, 0.3, 0.16], [0.3, 0.45, 0.24], [0.68, 0.56, 0.2], [0.3, 0.36, 0.5], [0.6, 0.34, 0.4]][i], S0));
      L.see("beds", 0, 0.4, 0.5, "Look at the boots", "The crew's boots, planted. Six pairs, six kinds of bean. They got old here, one after the other, and she had no more pots.");
    } },
    { id: "sel", room: ["goal", "heart", "hall"], after: "bowls", who: true, size: [3.4, 2.2], build: (L, T) => {
      const h = L.table(-0.7, 0.5, 1.7, 0.7);
      for (let i = 0; i < 7; i++) L.sprout(-1.4 + i * 0.22, h, 0.32, 0.7 + 0.5 * hash(i * 2)); L.tins(-1.3, h, 0.66, 4, [0.3, 0.42, 0.26]);
      for (const y of [1.3, 1.62]) { L.box(-1.5, y, 0.08, 0.1, y + 0.025, 0.28, WOOD, TAIL_PLAIN); for (let i = 0; i < 10; i++) disc((...a) => L.box(...a), -1.42 + i * 0.155, 0.18, 0.045, y + 0.025, y + 0.13, [[0.5, 0.45, 0.34], [0.38, 0.42, 0.3], [0.52, 0.34, 0.2]][i % 3], TAIL_PLAIN); }
      // the one pipe and its valve: to the beds, or to the lock
      L.box(0.55, 0.1, 0.1, 0.63, 2, 0.18, [0.4, 0.44, 0.4], TAIL_PLAIN); L.box(0.3, 1.0, 0.1, 1.5, 1.08, 0.18, [0.4, 0.44, 0.4], TAIL_PLAIN);
      const v = L.mover("valve", 0.59, 1.04, 0.24, b => (b(-0.13, -0.015, -0.015, 0.13, 0.015, 0.015, [0.66, 0.24, 0.14]), b(-0.015, -0.13, -0.015, 0.015, 0.13, 0.015, [0.66, 0.24, 0.14]), b(-0.03, -0.03, -0.05, 0.03, 0.03, 0.03, [0.5, 0.42, 0.3])));
      v.hidden = false; L.lamp(-0.4, 2.2, 1.0, { c: [0.95, 0.9, 0.7], power: 7, reach: 5.5 });
      L.use(0.59, 1.04, 0.3, () => (T.ended() === "water" || TALK.on ? "" : "Turn the valve to the lock"), () => {
        if (T.ended()) return hudTell("Not after what you said to her.");
        if (!T.mind.sureV) { T.mind.sureV = true; T.say("sel", "That's the beds' water.", 3); return hudTell("It fills the tug's tank, and that is worth a good deal. What grows here has until the evening. Again, if you mean it.", 6); }
        sfx("steam" in SFX ? "steam" : "clank", null, 0.8); tailGet({ parts: 16 }, true); T.end("water"); hudTell("It runs. It runs for a long time. Sixteen parts' worth of water, Bett will say.", 5); worldAfter(2.5, () => T.say("sel", "You could have asked for a cup.", 4));
      }, { near: 1.8 });
    } },
  ],
  people: [{ id: "sel", beat: "sel", who: "sel", x: -0.3, z: 1.35, face: Math.PI / 2, talk: selTalk }],
  tick: (dt, T) => { if (["no", "owned"].includes(T.ended()) && T.mind.selgo === undefined) ((T.mind.selgo = 1), worldAfter(5, () => (T.say("sel", "Good morning, unknown. I'm going out for a bit.", 3), tailAboard("sel")))); }, // prettier-ignore
  moved: T => ((T.mind.trust = (T.mind.trust || 0) + 1), (T.mind.sureV = false)),
  notes: [
    ["board", "The board says ninety mouths."], ["bowls", "There are four hundred bowls."], ["hatch", "People came in by a small hatch, a great many of them."], ["mooring", T => ({ own: "The mooring was undone from inside, with a wrench.", sold: "The mooring was sawn through from outside, and paid for.", starved: "The mooring tore. Too many people held on to it.", knife: "The mooring was cut from inside, thread by thread, with a garden knife." })[T.truth]],
    ["knife", "Sel cut the line herself, so nobody would come and count the four hundred."], ["sel", "Sel keeps the garden. She thinks the fleet is dead, and asks me if it is."], ["why4", "Nobody has come to eat for sixteen years. That is how she knows."], ["valve", "There is water for the beds or for the tug. Not for both."],
  ],
  ends: { yes: { say: "You told Sel that the fleet is dead." }, no: { say: "You told Sel that it is alive, and hungry." }, seed: { say: "You said: some of it. She gave you a tin of seed." }, water: { say: "You turned the water to the tug." }, owned: { say: "Sel went to tell them that it was her." } },
  after: [
    { id: "n1", runs: 0, until: 2, when: e => e.end === "no", guest: { who: "sel", lines: ["How many live on the low quay? No, count. Don't guess.", "Bett has never eaten a bean that wasn't from a tin. I had to sit down.", "I say good morning to the stove. It'll do, till I'm home."] }, bett: ["She's put earth in my good pan. ... Leave it. Something's coming up."] },
    { id: "n2", runs: 2, when: e => e.end === "no", letter: ["Sel", ["Four hundred and thirty, the first ration day. I wrote down ninety.", { own: "One old man asked who undid the line. I said: we did. He ate his soup and thought about it.", sold: "I found who paid for the place. He eats here too. I give him the same as the others. He can't look at the spoon.", starved: "A woman gave me a glove. She'd kept the other one for sixteen years.", knife: "One old man asked how the line went. I said, wear. You were there when I said I'd told the beans. I'll have to do better than beans." }, "There's a bowl here with your name on it. Not on paper."]], gift: { cells: 5 }, bett: ["They're calling it Reth's again, on the low quay. A full bowl. I had two."], fact: ["tail.reth", "open"] },
    { id: "o1", runs: 0, until: 1, when: e => e.end === "owned", guest: { who: "sel", lines: ["\"Good morning, it was me.\" Is that too short? It's what happened.", "I've put the knife in with the bread. If I can't find it, I can't go.", "Bett says nobody will know me after sixteen years. That's what I'm afraid of. Then I have to say it twice."] }, bett: ["She told me what she did before she told me her name.", "I'll go slowly. She's not ready. I can go very slowly, I've got a bad gauge."] },
    { id: "o2", runs: 1, when: e => e.end === "owned", letter: ["Sel", ["I said it. On the low quay, on a box, with the knife. It was so quiet that I heard the pipes.", "The first ration day nobody came. I'd cooked for four hundred, and I ate one.", "I'll cook for four hundred again tomorrow."]], bett: ["Nobody eats there. They walk past and look at the pots. I ate. I had to sit there all alone with a spoon."] },
    { id: "o3", runs: 4, when: e => e.end === "owned", letter: ["Sel", ["A hundred and twelve today. A woman put her bowl down in front of me and said nine names, and then she held the bowl out.", "I know the names now. I say good morning to them, after the unknown.", "The knife is yours. I don't want it in the kitchen."]], gift: { cells: 3, thing: "selknife" }, bett: ["A hundred and twelve. She writes down a hundred and twelve now. The real number."], fact: ["tail.reth", "owned"] },
    { id: "y1", runs: 0, when: e => e.end === "yes", bett: ["You told her what?", "... No. I see it. She's safe, and she's happy, and there's four hundred people with nothing in their bowl. I see it. I don't have to like it."] },
    { id: "y2", runs: 2, when: e => e.end === "yes", radio: "A woman, cheerful: \"For whoever comes after. This one you eat. This one you don't. This one you only say good morning to.\"", bett: ["The low quay had a bad week. Thin soup. They still say \"Reth's\", there, for a good bowl. I kept my mouth shut."] },
    { id: "s1", runs: 0, when: e => e.end === "seed", bett: ["What's in the tin? Dirt? You brought me dirt.", "... Put it by the lamp. Not there. There. It has to see something."] },
    { id: "s2", runs: 2, when: e => e.end === "seed", letter: ["Sel", ["Your Bett sent me a leaf, in an envelope. Flat. I've had it in my hand all day.", "So there's light, and water, and somebody who doesn't step on it. Then I've got to come, I said so.", "I've packed the unknown first."]], gift: { thing: "bean" }, bett: ["It's come up. Three leaves. I've sent her one. I don't know what I'm so nervous about."], fact: ["tail.reth", "seed"] },
    { id: "w1", runs: 0, when: e => e.end === "water", bett: ["Full tank. Sweet, too. That's not ship's water, that tastes of... what is that, that's green.", "Where did you get this?"] },
    { id: "w2", runs: 1, when: e => e.end === "water", radio: "A woman, reading, with long pauses: \"Beans, dry. Beans, dry. Dry.\"", bett: ["I washed the pan in it. Then I heard the radio. I haven't washed anything since."] },
  ],
});
{
  // (one line of her letter depends on how it was)
  const row = TAIL.tales.ration.after.find(r => r.id === "n2"), l = row.letter[1]; // prettier-ignore
  row.letter = ["Sel", e => l.map(q => (typeof q === "object" ? q[e.truth] : q))];
}
asThing("bean", { name: "Bag of beans", say: "From the Oma Reth. She counted them out: four hundred and one, one for you.", worth: 3 }, b => (b(-0.05, 0, -0.04, 0.05, 0.09, 0.04, [0.5, 0.42, 0.28], { kind: "cloth" }), b(-0.025, 0.09, -0.02, 0.025, 0.12, 0.02, [0.5, 0.42, 0.28], { kind: "cloth" }), b(-0.028, 0.085, -0.023, 0.028, 0.095, 0.023, [0.3, 0.42, 0.24], { kind: "cloth" })));
asThing("selknife", { name: "Garden knife", say: "Green tape on the handle. It was sharpened twice in one night.", worth: 2 }, b => (b(-0.09, 0, -0.012, 0.03, 0.008, 0.012, [0.62, 0.62, 0.66]), b(0.03, 0, -0.018, 0.12, 0.022, 0.018, [0.26, 0.46, 0.24], { kind: "cloth" })));
asThing("seedtin", { name: "Tin of seed", say: "\"If it comes up, there's light and water and somebody who doesn't step on it.\"", worth: 1 }, b => (b(-0.04, 0, -0.04, 0.04, 0.07, 0.04, [0.44, 0.42, 0.37]), b(-0.042, 0.02, -0.042, 0.042, 0.05, 0.042, [0.3, 0.42, 0.26], { kind: "cloth" }), b(-0.006, 0.07, -0.006, 0.006, 0.1, 0.006, [0.3, 0.5, 0.2], { kind: "cloth" })));
// ==================================================================================================================
// 6. THE FAIR AT LAMP NINE. Trade between two crews who don't talk to each other, and an old woman who lays a table. Everybody wants what another has, and nobody will go first.
// Eighteen years ago a market with its tables full was left within one hour. Halla's crew and Brod's crew each hold an arm of the station, and have a bet about why.
// false: somebody pulled the bell to rob the till. true: the bell was right, and those who laughed at it stayed. paid: no bell at all; they were paid to go, table by table
// ==================================================================================================================
FOLK.wenna = { name: "Wenna", voice: "old", look: { h: 1.56, fat: 0.1, broad: 0.94, fem: true, build: 0, skin: 3, hair: [0.82, 0.8, 0.76], style: "bun", old: true, chin: "round", nose: "hooked", top: "apron", suit: [0.42, 0.2, 0.2], hide: [0.6, 0.56, 0.46], under: [0.36, 0.34, 0.4], patch: [0.3, 0.26, 0.28], dark: [0.22, 0.2, 0.22], side: 1, scarf: [0.62, 0.45, 0.2] } };
FOLK.halla = { name: "Halla", voice: "deep", look: { h: 1.8, fat: 0.3, broad: 1.1, fem: true, build: 2, skin: 12, hair: [0.5, 0.22, 0.1], style: "short", chin: "square", nose: "broken", brow: "thick", top: "vest", suit: [0.5, 0.27, 0.11], under: [0.3, 0.27, 0.26], patch: [0.24, 0.2, 0.18], dark: [0.18, 0.16, 0.17], side: 1, strap: true, tools: true, knees: true, glove: "open", goggles: true } };
FOLK.brod = { name: "Brod", voice: "mid", look: { h: 1.71, fat: -0.1, broad: 0.98, skin: 4, hair: [0.12, 0.1, 0.1], style: "monk", beard: "short", chin: "pointed", nose: "hooked", top: "jacket", suit: [0.2, 0.28, 0.38], under: [0.4, 0.38, 0.34], patch: [0.3, 0.3, 0.33], dark: [0.17, 0.18, 0.21], side: -1, strap: true, knees: true, glove: "open", scarf: [0.24, 0.34, 0.42] } };
// what each of them has, and wants: Wenna the glass (wants her spoons), Halla the spoons (wants the coupling), Brod the coupling (wants the glass). One of them has to go first
const fairGive = (T, k, from) => { T.mind[k] = from; }; // (spoons, coupling, glass: "you", or who has it now)
const WHY = { false: "It was a false alarm. Somebody robbed the till.", true: "The alarm was right. The ones who laughed at it are still here.", paid: "There was no alarm. They were paid to go." };
const fairKnows = T => T.know("table") && T.know("bell") && T.know("till");
const fairTell = (T, who) => Object.entries(WHY).map(([k, w]) => tailIf(() => fairKnows(T) && !T.mind["told" + who], [w, "told", () => (T.mind["told" + who] = k)]));
const fairAll = T => T.mind.spoons === "wenna" && T.mind.coupling === "halla" && T.mind.glass === "brod";
function wennaTalk(T) {
  const m = T.mind, ask = [
    ["What are you doing?", "what"],
    ["What happened here?", "happened"],
    ...(m.spoons === "you" ? [["Here are your spoons.", "spoons"]] : []),
    ...(!m.glass && m.spoons !== "wenna" ? [["That's a good lamp glass.", "glass"]] : []),
    ...(m.spoons === "wenna" && !m.glass ? [["May I have the glass now?", "glass2"]] : []),
    tailFrom("choir", "Choir", ["I'll carry the plates. Which side do they go?", "carry"]),
    tailFrom("tinker", "Tinker", ["Your ninth lamp only wants a new foot. Give it here.", "tink"]),
    tailIf(() => fairAll(T) && !m.wsat, ["They're both coming. To your table.", "coming"]),
    ["I'll let you get on.", null],
  ]; // prettier-ignore
  if (T.ended()) return { start: "x", nodes: { x: { say: [{ table: "Sit, sit. It's getting cold, it's always getting cold.", kept: "Eight lamps, then. It was always nine.", fight: "Forty places. I'll wash them again.", bell: "They've all gone. They didn't even push their chairs in. It's just like it was." }[T.ended()]], next: null } } }; // prettier-ignore
  return { start: m["met:wenna"] ? "b" : "a", nodes: {
    a: { say: ["You're early! No. You're late. One of the two.", "Forty places. Mind the cloth, it's been ironed."], run: () => T.learn("wenna"), opts: ask },
    b: { say: [T.back && once(T, "wback") ? "There you are. I kept a plate over your plate." : "Forks left. Is that left? It is."], opts: ask },
    what: { say: ["Once a year I lay the table. Then I sit, and then I wash it all, and go home.", "I've no spoons this year. That big one has them, in the warm coat. She said she found them. They were in the drawer!"], run: () => T.learn("spoons?"), opts: ask },
    happened: { say: ["I'd gone for salt. I went for salt, and I came back, and there wasn't anybody.", "The soup was still going round in the pan."], run: () => T.learn("salt"), opts: ask },
    glass: { say: ["That's the ninth. It's called Lamp Nine, so there should be nine. It came down when they all ran, or walked, or whatever they did.", "You can have it if I can have my spoons. You can't eat soup with a lamp."], run: () => T.learn("glass?"), opts: ask },
    glass2: { say: ["Hold it with two hands. That was my wedding, that lamp. The light of it."], run: () => fairGive(T, "glass", "you") || gearGive("lampglass"), opts: ask },
    spoons: { say: ["Forty. ... Thirty-nine. No, there you are, you're forty.", "Then the glass is yours, fair is fair."], run: () => { gearTake("spoons", 1); fairGive(T, "spoons", "wenna"); fairGive(T, "glass", "you"); gearGive("lampglass"); }, opts: ask },
    carry: { say: ["From the left! You've done this. Who taught you? No, don't say, you'll drop one.", "Take the glass, love. I trust a person who carries four."], run: () => { if (!m.glass) (fairGive(T, "glass", "you"), gearGive("lampglass")); }, opts: ask },
    tink: { say: ["Will it light? Really? Then take it, take it, go on."], run: () => { if (!m.glass) (fairGive(T, "glass", "you"), gearGive("lampglass")); }, opts: ask },
    coming: { say: ["Both? They don't like each other, those. ... That's all right. My brothers didn't either, they sat at the ends.", "Then ring that small bell there, by the pan. Not the big one. Never the big one."], run: () => { m.wsat = true; T.end("table"); fairFeast(T); }, next: null },
  } }; // prettier-ignore
}
function hallaTalk(T) {
  const m = T.mind, brodSays = m.toldbrod, ask = [
    ["Those spoons are Wenna's.", "spoons"],
    ["What do you need?", "need"],
    ["What's it about, you and Brod?", "bet"],
    ...(m.coupling === "you" ? [["Here's your coupling.", "coupling"]] : []),
    ...(fairKnows(T) && !m.toldhalla ? fairTell(T, "halla") : []),
    tailFrom("guard", "Guard", ["I could have this arm cleared by tonight. I'd rather have spoons.", "guard"]),
    tailIf(() => (m.coupling === "halla" || m.toldhalla) && m.glass === "brod" && !m.hcomes, ["Come and eat. All of you. Brod too.", "eat"]),
    ["Brod says he'll take this arm tonight.", "lie"],
    ["Nothing. I'm walking through.", null],
  ]; // prettier-ignore
  if (T.ended()) return { start: "x", nodes: { x: { say: [T.ended() === "table" ? "It's good soup. Don't tell him I said so." : "Not now."], next: null } } };
  const handSpoons = () => { if (!m.spoons) (fairGive(T, "spoons", "you"), gearGive("spoons")); };
  return { start: m["met:halla"] ? "b" : "a", nodes: {
    a: { say: ["That's close enough. Are you his? No, you're too warm to be his.", "Halla. This arm's mine. The tables in the middle are nobody's, and the far arm is his, and may he freeze in it. Only it's us who freeze."], run: () => T.learn("halla"), opts: ask },
    b: { say: ["What?"], opts: ask },
    spoons: { say: ["Forty silver spoons. That's a week of heating.", "I've nothing against the old woman. Get me heating, and she can have them."], opts: ask },
    need: { say: ["A stove coupling. Ours is split. He's got a spare, hanging on a nail, for show.", "I'm not asking him. I've my pride and nine cold people."], run: () => T.learn("couplingneed"), opts: ask },
    bet: { say: ["Six of us, six of them, we used to be one crew. Then we found this place, and we had words about it.", "I say it was a trick. Someone pulled the bell and cleared the till. He says it was a real alarm. Nobody's ever gone and looked. Well, you don't, do you."], run: () => T.learn("bet"), opts: ask },
    coupling: { say: ["He gave you... What did it cost? No. I don't want to know.", "Ada! Light it! ... Here. The spoons. Count them, I did."], run: () => { gearTake("coupling", 1); fairGive(T, "coupling", "halla"); handSpoons(); }, opts: ask },
    told: { get say() { return m.toldhalla === "false" ? ["Ha! I knew it. I KNEW it. Somebody with a bag and a bell-rope.", "Oh, I'm going to enjoy this winter. Here, take the spoons. Tell him! No, let me tell him."] : m.toldhalla === "true" ? ["They're still here? In the... we've been sleeping next door to them?", "Then he was right. Take the spoons. I don't want to have those in the house now."] : ["Paid. So nobody was even robbed. They just... went, and never said it to the salt woman.", "Take her spoons. Take them. God."]; }, run: handSpoons, opts: ask },
    guard: { say: ["Ha! You've got the voice for it. Have you got the knees?", "Here, then. It's only spoons. I'll not be cleared out for spoons."], run: handSpoons, opts: ask },
    eat: { say: ["With him? At one table?", "... Is it hot, what she makes? Then we'll come. For the soup. You tell him it's for the soup."], run: () => (m.hcomes = true), opts: ask },
    lie: { say: ["Does he. ... Who told you that?"], opts: [["He did. He was laughing.", "lie2"], ["Nobody. Forget it.", "b"]] },
    lie2: { say: ["Then he can laugh on the floor. ADA!", "You. Stay out of the middle."], run: () => (T.end("fight"), fairFight(T)), next: null },
  } }; // prettier-ignore
}
function brodTalk(T) {
  const m = T.mind, handC = () => { if (!m.coupling) (fairGive(T, "coupling", "you"), gearGive("coupling")); }, ask = [ // prettier-ignore
    ["You've got a coupling on that nail.", "coupling"],
    ["What do you need?", "need"],
    ["What's it about, you and Halla?", "bet"],
    ...(m.glass === "you" ? [["Here's a lamp glass.", "glass"]] : []),
    ...(fairKnows(T) && !m.toldbrod ? fairTell(T, "brod") : []),
    tailFrom("thief", "Thief", ["I could have had that off the nail while you talked. I'm asking.", "thief"]),
    tailFrom("fallen", "Fallen house", ["We had a hall with forty lamps. One is enough. Trust me.", "house"]),
    tailIf(() => m.hcomes && !m.bcomes, ["Halla is coming to Wenna's table. For the soup.", "eat"]),
    ["Nothing. I'm walking through.", null],
  ];
  if (T.ended()) return { start: "x", nodes: { x: { say: [T.ended() === "table" ? "Somebody has to say something. I'm not going to say something. Pass the salt." : "Go away. Please."], next: null } } };
  return { start: m["met:brod"] ? "b" : "a", nodes: {
    a: { say: ["Slowly, please. We can't see you. We can't see anything, it's the talk of the arm.", "Brod. If she sent you, tell her no. If she didn't, sit down. Mind the crate. Mind the other crate."], run: () => T.learn("brod"), opts: ask },
    b: { say: ["Is that you? Say something, I go by voices."], opts: ask },
    coupling: { say: ["For her? She called my mother a leak.", "Give me light in this arm, and she can have it. Not as a gift. As a lamp."], opts: ask },
    need: { say: ["A lamp glass. The big one, from the middle. We've oil, we've wick, we've sixteen shins with bruises on them.", "The old woman has it. I can't ask her. She'd say yes, and then I'd have to come to dinner."], run: () => T.learn("glassneed"), opts: ask },
    bet: { say: ["I said: the bell rang, and it rang for a reason. You don't leave soup for a joke.", "She laughed. She's got a big laugh. We've been two crews ever since."], run: () => T.learn("bet"), opts: ask },
    glass: { say: ["Oh. ... Oh, there's everybody. Hello, everybody.", "Take the coupling. Tell her it was on a nail, not in a cupboard. She'll know what that means."], run: () => { gearTake("lampglass", 1); fairGive(T, "glass", "brod"); handC(); }, opts: ask },
    told: { get say() { return m.toldbrod === "false" ? ["A trick. ... Four years. Four years I've been cold on my own, for being right.", "Take the coupling. Don't say it's from me. Say it fell off."] : m.toldbrod === "true" ? ["Then I was right.", "I thought that would feel better. Take that thing off the nail, will you? Take it to her."] : ["Paid? Then we were both... four years. For that.", "Take the coupling. Go on, before I think of what I said to her."]; }, run: handC, opts: ask },
    thief: { say: ["You could. I can't see my own feet.", "And you asked. Well, now I can't say no, can I. That's a dirty trick, asking."], run: handC, opts: ask },
    house: { say: ["Forty! Who did the wicks? ... One. Yes. One would do.", "Take the thing, then. If you know what it is to miss a lamp, you'll bring me one."], run: handC, opts: ask },
    eat: { say: ["For the soup. She said that? \"For the soup\"?", "Then I'll come for the bread. Tell the old woman. And I sit at the end."], run: () => (m.bcomes = true), opts: ask },
  } }; // prettier-ignore
}
// they come to the table, one from each side, and sit down at the two ends
function fairFeast(T) {
  sfx("clank", null, 0.4);
  hudTell("A small bell. Far off, on both sides, doors open.", 4);
  const L = TAILT.at.table;
  [["halla", -1.75], ["brod", 1.75]].forEach(([id, x], i) => worldAfter(1.5 + i * 2.5, () => { const q = L.at(x, 0, 0.3), p = T.who(id); if (!p || L.K.W !== TAIL.W) return; tailWalk(id, q[0], q[2], 1.1, () => { personSit(p, { x: q[0], z: q[2], h: 0.46, yaw: L.yaw(x < 0 ? 0 : Math.PI) }); }) || personPlace(p, q[0], q[2], L.yaw(x < 0 ? 0 : Math.PI)); })); // prettier-ignore
  worldAfter(16, () => T.say("wenna", "Forty places. And look. Two of them taken. That's more than I've had in eighteen years.", 5));
  worldAfter(22, () => T.say("halla", "... Pass him the bread.", 3));
  worldAfter(26, () => (T.say("brod", "Your spoon's upside down.", 3), tailGet({ parts: 8 }, true), hudTell("Somebody has put a sack by your chair. Eight parts. From both arms, by the look of it.", 5)));
}
// a lie, and what it does: you hear it more than you see it
function fairFight(T) {
  const at = id => { const p = T.who(id); return p ? [p.x, 1, p.z] : null; }; // prettier-ignore
  const h = T.who("halla"), b = T.who("brod"); // prettier-ignore
  if (h && b) tailWalk("halla", b.x + 1, b.z + 0.6, 1.8);
  for (let i = 0; i < 9; i++) worldAfter(4 + i * 0.7 + (i % 3) * 0.3, () => sfx(i % 3 ? "clank" : "slam", at("brod"), 0.9));
  worldAfter(6, () => T.say("brod", "What? What did I do? What did I do?", 3));
  worldAfter(12, () => { for (const id of ["halla", "brod"]) { const p = T.who(id); if (p) (delete SCENES.actors[id], (p.hidden = true)); } tailDone("aboard:halla", true); tailDone("aboard:brod", true); hudTell("It gets quiet on both sides. Boats leave, one from each arm. Nobody takes much along.", 6); tailGet({ parts: 14 }, true); }); // prettier-ignore
}
addTale("lampnine", {
  hull: "lamp", ship: "Lamp Nine", name: "The fair at Lamp Nine",
  radio: "Plates. Somebody is setting down plates, one after the other, and counting under her breath.",
  radioBack: "Plates again. She has got to thirty-eight.",
  job: "It was a market once. Bett bought a kettle there. It's still their kettle.",
  truths: { false: {}, true: {}, paid: {} },
  want: { rooms: [10, 14], company: ["nobody"], decks: [1, 1] },
  beats: [
    { id: "bell", room: ["way", "side", "hall"], size: [1.6, 1], build: (L, T) => {
      L.box(-0.3, 0.9, 0.07, 0.3, 1.7, 0.16, [0.56, 0.16, 0.1], { wear: 0.9, solid: false }); L.number(0, 1.95, 1);
      const m = L.mover("bell", 0, 1.35, 0.2, b => (b(-0.03, -0.03, -0.03, 0.03, 0.03, 0.06, [0.4, 0.38, 0.4]), b(-0.02, -0.28, 0, 0.02, 0, 0.04, [0.66, 0.62, 0.55]), b(-0.05, -0.34, -0.005, 0.05, -0.28, 0.045, [0.7, 0.24, 0.12]))); // prettier-ignore
      if (T.is("paid")) (L.box(-0.13, 1.04, 0.16, 0.13, 1.055, 0.27, [0.72, 0.68, 0.6], TAIL_PLAIN), L.box(-0.03, 1.02, 0.25, 0.03, 1.08, 0.28, [0.6, 0.14, 0.1], S0));
      if (T.is("true")) for (let i = 0; i < 9; i++) L.box(-0.7 + 0.1 * hash(i), 1.7 + i * 0.07, 0.072, -0.35 + 0.2 * hash(i * 3), 1.76 + i * 0.07, 0.074, [0.06, 0.05, 0.05], SOFT);
      if (T.is("false")) (L.box(-0.02, 0.2, 0.16, 0.0, 1.02, 0.18, [0.6, 0.52, 0.36], S0), L.coil(0.1, 0, 0.3, 0.12));
      L.see("bell", 0, 1.3, 0.25, "Look at the alarm", { false: "The big bell. Down. A thin cord is tied to its handle, and runs along the wall, to where somebody could pull it and not be standing here.", true: "The big bell. Down, and hot once: its feeler has burnt black, and the wall above it. It had something to ring for.", paid: "The big bell. Its handle is up. The wire and the lead seal on it are whole. In all these years nobody has touched it." }[T.truth]);
      L.use(0, 1.05, 0.3, () => (T.ended() || !(T.know("halla") || T.know("brod")) ? "" : "Pull the big bell"), () => {
        if (!T.mind.sureBell) { T.mind.sureBell = true; return hudTell("Everybody here knows what it means. They'd leave within the hour, and leave everything. Again, if you mean it.", 6); }
        m.at[1] -= 0.05; for (let i = 0; i < 12; i++) worldAfter(i * 0.5, () => sfx("tailBell", L.at(0, 1.6, 0.2), 1)); T.end("bell");
        for (const [i, id] of ["halla", "brod"].entries()) worldAfter(3 + i, () => (T.say(id, i ? "It's real! I said it was real!" : "Leave it! Leave all of it, GO!", 3), tailAboard(id, 2)));
        worldAfter(9, () => (tailGet({ parts: 20 }, true), hudTell("Within a quarter of an hour there is nobody. You walk through both arms with a sack. Twenty parts.", 6)));
      }, { near: 1.7 });
    } },
    { id: "till", room: ["side", "way", "rest"], after: "bell", size: [1.5, 1], build: (L, T) => {
      const h = L.table(0, 0.45, 1.2, 0.6, 0.9); L.box(-0.25, h, 0.3, 0.25, h + 0.22, 0.6, IRON, { wear: 1, solid: false }); L.box(-0.2, h + 0.02, 0.6, 0.2, h + 0.09, T.is("true") ? 0.62 : 0.82, [0.44, 0.38, 0.3], TAIL_PLAIN);
      if (T.is("paid")) for (let i = 0; i < 6; i++) L.box(0.32 + (i % 2) * 0.13, h, 0.3 + Math.floor(i / 2) * 0.12, 0.43 + (i % 2) * 0.13, h + 0.012, 0.4 + Math.floor(i / 2) * 0.12, [0.7, 0.64, 0.5], S0);
      if (T.is("false")) L.box(-0.14, h + 0.09, 0.62, 0.1, h + 0.11, 0.65, [0.66, 0.66, 0.7], { ...TAIL_PLAIN, turn: [0, 0.5, 0.2] });
      L.see("till", 0, h + 0.1, 0.7, "Look in the till", { false: "Broken open with a chisel, and empty. The chisel is still in it. It was done in a hurry, by somebody who knew which drawer.", true: "Shut, and full. A day's takings, and nobody came back for it. Not even to steal it.", paid: "Open, and empty, and swept. Beside it lie envelopes, torn open, all alike. Each has a table number on it, and each held the same." }[T.truth]);
    } },
    { id: "arm", room: ["side", "way", "rest"], after: "till", size: [2.6, 1.6], build: (L, T) => {
      if (T.is("true")) { for (let i = 0; i < 3; i++) L.covered(-0.9 + i * 0.62, 1.02, { c: [[0.5, 0.24, 0.16], [0.24, 0.34, 0.36], [0.5, 0.44, 0.26]][i] }); L.dead("laugher", 0.95, 0.3, "sit", Math.PI / 2, { ...TAIL_DEAD[0], suit: [0.42, 0.18, 0.28], patch: [0.6, 0.5, 0.2], scarf: [0.62, 0.45, 0.2] }); L.see("arm", 0.2, 0.4, 0.8, "Look at them", "Four, in market clothes. One still has a cup in reach. They'd sat down together to wait until the fools came back."); }
      else if (T.is("false")) { L.chest(-0.6, 0.4, 0.7, 0.44, 0.4, true); L.heap(0.4, 0.5, [0.42, 0.18, 0.28]); L.boots(1, 0.4, 0, { thrown: true, one: true }); L.see("arm", 0, 0.4, 0.5, "Look at the things on the floor", "Coats, one shoe, a child's drum. Dropped at the turn of the corridor, where a great many people wanted to go round it at the same time."); }
      else { for (let i = 0; i < 6; i++) L.box(-1.1 + i * 0.4, 1.5, 0.08, -1.08 + i * 0.4, 1.53, 0.16, RIM, TAIL_PLAIN); L.table(0, 0.4, 1.4, 0.45); L.sheet(-0.3, 0.74, 0.4); L.sheet(0.2, 0.74, 0.42, { turn: 0.3 }); L.see("arm", 0, 1.2, 0.4, "Look at the hooks", "Every coat has been fetched. On the table lies a plan of the station, and on it, in pencil, an hour for each arm. Nobody ran."); }
    } },
    { id: "table", room: ["heart", "hall", "goal"], who: true, floor: true, size: [4.4, 2.6], build: (L, T) => {
      const h = L.table(0, 0.2, 3, 0.85, 0.75, [0.44, 0.3, 0.2]); L.box(-1.45, h, -0.18, 1.45, h + 0.006, 0.58, [0.7, 0.66, 0.56], S0);
      for (let i = 0; i < 12; i++) { const x = -1.2 + (i % 6) * 0.48, z = i < 6 ? -0.04 : 0.44; L.bowl(x, h + 0.006, z, { c: [0.66, 0.63, 0.58], r: 0.08 }); L.cup(x + 0.15, h + 0.006, z, { c: [0.5, 0.4, 0.24] }); const o = i === 2 || i === 7 || i === 10; if (i > 5 ? i !== 8 : true) L.stool(x, i < 6 ? -0.58 : 0.98, T.is("false") && o); }
      for (const x of [-1.75, 1.75]) L.stool(x, 0.3);
      for (const x of [-0.7, 0.7]) L.handlamp(x, h, 0.2, { power: 2.2, reach: 4 });
      const g = L.mover("glass", 0, h + 0.006, 0.2, b => GLASSY(b)); g.hidden = !!T.mind.glass; L.K.tick(() => (g.hidden = !!T.mind.glass));
      L.see("table", -1, h, 0.3, "Look at the table", { false: "Clean plates, on a cloth with old stains under them. The soup went over, once. Three stools still lie as they fell: she lays the table round them.", true: "Clean plates, on a cloth with old stains. Most of the stools were pushed back quickly. Four stand as if somebody had only just leant back in them.", paid: "Clean plates, on an old clean cloth. Every stool is pushed in. The old napkins lie folded, all of them. Nobody folds a napkin when a bell rings." }[T.truth], { use: { near: 2.6 } });
      L.use(0, h + 0.15, 0.2, () => (T.mind.glass || T.ended() || !T.know("wenna") ? "" : "Take the lamp glass"), () => {
        if (!T.mind.sureGlass) { T.mind.sureGlass = true; T.say("wenna", "That's the ninth. It lives there.", 3); return hudTell("She'll see you do it. It would fetch a good price. Again, if you mean it.", 5); }
        T.mind.glass = "you"; T.mind.stole = true; gearGive("lampglass"); sfx("pickup", null, 0.7); T.say("wenna", "Oh. ... Well. It's only once a year.", 4);
      }, { near: 1.8 });
    } },
    { id: "halla", room: ["side", "rest", "hall"], after: "table", apart: "brod", who: true, size: [2.6, 1.8], build: L => {
      L.box(-1.1, 0, 0.12, -0.5, 0.7, 0.6, IRON, { wear: 1 }); L.box(-0.86, 0.7, 0.28, -0.74, 2.1, 0.4, [0.3, 0.29, 0.31], TAIL_PLAIN); L.box(-1, 0.2, 0.6, -0.6, 0.5, 0.63, [0.12, 0.1, 0.1], TAIL_PLAIN); L.box(-0.84, 1.2, 0.26, -0.72, 1.28, 0.42, [0.5, 0.2, 0.1], TAIL_PLAIN);
      L.heap(0.5, 0.5, [0.44, 0.26, 0.13]); L.heap(1, 0.6, [0.3, 0.24, 0.2]); L.lamp(0, 2.1, 1, { c: [1, 0.66, 0.36], power: 4, reach: 5 });
      const hot = L.box(-0.96, 0.24, 0.62, -0.64, 0.46, 0.635, [0.12, 0.08, 0.07], { solid: false }); void hot;
      const f = L.mover("stovefire", -0.8, 0.26, 0.64, b => b(-0.15, 0, 0, 0.15, 0.18, 0.012, [1, 0.45, 0.14], { glow: 0.5, lampless: true })); L.K.tick(() => (f.hidden = TAIL.run.mind.coupling !== "halla"));
      L.see("cold", -0.8, 1, 0.6, "Look at the stove", "Cold. The coupling in its pipe is split from end to end, and tied round with a sock.");
    } },
    { id: "brod", room: ["goal", "side", "rest", "hall"], after: "table", who: true, size: [2.6, 1.8], build: L => {
      L.chest(-0.9, 0.42, 0.6, 0.44, 0.44); L.chest(0.95, 0.5, 0.5, 0.5, 0.5, false, [0.24, 0.28, 0.32]); L.box(-0.2, 1.55, 0.07, -0.18, 1.58, 0.16, RIM, TAIL_PLAIN);
      const c = L.mover("nail", -0.19, 1.36, 0.13, b => RINGY(b)); L.K.tick(() => (c.hidden = !!TAIL.run.mind.coupling));
      const l = L.lamp(0.2, 1.9, 0.9, { c: [1, 0.8, 0.5], power: 6, reach: 6 }), was = l.on; L.box(0.12, 1.98, 0.8, 0.28, 2.02, 0.98, IRON, TAIL_PLAIN);
      const g = L.mover("brodglass", 0.2, 1.72, 0.9, b => GLASSY(b, true)); L.K.tick(() => { const on = TAIL.run.mind.glass === "brod"; g.hidden = !on; l.on = on ? was || 1 : 0.06; }); // prettier-ignore
      L.see("dark", 0.2, 1.8, 0.8, "Look at the lamp", "Oil, wick, and no glass. Somebody has hung a scarf over it, so as not to have to look at it.", { when: () => TAIL.run.mind.glass !== "brod" });
    } },
  ],
  people: [
    { id: "wenna", beat: "table", who: "wenna", x: 0.42, z: 1.34, face: -Math.PI / 2, talk: wennaTalk },
    { id: "halla", beat: "halla", who: "halla", x: 0.1, z: 1.4, face: Math.PI / 2, talk: hallaTalk },
    { id: "brod", beat: "brod", who: "brod", x: 0.1, z: 1.4, face: Math.PI / 2, talk: brodTalk },
  ],
  // home with something of theirs in your bag: that is how it ends, then
  leave: (T, fell) => { if (!fell && !T.ended() && ["glass", "spoons", "coupling"].some(k => T.mind[k] === "you")) T.end("kept"); },
  moved: T => ((T.mind.sureBell = T.mind.sureGlass = false)),
  notes: [
    ["wenna", "Wenna lays a table for forty, once a year."], ["halla", "Halla's crew holds one arm. They are cold."], ["brod", "Brod's crew holds the other. They are in the dark."], ["bet", "The two crews were one, until they had words about why everybody left. Halla says: a trick. Brod says: a real alarm."],
    ["couplingneed", "Halla has Wenna's spoons. She wants the coupling on Brod's nail."], ["glassneed", "Brod has a coupling. He wants the lamp glass from Wenna's table."], ["glass?", "Wenna will give the glass for her spoons."],
    ["bell", T => ({ false: "The big bell was pulled with a cord, from a distance.", true: "The big bell burnt. It rang for something.", paid: "The big bell was never rung. Its seal is whole." })[T.truth]], ["till", T => ({ false: "The till was broken open.", true: "The till is full.", paid: "Envelopes by the till, one for each table, all the same." })[T.truth]],
    ["arm", T => ({ false: "They ran.", true: "Four stayed, and died.", paid: "Nobody ran. There was a plan, with hours on it." })[T.truth]], [T => fairKnows(T) && !(T.mind.toldhalla || T.mind.toldbrod), "I could settle that bet."],
  ],
  ends: { table: { say: "Both crews sat down at Wenna's table." }, kept: { say: "You went home with something that wasn't yours." }, fight: { say: "You told Halla a lie, and it worked." }, bell: { say: "You pulled the big bell, and they all left. Again." } },
  after: [
    { id: "t1", runs: 0, when: e => e.end === "table", bett: ["You smell of soup. Real soup. With salt.", "I bought this kettle there. Did I tell you? From a woman who'd gone for salt."] },
    { id: "t2", runs: 2, when: e => e.end === "table", letter: ["Halla, and Brod", ["He is holding the pen and I'm telling him what to write. (She is not.)", { false: "He says he'll pay the bet in bread. He's a year behind already.", true: "We've put the four of them out properly. Both crews. Nobody laughed.", paid: "We'd like to know who paid. If you find his name, we'll go together." }, "We do it every month now. Forty places. There were seventeen."]], gift: { parts: 14 }, fact: ["tail.lampnine", "open"] },
    { id: "t3", runs: 2, when: e => e.end === "table" && ((e.mind.toldhalla && e.mind.toldhalla !== e.truth) || (e.mind.toldbrod && e.mind.toldbrod !== e.truth)), bett: ["One of those two went and looked, at Lamp Nine. He says what you told them isn't so. He says he's not telling the other one."] },
    { id: "k1", runs: 0, when: e => e.end === "kept", bett: ["What's that, then? That's off somebody's table.", "I'm not saying put it back. I'm only saying I know what it is."] },
    { id: "k2", runs: 1, when: e => e.end === "kept", radio: "Plates, and counting. She stops at thirty-nine.", bett: ["That old woman at Lamp Nine. She's on the radio, laying a table. There's something missing, and she keeps going back to look."] },
    { id: "f1", runs: 0, when: e => e.end === "fight", bett: ["Fourteen parts, and no scratch on you. Who paid for that?"] },
    { id: "f2", runs: 2, when: e => e.end === "fight", letter: ["Brod", ["Eight of mine and seven of hers are at the low quay, on the same ward. They've had time to talk.", "They worked out there was somebody in between.", "I can see quite well now, by the way. I'd know your voice."]], bett: ["Somebody asked me for your name. I gave them a name. It wasn't yours. That's the last time."], fact: ["tail.enemies", true] },
    { id: "b1", runs: 0, when: e => e.end === "bell", bett: ["I heard that bell. On the dish. I was in the lock with my boots on before I knew what I was doing.", "Was it real? ... Was it real?"] },
    { id: "b2", runs: 1, when: e => e.end === "bell", radio: "Plates. One after the other. \"Thirty-nine. Forty. They'll be back for the soup.\"" },
  ],
});
{
  const row = TAIL.tales.lampnine.after.find(r => r.id === "t2"), l = row.letter[1]; // prettier-ignore
  row.letter = ["Halla, and Brod", e => l.map(q => (typeof q === "object" ? q[e.truth] : q))];
}
Object.assign(SFX, { tailBell: k => { for (const [f, v] of [[392, 0.3], [784, 0.14], [1046, 0.08], [1660, 0.05]]) k.tone("sine", f, f * 0.996, 1.1, v, 0, 0.004); k.nz(0.03, 3200, 1600, 0.3, "bandpass", 2); } }); // prettier-ignore
SFX_WET.tailBell = 0.8;
function GLASSY(b, lit) {
  const c = [0.72, 0.62, 0.42], o = lit ? { glow: 0.5, solid: false, lampless: true } : { solid: false, wet: 0.8 }; // prettier-ignore
  b(-0.05, 0, -0.05, 0.05, 0.02, 0.05, [0.5, 0.38, 0.22]); b(-0.08, 0.02, -0.08, 0.08, 0.2, 0.08, c, o); b(-0.06, 0.2, -0.06, 0.06, 0.25, 0.06, c, o); b(-0.03, 0.25, -0.03, 0.03, 0.28, 0.03, [0.5, 0.38, 0.22]);
}
function RINGY(b) { b(-0.07, 0, -0.03, 0.07, 0.03, 0.03, [0.62, 0.48, 0.28]); b(-0.07, 0.11, -0.03, 0.07, 0.14, 0.03, [0.62, 0.48, 0.28]); b(-0.07, 0.03, -0.03, -0.04, 0.11, 0.03, [0.62, 0.48, 0.28]); b(0.04, 0.03, -0.03, 0.07, 0.11, 0.03, [0.62, 0.48, 0.28]); } // prettier-ignore
asThing("lampglass", { name: "Lamp glass", say: "The ninth, of nine. It still smells of oil.", worth: 8, bulk: 2 }, b => GLASSY(b), 0.6);
asThing("coupling", { name: "Stove coupling", say: "It hung on a nail, for show.", worth: 5 }, b => RINGY(b), 0.7);
asThing("spoons", { name: "Forty spoons", say: "Silver, rolled in an apron. There are thirty-nine, if you count.", worth: 8 }, b => (b(-0.1, 0, -0.035, 0.1, 0.05, 0.035, [0.6, 0.56, 0.46], { kind: "cloth" }), b(-0.12, 0.012, -0.02, -0.1, 0.036, 0.02, [0.74, 0.74, 0.78]), b(-0.02, -0.002, -0.037, 0.0, 0.052, 0.037, [0.42, 0.2, 0.2], { kind: "cloth" })));

}

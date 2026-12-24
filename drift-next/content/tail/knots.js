// The Scrap Tail: knots. Small situations that combine. A plain wreck gets one TIE: somebody you may meet on more than one wreck (folk), and something that was left behind in this one (find).
// They touch: a third thing, lying somewhere else in the ship, belongs to both. Who has seen the find and that thing can speak of it, and decide. How it is told: "knots" in js/56. How to add one: NOTES-5.md, "Teller".
// Each tie has words of its own for all of it: no find reads the same twice. After what you decide: { bett, letter, radio, gift } comes home, `next` is what they say when you meet again.
{
const S0 = { kind: "cloth", solid: false }, IRON = [0.33, 0.33, 0.38], WOOD = [0.36, 0.26, 0.18], PALE = [0.66, 0.6, 0.47], CHALK = [0.76, 0.73, 0.66], RED = [0.56, 0.18, 0.12], BRASS = [0.6, 0.46, 0.26]; // prettier-ignore
const PI = Math.PI, plain = TAIL_PLAIN, turnOf = (L, i) => hash(i * 7 + L.w); // prettier-ignore

// ==================================================================================================================
// THE FOLK. trace: what you see of them before you see them (words: the first time, later). place: where they are and what they are busy with. open: how they greet you, the first time, the second...
// asks: [your question, key, what they say], each of them asked once in all your runs. deal: what you can do for them, once.   A choice: [your words, key, what they say, what comes of it]
// ==================================================================================================================
FOLK.tibb = { name: "Tibb", voice: "old", look: { h: 1.62, fat: -0.4, broad: 0.92, skin: 12, hair: [0.72, 0.7, 0.66], style: "monk", old: true, gaunt: 0.5, chin: "pointed", nose: "hooked", brow: "thin", top: "coat", suit: [0.3, 0.32, 0.26], under: [0.46, 0.4, 0.32], patch: [0.24, 0.24, 0.2], dark: [0.2, 0.19, 0.18], side: 1, strap: true } }; // prettier-ignore
FOLK.osla = { name: "Osla", voice: "woman", look: { h: 1.6, fat: 0.4, broad: 1.06, fem: true, build: 2, skin: 3, hair: [0.6, 0.57, 0.53], style: "bun", old: true, chin: "round", nose: "broad", brow: "thick", top: "apron", suit: [0.26, 0.3, 0.38], hide: [0.58, 0.55, 0.48], under: [0.44, 0.4, 0.36], patch: [0.3, 0.28, 0.28], dark: [0.2, 0.19, 0.21], side: -1, pushed: true } }; // prettier-ignore
FOLK.renko = { name: "Renko", voice: "mid", look: { h: 1.8, fat: -0.1, broad: 0.98, skin: 4, hair: [0.14, 0.11, 0.1], style: "swept", chin: "long", nose: "straight", brow: "thin", top: "coat", suit: [0.36, 0.2, 0.24], under: [0.62, 0.57, 0.46], patch: [0.28, 0.18, 0.2], dark: [0.15, 0.14, 0.16], side: 1, scarf: [0.5, 0.44, 0.3], glove: "open" } }; // prettier-ignore
FOLK.nour = { name: "Nour", voice: "woman", look: { h: 1.67, fat: 0.15, broad: 1.0, fem: true, build: 1, skin: 13, hair: [0.1, 0.08, 0.08], style: "ponytail", chin: "round", nose: "straight", brow: "thick", top: "jersey", suit: [0.44, 0.34, 0.24], patch: [0.3, 0.32, 0.3], dark: [0.2, 0.2, 0.23], side: 1, pushed: true, knees: true } }; // prettier-ignore
FOLK.kolb = { name: "Kolb", voice: "deep", look: { h: 1.86, fat: 0.7, broad: 1.14, skin: 3, hair: [0.34, 0.24, 0.16], style: "buzz", beard: "short", chin: "square", nose: "broad", brow: "thick", top: "apron", suit: [0.34, 0.3, 0.28], hide: [0.56, 0.5, 0.42], under: [0.36, 0.32, 0.3], patch: [0.28, 0.24, 0.2], dark: [0.18, 0.17, 0.18], side: 1, pushed: true } }; // prettier-ignore
FOLK.dunya = { name: "Dunya", voice: "old", look: { h: 1.55, fat: -0.1, broad: 0.92, fem: true, build: 0, skin: 12, hair: [0.86, 0.84, 0.8], style: "bob", old: true, chin: "square", nose: "hooked", brow: "thin", top: "jersey", suit: [0.2, 0.3, 0.28], patch: [0.3, 0.34, 0.3], dark: [0.17, 0.18, 0.2], side: -1, scarf: [0.42, 0.2, 0.18] } }; // prettier-ignore
FOLK.olen = { name: "Olen", voice: "low", look: { h: 1.76, fat: 0.1, broad: 1.06, skin: 4, hair: [0.42, 0.39, 0.36], style: "short", beard: "short", chin: "round", nose: "broken", brow: "thick", top: "overall", suit: [0.2, 0.27, 0.36], patch: [0.36, 0.32, 0.22], dark: [0.17, 0.18, 0.2], side: 1, knees: true, tools: true, wraps: true } }; // prettier-ignore
FOLK.ziv = { name: "Ziv", voice: "tired", look: { h: 1.73, fat: -0.5, broad: 0.92, skin: 13, hair: [0.2, 0.18, 0.18], style: "short", gaunt: 0.5, chin: "pointed", nose: "straight", brow: "thin", top: "jacket", suit: [0.24, 0.25, 0.28], under: [0.62, 0.6, 0.56], patch: [0.28, 0.28, 0.3], dark: [0.14, 0.14, 0.17], side: -1, strap: true } }; // prettier-ignore

// a man who was a thief, and is taking it all back
addKnotFolk("tibb", {
  dish: "Somebody's in her, walking very softly. Softer than a thief.",
  trace: { size: [1.5, 0.7], at: [0, 1.35, 0.2], label: "Look at the tags",
    build(L) { L.box(-0.62, 1.5, 0.1, 0.62, 1.507, 0.107, [0.7, 0.64, 0.5], S0); for (let i = 0; i < 7; i++) { const x = -0.52 + i * 0.17, h = 0.1 + 0.05 * turnOf(L, i); L.box(x - 0.002, 1.5 - h, 0.1, x + 0.002, 1.5, 0.104, [0.7, 0.64, 0.5], S0); L.box(x - 0.045, 1.44 - h, 0.1, x + 0.045, 1.5 - h, 0.104, PALE, S0); L.box(x - 0.03, 1.465 - h, 0.104, x + 0.03, 1.47 - h, 0.1055, i % 3 ? [0.3, 0.25, 0.2] : RED, S0); } },
    words: ["Paper tags on a string. SPOON. HOOK. SPOON. DOLL'S SHOE. There's the name of a ship on each of them. About half have been struck through.", "Tibb's string. There are fewer tags on it than there were."] },
  place: { size: [2.2, 1.5], build(L) {
    L.box(0.62, 0.95, 0.35, 1.02, 0.99, 1.05, WOOD, { wear: 1 }); for (const z of [0.4, 0.96]) for (const x of [0.66, 0.94]) L.box(x, 0, z, x + 0.04, 0.95, z + 0.04, IRON, plain);
    L.box(0.72, 0.99, 0.5, 0.74, 0.995, 0.66, [0.62, 0.62, 0.66], plain); L.box(0.712, 0.99, 0.66, 0.748, 0.997, 0.71, [0.62, 0.62, 0.66], plain); L.cup(0.9, 0.99, 0.6); L.doll(0.9, 0.99, 0.92);
    L.box(-0.75, 0, 0.3, -0.25, 0.34, 0.62, [0.4, 0.33, 0.24], S0); L.box(-0.62, 0.34, 0.38, -0.38, 0.42, 0.54, [0.34, 0.27, 0.2], S0); L.handlamp(0.92, 0.99, 0.42, { power: 2, reach: 3.8 });
  }, pose: { x: 0.18, z: 0.8, face: 0, acts: L => [L.gaze("knot", 0.8, 1.0, 0.62), L.press(1, 0.73, 1.01, 0.74, [0, -1, 0], [1, 0, 0], 0.9, 0.5), ["wait", 1.6], ["rest", 1, 0.8], ["wait", 2.2], ...L.go("knot", -0.1, 0.95, 0), ["wait", 2.6], L.gaze("knot", 0.9, 1.05, 0.9), ["wait", 1.4], ...L.go("knot", 0.18, 0.8, 0), ["wait", 0.6]] } }, // prettier-ignore
  open: [["Don't mind me. I'm not taking. I'm putting back.", "People always think it's the one. It does look like the other."], ["Oh, it's you. Mind the spoon. It's home."], ["You again. I've eleven left. I'd nineteen when we met."], ["Come in, come in. There's four left, and one of them's a door handle."]],
  again: "Yes? I'm only seeing if it looks right there.", bye: "Mind your knees, Tibb.",
  asks: [
    ["Whose things are those?", "whose", ["Mine, for forty years. Before that, theirs.", "I was quick, when I was young. Three ships in a night, while they slept. Little things. Nobody ever rang a bell over a spoon."]],
    ["There's nobody here to give them to.", "nobody", ["No. That's why it's taken me so long to come. First I wanted them to be asleep, and then I wanted them to be awake."]],
    ["Does it help?", "help", ["With what? ... My knees are worse."]],
  ],
  deal: ["Give me one. I'll take it back for you.", ["Would you? ... A thimble. It's from a woman called Anet, on a ship that was green inside. I've no more than that."], [
    ["I'll look out for her.", "take", ["Look under the bunks. She'd drop one, and swear, very softly. I used to lie there and wait for it."], { runs: 2, letter: ["a hand you don't know", ["You left a thimble on my step. I'm not Anet. Anet was my aunt.", "She used to say there was a mouse that only took sewing things. She fed it for years."]], gift: { cells: 1 } }],
    ["I'd only lose it.", "no", ["So would I. That's how I've still got it."], {}],
  ]],
});
// a midwife with a book of three hundred and eleven, who wants to know how it went
addKnotFolk("osla", {
  dish: "One lamp, standing still. And somebody talking, to nobody.",
  trace: { size: [1.3, 0.7], at: [0, 1.4, 0.15], label: "Look at the cord",
    build(L) { L.box(-0.6, 1.62, 0.1, 0.6, 1.68, 0.16, IRON, plain); for (const [x, n] of [[-0.3, 9], [0, 12], [0.28, 7]]) { L.box(x - 0.004, 1.62 - n * 0.07, 0.17, x + 0.004, 1.69, 0.178, [0.7, 0.64, 0.5], S0); for (let i = 0; i < n; i++) { const k = i % 5 === 3 ? 0.018 : 0.011; L.box(x - k, 1.6 - i * 0.07 - k, 0.174 - k, x + k, 1.6 - i * 0.07 + k, 0.174 + k, [0.7, 0.62, 0.46], S0); } } },
    words: ["Cords with knots in them, hung over a pipe. Small knots, all alike, close together. Here and there is a double one.", "Osla's cords. Somebody has been undoing a knot here and there."] },
  place: { size: [2, 1.4], build(L) {
    L.stool(-0.1, 0.5); L.chest(0.5, 0.6, 0.5, 0.4, 0.5); L.box(0.33, 0.5, 0.44, 0.67, 0.545, 0.76, [0.34, 0.2, 0.16], S0); L.box(0.345, 0.545, 0.455, 0.655, 0.55, 0.745, [0.74, 0.69, 0.56], S0); for (let i = 0; i < 8; i++) L.box(0.36 + (i % 2) * 0.15, 0.55, 0.48 + Math.floor(i / 2) * 0.06, 0.47 + (i % 2) * 0.15, 0.5515, 0.485 + Math.floor(i / 2) * 0.06, [0.36, 0.3, 0.24], S0);
    L.box(-0.85, 0, 0.35, -0.5, 0.26, 0.6, [0.3, 0.22, 0.16], S0); L.box(-0.74, 0.26, 0.45, -0.6, 0.33, 0.5, [0.2, 0.15, 0.12], S0); L.handlamp(0.62, 0.55, 0.36, { power: 2, reach: 3.8 });
  }, pose: { seat: [-0.1, 0.5, 0.46, PI / 2], arms: ["lap", "lap"], acts: L => [L.gaze("knot", 0.5, 0.5, 0.65), L.press(0, 0.45, 0.555, 0.62, [0, -1, 0], [0.7, 0, 0.7], 0.8, 0.25), ["wait", 2.6], L.press(0, 0.45, 0.555, 0.7, [0, -1, 0], [0.7, 0, 0.7], 0.5, 0.25), ["wait", 2.4], ["lap", 0, 0.8], L.gaze("knot", 0, 1.6, 3), ["wait", 4]] } }, // prettier-ignore
  open: [["Sit, if your back's bad. It's only me.", "I was told there'd been a cradle in here."], ["You. You were a big baby, I'd bet. I'm never wrong, and nobody ever checks."], ["I'd nearly given this one up. And then I heard you breathe."], ["There you are. Two hundred and nine struck off. Don't congratulate me yet."]],
  again: "Yes, dear. I'm counting, but I can stop.", bye: "I'll let you count.",
  asks: [
    ["What's in the book?", "book", ["Three hundred and eleven. I pulled them out by the head, mostly, and sent them off into this.", "I'd like to know how it went."]],
    ["What do you do when you find one?", "find", ["I ask if they eat. Then I go. They think I'm selling something."]],
    ["And if you don't find them?", "open", ["Then I leave the line open. It costs nothing, an open line."]],
  ],
  deal: ["Do you want to know about me?", ["Always. Early or late?"], [
    ["Early.", "early", ["You would be. You come through a door like it. (She writes something down, and shuts the book on it.)"], { next: ["I looked you up. I thought you might be one of mine. You're not. You'd have had a better ear."] }],
    ["Late.", "late", ["And your mother? ... No, that's all right. People never know what to do with their faces when I ask that."], { bett: ["A woman with a big book was at the lock. She wanted to know if you eat. I said, standing up."] }],
    ["Nobody ever told me.", "none", ["Then I'll put you down as on time. It's no trouble. I've got the pen in my hand."], { letter: ["Osla", ["You're on page ninety, under 'on time'. I've given you a weight as well. A good one."]] }],
  ]],
});
// a man who sells last words, and makes them himself when there are none
addKnotFolk("renko", {
  dish: "A voice, in there. The same four words, over and over.",
  trace: { size: [1.4, 0.7], at: [0, 1.15, 0.25], label: "Look at the envelopes",
    build(L) { L.box(-0.65, 1.0, 0.08, 0.65, 1.03, 0.32, WOOD, plain); for (let i = 0; i < 6; i++) { const x = -0.52 + i * 0.2; L.box(x - 0.07, 1.03, 0.14, x + 0.07, 1.2, 0.155, PALE, { ...S0, turn: [0, 0, (turnOf(L, i) - 0.5) * 0.2] }); disc((...a) => L.box(...a), x, 0.23, 0.04, 1.03, 1.05, [0.16, 0.14, 0.14], plain); } },
    words: ["Spools, each in front of its envelope. \"Father, tender.\" \"Father, tender.\" \"Husband, brave.\" \"Husband, brave, short.\"", "Renko's spools. \"Uncle, funny\" is new."] },
  place: { size: [2.2, 1.5], build(L) {
    const h = L.table(0.72, 0.7, 0.7, 1.0, 0.86); L.box(0.58, h, 0.5, 0.86, h + 0.06, 0.78, [0.3, 0.29, 0.27], { wear: 0.9, solid: false }); for (const z of [0.57, 0.71]) disc((...a) => L.box(...a), 0.76, z, 0.05, h + 0.06, h + 0.072, [0.16, 0.14, 0.14], plain);
    L.box(0.5, h, 0.92, 0.512, h + 0.24, 0.932, IRON, plain); L.box(0.46, h + 0.24, 0.9, 0.55, h + 0.29, 0.95, [0.5, 0.48, 0.5], plain); L.sheet(0.68, h, 1.02, { turn: 1.4 }); L.cup(0.95, h, 0.95, { full: [0.24, 0.13, 0.06] }); L.handlamp(0.95, h, 0.3, { power: 2, reach: 3.8 });
  }, pose: { x: 0.02, z: 0.8, face: 0, acts: L => [L.gaze("knot", 0.5, 1.1, 0.92), L.press(1, 0.52, 0.875, 0.9, [0, -1, 0], [1, 0, 0], 0.7, 0.35), ["wait", 1.2], ["say", "(softly) ... my dear.", 1.8], ["wait", 2.4], ["say", "My DEAR.", 1.4], ["wait", 2.2], ["rest", 1, 0.7], L.gaze("knot", 0.8, 1.9, 0.2), ["wait", 3.4], ["say", "... No. Dear heart.", 2], ["wait", 9]] } }, // prettier-ignore
  open: [["Ssh! ... No, go on. I'd finished dying. What is it?"], ["It's you. Say something. No, say it as if it were the last thing."], ["I've gone up. Four cells a word. People value it more."], ["You've got a good voice for an uncle. Have I said that before? I've said it in my head."]],
  again: "Quickly. I'm just getting the breathing right.", bye: "Go on. I wasn't here.",
  asks: [
    ["What are you selling?", "sell", ["What they said at the end. The families want it. I go in, and I listen, and I bring it back to them on a spool."]],
    ["Do you really hear them?", "hear", ["... It's mostly a hiss. I can't sell a hiss to a mother."]],
    ["Do they never find out?", "out", ["One of them wrote to me. \"He never called me dear in his life.\"", "She didn't ask for her money back, though."]],
  ],
  deal: ["Make one of me. For Bett.", ["What were you like? ... Oh. You want to do your own. That's very wise, people never do.", "Go on. It's running."], [
    ["\"The stove was always warm.\"", "warm", ["... Good. God, that's good. Can I use that?"], { bett: ["There was a spool on my pillow. It's you, saying that the stove was always warm. And you're sitting right there, with a biscuit.", "Don't ever do that again. ... I've put it away somewhere."] }],
    ["\"It wasn't the line's fault.\"", "line", ["(He stops the spool. He doesn't say anything clever.)", "That one's free."], { bett: ["I got a spool in the post. I listened to it, and I went and sat with the winch.", "You're not dead, so I'm asking you. Were you going to be?"] }],
    ["\"Is it on?\"", "on", ["That's how most of them start. That's most of all of them, if I'm honest."], { next: ["I sold your \"Is it on?\" Four cells. She said it was him all over."] }],
  ]],
});
// a mother of five who has one night a month to herself, and says that she's surveying
addKnotFolk("nour", {
  dish: "Somebody warm, lying down. Not moving. Breathing, though.",
  trace: { size: [1.4, 0.7], at: [0, 0.9, 0.25], label: "Read the card",
    build(L) { L.boots(-0.42, 0.32, 0, { c: [0.4, 0.24, 0.16] }); L.box(-0.62, 0.86, 0.12, 0.62, 0.866, 0.126, RED, S0); L.box(-0.2, 0.72, 0.126, 0.2, 0.98, 0.132, PALE, S0); for (let i = 0; i < 3; i++) L.box(-0.15, 0.9 - i * 0.06, 0.132, 0.15 - i * 0.05, 0.92 - i * 0.06, 0.134, [0.3, 0.24, 0.2], S0); },
    words: ["\"SURVEY. KEEP OUT.\" In very firm letters, on a red cord. A pair of good shoes stands next to it, side by side.", "\"SURVEY. KEEP OUT.\" The same firm letters. She has brought slippers this time."] },
  place: { size: [2.3, 1.5], build(L) {
    L.bunk(-0.1, 0.44, "made", [0.42, 0.26, 0.2], 1.7); L.box(0.98, 0, 0.3, 1.04, 0.5, 0.6, IRON, plain); L.chest(0.98, 0.6, 0.34, 0.34, 0.46); L.tins(0.9, 0.46, 0.56, 1, [0.4, 0.18, 0.34]); L.box(0.99, 0.565, 0.55, 1.0, 0.62, 0.56, [0.62, 0.62, 0.66], plain); L.handlamp(1.05, 0.46, 0.7, { power: 1.6, reach: 3.6 }); L.boots(-0.7, 0.98, 0, { c: [0.3, 0.3, 0.34] });
  }, pose: { seat: [0.3, 0.5, 0.52, PI / 2], arms: ["lap", "lap"], acts: L => [["set", "shut", true], ["wait", 7], ["set", "shut", false], L.gaze("knot", 0.9, 0.6, 0.6), L.press(0, 0.86, 0.58, 0.62, [0, -1, 0], [1, 0, 0.3], 0.9, 0.6), ["wait", 1.4], ["lap", 0, 1], L.gaze("knot", 0, 2.6, 2.4), ["wait", 4]] } }, // prettier-ignore
  open: [["This part's closed. I'm surveying it.", "(There is a fork in her hand, and a tin of plums next to her.)"], ["Shut the door. ... Did anybody follow you? About so high?"], ["I've surveyed nine of them now. I'm very thorough."], ["Sit down. Don't say anything.", "... That was nice. Now you can say something."]],
  again: "(One eye.) Is anybody bleeding? Then it can wait.", bye: "I'll shut the door behind me.",
  asks: [
    ["What are you surveying?", "survey", ["Whether it's quiet.", "(She listens.) It's quiet."]],
    ["Who's at home?", "home", ["Five. And him. They think I've got a post out here, one night a month. I bring home a pay for it, that I've saved up out of the bread money."]],
    ["Don't you miss them?", "miss", ["It takes an hour or so. First I hear them all through the wall, and there's nobody there. Then that goes, and I eat plums.", "By the end of the tin I want to tell somebody to blow their nose."]],
  ],
  deal: ["I'll watch the door. Sleep.", ["You'd do that? ... What do you want for it?"], [
    ["Nothing.", "nothing", ["Don't say that to me, I'll cry, and I've only got till the bell.", "... That lamp. A bit lower. There."], { letter: ["Nour", ["I slept. I dreamed that I was asleep.", "When I got in, the middle one asked what I'd surveyed. I said, four walls and a ceiling. He asked if it was a good one. It was."]] }],
    ["A plum.", "plum", ["(She looks into the tin. There are three. You can see her doing the sum.)", "... One."], { next: ["I've brought two tins. One's yours. I've written on it that it's yours, so that I don't eat it by mistake."] }],
  ]],
});
// a cook who can't taste, and goes round dead galleys for what is burnt into the pans
addKnotFolk("kolb", {
  dish: "One warm spot, low down. The size of a pan.",
  trace: { size: [1.3, 0.7], at: [0, 1.3, 0.15], label: "Read the list",
    build(L) { L.box(-0.45, 0.95, 0.07, 0.45, 1.62, 0.1, [0.17, 0.17, 0.2], { wear: 0.8, solid: false }); for (let i = 0; i < 6; i++) L.box(-0.38, 1.5 - i * 0.085, 0.1, -0.1 + 0.4 * turnOf(L, i), 1.512 - i * 0.085, 0.103, CHALK, S0); L.box(-0.3, 0, 0.12, 0.3, 0.05, 0.5, [0.4, 0.34, 0.26], S0); },
    words: ["\"Galley: small. Fat: gone. Salt: gone. Pan: good, heavy, burnt in the middle. They used to stand and talk here.\" And a mark for all of it: three out of five.", "Kolb has been through this galley. \"Pan: very good. Would have liked the cook.\" Four out of five."] },
  place: { size: [2.3, 1.5], build(L) {
    L.box(0.5, 0, 0.3, 1.05, 0.78, 1.0, [0.27, 0.26, 0.28], { wear: 1 }); L.box(0.48, 0.78, 0.28, 1.07, 0.81, 1.02, [0.2, 0.19, 0.2], { wear: 1 }); L.box(0.495, 0.3, 0.5, 0.5, 0.42, 0.8, [1, 0.5, 0.2], { solid: false, glow: 0.12, lampless: true });
    disc((...a) => L.box(...a), 0.76, 0.66, 0.17, 0.81, 1.0, [0.22, 0.21, 0.23], { wear: 1 }); disc((...a) => L.box(...a), 0.76, 0.66, 0.15, 1.0, 1.003, [0.4, 0.26, 0.13], { solid: false, rim: 0 }); L.box(0.7, 1.0, 0.6, 0.72, 1.2, 0.62, WOOD, plain);
    L.table(-0.72, 0.4, 0.7, 0.5, 0.74); L.bowl(-0.85, 0.74, 0.42, { spoon: 1 }); L.tins(-0.62, 0.74, 0.28, 3); L.box(-1.05, 1.4, 0.08, -0.4, 1.43, 0.24, WOOD, plain); L.handlamp(-0.45, 0.74, 0.3, { power: 2, reach: 3.8 }); L.lamp(0.3, 1.0, 0.7, { c: [1, 0.55, 0.25], power: 1.4, reach: 2.6 });
  }, pose: { x: 0.0, z: 0.85, face: 0, acts: L => [L.gaze("knot", 0.76, 1.0, 0.66), L.press(1, 0.66, 1.2, 0.68, [0, -1, 0], [1, 0, 0], 0.7, 0.8), L.press(1, 0.72, 1.2, 0.76, [0, -1, 0], [1, 0, 0], 0.6, 0.8), L.press(1, 0.8, 1.2, 0.68, [0, -1, 0], [1, 0, 0], 0.6, 0.8), L.press(1, 0.72, 1.2, 0.6, [0, -1, 0], [1, 0, 0], 0.6, 0.8), L.press(1, 0.66, 1.2, 0.68, [0, -1, 0], [1, 0, 0], 0.6, 0.8), L.press(1, 0.72, 1.2, 0.76, [0, -1, 0], [1, 0, 0], 0.6, 0.8), ["rest", 1, 0.8], ["set", "dropWant", 0.35], ["wait", 2.5], ["set", "dropWant", 0], L.gaze("knot", -0.8, 0.8, 0.4), ["wait", 3]] } }, // prettier-ignore
  open: [["Wipe your feet. ... No, that's habit. Are you hungry? Say yes."], ["Good. A mouth. Sit."], ["I've kept you a spoon. It's got a K on it. That's me, but it's yours."], ["You look thin. You looked thin the last time. I'm doing something wrong."]],
  again: "It isn't ready. It can hear you, you know.", bye: "It smells good.",
  asks: [
    ["What are you cooking?", "cook", ["Every ship had one dish you couldn't get next door. The cook dies, and it's gone. So I go round, and I look what's burnt into the pans."]],
    ["What does it taste of?", "taste", ["You tell me. ... No, I'm asking. I burnt my tongue out on a steam pipe, eleven years ago. I cook by people's faces."]],
    ["Who eats it all?", "eats", ["Me. Standing up. Then I wash the pan, and I hang it back where they had it. They were all very particular about where the pan goes."]],
  ],
  deal: ["Is some of that for me?", ["(He gives you a spoon. He looks at your mouth, and not at your eyes.)"], [
    ["It's good.", "good", ["You said that very fast."], { next: ["'Good', you said. I've thought about that 'good' for weeks."] }],
    ["It wants salt.", "salt", ["Salt! There! Eleven years they've all said 'good' to me. Eleven years!", "How much? Show me with your fingers. ... That's nothing! That's a sneeze!"], { runs: 2, letter: ["Kolb", ["I've got a stall, on the low quay. One pot. I've put up a sign: SAY IT.", "They do, too. It's terrible. Come and eat."]], gift: { thing: "ration" } }],
    ["It tastes of the pan.", "pan", ["What sort of pan?", "... No, that's right. That's what was in it. So that's what they ate here."], { bett: ["A cook has sent you a pan with a burnt bottom. He says you'll know. I've had soup out of it, and it tasted of somebody else's week."] }],
  ]],
});
// an old woman who has played one game by radio for thirty-one years, against somebody she calls L.
addKnotFolk("dunya", {
  dish: "She's sending. One short word, and then nothing for an hour.",
  trace: { size: [1.3, 0.7], at: [0, 1.35, 0.15], label: "Read the chalk",
    build(L) { L.box(-0.5, 0.95, 0.07, 0.5, 1.75, 0.09, [0.2, 0.2, 0.24], { wear: 0.7, solid: false }); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) L.box(s * 0.24 - 0.13, 1.62 - i * 0.075, 0.09, s * 0.24 - 0.02 + 0.12 * turnOf(L, i + s * 9), 1.632 - i * 0.075, 0.093, CHALK, S0); L.box(-0.003, 1.0, 0.09, 0.003, 1.7, 0.093, CHALK, S0); },
    words: ["\"D. 31. L. 30.\" And under it: \"Seventh peg, two left?\" The question mark has been rubbed out, and written in again.", "Dunya's chalk. \"D. 32. L. 30.\" Under it, small: \"(he's not trying)\"."] },
  place: { size: [2, 1.6], build(L) {
    L.stool(0, 0.42); const h = L.table(0, 0.98, 1.0, 0.5, 0.66); L.box(-0.2, h, 0.82, 0.2, h + 0.03, 1.16, [0.42, 0.28, 0.17], { solid: false, wear: 1 });
    for (let i = 0; i < 16; i++) L.box(-0.165 + (i % 4) * 0.1, h + 0.03, 0.86 + Math.floor(i / 4) * 0.08, -0.145 + (i % 4) * 0.1, h + (hash(i * 5) > 0.5 ? 0.075 : 0.031), 0.88 + Math.floor(i / 4) * 0.08, hash(i * 3) > 0.5 ? [0.72, 0.68, 0.58] : [0.17, 0.13, 0.12], plain);
    L.box(0.28, h, 0.86, 0.46, h + 0.16, 1.1, [0.24, 0.27, 0.27], { solid: false, wear: 0.9 }); L.box(0.31, h + 0.1, 1.1, 0.36, h + 0.13, 1.105, [1, 0.6, 0.2], { solid: false, glow: 0.12, lampless: true }); L.box(0.44, h + 0.16, 0.9, 0.446, h + 0.62, 0.906, IRON, plain); L.handlamp(-0.4, h, 0.86, { power: 2, reach: 3.8 }); L.stool(0.62, 0.45, true);
  }, pose: { seat: [0, 0.42, 0.46, PI / 2], arms: ["lap", "lap"], acts: L => [L.gaze("knot", 0, 0.7, 1.0), ["wait", 6], L.press(1, -0.1, 0.72, 0.92, [0, -1, 0], [0, 0, 1], 1, 0.6), ["wait", 1.6], ["lap", 1, 1.2], L.gaze("knot", 0.4, 0.8, 1.0), ["wait", 5]] } }, // prettier-ignore
  open: [["Don't talk. It's not my turn.", "... It hasn't been my turn for nineteen days."], ["You've come at a bad moment. I'm winning."], ["Sit on the left. The right is where he'd sit."], ["I've started playing both. He's better than I remembered."]],
  again: "Is it about the pegs? No? Then be quick.", bye: "Your move.",
  asks: [
    ["Who are you playing?", "who", ["I've never seen him. He's a voice, and a peg. L., he calls himself.", "He coughs, before he does something stupid."]],
    ["How long have you been at it?", "long", ["Thirty-one years. We don't talk. He said 'good evening' to me once, and I said, is that a move?"]],
    ["Why play it in here?", "here", ["His side was the clearer on nights when I was near a wreck like this. So I go and look for where he sat. I'm not going to say anything to him. I'd just like to see the chair."]],
  ],
  deal: ["Let me play one for him.", ["You? Do you know how? ... Nobody ever says no to that. They say 'a little'.", "It's your side. You're losing."], [
    ["The long peg. Right to the end.", "long", ["...", "Nobody does that. There's a reason why nobody does that. (She looks at it for a while.) I'll need the night."], { runs: 1, radio: "An old woman, very clear: \"Long peg, third hole. That's my answer. Tell whoever it was that they should be ashamed. It took me nine days.\"" }],
    ["One small step, on the left.", "small", ["That's what he'd do if he had a cold."], { next: ["You did a small step, that time. I've lost by it. I've gone through it all backwards, and it was that."] }],
    ["I'll wait.", "wait", ["You'll WAIT? You can't wait. It isn't in the rules.", "(She looks it up. She has the rules in her sleeve.) ... It's in the rules."], { bett: ["There's a woman on the radio, says to tell you it's still your turn. She says she's got time. She sounded very cross about it."] }],
  ]],
});
// a mender, who once signed for ten valves and had looked at nine
addKnotFolk("olen", {
  dish: "Somebody's hammering in her. A small hammer. Very polite.",
  trace: { size: [1.3, 0.7], at: [0, 1.5, 0.2], label: "Read the tag",
    build(L) { L.box(-0.6, 1.62, 0.09, 0.6, 1.64, 0.11, [0.55, 0.3, 0.16], { kind: "rubber", solid: false }); for (let i = 0; i < 9; i++) L.box(-0.56 + i * 0.14, 1.612, 0.085, -0.545 + i * 0.14, 1.648, 0.116, [0.72, 0.68, 0.56], S0); L.box(-0.04, 1.42, 0.1, 0.04, 1.54, 0.104, PALE, S0); L.box(-0.002, 1.54, 0.1, 0.002, 1.62, 0.104, [0.7, 0.64, 0.5], S0); L.handlamp(0.4, 1.64, 0.1, { power: 1.5 }); },
    words: ["A lamp that burns, where none did. The wire is new, and tied down at every hand's breadth. On it hangs a tag: \"O. Will want looking at in ten years.\"", "Another lamp mended, and another tag. \"O. Ten years. Mind the step.\""] },
  place: { size: [2, 1.5], build(L) {
    L.box(-0.95, 0.5, 0.12, 0.95, 0.6, 0.22, [0.42, 0.4, 0.42], { wear: 1, solid: false }); L.box(0.3, 0.46, 0.1, 0.44, 0.64, 0.24, BRASS, plain); L.box(0.33, 0.35, 0.2, 0.41, 0.5, 0.26, BRASS, plain); L.box(-0.6, 0.6, 0.13, -0.52, 1.9, 0.21, [0.42, 0.4, 0.42], plain);
    L.box(-0.5, 0, 0.45, 0.02, 0.012, 0.8, [0.3, 0.22, 0.17], S0); for (let i = 0; i < 5; i++) L.box(-0.45 + i * 0.09, 0.012, 0.5, -0.42 + i * 0.09, 0.03, 0.68 + 0.02 * i, [0.56, 0.56, 0.6], plain); L.tins(0.62, 0, 0.35, 1); L.handlamp(0.7, 0, 0.62, { power: 2.4, reach: 4 });
  }, pose: { x: 0.24, z: 0.98, face: -PI / 2, acts: L => [["set", "crouchWant", 0.85], ["set", "leanWant", 0.42], L.gaze("knot", 0.37, 0.5, 0.2), L.press(1, 0.3, 0.57, 0.27, [0, 0, -1], [0, 0.3, -1], 0.9, 0.8), ["wait", 1.8], L.press(1, 0.38, 0.6, 0.28, [0, 0, -1], [0, 0.3, -1], 0.5, 0.8), ["sfx", "clank", 0.25], ["wait", 1.4], L.press(1, 0.3, 0.57, 0.27, [0, 0, -1], [0, 0.3, -1], 0.5, 0.8), ["wait", 2.4], ["rest", 1, 0.7], ["set", "leanWant", 0.2], ["wait", 2.6]] } }, // prettier-ignore
  open: [["Hold that. ... No, with your thumb.", "... Thank you. Who are you?"], ["Thumb. ... You remembered."], ["It doesn't drip any more. Listen. That was me."], ["That's sixty. Of these, I mean. You'll count yours in parts, I expect."]],
  again: "Don't let go of anything.", bye: "I'll leave you to it.",
  asks: [
    ["Why do you mend it? She's dead.", "why", ["It was dripping."]],
    ["Who's it for?", "for", ["Whoever comes. You came. You didn't get a drip on your neck, did you? So."]],
    ["Have you always done this?", "always", ["No. I had a post. There's a ship that had me down for the valves, on a rest day. Ten valves. I signed for ten.", "It's always a valve, isn't it. It's never anything you could have been proud of."]],
  ],
  deal: ["Can I hold something?", ["The light. No, lower. No, on the thing. Not on me."], [
    ["(Hold it quite still.)", "still", ["(It takes a quarter of an hour. He talks to the pipe, and not to you.)", "... There. You've a good arm. People always start looking about."], { runs: 1, bett: ["Somebody's mended my tap in the night. It's dripped since my mother. I lay there, and I thought I'd died.", "There's a tag on it. \"O. Will want looking at in ten years.\""] }],
    ["What does this bit do?", "ask", ["That? That's a union. It holds two pipes together that would otherwise have nothing to say to each other.", "I tell that one every time somebody asks. That's four times now."], { next: ["You asked me what a union was. I've got a better one now. ... No. It's gone."] }],
  ]],
});
// a man who goes after debts, and is always glad to find somebody dead
addKnotFolk("ziv", {
  dish: "A small boat on her far side. Very clean, with a number on it.",
  trace: { size: [1.2, 0.6], at: [0, 1.45, 0.15], label: "Read the notice",
    build(L) { L.pinned(0, 1.45, 41); L.box(-0.05, 1.24, 0.085, 0.05, 1.34, 0.089, RED, S0); L.box(-0.2, 1.62, 0.08, 0.2, 1.64, 0.1, IRON, plain); },
    words: ["A notice, stamped, on a door that nobody will come through. \"To be here on rest day, at the second bell, with 14 cells, or a reason.\"", "One of Ziv's notices. This time \"or a reason\" has been underlined."] },
  place: { size: [2, 1.5], build(L) {
    L.box(-0.32, 0, 0.42, 0.32, 0.42, 0.74, [0.2, 0.17, 0.17], { wear: 0.8 }); for (const x of [-0.24, 0.16]) L.box(x, 0.18, 0.74, x + 0.08, 0.24, 0.75, BRASS, plain); L.box(-0.33, 0.4, 0.41, 0.33, 0.44, 0.75, [0.25, 0.21, 0.2], plain);
    for (let i = 0; i < 3; i++) L.sheet(0.62 + (i % 2) * 0.06, i * 0.012, 0.7 + i * 0.1, { turn: 0.1 * i }); L.box(0.55, 0, 1.02, 0.57, 0.012, 1.18, [0.2, 0.2, 0.24], plain); L.handlamp(0.78, 0, 0.45, { power: 2.4, reach: 4 }); L.boots(-0.62, 0.3, 0, { c: [0.2, 0.17, 0.17] });
  }, pose: { seat: [0, 0.62, 0.44, PI / 2], arms: ["lap", "lap"], acts: L => [L.gaze("knot", 0.2, 0.2, 1.4), ["wait", 5], L.gaze("knot", 1.4, 1.5, 3), ["wait", 1.6], L.gaze("knot", 0.1, 0.4, 1.0), ["nod"], ["wait", 3], ["set", "dropWant", 0.4], ["wait", 4], ["set", "dropWant", 0]] } }, // prettier-ignore
  open: [["Are you on my list? ... No. You'd have run."], ["You again. You don't owe anybody anything. I looked you up. It was a slow day."], ["They've let me go, up at the house. I'm only finishing the round."], ["There's three left on the list. One of them's me."]],
  again: "Is it a payment? No. It's never a payment.", bye: "I don't owe you a goodbye.",
  asks: [
    ["Who are you looking for?", "who", ["People who owe. If they're dead, it's struck. If they're only gone, it goes to the next in the family.", "So you see, I'm always very pleased to find one. Dead, I mean. I say a few words."]],
    ["Who gets the money?", "house", ["A house. I've never seen anybody go in, or come out. The door is beautifully painted."]],
    ["Do you like the work?", "like", ["I like the walking. Then you're there, and there's a door, with a child behind it that says there's nobody home.", "I write that down. \"Nobody home, said the child.\" It's good for three weeks."]],
  ],
  deal: ["Strike one out. Who'd know?", ["(He looks at the page for a long time.) There's a woman who owes for the bed she gave birth in. Eleven cells.", "And a man who owes for a door. He never got the door."], [
    ["The bed.", "bed", ["(He draws a line. It's very straight.)", "There. My hand's quite steady. Look at that."], { runs: 2, letter: ["a hand you don't know", ["We've been told that we don't owe for the bed any more. We don't know who to thank, so we're writing to all the tugs.", "She's three. She jumps on it."]] }],
    ["The door.", "door", ["(He strikes it.) I'll have to give a reason. ... \"No door.\"", "That's the first time I've put down something that was simply so."], { next: ["That man with the door wrote to the house, to say thank you, and could he now have the door. I had to stand in a cupboard for an hour."] }],
    ["Your own.", "own", ["How did you... Everybody who works for them owes them. It's how you get in.", "(He shuts the case.) No. I'd know."], {}],
  ]],
});

// ==================================================================================================================
// THE FINDS. beats: [first, heart]: two places; the words are the tie's (a, b). ends: what you can do there with your own hands, once you have looked.   form: which of its shapes this tie needs
// ==================================================================================================================
const of = (d, o) => o[d.form] || o.or; // (what a shape has of its own, or else what all have)
addKnotFind("coat", { name: "Another man's coat", radio: "\"Who's there?\" \"It's me.\" \"You're in already.\"",
  beats: [
    { size: [1.4, 0.8], at: [0, 1.25, 0.45], label: "Look in the locker", build(L, T, form) { for (const x of [-0.55, -0.02, 0.51]) L.box(x, 0, 0.08, x + 0.03, 1.8, 0.5, [0.3, 0.33, 0.35], { wear: 0.9 }); L.box(-0.55, 1.8, 0.08, 0.54, 1.83, 0.5, [0.3, 0.33, 0.35], { wear: 0.9 }); L.box(-0.52, 1.1, 0.1, 0.51, 1.12, 0.48, IRON, plain); L.box(0.01, 0.03, 0.48, 0.51, 1.8, 0.5, [0.34, 0.37, 0.39], { wear: 1 }); L.box(-0.3, 1.12, 0.3, -0.18, 1.123, 0.38, PALE, S0); if (form === "two") L.box(-0.42, 1.12, 0.24, -0.34, 1.15, 0.4, [0.5, 0.46, 0.4], S0), L.box(-0.16, 1.12, 0.3, -0.04, 1.123, 0.38, PALE, S0); L.boots(-0.28, 0.32, 0.03, { c: [0.26, 0.2, 0.16] }); } }, // prettier-ignore
    { size: [1.7, 1.1], at: [-0.25, 0.75, 0.55], label: "Look at him", build(L, T, form) { L.dead("man", -0.25, 0.42, "sit", PI / 2, { h: 1.76, fat: form === "thin" ? -0.7 : -0.3, broad: 1, skin: 13, hair: [0.32, 0.25, 0.18], style: "short", gaunt: 1, beard: "short", top: "coat", suit: [0.36, 0.24, 0.15], patch: [0.28, 0.2, 0.14], under: [0.4, 0.38, 0.34], dark: [0.2, 0.17, 0.16], side: 1 }); L.cup(0.35, 0, 0.5); L.handlamp(0.55, 0, 0.35, { dead: true }); } }, // prettier-ignore
  ],
  ends: { cut: { do: "Cut the name out of the collar", say: d => (d.form === "two" ? "You cut them out, the one name and the other. Two clean squares." : "You cut it out with your knife. It leaves a clean square in the collar."), after: { bett: ["There was a square of cloth in your pocket, with a name on it. I've washed it with the rest. ... Should I have?"] } }, pin: { do: "Turn the collar down, so that it shows", say: "You turn it down, and straighten it. Whoever comes next will read it.", after: { runs: 1, bett: ["The relay rang. Some salvager found a man, dead, with his name showing. He's on a list now. They were very pleased. They like it when it's easy."] } } }, // prettier-ignore
});
addKnotFind("gifts", { name: "The right one", radio: "Paper, being folded. Somebody hums while they do it.",
  beats: [
    { size: [1.6, 1], at: [0, 0.75, 0.45], label: "Look at the small bunk", build(L, T, form) { L.bunk(0, 0.4, "made", [0.4, 0.34, 0.5], 1.25); if (form === "died") L.box(-0.62, 0.5, 0.74, 0.1, 0.8, 0.745, [0.6, 0.56, 0.46], { ...S0, solid: false }); L.pinned(0.15, 1.4, form === "died" ? 31 : 32); L.toyship(-0.35, 0.53, 0.3); } }, // prettier-ignore
    { size: [2.1, 0.9], at: [0, 1.1, 0.4], label: "Look at the parcels", build(L, T, form) { for (const y of [0.62, 1.08]) L.box(-0.95, y, 0.08, 0.95, y + 0.03, 0.4, WOOD, { wear: 1 }); for (const x of [-0.97, 0.94]) L.box(x, 0, 0.08, x + 0.03, 1.5, 0.4, WOOD, plain); for (let i = 0; i < 14; i++) { if (i === 2 && form === "died") continue; const x = -0.82 + (i % 7) * 0.27, y = i < 7 ? 1.11 : 0.65, s = 0.06 + 0.035 * hash(i * 3), h = 0.08 + 0.1 * hash(i * 5), k = 1 - i * 0.03, c = [[0.6 * k, 0.24 * k, 0.18 * k], [0.26 * k, 0.38 * k, 0.46 * k], [0.62 * k, 0.5 * k, 0.26 * k]][i % 3]; L.box(x - s, y, 0.16, x + s, y + h, 0.32, c, S0); L.box(x - 0.008, y - 0.0005, 0.157, x + 0.008, y + h + 0.004, 0.323, [0.78, 0.74, 0.62], S0); L.box(x - s - 0.002, y + h * 0.5 - 0.006, 0.156, x + s + 0.002, y + h * 0.5 + 0.006, 0.324, [0.78, 0.74, 0.62], S0); } } }, // prettier-ignore
  ],
  ends: { open: { do: "Open the last one", say: d => of(d, { died: "Gloves, for grown hands. They'd had to guess. The paper is a ration sack, with stars drawn on it.", or: "Boots, second hand, for a man. On the paper are four sizes, and then a question mark." }), after: { bett: ["You've got wool on your sleeve. Good wool. Where's the rest of it?"] } }, take: { do: "Put number 5 in your bag", say: "It weighs nothing, and it rattles.", after: { bett: ["What's this? \"5\"? ... No, I won't open it. It says 5. I'm not five."] } } }, // prettier-ignore
});
addKnotFind("bench", { name: "Nearly done", radio: "A file on wood, and somebody blowing off the dust. \"Nearly.\"",
  beats: [
    { size: [1.9, 1], at: [0.1, 0.75, 0.6], label: "Look at the bed", build(L, T, form) { L.bunk(0, 0.42, "made", [0.3, 0.36, 0.34], 1.7); if (form === "strings") { L.box(0.1, 0.55, 0.42, 0.19, 0.58, 0.53, [0.3, 0.2, 0.14], S0); for (let i = 0; i < 4; i++) L.box(0.19, 0.55, 0.42 + i * 0.028, i > 1 ? 0.28 : 0.22, 0.575, 0.442 + i * 0.028, [0.3, 0.2, 0.14], S0); } else { L.boots(-0.55, 0.92, 0, { one: true }); L.box(0.86, 0, 0.18, 0.9, 1.15, 0.22, WOOD, plain); L.box(0.8, 1.15, 0.12, 0.96, 1.2, 0.28, WOOD, plain); if (form === "leg") for (let i = 0; i < 3; i++) L.box(0.3, 1.12 - i * 0.045, 0.075, 0.46, 1.126 - i * 0.045, 0.079, CHALK, S0); else for (let i = 0; i < 5; i++) L.box(-0.2 + i * 0.12, 0, 0.94, -0.13 + i * 0.12, 0.035, 0.975, [0.42, 0.3, 0.2], plain); } } }, // prettier-ignore
    { size: [1.9, 0.9], at: [0, 0.95, 0.5], label: "Look at the bench", build(L, T, form) { const h = L.table(0, 0.42, 1.5, 0.6, 0.84, [0.4, 0.29, 0.19]); L.box(0.48, h, 0.3, 0.68, h + 0.1, 0.5, IRON, plain); for (let i = 0; i < 9; i++) L.box(-0.6 + hash(i) * 1.1, h, 0.55 + hash(i * 3) * 0.12, -0.57 + hash(i) * 1.1, h + 0.006, 0.6 + hash(i * 3) * 0.12, [0.66, 0.5, 0.3], { ...S0, turn: [0, i, 0] });
      if (form === "strings") { L.box(-0.42, h, 0.3, -0.06, h + 0.08, 0.52, [0.48, 0.28, 0.14], { solid: false }); L.box(-0.3, h + 0.08, 0.37, -0.2, h + 0.0815, 0.45, BLACK, S0); L.box(-0.06, h + 0.04, 0.385, 0.32, h + 0.075, 0.435, [0.3, 0.18, 0.1], { solid: false }); for (let i = 0; i < 3; i++) (L.box(-0.38, h + 0.092, 0.393 + i * 0.011, 0.28, h + 0.094, 0.395 + i * 0.011, [0.7, 0.7, 0.72], S0), L.box(0.2 + i * 0.035, h + 0.05, 0.36, 0.212 + i * 0.035, h + 0.062, 0.385, [0.24, 0.15, 0.1], plain)); } // prettier-ignore
      else { L.box(-0.52, h, 0.36, -0.12, h + 0.09, 0.48, [0.56, 0.4, 0.24], { solid: false }); L.box(-0.12, h + 0.01, 0.38, 0.22, h + 0.08, 0.46, [0.52, 0.36, 0.22], { solid: false }); L.box(0.22, h, 0.34, 0.28, h + 0.2, 0.5, [0.52, 0.36, 0.22], { solid: false }); for (const x of [-0.46, -0.3]) L.box(x, h - 0.001, 0.35, x + 0.03, h + 0.094, 0.49, [0.26, 0.17, 0.12], S0); } } }, // prettier-ignore
  ],
  ends: { done: { do: d => of(d, { strings: "Cut a peg, and fit it", knee: "Finish the knee", or: "Put the buckles on" }), say: d => of(d, { strings: "You cut one from a chair leg. It's ugly, and it holds. You pluck the string, once, and stand there until it's quite finished.", knee: "A pin, two washers, a drop of oil. It bends. It bends very politely.", or: "You find two on an old harness. They sit as if they'd been meant for it." }), after: { bett: ["You were quiet in there, for a good long while. I had my hand on the brake. And you come home with wood dust on you."] } }, strip: { do: "Strip it for parts", say: "Four parts' worth. It takes you as long as a cup of tea.", go: () => tailGet({ parts: 4 }, true), after: { bett: ["These parts have been sanded. Who sands a part? ... Don't tell me."] } } }, // prettier-ignore
});
addKnotFind("beans", { name: "The show of beans", radio: "Something small dropping into a jar. And again. Forty times or so.",
  beats: [
    { size: [1.9, 0.9], at: [0, 1.1, 0.4], label: d => of(d, { short: "Count the cups", or: "Read the paper" }), build(L, T, form) { if (form === "short") for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const x = -0.8 + i * 0.16, y = 1.6 - r * 0.3; L.box(x - 0.006, y, 0.08, x + 0.006, y + 0.012, 0.15, IRON, plain); L.box(x - 0.035, y - 0.1, 0.1, x + 0.035, y - 0.01, 0.17, [[0.5, 0.36, 0.26], [0.42, 0.44, 0.46], [0.5, 0.47, 0.4]][(i + r) % 3], plain); } else { const h = L.table(0, 0.45, 1.5, 0.6); L.bowl(-0.5, h, 0.42, { spoon: 1 }); L.bowl(0.45, h, 0.42, { spoon: -1 }); L.sheet(0, h, 0.45, { turn: 0.2 }); L.stool(-0.4, 0.75, true); } } }, // prettier-ignore
    { size: [1.5, 0.8], at: [0, 1.0, 0.45], label: "Count the beans", build(L, T, form) { L.box(-0.6, 1.2, 0.07, 0.6, 1.85, 0.1, [0.16, 0.2, 0.19], { wear: 0.8, solid: false }); const n = form === "double" ? [20, 21] : [19, 21]; digits((...q) => L.box(...q), n[0], -0.28, 1.4, 0.102, 0.2, [0.86, 0.82, 0.7], 1); digits((...q) => L.box(...q), n[1], 0.28, 1.4, 0.102, 0.2, [0.86, 0.82, 0.7], 1); for (const s of [-1, 1]) L.box(s * 0.28 - 0.14, 1.7, 0.1, s * 0.28 + 0.14, 1.715, 0.103, CHALK, S0); L.box(-0.65, 0.82, 0.08, 0.65, 0.86, 0.5, WOOD, { wear: 1 }); for (const x of [-0.6, 0.54]) L.box(x, 0, 0.1, x + 0.06, 0.82, 0.46, WOOD, plain); for (const s of [-1, 1]) { disc((...a) => L.box(...a), s * 0.28, 0.3, 0.09, 0.86, 1.0, s < 0 ? [0.68, 0.63, 0.5] : [0.2, 0.13, 0.12], plain); disc((...a) => L.box(...a), s * 0.28, 0.3, 0.092, 1.02, 1.05, [0.5, 0.48, 0.44], plain); } } }, // prettier-ignore
  ],
  ends: { right: { do: d => of(d, { cheat: "Put the board right", double: "Take one off the board", short: "Write what is missing under it" }), say: d => of(d, { cheat: "You rub out both numbers, and write them the other way round. It takes a moment. It took him a moment, too.", double: "You make a twenty of the twenty-one. Now nothing has been decided.", short: "\"And 3?\" you write. Your figures look much newer than theirs." }), after: { bett: ["You've chalk on your fingers. ... Did you win?"] } }, eat: { do: "Take the beans along", say: "You pour the one jar on top of the other. They don't mind.", go: () => tailGet({ thing: "ration" }, true), after: { bett: ["Good beans. Two sorts, though, and they don't cook the same. One lot's gone to mush, and the other lot's still arguing."] } } }, // prettier-ignore
});
addKnotFind("sign", { name: "The red hand", radio: "\"Don't cough.\" Then somebody coughs, on purpose, badly.",
  beats: [
    { size: [1.4, 0.8], at: [0, 1.35, 0.2], label: "Read the list", build(L, T, form) { L.box(-0.5, 0.95, 0.07, 0.5, 1.02, 0.4, WOOD, { wear: 1 }); L.pinned(0, 1.45, form === "food" ? 51 : 52); L.bowl(-0.3, 1.02, 0.24); L.box(-0.6, 0, 0.1, -0.55, 0.95, 0.36, WOOD, plain); L.box(0.55, 0, 0.1, 0.6, 0.95, 0.36, WOOD, plain); } }, // prettier-ignore
    { size: [2, 1.2], at: [0.1, 1.2, 0.5], label: "Look behind the sign", build(L, T, form) {
      // a small room in the room: its door stands ajar, with a red hand on it
      for (const x of [-0.95, 0.91]) L.box(x, 0, 0.08, x + 0.04, 2, 0.9, [0.4, 0.36, 0.3], { wear: 0.9 }); L.box(-0.95, 2, 0.08, 0.95, 2.05, 0.9, [0.4, 0.36, 0.3], { wear: 0.9 }); L.box(-0.95, 0, 0.86, -0.2, 2, 0.9, [0.44, 0.4, 0.33], { wear: 1 });
      L.box(-0.72, 1.25, 0.9, -0.44, 1.5, 0.906, RED, S0); for (let i = 0; i < 4; i++) L.box(-0.7 + i * 0.065, 1.5, 0.9, -0.655 + i * 0.065, 1.66, 0.906, RED, S0); L.box(-0.8, 1.0, 0.9, -0.34, 1.12, 0.906, PALE, S0);
      if (form === "food") { for (const y of [0.4, 0.85, 1.3]) L.box(-0.2, y, 0.1, 0.9, y + 0.025, 0.36, WOOD, plain); for (let s = 0; s < 3; s++) L.tins(-0.1, 0.425 + s * 0.45, 0.22, 8 - s, [[0.55, 0.28, 0.14], [0.3, 0.4, 0.3], [0.5, 0.44, 0.2]][s]); L.heap(0.55, 0.62, [0.62, 0.58, 0.5], 0.5); }
      else { L.box(-0.1, 0, 0.14, 0.88, 0.1, 0.62, [0.4, 0.37, 0.33], S0); L.cloth(0.4, 0.1, 0.38, 0.7, 0.42, 0.04, [0.5, 0.36, 0.24]); for (let i = 0; i < 9; i++) { const x = -0.05 + 0.1 * i, y = 0.42 + 0.07 * i; L.box(x - 0.025, y, 0.08, x + 0.025, y + 0.06, 0.084, [[0.7, 0.4, 0.2], [0.3, 0.45, 0.55], [0.75, 0.7, 0.55]][i % 3], S0); L.box(x - 0.01, y + 0.065, 0.08, x + 0.01, y + 0.09, 0.084, [0.75, 0.7, 0.55], S0); } }
      L.handlamp(0.8, 0, 0.74, { power: 1.8 });
    } },
  ],
  ends: { down: { do: "Take the sign down", say: "It comes off in one piece. The door is a different colour under it. It goes in your bag.", after: { bett: ["There's a red hand on my door. SICK, KEEP OUT. I've been standing there, knocking at my own door."] } }, tins: { only: ["food"], do: "Take what you can carry", say: "Fish, beans, fish, and something without a label.", go: () => (tailGet({ thing: "tin" }, true), tailGet({ parts: 3 }, true)) }, lamp: { only: ["child"], do: "Take the cloth off the lamp", say: "There's a spark in it still. For about a minute you can see all the drawings at once." } }, // prettier-ignore
});
addKnotFind("roster", { name: "All the nights", radio: "\"All well.\" \"All well.\" \"All well.\" One voice, all night.",
  beats: [
    { size: [1.7, 1], at: [0, 0.85, 0.5], label: "Look at the night desk", build(L, T, form) { const h = L.table(0, 0.45, 1.4, 0.7, 0.76); L.handlamp(-0.5, h, 0.3, { dead: true }); disc((...a) => L.box(...a), 0.5, 0.3, 0.05, h, h + 0.06, BRASS, plain); if (form === "food") (L.bowl(0.1, h, 0.45, { spoon: 1, food: [0.36, 0.28, 0.16] }), L.sheet(-0.2, h, 0.5)); if (form === "eyes") (L.box(0.0, h, 0.36, 0.24, h + 0.07, 0.52, [0.46, 0.44, 0.4], plain), L.box(0.02, h + 0.07, 0.38, 0.22, h + 0.071, 0.5, BLACK, S0), L.sheet(-0.2, h, 0.48, { turn: 0.3 })); if (form === "hide") (L.box(-0.62, 0, 0.16, 0.62, 0.07, 0.74, [0.36, 0.34, 0.3], S0), L.cloth(0.1, 0.07, 0.46, 0.8, 0.5, 0.05, [0.3, 0.3, 0.38]), L.sheet(-0.42, 0.08, 0.5, { turn: 0.4 })); L.stool(0.62, 0.85); } }, // prettier-ignore
    { size: [1.7, 0.7], at: [0, 1.4, 0.2], label: "Look at the board", build(L, T, form) { L.box(-0.75, 0.9, 0.07, 0.75, 1.9, 0.1, WOOD, { wear: 0.9, solid: false }); L.box(-0.75, 1.42, 0.1, 0.75, 1.428, 0.104, CHALK, S0); for (let i = 0; i < 7; i++) { const x = -0.6 + i * 0.2; L.box(x - 0.01, 1.74, 0.1, x + 0.01, 1.755, 0.14, IRON, plain); L.box(x - 0.06, 1.6, 0.105, x + 0.06, 1.73, 0.115, [0.6, 0.46, 0.28], plain); L.box(x - 0.04, 1.66, 0.115, x + 0.035, 1.672, 0.117, [0.2, 0.14, 0.1], S0); } for (let i = 0; i < 11; i++) { const x = -0.6 + (i % 6) * 0.24, y = 1.3 - Math.floor(i / 6) * 0.2; L.box(x - 0.055, y - 0.1, 0.105, x + 0.055, y, 0.113, [0.46, 0.46, 0.46], plain); } } }, // prettier-ignore
  ],
  ends: { share: { do: "Share out the nights", say: "You hang the others along the week, one after the other. He gets the rest day.", after: { bett: ["I dreamed that somebody else had the winch tonight. I slept straight through. It was horrible."] } }, tag: { do: "Take one of his tags along", say: "BAKO, on tin. The hole has been worn into a slot.", after: { bett: ["Who's Bako? ... Well, he's on the hook by the stove now. He can have the early watch."] } } }, // prettier-ignore
});
addKnotFind("radio", { name: "Heard: nothing", radio: "\"Did you hear that?\" \"No.\" \"No. Nor did I.\"",
  beats: [
    { size: [1.3, 0.8], at: [0, 1.05, 0.4], label: "Read the radio book", build(L) { L.box(-0.4, 0, 0.12, 0.4, 0.9, 0.5, [0.34, 0.27, 0.2], { wear: 0.9 }); L.box(-0.3, 0.9, 0.18, 0.3, 0.93, 0.46, [0.3, 0.2, 0.16], S0); for (const s of [-1, 1]) { L.box(s * 0.145 - 0.13, 0.93, 0.2, s * 0.145 + 0.13, 0.936, 0.44, [0.74, 0.69, 0.56], S0); for (let i = 0; i < 5; i++) L.box(s * 0.145 - 0.1, 0.936, 0.23 + i * 0.04, s * 0.145 + 0.02 + 0.07 * hash(i + s), 0.9375, 0.236 + i * 0.04, [0.36, 0.3, 0.24], S0); } } }, // prettier-ignore
    { size: [1.6, 0.9], at: [0, 1.0, 0.45], label: "Listen to the set", build(L) { const h = L.table(0, 0.4, 1.3, 0.6); L.box(-0.45, h, 0.14, 0.35, h + 0.42, 0.42, [0.22, 0.26, 0.26], { wear: 0.9 }); for (const x of [-0.3, 0.02]) disc((...a) => L.box(...a), x, 0.52, 0.07, h + 0.001, h + 0.014, [0.16, 0.14, 0.14], plain); L.box(-0.38, h + 0.28, 0.42, 0.0, h + 0.36, 0.425, [0.9, 0.6, 0.28], { solid: false, glow: 0.08, lampless: true }); for (let i = 0; i < 4; i++) L.box(-0.36 + i * 0.12, h + 0.1, 0.42, -0.31 + i * 0.12, h + 0.15, 0.44, [0.5, 0.46, 0.4], plain); L.box(0.44, h, 0.3, 0.56, h + 0.05, 0.5, [0.3, 0.22, 0.16], plain); L.box(0.42, h + 0.05, 0.26, 0.6, h + 0.1, 0.3, [0.17, 0.16, 0.18], plain); L.stool(0.5, 0.73); } }, // prettier-ignore
  ],
  ends: { answer: { do: "Press the key, and answer", say: d => of(d, { near: "\"I can see you,\" you say. You let go of the key. It hisses for a long time.", aft: "\"I'm at your door,\" you say. You let go of the key. It hisses, and you'd swear it's a room, with somebody not breathing in it.", or: "\"Good evening,\" you say. \"We're not counting anything.\" You let go of the key. It hisses." }), after: { bett: ["Was that you, on the dish? Talking to somebody? There was nobody there to talk to.", "I said good evening as well, after you. It seemed rude not to."] } }, spool: { do: "Take the spool along", say: "It's the size of a biscuit. You put it in with the bandages.", after: { bett: ["I played that spool of yours, while you slept. Then I sat down a bit, and I left the radio on. I leave it on now."] } } }, // prettier-ignore
});
addKnotFind("wall", { name: "Behind the panel", radio: "Somebody breathing, very slowly. And somebody else, slower.",
  beats: [
    { size: [1.2, 0.7], at: [0, 1.45, 0.2], label: "Look at the gauge", build(L, T, form) { L.box(-0.16, 1.5, 0.07, 0.16, 1.82, 0.13, [0.5, 0.47, 0.4], plain); L.box(-0.13, 1.53, 0.13, 0.13, 1.79, 0.134, [0.8, 0.77, 0.66], S0); L.box(-0.1, 1.6, 0.134, 0.0, 1.61, 0.138, RED, { ...S0, turn: [0, 0, 0.5] }); L.box(-0.02, 0.9, 0.08, 0.02, 1.5, 0.12, IRON, plain); if (form === "last") for (let i = 0; i < 7; i++) { L.box(-0.4, 1.4 - i * 0.07, 0.075, -0.14 - 0.08 * hash(i), 1.412 - i * 0.07, 0.078, CHALK, S0); if (i < 6) L.box(-0.42, 1.403 - i * 0.07, 0.078, -0.1, 1.408 - i * 0.07, 0.08, RED, S0); } else L.pinned(0.32, 1.3, 61); } }, // prettier-ignore
    { size: [1.7, 0.8], at: [0, 0.8, 0.45], label: "Look behind the panel", build(L, T, form) { L.box(-0.8, 0, 0.08, -0.62, 1.7, 0.42, [0.36, 0.37, 0.4], { wear: 0.9 }); L.box(0.62, 0, 0.08, 0.8, 1.7, 0.42, [0.36, 0.37, 0.4], { wear: 0.9 }); L.box(-0.8, 1.3, 0.08, 0.8, 1.7, 0.42, [0.36, 0.37, 0.4], { wear: 0.9 }); L.box(0.5, 0, 0.5, 0.78, 1.25, 0.53, [0.4, 0.41, 0.44], { wear: 1 }); for (let i = 0; i < 6; i++) { const x = -0.5 + i * 0.2; disc((...a) => L.box(...a), x, 0.24, 0.08, 0, 0.72, [0.24, 0.36, 0.4], { wear: 1 }); disc((...a) => L.box(...a), x, 0.24, 0.03, 0.72, 0.8, BRASS, plain); } for (let i = 0; i < 5; i++) (L.box(0.53, 1.12 - i * 0.1, 0.494, 0.64, 1.13 - i * 0.1, 0.5, CHALK, S0), form !== "last" && L.tally(0.67, 1.09 - i * 0.1, 3, 5, { d: 0.494, s: 0.6 })); if (form === "five") L.stool(-0.3, 0.68); } }, // prettier-ignore
  ],
  ends: { air: { do: "Fill your tank from the bottles", say: d => of(d, { last: "You have to use a wrench, and both arms. Then it comes. It tastes of rubber.", or: "It hisses into your tank. It tastes of rubber, and of somebody's pocket." }), go: () => typeof tailAirAdd === "function" && tailAirAdd(150), after: { bett: ["You came home with more air than you'd any right to. I looked at the gauge, and I hit the gauge."] } }, chalk: { do: d => of(d, { last: "Write her name on the outside", or: "Write the five names on the outside" }), say: d => of(d, { last: "RUNA, you write, large, where people walk past.", or: "You copy them out, large, where people walk past." }), after: { bett: ["You've chalk on your hands, and you've got that mouth. Who did you tell on?"] } } }, // prettier-ignore
});
addKnotFind("bunk", { name: "Day and night", radio: "\"Get up. It's my turn.\" There's nobody there. A spring creaks.",
  beats: [
    { size: [1.3, 0.7], at: [0, 1.4, 0.25], label: "Look at the two hooks", build(L, T, form) { L.box(-0.55, 1.6, 0.07, 0.55, 1.75, 0.1, WOOD, plain); for (const s of [-1, 1]) (L.box(s * 0.28 - 0.1, 1.65, 0.1, s * 0.28 + 0.1, 1.7, 0.103, s < 0 ? CHALK : [0.2, 0.24, 0.34], S0), L.box(s * 0.28 - 0.01, 1.52, 0.09, s * 0.28 + 0.01, 1.55, 0.18, IRON, plain)); if (form === "quarrel") L.coat(-0.28, 1.54, [0.34, 0.3, 0.2]); if (form === "tags") for (const s of [-1, 1]) (L.box(s * 0.28 - 0.045, 1.38, 0.13, s * 0.28 + 0.045, 1.5, 0.134, [0.62, 0.3, 0.18], S0), L.box(s * 0.28 - 0.002, 1.5, 0.13, s * 0.28 + 0.002, 1.54, 0.134, PALE, S0)); if (form === "headset") (L.box(0.2, 1.36, 0.11, 0.24, 1.44, 0.17, [0.2, 0.2, 0.22], plain), L.box(0.33, 1.36, 0.11, 0.37, 1.44, 0.17, [0.5, 0.26, 0.2], S0), L.box(0.2, 1.5, 0.13, 0.37, 1.515, 0.15, IRON, plain)); for (const s of [-1, 1]) if (form !== "tags") L.boots(s * 0.28, 0.3, 0, { c: s < 0 ? [0.36, 0.28, 0.2] : [0.24, 0.24, 0.28] }); } }, // prettier-ignore
    { size: [2.1, 1.1], at: [-0.5, 0.65, 0.5], label: "Look under the pillow", build(L) { const y = L.bunk(0, 0.44, "slept", [0.34, 0.3, 0.4], 1.9); for (let i = 0; i < 6; i++) L.box(-0.62 + i * 0.05, y - 0.005 + i * 0.002, 0.6 + 0.02 * (i % 3), -0.5 + i * 0.05, y - 0.003 + i * 0.002, 0.72 + 0.02 * (i % 3), i % 2 ? PALE : [0.56, 0.58, 0.6], { ...S0, turn: [0, i * 0.4, 0] }); L.stool(0.75, 0.92); L.cup(0.75, 0.46, 0.92); } }, // prettier-ignore
  ],
  ends: { order: { do: "Lay the notes in order", say: "One from the day, and one from the night, by turns. It takes up the whole bunk.", after: { bett: ["You smelled of other people's soap when you came in. Two sorts. Don't look like that, I've got a nose."] } }, take: { do: "Take the notes along", say: "There are sixty-one. They fit in one pocket.", after: { bett: ["I've read those notes of yours. I know. They were on the table.", "What became of them? ... No. Leave it. Leave me where I am, I'm in the middle."] } } }, // prettier-ignore
});
addKnotFind("board", { name: "Your move", radio: "\"Your move.\" And a cough.",
  beats: [
    { size: [1.7, 0.7], at: [0, 1.2, 0.15], label: "Read the wall", build(L, T, form) { L.box(-0.75, 0.3, 0.07, 0.75, 1.95, 0.085, [0.21, 0.21, 0.25], { wear: 0.6, solid: false }); const n = form === "cheat" ? 9 : 20; for (const s of [-1, 1]) for (let i = 0; i < n; i++) L.box(s * 0.34 - 0.2, 1.86 - i * 0.075, 0.085, s * 0.34 - 0.06 + 0.16 * hash(i + s * 31), 1.868 - i * 0.075, 0.088, CHALK, S0); if (form === "cheat") for (let i = 0; i < 5; i++) L.box(-0.6 + (i % 2) * 0.3, 0.95 - i * 0.1, 0.085, 0.1 + (i % 2) * 0.35, 0.965 - i * 0.1, 0.088, i % 2 ? CHALK : [0.8, 0.5, 0.36], S0); } }, // prettier-ignore
    { size: [1.8, 1.2], at: [0, 0.85, 0.5], label: "Look at the game", build(L, T, form) { const h = L.table(0, 0.46, 0.9, 0.7); L.box(-0.24, h, 0.24, 0.24, h + 0.03, 0.68, [0.42, 0.28, 0.17], { solid: false, wear: 1 }); for (let i = 0; i < 25; i++) { const x = -0.19 + (i % 5) * 0.095, z = 0.28 + Math.floor(i / 5) * 0.085, up = hash(i * 5 + 1) > 0.55; L.box(x - 0.009, h + 0.03, z - 0.009, x + 0.009, h + (up ? 0.08 : 0.0312), z + 0.009, up ? (i % 2 ? [0.74, 0.7, 0.6] : [0.18, 0.13, 0.12]) : BLACK, plain); } if (form === "cheat") (L.stool(-0.72, 0.5, true), L.stool(0.72, 0.8)); else (L.stool(0.7, 0.5), L.box(0.3, h, 0.4, 0.4, h + 0.003, 0.54, PALE, S0)); L.cup(-0.36, h, 0.3); } }, // prettier-ignore
  ],
  ends: { move: { do: d => of(d, { cheat: "Put the peg back where its dust is", or: "Make the move for him" }), say: d => of(d, { cheat: "It fits its own dust like a foot in a shoe.", or: "You put the peg in the last hole. It clicks. That's all it does." }) }, take: { do: "Take the board along", say: "You lay it in the bag quite flat, so that the pegs stay in. They don't.", after: { bett: ["That's a nice board. I've set it up on the table. I don't know how it goes. I move one a day, and I think I'm in trouble."] } } }, // prettier-ignore
});
addKnotFind("school", { name: "Say it before you've thought", radio: "Nine voices, counting. They stop at nine, and begin again.",
  beats: [
    { size: [1.9, 0.9], at: [0, 0.9, 0.4], label: d => of(d, { names: "Look at the copybooks", or: "Look at the hooks" }), build(L, T, form) { if (form === "names") { const h = L.table(0, 0.42, 1.6, 0.6, 0.56); for (let i = 0; i < 9; i++) L.box(-0.7 + (i % 5) * 0.31, h, 0.18 + Math.floor(i / 5) * 0.26, -0.5 + (i % 5) * 0.31, h + 0.012, 0.36 + Math.floor(i / 5) * 0.26, [[0.42, 0.24, 0.2], [0.24, 0.32, 0.42], [0.4, 0.38, 0.22]][i % 3], S0); } else { L.box(-0.85, 0.95, 0.07, 0.85, 1.05, 0.1, WOOD, plain); for (let i = 0; i < 9; i++) (L.box(-0.8 + i * 0.13, 0.97, 0.1, -0.785 + i * 0.13, 0.985, 0.17, IRON, plain), digits((...q) => L.box(...q), i + 1, -0.79 + i * 0.13, 1.012, 0.101, 0.03, CHALK, 1)); L.coat(0.62, 1.72, [0.5, 0.48, 0.42]); } } }, // prettier-ignore
    { size: [1.9, 1], at: [0, 1.35, 0.2], label: "Read the slate", build(L) { L.box(-0.75, 0.95, 0.07, 0.75, 1.8, 0.1, [0.15, 0.19, 0.18], { wear: 0.8, solid: false }); L.box(-0.78, 0.92, 0.07, 0.78, 0.95, 0.15, WOOD, plain); for (let i = 0; i < 6; i++) L.box(-0.62, 1.68 - i * 0.11, 0.1, -0.1 + 0.6 * hash(i * 4 + 2), 1.695 - i * 0.11, 0.103, CHALK, S0); for (let i = 0; i < 3; i++) (L.box(-0.6 + i * 0.5, 0.26, 0.55, -0.3 + i * 0.5, 0.3, 0.75, WOOD, plain), L.box(-0.47 + i * 0.5, 0, 0.62, -0.43 + i * 0.5, 0.26, 0.68, WOOD, plain)); } }, // prettier-ignore
  ],
  ends: { wipe: { do: "Wipe the slate", say: d => of(d, { names: "It comes off on your sleeve. Under it the old names have been scratched in, so that you can feel them, and not see them.", or: "It comes off on your sleeve. Under it is an older one, with the same four lines." }), after: { bett: ["You've got half a word on your sleeve. \"-ame.\" Game? Same? Lame?"] } }, book: { do: "Take the register along", say: "Nine children, marked present, every day. The last line is for a day that hadn't come yet.", after: { bett: ["That's a school book. Nine names, all here, all here, all here.", "I was never 'here'. They used to put 'window'."] } } }, // prettier-ignore
});
addKnotFind("post", { name: "Not today", radio: "\"Anything for me?\" A drawer shuts. \"Not today.\"",
  beats: [
    { size: [1.7, 0.9], at: [0, 0.95, 0.45], label: "Look at the desk", build(L, T, form) { const h = L.table(0, 0.42, 1.4, 0.6); if (form === "made") for (let i = 0; i < 9; i++) (L.sheet(-0.5 + (i % 4) * 0.3, h + 0.002 * i, 0.32 + (i % 3) * 0.1, { turn: (hash(i) - 0.5) * 0.9 }), i < 5 && L.box(-0.55 + i * 0.05, h, 0.66, -0.54 + i * 0.05, h + 0.01, 0.7, [[0.2, 0.2, 0.3], [0.4, 0.2, 0.14]][i % 2], plain)); else for (const s of [-1, 1]) { L.box(s * 0.36 - 0.2, h, 0.2, s * 0.36 + 0.2, h + 0.02, 0.56, WOOD, plain); for (const z of [0.2, 0.55]) L.box(s * 0.36 - 0.2, h + 0.02, z, s * 0.36 + 0.2, h + 0.1, z + 0.015, WOOD, plain); for (let i = 0; i < (s < 0 ? 1 : 9); i++) L.box(s * 0.36 - 0.12, h + 0.02 + i * 0.009, 0.26, s * 0.36 + 0.1, h + 0.026 + i * 0.009, 0.4, i % 2 ? PALE : [0.6, 0.58, 0.54], { ...S0, turn: [0, (hash(i) - 0.5) * 0.4, 0] }); } } }, // prettier-ignore
    { size: [1.5, 0.9], at: [0, 0.5, 0.5], label: "Look in the sack", build(L) { L.box(-0.36, 0, 0.2, 0.36, 0.36, 0.72, [0.46, 0.4, 0.3], S0); L.box(-0.3, 0.36, 0.26, 0.3, 0.44, 0.66, [0.42, 0.36, 0.27], S0); L.box(-0.2, 0.44, 0.34, 0.2, 0.446, 0.58, BLACK, S0); for (let i = 0; i < 8; i++) L.box(-0.18 + 0.26 * hash(i), 0.44 + i * 0.006, 0.34 + 0.12 * hash(i * 3), -0.06 + 0.26 * hash(i), 0.444 + i * 0.006, 0.42 + 0.12 * hash(i * 3), i % 3 ? PALE : [0.7, 0.68, 0.62], { ...S0, turn: [0, i, 0] }); L.box(0.4, 0, 0.5, 0.62, 0.004, 0.64, PALE, S0); } }, // prettier-ignore
  ],
  ends: { send: { do: "Take the sack along, for the post", say: "It's heavier than it looks. Some of it is older than you are.", after: { runs: 1, bett: ["I took your sack to the relay. The girl there said, what's the date on these? I said, does it say anywhere that there's a date?", "They've gone. All of them. I had to lick some again."] } }, shut: { do: "Tie it up again, and leave it", say: "You pull the string, and push it back to where he had it." } }, // prettier-ignore
});

// ==================================================================================================================
// THE TIES. a, b: what you see at the find's two places. thing: what lies elsewhere and belongs to both. notes: those three in your own words. ask: what you can then say to them; opts: what you decide. both: what the two say together
// ==================================================================================================================
// the thing lies: on a small table, on the wall, on the floor; draw(L, h) puts it there
const onTable = (label, words, draw) => ({ size: [1.2, 0.8], at: [0, 0.85, 0.45], label, words, build(L) { const h = L.table(0, 0.42, 0.9, 0.55); draw(L, h); L.handlamp(-0.36, h, 0.28, { power: 1.4, reach: 3 }); } }); // prettier-ignore
const onWall = (label, words, draw) => ({ size: [1.2, 0.6], at: [0, 1.4, 0.2], label, words, build: draw }); // prettier-ignore
const onFloor = (label, words, draw) => ({ size: [1.3, 0.9], at: [0, 0.25, 0.5], label, words, build(L) { draw(L); L.handlamp(-0.5, 0, 0.3, { power: 1.4, reach: 3 }); } }); // prettier-ignore
const tag = (L, x, y, z) => (L.box(x - 0.05, y, z - 0.028, x + 0.05, y + 0.003, z + 0.028, PALE, S0), L.box(x - 0.035, y + 0.003, z - 0.004, x + 0.03, y + 0.004, z + 0.002, [0.3, 0.24, 0.2], S0), L.box(x - 0.11, y, z - 0.002, x - 0.05, y + 0.002, z + 0.002, [0.7, 0.64, 0.5], S0)); // prettier-ignore

// ---------- Tibb, who takes things back ----------
addKnotTie("tibb", "coat", { form: "swap", ask: "That brown coat on your string. I've found it.",
  a: "A locker with VARO on the door. In it lie his boots, and a card with his face on it, stamped. He had very big ears.",
  b: "A man in a brown coat, dead for years. VARO, it says in the collar, in thread. He has small ears.",
  thing: onTable("Look at the tag", "One of Tibb's tags, next to an empty hook. \"COAT, BROWN. Sold to a man at the lock, two cells. He asked if there was a name in it.\"", (L, h) => (tag(L, 0.1, h, 0.45), L.box(0.24, h, 0.34, 0.3, h + 0.01, 0.4, IRON, plain))),
  notes: ["Somebody called Varo had a locker here. He had big ears.", "The dead man has Varo's coat on. He isn't Varo.", "Tibb once sold a brown coat from this ship, with a name in it."],
  say: ["On somebody? ... On him. Yes. He had a good look at the collar, before he paid. I thought, he's particular.", "So he went in at one end as nobody, and came out as Varo. With a berth. For two cells."],
  opts: [
    ["And the one with the ears?", "ears", ["He knocked. I could hear it from the next ship along, I was doing their spoons. \"It's me,\" he said. And they said, \"He's in.\"", "I'll take that tag off, if it's all the same to you. It's hanging crooked."], { next: ["I've been asking after a man with ears. On four ships. People are very kind about it. They all show me theirs."] }],
    ["Strike it off. The coat is home.", "home", ["Is it? ... It's on this ship. That's what the tag says.", "(He strikes it through. And then he does it again, harder.)"], { bett: ["Your friend with the string was at the lock. He asked if we could spare a coat. He had one on."] }],
  ],
  both: "Tibb stole Varo's coat, and sold it to a man who needed a name. The real Varo was told at the lock that he was in already." });
addKnotTie("tibb", "gifts", { form: "died", ask: "Number seven was for a dead child.",
  a: "A bunk so short that you could only use it for a few years. Over it hangs a calendar, one month of it, with a ring round a day. After that day nobody has crossed anything out.",
  b: "Parcels, numbered from 5 to 18. The paper gets cheaper all the way. On the first it says: \"Imi, four isn't so old. We'll go on.\" There's a gap where 7 was.",
  thing: onTable("Look at the whistle", "A tin whistle, worn bright, on one of Tibb's tags. \"PARCEL, SMALL. It said 7. I was seven.\"", (L, h) => (tag(L, 0.16, h, 0.45), L.box(-0.06, h, 0.42, 0.05, h + 0.022, 0.445, [0.7, 0.7, 0.72], plain), L.box(-0.03, h + 0.022, 0.426, -0.015, h + 0.0225, 0.439, BLACK, S0))),
  notes: ["A child's bunk. The calendar over it stops.", "Imi died at four. They went on wrapping presents, up to 18. Number 7 is gone.", "Tibb stole a small parcel here, when he was seven."],
  say: ["I know. ... I know it now. I thought, that one's got thirteen others, he won't miss it.", "I blew it for a year. I've never had a thing that I liked so much."],
  opts: [
    ["Put it back in the gap.", "back", ["(He turns it over.) It wants wrapping. I'm no good at corners.", "Have you got a bit of string on you?"], { next: ["It's back in its place, that whistle. I blew it once, first. Very low."] }],
    ["Keep it. You were seven.", "keep", ["That isn't how I do it. I've got a list.", "... It's a very small whistle. You'd hardly see it, on a list."], { letter: ["Tibb", ["I've struck out PARCEL, and I've written it in again. Four times now.", "In the evening I put it on the table, and I look at it. It's quite all right. I only wanted to tell somebody that I'd kept one."]] }],
  ],
  both: "Imi never turned seven. Tibb did, with Imi's whistle." });
addKnotTie("tibb", "bench", { form: "strings", ask: "I know what that peg of yours is for.",
  a: "A bed, neatly made. On the blanket lies a glove for a right hand. Two of its fingers have been cut off short, and sewn shut.",
  b: "Something with four strings, nearly done. It's been built the wrong way round, for somebody who has to pluck with the left. Three pegs. The fourth hole is empty.",
  thing: onTable("Look at the tag", "A small wooden peg, on one of Tibb's tags. \"PEG. Don't know what for.\" And under it, in an older hand: \"Still don't.\"", (L, h) => (tag(L, 0.12, h, 0.45), L.box(-0.05, h, 0.44, 0.0, h + 0.012, 0.455, [0.3, 0.18, 0.1], plain), L.box(-0.07, h, 0.43, -0.05, h + 0.016, 0.465, [0.3, 0.18, 0.1], plain))),
  notes: ["Somebody here had lost two fingers of the right hand.", "Somebody built them a thing with strings, to play with the left. One peg is missing.", "Tibb has a small wooden peg from this ship, and doesn't know what it's for."],
  say: ["No! Do you? I've shown it to a man who does stairs, and to a man who does taps.", "Strings? ... It was lying right at the edge. By itself. I thought, nobody needs one of those."],
  opts: [
    ["It was never finished, for want of that.", "want", ["For want of... (He looks at it, in the middle of his hand.) It weighs nothing at all.", "How long would you look for it, do you think? You'd look everywhere. You'd take the floor up."], { next: ["I went and had a look at the floor, by that bench. It's been up. All of it. It's been put back very neatly."] }],
    ["Go and see if it fits.", "fits", ["It fits. You needn't tell me. I've had it thirty years, I know exactly what size that hole is."], { bett: ["There's somebody on the radio with strings. Very slow, and wrong, and then he says 'sorry', and starts again. Is that one of yours?"] }, E => !E.find],
    ["There's another one in it now.", "other", ["You cut one? From a chair? ... Is it any good?", "(He puts the peg back in his pocket, and then he takes it out, and gives it to you.) For when that one breaks. They do break."], { next: ["Has it broken yet, that peg you cut? ... No. I only wondered."] }, E => E.find === "done"],
  ],
  both: "The last peg of that thing with the strings has been in Tibb's pocket for thirty years." });
addKnotTie("tibb", "beans", { form: "short", ask: "Those three beans of yours. That jar was for STAY.",
  a: "Hooks along the wall of the mess, with a name over each, and a cup on each. You count them. Forty-three.",
  b: "A board. STAY 19, GO 21. Under it stand two jars, with the word on each. You count the beans on the lid, and it's right: nineteen, and twenty-one. So that makes forty.",
  thing: onTable("Look at the tag", "A twist of cloth, empty, on one of Tibb's tags. \"BEANS, THREE. Out of the left jar, the one with a word on it. Ate them.\"", (L, h) => (tag(L, 0.16, h, 0.45), L.cloth(-0.05, h, 0.45, 0.16, 0.12, 0.03, [0.6, 0.56, 0.46]))),
  notes: ["There are forty-three cups in the mess.", "They voted, with beans, to leave this ship. 21 to 19. That's only forty.", "Tibb ate three beans out of the left jar, the one with a word on it."],
  say: ["I couldn't read. I was nine. There were two jars, and the one was nearer the door.", "So then it's twenty-two. To twenty-one. ... And they all went? The whole ship?"],
  opts: [
    ["By two beans. All of them.", "went", ["I met one of them, later. He had a stall. He said, we were robbed that night. And I said, oh yes?", "I thought he meant in general."], { next: ["I've bought three beans. I've been carrying them about. I don't know where you put a thing like that back."] }],
    ["It might have gone wrong if they'd stayed.", "wrong", ["Do you know that? ... No. But you say it nicely.", "I might go and ask a few of them. Not what I did. Only how they are."], { runs: 2, letter: ["Tibb", ["I've written to eleven people who were on that ship. I asked, which jar was yours?", "Nine of them say STAY. That can't be right. I'm not going to be the one who tells them."]] }],
  ],
  both: "Three beans for staying went missing. A small boy had been hungry." });

// ---------- Osla, who brought them into the world ----------
addKnotTie("osla", "sign", { form: "child", ask: "What is a double knot?",
  a: "The bread list, by the kitchen hatch. For six years it's one roll short, every day. \"Rats.\" And lower down, in the same hand: \"Large rats. Leave it be.\"",
  b: "SICK, KEEP OUT, says the door. There's no sickbed behind it. A mattress, a pot, a lamp with a cloth over it. And drawings, first as high as your knee, and then as high as your belt.",
  thing: onTable("Look at the cap", "A wool cap. It would fit your fist. The string is tied in a double knot, very small, by somebody who ties a great many.", (L, h) => (L.box(-0.06, h, 0.4, 0.06, h + 0.05, 0.5, [0.62, 0.57, 0.46], S0), L.box(-0.05, h + 0.05, 0.41, 0.05, h + 0.075, 0.49, [0.62, 0.57, 0.46], S0), L.box(0.06, h, 0.45, 0.17, h + 0.005, 0.456, [0.7, 0.3, 0.2], S0))),
  notes: ["Somebody stole a roll a day here, and the cook let them.", "Nobody was sick behind that door. There was a child, for six years at least.", "A cap for a newborn, with one of Osla's double knots in it."],
  say: ["That's one that didn't live. I tie it, and I go home, and I don't eat.", "... Where have you seen one? No. That one's in the book. They told me, it's dead, don't unwrap it. And they paid me as if it had been a live one. I thought, what decent people."],
  opts: [
    ["It lived here. It drew as high as my belt.", "lived", ["As high as your... (She gets the cord down. Her fingers know where it is.) That's six. That's seven years!", "They could have told me. Who would I have told? ... Everybody. I'd have told everybody."], { next: ["I've undone that knot. There's a kink left in the cord. It won't lie flat there."] }],
    ["It was behind the door with the red hand.", "door", ["I walked past that door. Twice. I thought, I've no time, they'll have somebody.", "(She holds her hand out, beside her, at about the height of a table.)"], { letter: ["Osla", ["I went back, and I knocked. One does.", "Then I sat on the floor and looked at the drawings. There's one of a fat woman with a bag, going away. I'm not as fat as that."]] }],
  ],
  both: "The child behind the red hand was one that Osla had been told was dead." });
addKnotTie("osla", "school", { form: "names", ask: "Somebody cut a page out of your book.",
  a: "Nine copybooks. On the first page of each is a name, once. On all the pages after it stands another name, over and over, by the same small hand, getting better at it.",
  b: "\"You are now called:\" and then nine names, in a grown-up's round letters. Under it is the homework. \"What is your name? Say it before you've thought.\"",
  thing: onWall("Read the page", "A page out of a big book, cut along a ruler. Nine births, nine names, a line through each. In the margin: \"O. came by again. She counts them. Be careful of her.\"", L => (L.pinned(0, 1.45, 77), L.box(-0.15, 1.2, 0.086, 0.15, 1.206, 0.09, RED, S0))),
  notes: ["Nine children here practised writing a name that wasn't theirs.", "Their teacher gave them all new names, and tested them on it.", "A page is missing from Osla's book: nine births. \"Be careful of her.\""],
  say: ["Page sixty. I've blamed a man called Ennis for that page for thirty years. He had scissors.", "What does it say on it? ... Careful of ME?"],
  opts: [
    ["Here are the names they got.", "list", ["(She goes down it with her finger, and stops at each one.) Lute. There's a Lute does my teeth! He's got his thumb in my mouth twice a year!", "He's never said a word. ... He did ask me once if I had a good memory."], { next: ["I was at the dentist. I said his old name, with my mouth full of his fingers. He went quite white. And then he did me a tooth for nothing."] }],
    ["They didn't want to be on anybody's list.", "leave", ["On whose? I only want to know if they eat!", "(She looks at the book. It's a big book, with a stamp on it.) ... Yes. I see that. It does look like something."], { letter: ["Osla", ["I've torn the cover off. It's only a heap of paper now, with a string round it.", "I showed it to a woman with three children. She didn't step in front of them."]] }],
  ],
  both: "The teacher hid nine children from anybody with a list. Osla was somebody with a list." });
addKnotTie("osla", "gifts", { form: "sent", ask: "Perrin did have somebody.",
  a: "A child's bunk. Over it hangs a receipt. \"One berth, forward, for one child, aged four. Paid for with the heating of two people, for good.\"",
  b: "Parcels, numbered from 5 to 18. \"Perrin. Open the right one when you come to see us.\" All of them have been dusted. The last isn't quite tied up.",
  thing: onTable("Read the letter", "A letter to Osla. \"They tell me you keep a book. I came to the Halden when I was four, by post, more or less. I'm twenty-six. Did I have anybody?\"", (L, h) => (L.sheet(0.05, h, 0.45, { turn: 0.2 }), L.box(0.22, h, 0.36, 0.4, h + 0.004, 0.48, [0.72, 0.68, 0.58], S0))),
  notes: ["Two people gave up their heating to send a child of four forward.", "They kept a present for every birthday, for when Perrin came to see them.", "Perrin is twenty-six, and has asked Osla if there was ever anybody."],
  say: ["I was going to write: two of them, and a cold ship. That's all I've got. One line.", "What have you got?"],
  opts: [
    ["A shelf full of presents.", "all", ["(She goes and looks. She's away for some time.) Take the other end of that shelf. I'm not leaving it for the saws.", "He'll want to know why they never wrote. What do I say? Paper costs less than string. ... They'll have thought it would make him want to come back."], { runs: 2, letter: ["Perrin, of the Halden", ["I opened 5 and 6, and then I had to go once round the deck.", "My wife says, do one a year. So I'm seven now, for the second time. It's a ship on a string. She sails it when she thinks I'm asleep."]], gift: { cells: 3 } }],
    ["Write that they kept warm enough.", "warm", ["But they didn't... Oh. Yes.", "(She writes it.) There's worse than that in here, and it was all true."], { next: ["That one on the Halden wrote back. He said thank you, and could I tell him when his birthday was. I'd clean forgotten to put it. So that's one present."] }],
  ],
  both: "The child they froze for is twenty-six, and asks whether there was anybody." });
addKnotTie("osla", "post", { form: "kept", ask: "There's a letter for you. It's twenty years late.",
  a: "A desk for sorting the post. Two trays: GO, and NOT TODAY. The wood of the right one is worn. There's one letter in the left.",
  b: "A sack of letters. All of them have been opened with a thin knife, and shut again, and each has a slip. \"Brother dead. Not today.\" \"Wants money. Not today.\" \"She's just laughing again. Not today.\"",
  thing: onTable("Read the envelope", "\"To Osla, the midwife. Quickly. It's lying crosswise, it's been two days. We've sent the boat with this.\" The slip says: \"She has only just got to bed. Not today.\"", (L, h) => (L.box(-0.1, h, 0.38, 0.12, h + 0.005, 0.52, [0.72, 0.68, 0.58], S0), L.box(0.02, h + 0.005, 0.47, 0.18, h + 0.008, 0.55, [0.7, 0.4, 0.3], S0))),
  notes: ["The post officer here had two trays: GO, and NOT TODAY.", "He read everything, and kept back whatever would have hurt.", "One of the letters he kept was for Osla. Somebody needed her, that night."],
  say: ["For me? Nobody writes to me. I know how they all are.", "(She reads it. It's short. She reads it for a long time.) Crosswise. That's my left hand, and then you turn. It's nothing. If you're there."],
  opts: [
    ["He thought you needed the sleep.", "sleep", ["I did. I remember that night. I slept so well. I've often thought of it."], { next: ["I sat up last night, by the lock, with my coat on. Nobody came. You see? That's how it should be done."] }],
    ["Is it in the book, that one?", "book", ["(She looks.) A girl. It isn't my writing. \"Came by herself, on the third day. Mother cross.\"", "Cross! Oh, cross is marvellous. You can't be cross if you're not there."], { runs: 2, letter: ["Osla", ["I've found her. The crosswise one. She eats for three.", "Her husband says that to this day she can't lie straight in a bed."]] }],
  ],
  both: "The letter that called Osla to a birth was kept back, so that she could sleep." });

// ---------- Renko, who sells last words ----------
addKnotTie("renko", "radio", { form: "near", ask: "I've heard the Small Ister. The real one.",
  a: "The radio book. \"Heard: nothing.\" \"Heard: nothing.\" Fourteen evenings, in fourteen different hands. Nobody sat here twice.",
  b: "There's a spool on it still. You let it run. \"Ister to you. We're on your left side. We can see your windows. We can see you walking about. Could somebody just wave?\"",
  thing: onTable("Read the order", "An order, with four cells pinned to it. \"From my sister, on the Small Ister. Something kind. She was never frightened. R., please don't make her frightened.\"", (L, h) => { L.sheet(0, h, 0.44, { turn: -0.2 }); for (let i = 0; i < 4; i++) L.box(0.18 + i * 0.05, h, 0.36, 0.21 + i * 0.05, h + 0.03, 0.46, [0.3, 0.34, 0.42], plain); }),
  notes: ["Fourteen people sat at this radio, one night each, and wrote down that they'd heard nothing.", "The Small Ister lay beside them, and asked if somebody would wave.", "Her sister on the Small Ister: somebody has ordered her last words from Renko."],
  say: ["You've got it? On a spool? Is it any good?", "'Could somebody just wave.' Could somebody JUST wave. (He says it over a few times, to see how it goes.) She isn't frightened, is she? She's being polite."],
  opts: [
    ["Send that one.", "real", ["She'll ask if anybody did. I would.", "I'll have to put a note in with it. I'm no good at notes. I can only do voices."], { runs: 2, letter: ["Renko", ["I sent the real one. All four cells came back, and not a word with them.", "Yesterday there was a knock. She'd come eleven decks. She wanted to know if I had any more of the hiss."]] }],
    ["Make up the kind one.", "kind", ["\"It was quick, and there was music.\" There's always music, with me.", "(He writes it down.) I'd give a lot to know what that first one said to the second one, when they changed over. 'Quiet night'?"], { next: ["That kind one I made, for the sister. She's ordered another. I said, there's only ever one last one. She said, what came just before it, then?"] }],
  ],
  both: "The Small Ister asked for a wave, and nobody gave it. Her sister has paid for something kinder." });
addKnotTie("renko", "post", { form: "made", ask: "Who wrote to you, when you were small?",
  a: "Drafts, all over the desk. \"Your son is well, and has a new coat.\" \"Your son is well, and has met a girl.\" Nine different names under them, one hand, and a pen for each.",
  b: "The real letters, in bundles. \"We regret.\" \"We regret.\" \"It was very quick.\" All opened. So he kept these, and wrote the others himself, and brought those round.",
  thing: onTable("Read the drafts", "\"Dear Renko, the work here is long, so I can't come. Wear the scarf.\" There are eleven tries at it. In the first she signs with her name. After that he tried \"Mother\".", (L, h) => { for (let i = 0; i < 6; i++) L.sheet(-0.1 + i * 0.05, h + i * 0.003, 0.42 + (i % 3) * 0.03, { turn: (hash(i * 7) - 0.5) * 0.8 }); }),
  notes: ["Somebody wrote letters here in nine names, with nine pens.", "The post officer kept the bad news, and made up better.", "He also wrote to a boy called Renko, as his mother."],
  say: ["My mother. Every rest day. She was in the laundries, forward. She wrote a beautiful letter. I learned to read from them.", "... Why? What have you got there?"],
  opts: [
    ["Nothing. You've got her way with words.", "hand", ["Have I? People say that. I think it's that she always put the scarf last.", "I do that, too. I put something small last. They're all right until the scarf."], { next: ["I've done a mother that's the best thing I ever made. I can't sell it. I've played it four times today."] }],
    ["(Give him the drafts.)", "drafts", ["(He reads all eleven. His lips move.)", "The fourth's better than the one I got. ... He'd bring them to the door himself. He'd stand there till I'd opened it. I thought he was waiting for a tip."], { runs: 2, letter: ["Renko", ["I looked for his grave. He hasn't got one, he's got a locker. I wrote him a letter, and pushed it in through the slot.", "I've shut up shop for a bit. I'm doing weddings."]] }],
  ],
  both: "Renko learned his trade from his mother's letters. The post officer wrote them." });
addKnotTie("renko", "bunk", { form: "tags", ask: "Those two never talked.",
  a: "Two hooks, DAY and NIGHT. On each hangs a tag for the boats. It's the same boat, seats 14 and 15. Nobody has torn them off.",
  b: "One bunk, used by two people, in turns. There are notes under the pillow. \"It's still warm when I get in. Thank you.\" \"I turn the pillow over for you.\" \"They tell me you sing.\" None of them is signed.",
  thing: onTable("Read the order", "\"The both of them on one spool, please. Talking, like they used to of an evening. From the family.\" In another hand: \"Six cells?\" And then: \"What did they TALK about?\"", (L, h) => (L.sheet(0, h, 0.44, { turn: 0.3 }), disc((...a) => L.box(...a), 0.26, 0.44, 0.045, h, h + 0.012, [0.16, 0.14, 0.14], plain))),
  notes: ["Two people had one bunk in turns, and seats side by side in the same boat.", "They wrote to each other under the pillow for years. They never met.", "The family has ordered a spool from Renko: the two of them, talking."],
  say: ["Never? The family says forty years! They had one MUG! How can you not...", "(You show him one of the notes.) Oh, no. Oh, that's no use to me at all. That's much better than mine."],
  opts: [
    ["Read them out as they are. One and one.", "read", ["\"I turn the pillow over for you.\" I can't do a voice for that. I'd only get in the way.", "I'll read it flat. Like a list. Don't tell anyone, I've got a name for feeling."], { runs: 2, letter: ["Renko", ["I read it flat, and the family sat there in a row. At the pillow an old man got up and went out. I thought, there go my six cells.", "He came back with his own pillow. He wanted to show me which side."]] }],
    ["Give them the evening. They'd have liked one.", "evening", ["Supper, then. One says, so that's your face. The other says, don't stare.", "... That's all I'd give them. That, and plates."], { runs: 1, bett: ["There's a thing on the radio, they're playing it all along the low lights. Two people having supper. Hardly a word. You can hear them pass the salt.", "I let mine go cold."] }],
  ],
  both: "The family thinks they talked every evening. They never once met." });
addKnotTie("renko", "coat", { form: "two", ask: "Lenke and Sorrel are one man.",
  a: "Two ration cards, in one sock. LENKE, and SORREL. It's the same face on both. On the one he has a moustache, and you can see that it's ink.",
  b: "A man who sat down here, and died. His coat has been turned so often that it has no outside left. There's a LENKE in the one side, and a SORREL in the other.",
  thing: onTable("Read the two orders", "Two orders, in two hands. \"For my Lenke. He was a quiet man.\" \"For my Sorrel. He never stopped talking.\" They have both paid.", (L, h) => (L.sheet(-0.08, h, 0.44, { turn: 0.15 }), L.sheet(0.2, h, 0.46, { turn: -0.2, c: [0.6, 0.6, 0.58] }))),
  notes: ["One man had two ration cards, and drew on a moustache for one of them.", "He turned his coat, and was two people. Then he sat down.", "Two widows have ordered his last words from Renko."],
  say: ["No. No, I've done Lenke, he's very moving, he hardly... (He looks from the one envelope to the other.)", "So he worked days AND nights. And he'd two suppers. When did he... He didn't, did he."],
  opts: [
    ["Send them both the same one.", "same", ["Word for word? \"I'm only going to sit down for a minute.\"", "That'd do for either of them. It's very likely what he said, too."], { next: ["Those two widows have met. At my door. Each had come to tell me that it was him exactly. They've gone for a meal together, and I've taken my sign in."] }],
    ["Don't tell them.", "quiet", ["I? I never tell anybody anything. I've got a business to think of.", "(He puts them in two different pockets.) I'd love to know which of them had the moustache."], { runs: 2, letter: ["Renko", ["Sorrel's widow says it was very like, only he'd never have gone so quietly. Lenke's says it was very like, only where did he get all those words?", "I'd mixed up the envelopes. I'm leaving it."]] }],
  ],
  both: "Two widows want his last words. He was so tired that he can't have had two." });

// ---------- Nour, who is surveying ----------
addKnotTie("nour", "bunk", { form: "quarrel", ask: "Somebody else sleeps in your wreck, on other nights.",
  a: "Two hooks, DAY and NIGHT. The coat of the day one is still there. In its pocket are all the notes from the night one, flat, in order, like money.",
  b: "\"You eat in it.\" \"You drool.\" \"Buy your own blanket.\" \"It IS my blanket.\" Years of it, under one pillow. The last says: \"You didn't come. I kept your side free. I don't know why. There's only one side.\"",
  thing: onTable("Read the note", "A fresh note, in pencil, next to a pipe. \"To whoever has this wreck before me. You leave plum stones. I don't mind. It's the only place where I sleep right through. P.\"", (L, h) => (L.sheet(0, h, 0.45, { turn: 0.2 }), L.box(0.2, h, 0.42, 0.32, h + 0.02, 0.44, [0.2, 0.14, 0.1], plain), L.box(0.31, h, 0.41, 0.35, h + 0.05, 0.45, [0.34, 0.2, 0.12], plain))),
  notes: ["The day one kept all the night one's notes, in a coat pocket.", "Two people shared a bunk, and quarrelled in it, on paper, for years.", "Somebody called P. comes to this wreck to sleep, on nights when Nour doesn't."],
  say: ["In MY wreck? ... Give that here.", "That's a P. That's how he does a P, with its foot out. That's Pavo. That's my Pavo! He told me he'd got a post out here. One night a month. He comes home so tired, the poor... (She stops.)"],
  opts: [
    ["Write him back.", "write", ["(She licks the pencil.) \"Dear P. You snore in here as well, the pillow says so. I'll have the first of the month. N.\"", "No. No name. Let him lie awake over it. That'll be a change for him."], { runs: 2, letter: ["Nour", ["We've got the post on the same night now. My mother has the five. We lay there, and we listened to how quiet it was.", "After an hour he said, do you think she's cut their bread small enough? So we went home."]] }],
    ["Let him have his night.", "let", ["And I'll have mine. And we'll both come home, and say how hard it was.", "... We're very well suited, you know."], { next: ["I left him a plum in that wreck. A whole one. He was so nice to me the next evening that I nearly said something."] }],
  ],
  both: "The other one who sleeps in Nour's wreck is her own husband, with the same excuse." });
addKnotTie("nour", "school", { form: "lock", ask: "You went to school here.",
  a: "Nine small hooks with nine small numbers, for nine small suits. They're empty. The big suit next to them is still there. Its arms have been tied up, with a bow.",
  b: "\"If Miss falls asleep. 1, hold hands. 2, count. 3, the big ones push the small ones. 4, the green handle.\" It has been gone over so often that the slate is worn.",
  thing: onWall("Look at the doorpost", "Names, cut into the post with a nail, a long way below your eyes. Nine of them. After the second it says \"pushed\". That one is Nour.", L => { L.box(-0.12, 0, 0.07, 0.12, 2, 0.16, [0.42, 0.3, 0.19], { wear: 1 }); for (let i = 0; i < 9; i++) L.box(-0.09, 1.1 - i * 0.05, 0.16, 0.0 + 0.07 * hash(i), 1.108 - i * 0.05, 0.1615, [0.8, 0.72, 0.56], S0); }),
  notes: ["Nine small suits are gone. The teacher's is still there, tied up.", "She taught nine children to get out without her.", "Nour was one of the nine. She pushed."],
  say: ["(She puts the fork down.) It's the quietest one I know. You'd think so too, if you'd heard it with nine in it.", "I was the second biggest, so I had to push. I can't remember their faces. I can remember the backs."],
  opts: [
    ["Did nine get out?", "nine", ["Nine. I counted at the green handle, and I counted in the boat. I count mine at night. There's five of them, and I go on to nine, and then I'm wide awake.", "She'd tied up the arms of the big one, so that we'd stop waiting for her to get into it."], { runs: 2, letter: ["Nour", ["I asked the five what they'd do if I ever fell asleep. They said, tell Da. Then they said, eat the plums.", "We do it as a game now. The small one gets pushed. She screams, she loves it. I count to five, and I stop."]] }],
    ["I'll leave you in peace.", "peace", ["That's what she'd say. \"I'll leave you in peace, and when I turn round I want you all to be somewhere else.\"", "You can stay, if you like. Sit there. You take up about two children."], { next: ["I've found one of the nine! He's got a stall. I knew him from behind."] }],
  ],
  both: "It's quiet here for Nour because she remembers what it was like with nine." });
addKnotTie("nour", "roster", { form: "eyes", ask: "Can you read this, from over there?",
  a: "A tin, on the night desk, with a list in the lid. \"One night, one cell. For the eyes: 60.\" It's ticked off, night by night, as far as 54. The tin is empty.",
  b: "The night watch, for twelve people. It's Bako, on all seven nights, week after week. The other eleven tags hang on DAY. On the back of each somebody has scratched: \"half a cell, for B.\"",
  thing: onWall("Read the bill", "A bill from an eye ward. \"Girl, four. Both eyes. 60 cells, received, the last of it in halves, in a sock.\" The name on it is Nour's.", L => (L.pinned(0, 1.45, 83), L.box(-0.04, 1.36, 0.086, 0.08, 1.4, 0.089, [0.24, 0.36, 0.5], S0))),
  notes: ["Somebody saved up for a pair of eyes, a cell a night. He got to 54, out of 60.", "Bako took everybody's nights. The others made up what was missing.", "The eyes were Nour's. She was four."],
  say: ["I can read the size on your collar from over here. I've got very good eyes. \"And they were expensive,\" my aunt always said, if I wouldn't eat.", "My father went off when I was four. He never even came to look at them. ... What is that? That's my name."],
  opts: [
    ["He had the night watch. All of it.", "nights", ["(She reads the bill, and the list, and the bill. She doesn't need to hold them close.)", "She told me he'd 'gone off'. She could have said, to work. It's only two more words."], { next: ["I went and looked at that board again. I read every tag on it, from the other side of the room. Only because I could."] }],
    ["It's a bill. It's been paid.", "bill", ["In halves. In a SOCK! (She laughs, and then she has to look at the ceiling for a bit.)", "What did they call him, here? Bako? At home he was only ever 'your father'."], { runs: 2, letter: ["Nour", ["The smallest one squints. There's a man who can do it for forty.", "I've got two posts a week now. Real ones. I sit at a desk with a bell on it, and I'm never as wide awake as I am there."]] }],
  ],
  both: "Bako sat up fifty-four nights for Nour's eyes. She was told that he'd gone off." });
addKnotTie("nour", "wall", { form: "", ask: "Get up. The air in here is bad.",
  a: "An air gauge, and a paper beside it. \"Enough for all thirty-one: 9 days.\" Under it, small, in pencil: \"Enough for five: 8 weeks.\"",
  b: "Bottles of air, behind a loose panel. There are five names on the inside, and a mark for each time that somebody came for a breath. They shut it so softly that the paint isn't even chipped.",
  thing: { size: [1.2, 0.7], at: [0, 1.3, 0.25], label: "Look at the fan", words: "The fan for this part. It's not turning. Somebody has pushed a small sock into it. So that's why it's so quiet. You yawn. And then you yawn again.", build(L) { L.box(-0.4, 1.0, 0.07, 0.4, 1.7, 0.16, [0.34, 0.35, 0.38], { wear: 0.9, solid: false }); L.box(-0.33, 1.07, 0.16, 0.33, 1.63, 0.165, BLACK, S0); for (let i = 0; i < 4; i++) L.box(-0.03, 1.35, 0.17, 0.03, 1.6, 0.18, [0.5, 0.5, 0.54], { ...plain, turn: [0, 0, i * PI / 2 + 0.4], pivot: [0, 1.35, 0.17] }); for (let i = 0; i < 6; i++) L.box(-0.33, 1.12 + i * 0.09, 0.19, 0.33, 1.128 + i * 0.09, 0.196, IRON, plain); L.box(0.08, 1.2, 0.17, 0.18, 1.32, 0.23, [0.62, 0.34, 0.2], S0); } },
  notes: ["Somebody worked out how long the air would do for five, instead of thirty-one.", "Five people kept bottles of air behind a panel, and told nobody.", "There's a child's sock in the fan. The air where Nour lies is bad."],
  say: ["It's lovely in here. It's never been so quiet. I've been lying here thinking how nothing really matters, and it's such a...", "(She tries to sit up, and she laughs.) My legs have gone to sleep. They went without me."],
  opts: [
    ["There's air behind that wall. Breathe.", "bottle", ["(You hold it for her. It takes a while.) ... Oh. There they all are. Five of them. What time is it?", "That's Timo's sock. I put it in there. It ticked, the fan. I wanted it to stop ticking."], { runs: 1, letter: ["Nour", ["I've been surveying the fan at home. It ticks. I lay and listened to it all night.", "Timo's got his sock back. He'd been looking for it for a week. He said, where was it? I said, in the works."]] }],
    ["(Pull the sock out of the fan.)", "sock", ["(It turns. It ticks. It's a dreadful noise.)", "... There's my headache. And I've left the washing in. Help me up."], { next: ["I take a bird along now. Who's got a bird! No, one of those on a wire, that stops when the air's bad. It watches me eat."] }],
  ],
  both: "Nour had stopped the fan, for the quiet. She wouldn't have woken up." });

// ---------- Kolb, who asks what it tastes of ----------
addKnotTie("kolb", "sign", { form: "food", ask: "Who was the sick one, on this ship?",
  a: "A list, by the kitchen hatch: whose turn it is to leave a plate at the sick door. Eleven names, every evening, for two years. Nobody has skipped one.",
  b: "SICK, KEEP OUT. A red hand, done with a stencil. Behind it are shelves up to the ceiling, tins, flour, a lamp. Nobody was ever sick in here. Somebody was very comfortable.",
  thing: onTable("Look at the bowl", "A child's bowl, with KOLB on the bottom, and a line scratched round the inside, half way up. Under the line it's worn by a spoon. Above it, it's like new.", (L, h) => (L.bowl(0.05, h, 0.44, { r: 0.1 }), L.box(-0.04, h + 0.046, 0.435, 0.14, h + 0.047, 0.44, CHALK, S0))),
  notes: ["For two years people here left a plate at a sick door, every evening.", "There was nobody sick behind it. It was a larder.", "Kolb was a child on this ship. He gave away half of his bowl."],
  say: ["You've seen the door? I was six. We never knew who it was. You don't ask. Somebody worse off than us.", "I gave half. I'd eat down to the line, no, I'd eat UP to the line. I've never been so proud of anything. It's why I cook."],
  opts: [
    ["It was a larder. Nobody was sick.", "larder", ["(He stirs.) A big one?", "... I hope it was Harm. He always asked me if I was growing. (He stirs.) I'd like him to have had something on his mind when he asked."], { next: ["I went and sat in that larder. I took a tin, and I ate it up to the line. I don't know what I'd thought it would taste of."] }],
    ["Whoever it was got better.", "better", ["Did they! You can tell that? ... From the bed. Yes. You'd see it from the bed.", "Then that's my half, that is. That's me, at six."], { runs: 2, letter: ["Kolb", ["I've told everybody. Thirty years I've been wondering, and they got better!", "I put a plate by the door of the stall now. Somebody takes it. I don't look who."]] }],
  ],
  both: "As a boy Kolb gave half his supper to the sick one behind that door. There was no sick one." });
addKnotTie("kolb", "roster", { form: "food", ask: "I've found this ship's dish. It was made for one man.",
  a: "The night desk. The wood is worn in three places: two elbows, and a bowl. Under the glass is a list. \"1 night: 1 hot supper, paid. 1 night: 1 hot supper, paid.\"",
  b: "The night watch, for twelve people. One tag, on all seven nights: Bako. Under it somebody has written, in fat pencil: \"no onions\".",
  thing: onTable("Look at the pan", "A pan with its lid tied on, and a card: FOR THE NIGHT. There's a recipe on the lid, scratched in with a fork. \"Barley. The good fat. A bit of the other. Stir till it looks at you.\" No amounts.", (L, h) => (disc((...a) => L.box(...a), 0.05, 0.44, 0.13, h, h + 0.11, [0.3, 0.29, 0.31], plain), disc((...a) => L.box(...a), 0.05, 0.44, 0.135, h + 0.11, h + 0.125, [0.42, 0.41, 0.43], plain), L.box(0.02, h + 0.125, 0.42, 0.08, h + 0.15, 0.46, WOOD, plain), L.box(0.22, h, 0.4, 0.34, h + 0.003, 0.47, PALE, S0))),
  notes: ["The night man here was paid in hot suppers.", "Bako took everybody's nights. He didn't like onions.", "The cook had a dish that was only for him, and never wrote down how much."],
  say: ["For one? You can't cook for one. My master used to say, for one you don't cook, you feed.", "Show me the lid. ... \"The other.\" The other what? ... Well, the two of them will have known what."],
  opts: [
    ["Cook it. I'll sit where he sat.", "cook", ["(He takes a long time over it. He leaves out the onions, and he tells you that he's leaving them out.)", "Well? ... No. Don't say anything. Eat it as if it were the middle of the night."], { next: ["I cook for one, now and then. I pick somebody out. I don't tell them. You'd be surprised what people do with their shoulders."] }],
    ["Leave it on the lid. It was theirs.", "lid", ["(He looks at it until he's got it. You can see him getting it.) I can't un-read it, you know.", "I'll put an onion in. Then it's another dish, and nobody's been robbed."], { runs: 2, bett: ["There's a dish going round on the low quay. It's called Not His. It's barley, with one onion in it, whole, for no reason."] }],
  ],
  both: "Bako took all the nights for the sake of a supper that was cooked for him alone." });
addKnotTie("kolb", "beans", { form: "cheat", ask: "You can't cook those beans.",
  a: "The captain's page, left on the mess table. \"They'd have stayed. They'd have sat here to the last candle, out of love for the place. I've put it up the other way round. God help me if they count.\"",
  b: "A board. STAY 19, GO 21. Under it stand two jars, with the word on each. You count the beans on the lid. Stay, twenty-one. Go, nineteen. You count again, because you'd rather be wrong.",
  thing: onWall("Read the shopping list", "A list, in big letters, with a K under it. \"BEANS. Two jars, under that board. Good ones! Nobody's touched them! Why has nobody touched them? Soak tonight.\"", L => (L.pinned(0, 1.45, 93), L.box(-0.2, 0.9, 0.08, 0.2, 0.93, 0.3, WOOD, plain), L.bowl(0, 0.93, 0.2, { r: 0.09, food: [0.3, 0.36, 0.4] }))),
  notes: ["The captain turned the vote round.", "The ship voted to stay, 21 to 19. The board says that they voted to go.", "Kolb wants to put the vote in to soak."],
  say: ["Why not? They're sound. I've bitten one.", "... A vote? Which is which? ... And he turned it ROUND? And they just got up from the table, and went?"],
  opts: [
    ["Count them. Twenty-one wanted to stay.", "count", ["(He counts them out with his thumb.) Twenty-one. Nineteen. That's a full ship. That's a good supper for forty, that is.", "I'd have stayed. I always stay. That's how I got the tongue."], { runs: 2, letter: ["Kolb", ["I went and asked. I found five of the twenty-one. They said, oh, we knew. We could count. He looked so frightened, up there, that we got our coats.", "It's on the stall now as Captain's Beans."]] }],
    ["Go on, then. Cook them.", "eat", ["Both sorts in one pot? (He thinks about that.) They won't be done at the same time. The white ones take longer.", "I'd start them early. I wouldn't tell the others."], { next: ["That pot of beans! I gave it to eleven people, and they argued all evening. I hadn't put anything in it!"] }, E => E.find !== "eat"],
  ],
  both: "The ship voted to stay. The captain told them the opposite, and they went." });
addKnotTie("kolb", "radio", { form: "aft", ask: "The cook here fed somebody through a door.",
  a: "The radio book. \"Voice on the set again. Says it's aft. Nobody is aft. Aft is shut.\" And the next day: \"Voice again. Told it there's nobody aft.\"",
  b: "You let the spool run. \"This is aft. The door's stuck, that's all. We're three. Two of us are being very good about it.\" A cough. \"We can hear you having dinner.\"",
  thing: onFloor("Look at the plates", "Plates, by a gap under a plate of steel. Eleven in a stack, licked clean. The twelfth stands by itself, and it's full. It has been pushed as far as an arm can go.", L => { L.box(-0.55, 0.06, 0.08, 0.6, 1.9, 0.14, [0.36, 0.37, 0.4], { wear: 1 }); L.box(-0.55, 0, 0.08, 0.6, 0.06, 0.1, BLACK, S0); for (let i = 0; i < 11; i++) disc((...a) => L.box(...a), 0.36, 0.5, 0.11, i * 0.014, 0.012 + i * 0.014, [0.55, 0.53, 0.48], plain); L.bowl(-0.05, 0, 0.26, { r: 0.12, food: [0.3, 0.24, 0.16] }); }),
  notes: ["The radio room heard a voice from aft, and told it that there was nobody aft.", "Three people were shut in, aft. They could hear dinner.", "Somebody pushed plates under a door. Eleven came back clean."],
  say: ["I've seen that gap. It's the height of a flat dish. So it was always flat dishes. No soup. He'll have lain awake over the soup.", "And the rest of them? They'll have seen him carry it. You can't hide a plate, it smells."],
  opts: [
    ["The book says that nobody was aft.", "book", ["And there'll be no cook in the book. No. He'd not have said anything. He'd just have counted. A ladle for nobody, a ladle for nobody.", "That twelfth one. How full? To the rim? ... Then he gave them more. He'll have thought that was what was wrong with it."], { next: ["I do a flat dish now, as well. You never know what it'll have to go under."] }],
    ["Would you have told them?", "told", ["I'd have opened the door. ... That's what I say. I'm big, people believe it.", "I think I'd have made a flat dish."], { runs: 2, letter: ["Kolb", ["I went back for the plates. I washed the twelfth. It took an hour.", "They're on the wall at the stall. People always ask for the chipped one."]] }],
  ],
  both: "The radio room said there was nobody aft. The cook sent them dinner." });

// ---------- Dunya, whose turn it isn't ----------
addKnotTie("dunya", "board", { form: "wins", ask: "He could have won.",
  a: "Moves, chalked on the wall, from the floor to as high as an arm goes. Two columns, D. and L. Thirty-one times D. has won, and thirty times L.",
  b: "A board with pegs, and one chair. It's nearly over. The next move lies ready on a card, with three rings round it. It wins. He never sent it.",
  thing: onTable("Look at the radio key", "A radio key, its knob worn flat on one side. A card leans against it. \"D. likes to win at the end of the month. Wait till the first.\"", (L, h) => (L.box(-0.1, h, 0.38, 0.12, h + 0.03, 0.5, [0.3, 0.22, 0.16], plain), L.box(-0.06, h + 0.04, 0.43, 0.08, h + 0.05, 0.45, BRASS, plain), disc((...a) => L.box(...a), 0.08, 0.44, 0.02, h + 0.05, h + 0.07, [0.17, 0.13, 0.12], plain), L.box(0.2, h, 0.34, 0.36, h + 0.1, 0.345, PALE, S0))),
  notes: ["This is where Dunya's L. sat. She was one game ahead.", "He had the winning move written down, and didn't send it.", "\"D. likes to win at the end of the month.\""],
  say: ["When? ... No. I had him. I've had him for nineteen days, he was only slow about admitting it.", "Which peg? ... The corner. The CORNER. Oh, you old... (She moves it, on her own board, and sits back.)"],
  opts: [
    ["He was waiting for the first of the month.", "wait", ["He let me have the ends of the months? Thirty-one years I've thought: I'm good at the ends of months.", "How many, do you think? ... No. Don't work it out."], { next: ["I've been through all the ends of the months. He gave me eleven. The rest I won. I'm nearly sure of the rest."] }],
    ["I could send it for him.", "send", ["Say it, then. Out loud, as it ought to be. \"Corner peg, home.\"", "(You say it. She writes it down, with the time.) ... Good game. That's what you say, after. We never got to that bit."], { runs: 2, radio: "An old woman: \"New game. I'm white.\" A long wait. \"He always took black. Is there anybody who'd take black?\"" }],
  ],
  both: "L. had won, and was waiting for the end of the month to be over, so that Dunya could have it." });
addKnotTie("dunya", "radio", { form: "code", ask: "The people on this ship thought you were counting their guards.",
  a: "The radio book. \"Same woman, same hour. 'Fourth peg, one right.' We think it's the guard at lock four.\" And then: \"We've moved him.\" And then: \"She KNOWS.\"",
  b: "You let the spool run. A woman, very clear: \"Seventh peg, two left. Take your time.\" And then a man, close to the set, whispering: \"Two left. That's the galley. Wake everybody.\"",
  thing: onWall("Look at the plan", "A plan of this ship, with a pin for every guard. They've been moved each evening, for two years. There are more holes than plan.", L => { L.box(-0.45, 1.05, 0.07, 0.45, 1.75, 0.09, [0.5, 0.46, 0.38], { wear: 0.6, solid: false }); for (let i = 0; i < 6; i++) L.box(-0.38, 1.12 + i * 0.1, 0.09, 0.38, 1.125 + i * 0.1, 0.092, [0.3, 0.26, 0.22], S0); for (let i = 0; i < 60; i++) L.box(-0.38 + 0.74 * hash(i), 1.1 + 0.58 * hash(i * 3), 0.09, -0.374 + 0.74 * hash(i), 1.106 + 0.58 * hash(i * 3), 0.093, BLACK, S0); for (let i = 0; i < 8; i++) L.box(-0.3 + 0.6 * hash(i * 9), 1.15 + 0.5 * hash(i * 11), 0.09, -0.28 + 0.6 * hash(i * 9), 1.17 + 0.5 * hash(i * 11), 0.12, RED, plain); }),
  notes: ["The radio room here wrote down every move that Dunya made.", "They woke the whole ship over a peg.", "They moved a guard for every one of her pegs, for two years."],
  say: ["I've never counted anything but pegs. What guards?", "(You tell her.) ... On \"seventh, two left\"? But that was nothing! I only did that because my tea was hot!"],
  opts: [
    ["They moved a man for every move of yours.", "moved", ["So there were two of them. All that time I was playing two, and I never knew.", "Were they any good? Show me that plan. ... He's left the whole of his left side open. Amateurs."], { next: ["I've been over that game with the guards. I'd have had them in fourteen. I've sent them the move. There's nobody there, but it's only fair."] }],
    ["Nobody on this ship slept for two years.", "awake", ["They could have asked me! \"Good evening, are you counting our guards?\" I'd have said no.", "... I wouldn't have. I'd have said, don't talk, it's not your turn."], { runs: 2, letter: ["Dunya", ["I say \"this is a game\" now, before each move. It takes the edge off it.", "Four ships have written to ask who's ahead."]] }],
  ],
  both: "Dunya read out her pegs, and a ship she'd never heard of moved its guards." });
addKnotTie("dunya", "bunk", { form: "headset", ask: "L. shared a bunk with somebody. They never met.",
  a: "Two hooks, DAY and NIGHT. Two pairs of slippers, toes to the wall. On the night side hangs a radio headset. There's wool on one ear, so that it wouldn't be so cold.",
  b: "Notes, under the pillow they shared. \"The others say you talk in your sleep. Pegs, they say.\" \"Who is D.?\" And then: \"It's all right. I only wondered if I should lie on the other side.\"",
  thing: onTable("Read the note", "A note that was never put under the pillow. \"D. is a voice. I've never seen her. I've never seen you, either. I seem to do it on purpose. L.\"", (L, h) => L.sheet(0.05, h, 0.44, { turn: 0.25 })),
  notes: ["The one who had the bunk by night wore a radio headset.", "The one who had it by day wanted to know who D. was.", "L. wrote an answer, and kept it."],
  say: ["He never said he had a bunk. I never said I had a husband. It was pegs.", "What did they want to know? ... Who I was. Well! And what did he say?"],
  opts: [
    ["That you were a voice.", "voice", ["That's right. That's just right. Some people would have put 'a friend', and then you've got to go round and see each other.", "And the other one? Let me see the writing. ... Oh, that's a very nice hand."], { runs: 2, letter: ["Dunya", ["I've found the one who had the day. Don't ask me how, I know people with radios.", "They've never played in their lives. They're hopeless. They come once a week, and they turn the board round for me."]] }],
    ["He never sent it.", "never", ["No. He'd have thought, it isn't my turn. He was like that about the long peg.", "Put it under the pillow, when you go by. It's only a few steps."], { next: ["I've been thinking about the other one, in that warm place. I wonder if anybody ever told them that he coughed."] }],
  ],
  both: "L. had two people, one for the day and one for the pegs, and never saw either of them." });
addKnotTie("dunya", "bench", { form: "knee", ask: "He made you a set of pegs.",
  a: "A bed, made. One boot. One crutch stands against the wall. The other one lies on the floor, sawn up, and every piece is as long as a finger.",
  b: "A wooden leg, nearly done, and very plain. He'd begun on the knee, and stopped there. The shavings round it are of a finer sort. He'd been using the good wood for something else.",
  thing: onTable("Look at the pegs", "Twelve pegs, finely cut, with a head on each. Six of them are an old man, looking tired. The other six are a woman with a headset. She's about twenty-five.", (L, h) => { for (let i = 0; i < 12; i++) { const x = -0.18 + (i % 6) * 0.075, z = 0.38 + Math.floor(i / 6) * 0.12, c = i < 6 ? [0.62, 0.48, 0.3] : [0.28, 0.17, 0.1]; L.box(x - 0.011, h, z - 0.011, x + 0.011, h + 0.055, z + 0.011, c, plain); L.box(x - 0.014, h + 0.055, z - 0.014, x + 0.014, h + 0.085, z + 0.014, c, plain); if (i < 6) L.box(x - 0.018, h + 0.062, z - 0.006, x + 0.018, h + 0.074, z + 0.006, BLACK, S0); } }),
  notes: ["Somebody here had one leg, and sawed up one of his crutches.", "He was making himself a leg, and used the good wood for something else.", "He carved a set of pegs: an old man, and a young woman with a headset."],
  say: ["(She takes one. She holds it a long way off, and then close.) Who's this?", "... That's never me. I'm eighty-one. I've got a chin like a shovel."],
  opts: [
    ["That's how you sound.", "sound", ["(She says nothing for two whole moves.)", "I'll tell you something. I always did my hair, before. For the radio."], { next: ["I play with the small ones now. I've put the young one in front. She's a dreadful player. She takes risks."] }],
    ["That's the wood from his own leg.", "leg", ["The old fool. How did he get about?", "\"I'm sitting comfortably.\" That's what he'd say, when I asked if he was ready. Every time. I thought it was manners."], { runs: 2, letter: ["Dunya", ["I've had a man finish that leg. I know there's nobody for it. It stands next to my chair.", "When I'm losing I look at it, and I say, well, you're no help."]] }],
  ],
  both: "L. gave up his own leg to carve Dunya, the way he thought she looked." });

// ---------- Olen, who mends it ----------
addKnotTie("olen", "wall", { form: "last", ask: "There's a tag of yours on a bottle here.",
  a: "An air gauge, at nothing. Seven names are chalked under it. Six have been struck out, one a day. The seventh is Runa.",
  b: "Six bottles of air, behind a loose panel. Runa had all of it, by herself, for as long as she liked. You read the needles. Full, full, full. She never used one.",
  thing: onFloor("Look at the bottle", "The seventh bottle, in a corner. Somebody has hit the valve, with something small, a great many times. On the neck hangs a tag. \"O. Checked.\"", L => { L.box(-0.3, 0, 0.42, 0.3, 0.17, 0.59, [0.24, 0.36, 0.4], { wear: 1 }); L.box(0.3, 0.05, 0.47, 0.42, 0.12, 0.54, BRASS, plain); L.box(0.34, 0.12, 0.44, 0.38, 0.15, 0.57, BRASS, plain); L.box(0.22, 0.001, 0.62, 0.32, 0.004, 0.68, PALE, S0); L.box(0.5, 0, 0.5, 0.66, 0.03, 0.54, [0.5, 0.5, 0.54], plain); }),
  notes: ["Seven people ran out of air here, one a day. Runa was the last.", "She had six full bottles, and never used one.", "The valve on the seventh is beaten flat. Olen's tag says that he'd checked it."],
  say: ["I know. That's what I came for. I've been doing this pipe for three hours.", "There were ten of them. I'd looked at nine. You get so that you can hear a good valve from the door. I was standing at the door."],
  opts: [
    ["She couldn't get it open.", "shut", ["(He nods. He goes on nodding.) How many times did she hit it?", "No, I'd rather know. ... I'll do that one next. I'll do all of them."], { next: ["I did her bottles. I opened each of them, and I shut it, and I opened it. It's a lovely sound. I stayed until they were empty."] }],
    ["It looks as if she chose to leave them.", "chose", ["Does it? Does it look like that?", "(He holds on to the pipe.) You're a kind person, and you know nothing about valves. Would you go, now? I've got this to finish."], { runs: 2, letter: ["Olen", ["I've written it on the tag, under my name. What it was. I had to get a bigger tag.", "It's hanging where people come in."]] }],
  ],
  both: "Runa had air enough. The valves were stuck, and Olen had signed for them." });
addKnotTie("olen", "roster", { form: "hide", ask: "You've been on this ship before. As Bako.",
  a: "The night desk. Under it, where your feet would be, is a bed. You can't see it from the door. In the blanket is a notice: WANTED, over a valve. The face has been cut out, very neatly.",
  b: "The night watch. One name, on all seven nights, for three years: Bako. His tag is newer than the others. Somebody has scratched it out of a tin lid, and got the K wrong the first time.",
  thing: onWall("Read the list", "Small repairs, done at night. \"Hinge, galley. Drip, wash room. That rattle nobody mentioned.\" It's signed Bako. The B used to be an O.", L => L.pinned(0, 1.45, 97)),
  notes: ["Somebody who was wanted over a valve slept under the night desk.", "Bako took every night for three years, and made his own tag.", "Bako mended things at night. He'd begun to sign with an O."],
  say: ["...", "Hold that. With your thumb. ... I was a good night man. Nothing dripped here, for three years. They left me a cake once. I didn't know what I was supposed to do about it."],
  opts: [
    ["Did nobody ever find out?", "out", ["There was a boy who couldn't sleep. He'd come and sit on the desk. He asked me what my real name was, and I told him. Just like that, in the middle of the night.", "He never said a word to anybody. That's why I left. You can't have somebody be as good to you as that."], { next: ["I've seen that boy. He's got a beard. He came past me with a crate, and he said, 'Evening, Bako.'"] }],
    ["(Give him the tag off the board.)", "tag", ["(He runs his nail along the K.) I had that tin from the peaches. I can still taste them.", "I'll hang on to this. Bako never did anything to anybody."], { runs: 2, letter: ["Olen", ["I've got a post. Nights. A proper one, with a lamp.", "They asked me for my name, and I gave them the right one. The woman wrote it down. She said, with one L?"]] }],
  ],
  both: "Olen hid here for three years, under a night desk and another name, and mended things." });
addKnotTie("olen", "board", { form: "cheat", ask: "Can a pump move a peg?",
  a: "Moves, chalked on the wall, and under them a quarrel in two hands. \"You moved it.\" \"I never touched it.\" \"There's DUST. I can see where it stood.\" \"Then don't come any more.\" \"I won't.\"",
  b: "A board with pegs, and two stools, one of them kicked over. There's dust on it all. One peg stands a hole farther than its own dust. So somebody did move it.",
  thing: onFloor("Look at the pump", "A pump, bolted to the wall. It was made for four bolts, and there are three. Now and then something starts up, far away in the hull, and the whole wall gives one knock. A washer on the pipe hops along a finger's breadth.", L => { L.box(-0.3, 0, 0.1, 0.3, 0.5, 0.5, [0.3, 0.36, 0.34], { wear: 1 }); L.box(-0.2, 0.5, 0.18, 0.2, 0.62, 0.42, [0.26, 0.31, 0.3], { wear: 1 }); L.box(0.3, 0.4, 0.2, 0.6, 0.48, 0.28, BRASS, plain); for (const [x, z] of [[-0.35, 0.16], [0.35, 0.44], [-0.35, 0.44]]) (L.box(x - 0.05, 0, z - 0.05, x + 0.05, 0.04, z + 0.05, IRON, plain), L.box(x - 0.02, 0.04, z - 0.02, x + 0.02, 0.06, z + 0.02, BRASS, plain)); }),
  notes: ["Two friends fell out over a peg that had moved.", "The dust shows it: one peg stands a hole too far.", "A pump with a bolt missing makes the whole wall jump, now and then."],
  say: ["With a bolt out? It'd move a person. Where? Behind a games table?", "(He lays his palm against the wall, and you both wait. Knock.) There. How long had they known each other?"],
  opts: [
    ["Long enough to have two stools.", "stools", ["For a bolt! ... I've got one. It's even the right thread.", "(He does it up. The wall is quiet.) That's that. It's only about forty years late."], { next: ["I still think about that bolt. I've been round all the games tables I know, and put my hand on the wall."] }],
    ["Write it on the wall, under the last line.", "write", ["Me? I don't write. ... What do I put?", "(He takes the chalk.) \"It was the pump.\" (He looks at it.) Should I put 'sorry'? For the pump?"], { runs: 2, letter: ["Olen", ["I went by to see if that wall was still quiet. There's a line under mine now.", "\"I KNEW it.\" It doesn't say which of them."]] }],
  ],
  both: "Neither of them cheated. It was the pump behind the wall." });
addKnotTie("olen", "bench", { form: "leg", ask: "The floor slopes, in here.",
  a: "A bed, one boot, one crutch. On the wall are three marks, at about the height of a hip, each lower than the last. By every one of them it says: \"NOW it's right.\"",
  b: "A wooden leg, with a good foot on it, and straps waiting for their buckles. It's been shortened twice, by somebody who measured well. You hold it up next to your own. It's two fingers short.",
  thing: onFloor("Look at the marble", "A marble, in the corner. You put it in the middle of the floor. It rolls back to the corner, quite fast. It has worn a groove.", L => { L.box(0.2, 0, 0.26, 0.236, 0.036, 0.296, [0.3, 0.5, 0.56], plain); for (let i = 0; i < 8; i++) L.box(-0.4 + i * 0.075, 0.001, 0.7 - i * 0.05, -0.33 + i * 0.075, 0.003, 0.712 - i * 0.05, [0.14, 0.12, 0.12], S0); }),
  notes: ["Somebody with one leg measured his hip three times. It got lower each time.", "He made himself a leg. It's two fingers too short.", "The floor of this ship isn't level."],
  say: ["Two fingers. I felt it in my knees, when I came in. She's hung crooked ever since they moved her tanks.", "Why? ... A leg? Made in here? And measured from this floor? Oh, that's bad luck."],
  opts: [
    ["In here it'll be right.", "here", ["In here he walks like anybody. Then he goes out at the lock, and he's lame, and he comes back, and he cuts a bit off.", "... I'd have stayed in. I'd have said that I liked it here."], { next: ["I've made a wedge for that heel. Two fingers. It comes off, for when he's at home."] }],
    ["Could you make it true?", "true", ["(He looks at the leg, and along it, and at you.) For whom?", "... Give it here. Nobody's asked me to do any of the others, either."], { runs: 1, bett: ["There's a man at the lock with a wooden leg under his arm. He's got both of his own. He wants to know if you know anybody."] }, E => E.find !== "strip"],
  ],
  both: "The leg was right, and the floor was wrong. He kept cutting the leg." });

// ---------- Ziv, who is glad to find them dead ----------
addKnotTie("ziv", "coat", { form: "thin", ask: "About Edo.",
  a: "A locker with EDO on it. In it lies a good belt. It has six new holes in it, a finger apart, for somebody a great deal thinner than its owner.",
  b: "A thin man in a brown coat that was cut for a stout one. EDO, it says in the collar. A notice sticks out of the pocket: \"To be here with 14 cells, or a reason.\" He's got the coat buttoned over it.",
  thing: onTable("Read the form", "A form, stamped in four places, for the death of a debtor called Edo. It's all filled in, but for a witness. \"If not dead, the sum falls to a daughter (9).\"", (L, h) => (L.sheet(0, h, 0.44, { turn: 0.05 }), L.box(0.02, h + 0.004, 0.52, 0.08, h + 0.005, 0.57, RED, S0), L.box(0.2, h, 0.4, 0.214, h + 0.012, 0.52, [0.2, 0.2, 0.24], plain))),
  notes: ["Somebody very thin wore Edo's belt.", "The dead man has Edo's coat on. It was cut for somebody stout.", "Ziv needs one witness, and Edo's debt is struck. If he's alive, it goes to a girl of nine."],
  say: ["You've found him? Dead? (He's got his pen out.) I only need somebody to say it who isn't me.", "I'm not allowed to be pleased."],
  opts: [
    ["That's Edo. I'll sign.", "sign", ["(You sign. He blows on it.) Fourteen cells. Just like that.", "Did you happen to look at his belt? ... No. Nor did I."], { runs: 2, letter: ["a hand you don't know", ["I was at the relay, and I saw my name on the list of the dead. I'm stout, I'm well, and I've got a girl of nine.", "Whoever you are, I'd like to leave it that way."]], gift: { cells: 3 } }],
    ["It's Edo's coat. It isn't Edo.", "true", ["(The pen stays where it is.) Then he's alive. And then it's fourteen cells.", "You might have said that with a question mark. I'd have taken it with a question mark."], { next: ["I went to see that daughter. She'd saved up twelve buttons, in a box. She asked me if I could give change."] }],
  ],
  both: "Somebody died here in Edo's coat. If he's Edo, nobody owes anything." });
addKnotTie("ziv", "beans", { form: "double", ask: "That vote. One of them voted twice.",
  a: "A slip, between the bowls. \"I put in two. One for me, and one for Marit, who was asleep. I know what she'd have said. I didn't ask her, because I know what she'd have said.\"",
  b: "A board. STAY 20, GO 21. Under it stand two jars, with the word on each. You count the beans on the lid, and it's right. So the one bean decided it.",
  thing: onWall("Read the contract", "\"Carried by a vote of the ship, 21 to 20: that all aboard shall go, and shall owe for the going, each of them for all the others.\" There's a stamp on it the size of a plate.", L => (L.pinned(0, 1.45, 101), L.box(0.0, 1.26, 0.086, 0.12, 1.38, 0.09, RED, S0))),
  notes: ["Somebody voted twice, once for Marit, who was asleep.", "The ship voted to go, by one bean.", "By that vote they took on a debt, all of them for each other."],
  say: ["Which vote? ... THAT vote? I've got forty names out of that vote. I've got their children.", "If it was twenty to twenty, it isn't carried. If it isn't carried, they never owed it. Do you have that in writing?"],
  opts: [
    ["Here. It was for somebody asleep.", "slip", ["(He reads it standing up.) \"I know what she'd have said.\" Fourteen years I've been climbing those people's stairs.", "Did anybody ever ask her? Marit? ... No. It wouldn't say."], { runs: 2, letter: ["Ziv", ["It's struck. All forty. The house says that they'll look into it, and I said, do.", "I went and told them one by one. It took eleven days. I've never been given so much to eat."]], gift: { cells: 4 } }],
    ["No. I must have counted wrong.", "wrong", ["(He waits a bit.) Count it again some time. If you're passing.", "I'm not asking you for anything. I'm only saying how many of them there are. Forty."], { next: ["I went and counted those beans myself. They add up. That's what's so awful about them."] }],
  ],
  both: "If Marit's bean doesn't count, forty families never owed a thing." });
addKnotTie("ziv", "post", { form: "bills", ask: "Your notices. They never got there.",
  a: "A desk for sorting the post. There are two letters in GO. LATER is full to the floor, and farther: somebody has taken up a floor plate, to make room.",
  b: "Hundreds of notices, all with one stamp. \"Final.\" \"Final, again.\" There's a slip on each. \"He's got a cough.\" \"She's expecting.\" \"It's her birthday.\" Not one of them was ever brought round.",
  thing: onTable("Read the margin", "One of the notices, with something written in the margin, to nobody. \"Who IS this Z.? His hand gets worse every year. I'd take him some soup, if he weren't who he is.\"", (L, h) => (L.sheet(0.05, h, 0.44, { turn: -0.15 }), L.cup(-0.14, h, 0.5, { full: [0.3, 0.2, 0.1] }))),
  notes: ["The post officer here had a tray for LATER that went down through the floor.", "He never brought round a single notice of a debt. He always had a reason.", "The notices were Ziv's. The post officer worried about his handwriting."],
  say: ["Which ones? ... All of them? (He sits quite still.) Eleven years. I thought they were proud. I thought, what a proud lot of people. Not one of them writes back."],
  opts: [
    ["He thought it was never the right moment.", "moment", ["It never is. I've stood at doors where I could hear them singing.", "... Soup. Does it say what sort?"], { next: ["I've started putting slips on them myself. \"Has a cough.\" And then I have to keep them back. The case is getting heavy."] }],
    ["You could take them along now.", "along", ["I could. It's my work. There's nobody left who could say a word about it.", "(He lifts the sack, and puts it down.) It's much too heavy. You can see that it's too heavy. Would you write that down for me? That you saw it?"], { runs: 2, letter: ["Ziv", ["\"Too heavy\" wasn't a reason, they said. They had me sign for the sack.", "So now I owe for a sack. I hear that the post out here is very slow."]] }],
  ],
  both: "Nobody here ever knew that they were in debt. The post officer couldn't bring himself to it." });
addKnotTie("ziv", "wall", { form: "five", ask: "Those bottles of air on your list.",
  a: "An air gauge, and a notice, nicely written. \"If we all breathe a little less, there's enough for all.\" Five people have signed it. One of them has underlined \"all\".",
  b: "Bottles of air, behind a loose panel. Five names on the inside. They're the five who signed the notice. In front of the bottles is a stool, and there's a cushion on it.",
  thing: onWall("Read the bill", "A bill for seven bottles of air, large. \"Bought by the ship, for the ship. To be paid by all aboard, or by their next of kin.\" STILL OPEN, says the stamp.", L => (L.pinned(0, 1.45, 103), L.box(-0.12, 1.28, 0.086, 0.06, 1.33, 0.09, RED, S0))),
  notes: ["Five people here asked everybody to breathe less.", "The same five had bottles behind a panel.", "The families of all the others are still paying for that air."],
  say: ["Air, large. Yes. I climb the stairs of twenty-six families for those. The ones from here didn't last, so it's the brothers, and the cousins.", "They always ask the same thing. \"What air?\" One of them wrote it over a whole page. I thought it was grief."],
  opts: [
    ["Here are five names. They had it.", "five", ["(He writes them down. His writing is very small.) They'll have cousins too. Those five.", "... That's how it goes, when you give me a name. I only do the stairs."], { runs: 2, letter: ["Ziv", ["I've been to the five families. One of them paid it all at once, without a word, and then she was sick in the basin.", "The twenty-six have had a letter. I wrote it myself. I put: there was air."]] }],
    ["Tear it up.", "tear", ["I can't tear it up. ... You could. I've got something in my eye.", "(You tear it up. He listens, with his head on one side.) That's a good dry sound, that is."], { next: ["They asked me what had become of the air bill. I said, lost on the way. I've always wanted to say that."] }],
  ],
  both: "The five kept the air for themselves, and the others' families are paying for it." });
}

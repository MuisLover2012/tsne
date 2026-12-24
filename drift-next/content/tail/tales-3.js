// ===== tales, third set: the two of the water works (hull "cistern"; its water: js/59-tail-water.js). How they are told: js/56-tail-tales.js; how to write one: NOTES-5.md, "Teller" =====
// ninth: one cup in nine was never there, and a daughter still pays it back.   bottom: a tank that must stay full, because of what lies in it. To see it you have to send the water away, and it has to go somewhere
{
const S0 = { kind: "cloth", solid: false }, IRON = [0.33, 0.33, 0.38], WOOD = [0.36, 0.26, 0.18], CHALK = [0.76, 0.73, 0.66], TIN = [0.62, 0.62, 0.64], WATER = [0.2, 0.46, 0.52], RED = [0.6, 0.18, 0.12], VERD = [0.24, 0.47, 0.4]; // prettier-ignore
const works = () => (TAIL.hulls.cistern ? "cistern" : "lamp");
// a big glass jar of water with a lid and a label
const jar = (L, x, y, z, k = 1, c = WATER) => (L.box(x - 0.07 * k, y, z - 0.07 * k, x + 0.07 * k, y + 0.2 * k, z + 0.07 * k, c, { solid: false, wear: 0, glow: 0.03 }), L.box(x - 0.055 * k, y + 0.2 * k, z - 0.055 * k, x + 0.055 * k, y + 0.225 * k, z + 0.055 * k, [0.55, 0.32, 0.18], TAIL_PLAIN), L.box(x - 0.035 * k, y + 0.07 * k, z + 0.07 * k, x + 0.035 * k, y + 0.12 * k, z + 0.072 * k, CHALK, S0)); // prettier-ignore

// ==================================================================================================================
// 11. THE NINTH CUP. A counting house for water. Every ninth person in the row was sent home without, for years; the woman who counted said "I took it", and was put out for it.
// Her daughter Brisa still keeps the hatch. She drinks one cup a day and puts one by, for those who are owed. And on the bench sits a man with two empty cans.
// kept: it was sold, for a berth forward for Brisa. well: the tank was failing, and every cup had been made smaller, in secret, so that it would last. made: nobody took anything; the new cups were wrong
// ==================================================================================================================
FOLK.brisa = { name: "Brisa", voice: "woman", look: { h: 1.63, fat: -0.3, broad: 0.93, fem: true, build: 0, skin: 3, hair: [0.2, 0.17, 0.16], style: "bun", chin: "pointed", nose: "straight", brow: "thin", top: "apron", suit: [0.2, 0.36, 0.34], hide: [0.66, 0.62, 0.52], under: [0.6, 0.57, 0.48], patch: [0.3, 0.42, 0.38], dark: [0.15, 0.18, 0.19], side: 1, wraps: true } };
FOLK.jorn = { name: "Jorn", voice: "deep", look: { h: 1.86, fat: -0.2, broad: 1.12, skin: 7, hair: [0.16, 0.12, 0.09], style: "short", beard: "short", gaunt: 0.5, chin: "square", nose: "broken", brow: "thick", top: "vest", suit: [0.42, 0.29, 0.17], under: [0.5, 0.44, 0.34], patch: [0.3, 0.22, 0.16], dark: [0.18, 0.15, 0.13], side: -1, strap: true, knees: true, glove: "open" } };
const NINTH = { kept: "She sold it. It bought a berth for you.", well: "The tank was running dry. She made every cup smaller.", made: "Nobody took it. The cups were wrong." };
const ninthKnows = T => T.know("cups") && T.know("book") && T.know("owed");
const ninthDry = T => ["taken"].includes(T.ended());
function brisaTalk(T) {
  const m = T.mind, ask = [
    ["What's in the jars?", "jars"],
    ["What did your mother say?", "mother"],
    ["Why do you still do this?", "why"],
    tailIf(() => T.know("jorn"), ["There's a man out there with two empty cans.", "man"]),
    ...Object.entries(NINTH).map(([k, w]) => tailIf(() => ninthKnows(T), [w, k === T.truth ? "told" : "no_" + k])),
    ["Thank you. I'm not thirsty.", null],
  ]; // prettier-ignore
  if (T.ended()) return { start: "x", nodes: { x: { say: { poured: ["One. ... I'm only seeing how it sounds."], measured: ["Four cups. That's written down. He said thank you, and it wasn't even full to the brim, I've a bad hand today."], taken: ["Next."], told: ["I've turned the sign round. It's never been turned round. It says CLOSED on the back, in my mother's writing, she must have hoped."] }[T.ended()], next: null } } }; // prettier-ignore
  return { start: m["met:brisa"] ? "b" : "a", nodes: {
    a: { say: ["Next! ... Oh. It's only you. Stand on the one, anyway, would you?", "One cup, each, each day. Don't drink it here, people look."], run: () => T.learn("brisa"), opts: ask },
    b: { say: ["Next. ... Yes?"], opts: ask },
    jars: { say: ["They're owed. Every ninth cup wasn't there, when my mother counted. The ninth in the row got a word, and went home.", "So I drink one, and I put one by. Nineteen years. It's nearly seven thousand. She owed eleven."], run: () => T.learn("owed"), opts: ask },
    mother: { say: ["\"I took it.\" That's all she said. They hung a cup round her neck, and put her out at the front.", "I was eleven. I was holding the door. Somebody has to hold a door like that, it swings back."], run: () => T.learn("owed"), opts: ask },
    why: { say: ["Because it opens at the bell, and there's the bell.", "They stopped coming one after the other. First the ones with boats. I never heard a last one. So I can't very well shut."], opts: ask },
    man: { say: ["I've seen him. They're four. So that's four cups, they've only got to come and stand on the number.", "I know how far it is. I can count. But that there isn't mine. It's owed."], opts: [["Owed to whom? Who's left?", "whom"], ["Then keep it.", "b"]] },
    whom: { say: ["It says, on the board. ... Dead. Forward. Dead. I don't know that one. Forward.", "I've thought about that. I don't sleep so well, as it is."], opts: [["He's standing in your row. It's his turn.", "pour"], ["You're right. It's owed.", "b"]] },
    pour: { say: ["He's the... wait. You were one. Me, two. The four of them, six. ... And the three who were here last, that never got theirs.", "Nine. He's the ninth. (She counts it again, on her fingers.) Go and tell him. No, I'll tell him. I'd like to say it."], run: () => T.end("poured"), next: null },
    told: { say: {
      kept: ["For me? I never had any berth. ... (She reads it.) \"One child, eleven.\"", "I was holding the door, and she said \"I took it\", and she looked at me. I thought she meant I should open it wider."],
      well: ["Smaller? (She puts a finger into the cup, and feels the wax.) ... Then there wasn't any ninth. Then everybody was short. Everybody the same.", "She said \"I took it\" so that nobody would go and look at the tank. And I held the door for them."],
      made: ["(She fills the old one, and pours it into the new one. It runs over. She does it again.)", "Eight. It's eight. It was only ever eight. ... They put her out for a CUP?"],
    }[T.truth], run: () => (T.mind.right = true), opts: [["What will you do with the jars?", "shut"]] },
    shut: { say: [{ kept: "It's paid for. It's been paid for twice.", well: "She made it last. Well, it lasted. Somebody had better drink it.", made: "Then I don't owe anybody anything. I've been thirsty for nineteen years. ... I'm so thirsty." }[T.truth], "Tell that man to bring his cans. And a chair in his boat, if he's got one. I've never sat in a boat."], run: () => T.end("told"), next: null },
    ...Object.fromEntries(Object.keys(NINTH).map(k => ["no_" + k, { say: [{ kept: "Sold? To whom? She had one pair of shoes. No. I'd have seen it.", well: "I've got the gauge right here. It was full, that whole time. I used to read it to her, I was good at it.", made: "It's the same cup they had before. ... Isn't it? I've looked at it every day. No. That would be stupid." }[k], "You'd better read things to the end, before you tell people."], opts: ask }])),
  } }; // prettier-ignore
}
function jornTalk(T) {
  const ask = [["How many are you?", "many"], ["Why don't you just take it?", "take"], ["How far have you got to go?", "far"], tailIf(() => T.know("owed"), ["It's one cup each. That's the rule here.", "rule"]), ["I'll talk to her.", null]]; // prettier-ignore
  if (T.ended()) return { start: "x", nodes: { x: { say: { poured: ["She called me \"Nine\". I said, that's right. I'd have been any number she liked."], measured: ["Four cups. It doesn't even cover the bottom of the can. You can hear it, though."], taken: ["I saw you go by with them. I counted. I always count, now."], told: ["She's asked me if there's a window. In a boat like mine! I'm going to go and make one."] }[T.ended()], next: null } } }; // prettier-ignore
  return { start: T.mind["met:jorn"] ? "b" : "a", nodes: {
    a: { say: ["Are you from here? No. You've got wet hair.", "I'm not begging. I've got a very good rope, and nobody wants it."], run: () => T.learn("jorn"), opts: ask },
    b: { say: ["Has she said anything?"], opts: ask },
    many: { say: ["Four. My wife, her father. And Nene, she's five. She's asleep. She does it on purpose, so as not to ask."], opts: ask },
    take: { say: ["I'm twice as big as she is. That's why I'm sitting down.", "I went up to that hatch, and I'd a whole speech. And she said \"Next.\" And I said, \"After you.\" There was nobody there."], opts: ask },
    far: { say: ["Eleven days, to the relay. If nobody talks much."], opts: ask },
    rule: { say: ["That's what she said. I said, there's four of us, and she said, then it's four. It's right. That's what's so awful about it, it's exactly right."], opts: [["Then take the four cups, and go.", "go"], ["Wait here. I'll try again.", null]] },
    go: { say: ["... Yes. You get to a point where you'd rather be moving.", "Thank you for coming to tell me. I couldn't have gone back in there to hear it from her."], run: () => T.end("measured"), next: null },
  } }; // prettier-ignore
}
addTale("ninth", {
  hull: works(), ship: "Old Measure", name: "The ninth cup",
  radio: "A bell. A shutter goes up. \"Next,\" says a woman. Nobody says anything. \"Next.\"",
  radioBack: "A bell. A shutter goes up. \"Next. ... Oh,\" says a woman. \"No. I thought it was somebody.\"",
  job: "A counting house for water. There's a light on over the hatch.",
  truths: { kept: {}, well: {}, made: {} },
  want: { company: ["nobody", "strippers", "rival"], decks: [1, 1], troubles: [] },
  beats: [
    { id: "row", room: ["way", "side", "hall", "entry"], size: [2.4, 0.9], build: L => {
      L.box(-1.15, 0.92, 0.1, 1.15, 0.97, 0.15, [0.55, 0.32, 0.18], { wear: 1 }); for (const x of [-1.1, 0, 1.1]) L.box(x - 0.02, 0, 0.1, x + 0.02, 0.92, 0.15, IRON, { wear: 1 });
      for (let i = 0; i < 9; i++) { const x = -1.02 + i * 0.255, c = i === 8 ? RED : CHALK; L.box(x - 0.09, 0.0, 0.42, x + 0.09, 0.005, 0.72, i === 8 ? [0.4, 0.38, 0.34] : [0.3, 0.29, 0.27], S0); digits((...q) => L.box(...q), i + 1, x, 1.25, 0.075, 0.13, c, 1); for (const s of [-0.035, 0.035]) L.box(x + s - 0.02, 0.005, 0.5, x + s + 0.02, 0.007, 0.65, i === 8 ? [0.5, 0.48, 0.44] : [0.2, 0.19, 0.18], S0); }
      L.box(0.85, 1.02, 0.072, 1.18, 1.05, 0.074, CHALK, S0);
      L.see("row", 0.5, 1.15, 0.3, "Look at the numbers", "Nine places in a row, painted on the floor, with a rail. One to eight are worn right down to the metal. The nine is still quite fresh. Somebody has scratched into the rail there: \"tomorrow\".");
    } },
    { id: "cups", room: ["side", "rest", "hall"], after: "row", size: [1.7, 0.9], build: (L, T) => {
      const h = L.table(0, 0.42, 1.4, 0.55), cup = (x, z, thick, c = TIN) => (L.box(x - 0.045, h, z - 0.045, x + 0.045, h + (thick ? 0.03 : 0.008), z + 0.045, c, TAIL_PLAIN), [[-0.045, -0.045, -0.035, 0.045], [0.035, -0.045, 0.045, 0.045], [-0.035, -0.045, 0.035, -0.035], [-0.035, 0.035, 0.035, 0.045]].forEach(([a, b, d, e]) => L.box(x + a, h, z + b, x + d, h + 0.1, z + e, c, TAIL_PLAIN))); // prettier-ignore
      L.handlamp(-0.55, h, 0.3, { power: 2, reach: 3.6 });
      if (T.is("kept")) { for (let i = 0; i < 8; i++) cup(-0.3 + (i % 4) * 0.13, 0.32 + Math.floor(i / 4) * 0.16, false); L.box(0.34, h, 0.3, 0.62, h + 0.005, 0.5, [0.72, 0.68, 0.56], S0); jar(L, 0.45, 0, 0.42); jar(L, 0.62, 0, 0.36); L.box(0.3, 0, 0.62, 0.72, 0.4, 0.64, [0.3, 0.42, 0.38], { ...S0, turn: [0.35, 0, 0], pivot: [0.5, 0, 0.62] }); }
      if (T.is("well")) { for (let i = 0; i < 6; i++) (cup(-0.3 + (i % 3) * 0.15, 0.32 + Math.floor(i / 3) * 0.17, true), L.box(-0.333 + (i % 3) * 0.15, h + 0.03, 0.287 + Math.floor(i / 3) * 0.17, -0.267 + (i % 3) * 0.15, h + 0.036, 0.353 + Math.floor(i / 3) * 0.17, [0.8, 0.7, 0.42], S0)); L.box(0.3, h, 0.34, 0.52, h + 0.08, 0.5, [0.8, 0.7, 0.42], S0); L.box(0.56, h, 0.36, 0.6, h + 0.01, 0.54, TIN, TAIL_PLAIN); }
      if (T.is("made")) { cup(-0.2, 0.42, false, [0.5, 0.36, 0.26]); cup(0.0, 0.42, true); cup(0.13, 0.42, true); L.box(-0.31, h, 0.36, -0.29, h + 0.001, 0.48, WATER, S0); L.box(0.28, 0, 0.55, 0.78, 0.34, 0.85, [0.44, 0.33, 0.22], { wear: 0.7 }); L.box(0.3, 0.34, 0.57, 0.76, 0.36, 0.83, [0.5, 0.45, 0.33], S0); for (let i = 0; i < 6; i++) L.box(0.34 + (i % 3) * 0.14, 0.36, 0.6 + Math.floor(i / 3) * 0.12, 0.43 + (i % 3) * 0.14, 0.42, 0.69 + Math.floor(i / 3) * 0.12, TIN, TAIL_PLAIN); }
      L.see("cups", 0, h + 0.12, 0.5, "Look at the cups", {
        kept: "Eight cups, washed, upside down, and room for a ninth. Behind the cloth under the table stand two jars, full, and a slip: \"This week's. Come after the bell. Bring the paper with the stamp.\"",
        well: "You hold a cup to the light. There's a finger of wax in the bottom, smooth and even, and the wax is painted like tin. They've all got it. Next to them lie the rest of the block, and a spoon.",
        made: "One old cup, and a crate of new ones. From the outside you can't tell them apart. Inside, the new ones stop a finger sooner: the bottom is that thick. Somebody has poured one into the other, and left the puddle.",
      }[T.truth]);
    } },
    { id: "book", room: ["side", "rest", "goal", "heart"], after: "cups", size: [1.4, 0.8], build: (L, T) => {
      const h = L.table(0, 0.4, 1.1, 0.5); L.box(-0.32, h, 0.24, 0.12, h + 0.035, 0.56, [0.24, 0.3, 0.28], S0); L.box(-0.31, h + 0.035, 0.25, 0.11, h + 0.04, 0.55, [0.76, 0.72, 0.6], S0); for (let i = 0; i < 9; i++) for (const s of [-0.29, -0.08]) L.box(s, h + 0.04, 0.27 + i * 0.03, s + 0.12 + 0.05 * hash(i), h + 0.041, 0.274 + i * 0.03, i === 8 ? RED : [0.3, 0.25, 0.2], S0);
      L.sheet(0.32, h, 0.4, { turn: 0.2 }); L.box(0.17, h, 0.3, 0.18, h + 0.01, 0.46, [0.2, 0.2, 0.24], TAIL_PLAIN); L.cup(-0.44, h, 0.36); L.handlamp(0.46, h, 0.28, { power: 2, reach: 3.6 });
      L.see("book", 0, h + 0.1, 0.4, "Read the counting book", {
        kept: "\"8, and 1 owing. 8, and 1 owing.\" For six years. A receipt lies between the pages: \"One berth, forward, for one child, eleven, to be paid in water, by the jar.\" It's paid up but for the last nine. And then come the days when she wasn't there any more.",
        well: "\"8, and 1 owing.\" But at the back, upside down, it goes on in pencil. \"Down a finger. Down a finger. If I say it, they'll fill everything they've got tonight, and it'll be gone by the morning. So: a finger less, for each. For me too.\"",
        made: "\"8, and 1 owing.\" She's added it up again on every page, and got it right on every page. There's a letter from another water works. \"Does yours come out one short as well? Since the new cups? Ours put him out on rest day. I haven't dared to say anything.\"",
      }[T.truth]);
    } },
    { id: "brisa", room: ["w-tally", "w-cups", "goal", "hall", "heart"], after: "row", who: true, size: [3, 2.1], build: (L, T) => {
      // the hatch: a counter with a shutter half up, a bell, one cup; behind it her shelf of jars
      L.box(-1.2, 0, 1.05, 0.55, 0.96, 1.4, [0.24, 0.42, 0.38], { wear: 0.8 }); L.box(-1.25, 0.96, 1.0, 0.6, 1.0, 1.46, [0.55, 0.32, 0.18], { wear: 0.8, solid: false }); for (const x of [-1.24, 0.55]) L.box(x, 0, 1.2, x + 0.05, 2.15, 1.26, VERD, { wear: 1 }); L.box(-1.24, 2.0, 1.18, 0.6, 2.18, 1.28, VERD, TAIL_PLAIN); for (let i = 0; i < 4; i++) L.box(-1.19, 1.84 + i * 0.045, 1.21, 0.55, 1.875 + i * 0.045, 1.24, [0.44, 0.45, 0.46], TAIL_PLAIN);
      disc((...a) => L.box(...a), 0.35, 1.3, 0.045, 1.0, 1.03, [0.62, 0.48, 0.24], TAIL_PLAIN); L.cup(-0.25, 1.0, 1.3, { full: WATER }); L.box(-1.05, 1.0, 1.1, -0.7, 1.02, 1.35, [0.74, 0.7, 0.58], S0); L.tally(-1.1, 0.4, 24, 6, { cross: true, d: 1.402, per: 6, s: 0.7 });
      const J = L.mover("jars", 0, 0, 0, b => { for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) { const x = -1.15 + i * 0.27, y = 0.2 + s * 0.45; (s < 3 || i < 6) && (b(x - 0.08, y, 0.13, x + 0.08, y + 0.24, 0.29, WATER, { solid: false, wear: 0, glow: 0.05 }), b(x - 0.06, y + 0.24, 0.15, x + 0.06, y + 0.27, 0.27, [0.55, 0.32, 0.18]), b(x - 0.045, y + 0.09, 0.29, x + 0.045, y + 0.15, 0.293, CHALK, S0)); } });
      J.hidden = ninthDry(T); for (let s = 0; s < 4; s++) L.box(-1.28, 0.17 + s * 0.45, 0.08, 1.28, 0.2 + s * 0.45, 0.36, WOOD, { wear: 1, solid: s === 0 }); for (const x of [-1.3, 1.27]) L.box(x, 0, 0.08, x + 0.03, 1.9, 0.36, WOOD, TAIL_PLAIN);
      L.lamp(-0.3, 2.1, 0.8, { c: [1, 0.72, 0.4], power: 6, reach: 5 });
      L.use(1.05, 1.0, 0.45, () => (T.ended() || TALK.on || !T.know("owed") ? "" : T.mind.sureJ ? "Take the jars. They are owed" : "Take the jars"), () => {
        if (!T.mind.sureJ) { T.mind.sureJ = true; T.say("brisa", "Those aren't mine to give. They're owed.", 3); return hudTell("Water like that is worth more than anything else aboard. She won't stop you. She's got no way to. Again, if you mean it.", 6); }
        sfx("clank", null, 0.8); J.hidden = true; tailGet({ parts: 10, cells: 5 }, true); T.end("taken"); hudTell("It takes you eleven walks to the lock. She holds the door.", 6); worldAfter(2.5, () => T.say("brisa", "Mind the step.", 3));
      }, { near: 1.9 });
    } },
    { id: "jorn", room: ["entry", "way", "hall", "side", "rest"], after: "row", apart: "brisa", who: true, size: [2, 1.3], build: L => {
      L.box(-0.75, 0.4, 0.22, 0.6, 0.45, 0.62, [0.36, 0.26, 0.18], { wear: 1 }); for (const x of [-0.7, 0.5]) L.box(x, 0, 0.26, x + 0.06, 0.4, 0.58, IRON, TAIL_PLAIN);
      for (const [x, z] of [[-0.62, 0.86], [-0.88, 0.78]]) { L.box(x - 0.09, 0, z - 0.13, x + 0.09, 0.36, z + 0.13, [0.5, 0.42, 0.2], { wear: 1, solid: false }); L.box(x - 0.02, 0.36, z - 0.09, x + 0.02, 0.42, z + 0.09, [0.4, 0.33, 0.16], TAIL_PLAIN); L.box(x - 0.03, 0.36, z + 0.09, x + 0.03, 0.4, z + 0.12, IRON, TAIL_PLAIN); }
      L.coil(0.78, 0, 0.6); L.handlamp(0.42, 0.45, 0.35, { power: 2.4, reach: 4.2 });
    } },
  ],
  people: [
    { id: "brisa", beat: "brisa", who: "brisa", x: -0.35, z: 0.74, face: Math.PI / 2, near: 2.5, talk: brisaTalk, acts: L => [L.gaze("brisa", -0.85, 1.0, 1.2), L.press(1, -0.72, 1.03, 1.16, [0, -1, 0], [0, 0, 1], 0.8, 0.5), ["wait", 2.2], L.press(1, -0.66, 1.03, 1.16, [0, -1, 0], [0, 0, 1], 0.4, 0.5), ["wait", 1.6], ["rest", 1, 0.7], L.gaze("brisa", 0, 1.5, 4), ["wait", 2], ["say", "Next.", 1.4], ["wait", 5], L.gaze("brisa", -0.25, 1.0, 1.3), L.press(0, -0.21, 1.05, 1.16, [0, 0, 1], [-1, 0, 0], 0.8, 0.5), ["wait", 2.4], ["rest", 0, 0.7], ["wait", 3]] },
    { id: "jorn", beat: "jorn", who: "jorn", seat: [-0.1, 0.5, 0.45, Math.PI / 2], arms: ["lap", "lap"], talk: jornTalk, acts: L => [L.gaze("jorn", 0, 0.1, 1.3), ["wait", 5], L.gaze("jorn", -0.7, 0.3, 0.85), ["wait", 1.4], L.gaze("jorn", 2.2, 1.5, 2.4), ["wait", 2.6], ["set", "dropWant", 0.35], ["wait", 5], ["set", "dropWant", 0]] },
  ],
  notes: [
    ["row", "Nine people stood in a row here for water. The ninth was told to come tomorrow."], ["cups", T => ({ kept: "Under the counting table are two full jars, and a slip: come after the bell.", well: "There's a finger of wax in every cup, painted like tin.", made: "The new cups have a thick bottom. They hold less than the old ones." })[T.truth]],
    ["book", T => ({ kept: "The missing water paid for a berth forward, for a child of eleven.", well: "The tank was falling, and she told nobody. She gave each of them a finger less.", made: "Another water works got the same cups, and came out one short as well." })[T.truth]],
    ["brisa", "Brisa keeps the hatch. One cup, each, each day."], ["owed", "The jars are what her mother is thought to have taken. Brisa saves it up, a cup a day."], ["jorn", "Jorn is a family of four, eleven days from the relay, with two empty cans."], [T => ninthKnows(T) && !T.ended(), "I could tell Brisa what became of the ninth cup."],
  ],
  ends: { poured: { say: "Brisa gave the jars to the ninth in the row." }, measured: { say: "Jorn went off with four cups." }, taken: { say: "You took what was owed." }, told: { say: "Brisa knows where the ninth cup went. She has shut the hatch." } },
  after: [
    { id: "p1", runs: 0, when: e => e.end === "poured", bett: ["Seven thousand cups, and she gave it to a man because he was ninth? ... Good. No, good. I only want to know who'd be tenth."] },
    { id: "p2", runs: 1, when: e => e.end === "poured", letter: ["Jorn", ["We got in. All four, and a can and a half to spare.", "Nene had a whole cup to herself at the relay. She poured it down the drain, slowly, to hear it. I let her.", "This is the rope."]], gift: { parts: 5 } },
    { id: "p3", runs: 4, when: e => e.end === "poured", letter: ["Brisa", ["I've started again at one. The shelf looks dreadful. I've hung my coat over it.", "There were six in the row this week. I don't know where they hear it from. I had to stop at the ninth out of habit, and there were only six."]] },
    { id: "m1", runs: 0, when: e => e.end === "measured", bett: ["Four cups. For eleven days. ... It's her water. It's her rule. I know.", "I've put the kettle on, and now I'm standing here looking at it."] },
    { id: "m2", runs: 1, when: e => e.end === "measured", radio: "A man, hoarse: \"Relay. Relay. We're three. ... No. Four. She was only asleep. Four.\"" },
    { id: "m3", runs: 3, when: e => e.end === "measured", letter: ["Jorn", ["Thirteen days. We got in, all of us. I wanted you to know, so that you wouldn't have to wonder.", "Then I left this lying for a week before I sent it. I thought you might wonder a bit."]] },
    { id: "t1", runs: 0, when: e => e.end === "taken", bett: ["Where's all this from? ... It says OWED on it. It says it on every one.", "I'm not thirsty. You have it."] },
    { id: "t2", runs: 1, when: e => e.end === "taken", radio: "A bell. A shutter goes up. \"Next,\" says a woman. A man's voice, a long way back: \"After you.\"" },
    { id: "t3", runs: 3, when: e => e.end === "taken", letter: ["Brisa", ["I've begun again. One to drink, and one to put by. I've worked out when I'll have it together. I'd have to be a hundred and nine.", "The man with the cans has gone. He left me the rope. I don't know what he meant by it. It's a very good rope."]] },
    { id: "o1", runs: 0, until: 2, when: e => e.end === "told", guest: { who: "brisa", lines: ["You've got five cups in here. Bett says six. I've counted them twice, and I've said nothing.", "I had two this morning. One after the other. I had to go and stand in the lock for a bit.", "Jorn is coming for me with the boat. He's put a window in it. It leaks, he says, but you can see out."] }, bett: ["They asked me how much they might drink. I said, till you're done. They didn't know what to do with that."] },
    { id: "o2", runs: 3, when: e => e.end === "told", letter: ["Brisa", e => ({ kept: ["I went and looked for the berth. It's there. It has my name on it, and a blanket. Somebody else has had it for nineteen years, a big fellow, he says he always wondered.", "He offered to get out. I lay in it for a minute. It's too short."], well: ["I found some of the ones from the row. I told them that they'd all been short, every one, every day. I thought they'd shout.", "An old woman said, that explains my mother. She said it quite cheerfully."], made: ["There's no name on the crate. I've asked at four water works. They've all got the same crate, and one of them had put somebody out as well.", "I've sent them each an old cup. I had it written on the parcel: MEASURE THIS."] })[e.truth]], gift: { cells: 3 } },
  ],
}); // prettier-ignore

// ==================================================================================================================
// 12. WHAT LIES ON THE BOTTOM. "LEAVE THE BIG ONE FULL", it says on the wall, in five coats of paint. Soma has seen to it for fifty years, and will give you anything if you see to it too.
// You can send the water away with any wheel. Then you can go down and look. It runs into the low ways, where Soma sleeps.
// brother: he went down to scrape the drain, and she let the water in; she never heard a bell. things: forty tins with names on them, put there for safety. nothing: her mother made it up, so that the children wouldn't swim
// ==================================================================================================================
FOLK.soma = { name: "Soma", voice: "old", look: { h: 1.58, fat: 0.2, broad: 1, fem: true, build: 0, skin: 7, hair: [0.72, 0.7, 0.66], style: "short", old: true, chin: "round", nose: "broad", brow: "thick", top: "overall", suit: [0.26, 0.34, 0.3], patch: [0.5, 0.42, 0.28], under: [0.52, 0.3, 0.2], dark: [0.17, 0.19, 0.18], side: -1, wraps: true, scarf: [0.3, 0.44, 0.5] } };
const bottomLied = { brother: "There's nothing down there.", things: "There's nothing down there.", nothing: "There's something down there. Leave it full." };
function somaTalk(T) {
  const m = T.mind, ask = [
    ["What's in the big one?", "what"],
    ["Who painted that wall?", "wall"],
    ["Do you live here by yourself?", "alone"],
    tailIf(() => T.know("bottom"), ["I've been down there.", "down"]),
    tailIf(() => !T.know("bottom"), ["I'll leave it full.", "left"]),
    ["I'll have a look round.", null],
  ]; // prettier-ignore
  if (T.ended()) return { start: "x", nodes: { x: { say: { left: ["You're still here, and it's still full. I like you."], took: ["You've got something in your bag that rattles.", "... No. Don't tell me. People have things that rattle."], told: { brother: ["I'm looking for a dry blanket. Not for me."], things: ["Do you think it's too late to ring somebody up? ... It's twenty-two years. It can wait till they've eaten."], nothing: ["Is it cold? Do you go in with your face first, or how do people do it?"] }[T.truth], lied: { brother: ["Nothing. That's good. That's what I thought. (She has got her hand on the wheel, and leaves it there.)"], things: ["Then I can go. ... I don't own a bag. I never thought about a bag."], nothing: ["Shh. Not so loud. It carries, over water."] }[T.truth] }[T.ended()], next: null } } }; // prettier-ignore
  return { start: m["met:soma"] ? "b" : "a", nodes: {
    a: { say: ["Dry shoes! Then you haven't touched anything. Good.", "You can have what you like, in here. Eat, take a pipe, I don't mind. Only leave the big one full."], run: () => T.learn("soma"), opts: ask },
    b: { say: [m.wet && !T.know("bottom") ? "It's running. I can hear it. Somebody has been at a wheel, and there's only two of us." : m.wet ? "My bed's afloat. I heard it go past the door." : "Is it full? I can't hear it from in here. That's how you know that it's full."], opts: ask },
    what: { say: { brother: ["Water. (She looks at her hands.) What would there be? It's a tank."], things: ["Something bad. It came up once, and it had a man's foot off. Two feet. ... Two men's."], nothing: ["The one at the bottom. My mother saw him. You don't swim in it, and you don't let it down.", "I don't know what he does. That's just it. As long as it's full you don't have to know."] }[T.truth], opts: ask },
    wall: { say: { brother: ["I did. The wash day... the year my brother went. It wants doing now and then, it comes off with the damp.", "I've got it in five colours. You use what there is."], things: ["We all did, one letter each. I did the F. After that I did all of them."], nothing: ["My mother did, for us. Then I did, for my sister's. There's nobody to do it for now. But it does come off."] }[T.truth], opts: ask },
    alone: { say: { brother: ["There was Ilko. He's my brother. He scraped the drain, and I did the wheel. He took a boat, one wash day.", "He didn't say. He'd have been cross about something. I'd used his comb."], things: ["There were forty families. They said, two years. It's twenty-two now. They'll have had things to do.", "I said I'd stay with the... I said I'd stay."], nothing: ["Since my sister's went forward. They asked me to come. I said, and who'll keep it full?"] }[T.truth], opts: ask },
    left: { say: [{ brother: "Will you? People always want to look. (She lets go of the wheel.) It's only a tank.", things: "Good. Good. If anybody asks you: feet.", nothing: "That's sensible. You wouldn't think how many people have to put their hand in it." }[T.truth], "Here. I had it under my pillow. It's no use to me, I can see in the dark in here."], run: () => (tailGet({ cells: 3 }), T.end("left")), next: null },
    down: { say: { brother: ["(She puts the cup down. She doesn't ask what there was. She moves it a little, so that the handle points the other way.)"], things: ["Then you've seen them. ... Did you count them? It's forty. I put them in myself, off the ladder, one by one, so that they wouldn't clink."], nothing: ["You went DOWN? ... Show me your feet.", "What was he like?"] }[T.truth], opts: [
      ...{ brother: [["Your brother is down there.", "tell"]], things: [["They're all there. Shall I ask on the radio whose they are?", "told"]], nothing: [["There's nobody. Your mother wrote it on the floor.", "told"]] }[T.truth],
      [bottomLied[T.truth], "lied"], ["Never mind.", "b"]] },
    // (only in one of the three: did he ring?)
    tell: { say: ["Yes.", "We had a bell for it. He'd go down, and he'd ring when he was out, and I'd let it come. And I stood there with my hand on the wheel. I waited such a time! And then I thought, he's forgotten again."], opts: [tailIf(() => T.know("bell"), ["He rang. He had wrapped it up himself, so that you could sleep.", "rang"]), ["He never rang.", "never"]] },
    rang: { say: ["(She doesn't say anything for so long that you hear the pipes.)", "That was my vest. I looked for that vest.", "He rang. ... And then he'd have thought, now she's heard me."], run: () => ((m.rang = true), T.end("told")), next: null },
    never: { say: ["No. That's what I've always said.", "Would you turn it for me, when you go by? So that it's empty? I'll go down myself. I know where the steps are."], run: () => T.end("told"), next: null },
    told: { say: { brother: ["Yes."], things: ["On the RADIO? Then everybody hears it. Then the ones with the saws hear it, too.", "... Forty names. I know them by heart. Have you got a pencil? Begin with Quist. He'd put his teeth in his, he'll have wanted them."], nothing: ["Wrote it? What did she... \"Nothing. Don't tell them, they'd swim.\"", "(She laughs, and it goes the wrong way, and you have to hold her cup.) Fifty years! I've had five kinds of paint!", "I could have been anywhere. ... Can you do it? Swim? Is it hard?"] }[T.truth], run: () => T.end("told"), next: null },
    lied: { say: { brother: ["Nothing. There you are. (She nods, and she goes on nodding.) He took a boat.", "What a nice person you are. You don't do it very well."], things: ["Nothing? ... Then they've been. They've been, and got them, and they never came up to say so.", "I was asleep, I suppose. ... Well. Then I needn't be here, need I?"], nothing: ["I knew it. (She has got hold of your sleeve.) Was it big?", "No, don't. I'll sleep better if I only know that it's true."] }[T.truth], run: () => T.end("lied"), next: null },
  } }; // prettier-ignore
}
// the great basin of this deck, if it has one you can go down into: its zone, and a free spot of floor in it
function bottomSpot(L) {
  const W = L.K.W, Q = typeof tailBasins === "function" && TAIL.hulls.cistern && W.run.hull === "cistern" ? tailBasins(W) : null, z = Q && (Q.zones.find(v => v.pit && !v.dead && v.stair && v.room === L.K.room) || Q.zones.find(v => v.pit && !v.dead && v.stair && v.b === 0)); // prettier-ignore
  if (!z) return null;
  const S = z.stair, busy = [[S.x0 - 0.6, S.z0 - 0.6, S.x1 + 0.6, S.z1 + 0.6], z.mouth, z.float && z.float.R, z.raft && z.raft.R].filter(Boolean); // prettier-ignore
  let best = null, far = 1e9; // prettier-ignore
  for (let x = z.x0 + 0.9; x <= z.x1 - 0.9; x += 0.25) for (let q = z.z0 + 0.8; q <= z.z1 - 0.8; q += 0.25) { const d = len2(x - (z.x0 + z.x1) / 2, q - (z.z0 + z.z1) / 2); if (d < far && !tailMeets([x - 0.75, q - 0.6, x + 0.75, q + 0.6], busy)) ((far = d), (best = [x, q])); } // prettier-ignore
  return best && { z, x: best[0], q: best[1], W };
}
addTale("bottom", {
  hull: works(), ship: "Deep Enough", name: "What lies on the bottom",
  radio: "Water, a great deal of it, not moving. An old woman hums. She stops, and listens, and hums again.",
  radioBack: "Water, going round. An old woman: \"Is that you at the wheel? ... It had better be you.\"",
  job: "A water works. Bett says the tank alone is worth the trip. Somebody has painted a wall.",
  truths: { brother: {}, things: {}, nothing: {} },
  want: { company: ["nobody", "rival"], decks: [1, 1], rooms: [10, 14], troubles: [] },
  // (the great tank is full when you come, and none of the wheels has been touched)
  open: (T, r) => { T.run.done["water:0"] ??= 0; },
  beats: [
    { id: "marks", room: ["way", "side", "hall", "entry"], size: [2.2, 0.6], build: L => {
      const C = [[0.62, 0.2, 0.14], [0.72, 0.62, 0.3], [0.3, 0.5, 0.46], [0.74, 0.72, 0.64], [0.5, 0.28, 0.42]], G = { L: "100100100100111", E: "111100110100111", A: "010101111101101", V: "101101101101010", T: "111010010010010", H: "101101111101101", B: "110101110101110", I: "111010010010111", G: "011100101101011", O: "010101101101010", N: "101111111101101", F: "111100110100100", U: "101101101101111" }; // prettier-ignore
      ["LEAVE THE", "BIG ONE", "FULL"].forEach((w, k) => [...w].forEach((c, i) => c !== " " && [...G[c]].forEach((v, n) => { if (v !== "1") return; const s = 0.052, x = -0.95 + i * 0.215 + (n % 3) * s, y = 1.78 - k * 0.38 - Math.floor(n / 3) * s; L.box(x + 0.008, y - 0.008 - s, 0.066, x + s + 0.008, y - 0.008, 0.069, C[(i + k + 2) % 5].map(q => q * 0.5), S0); L.box(x, y - s, 0.07, x + s, y, 0.073, C[(i * 3 + k) % 5], S0); })));
      for (let i = 0; i < 4; i++) { L.box(-0.9 + i * 0.16, 0, 0.18, -0.8 + i * 0.16, 0.12, 0.28, [0.44, 0.44, 0.46], TAIL_PLAIN); L.box(-0.89 + i * 0.16, 0.12, 0.19, -0.81 + i * 0.16, 0.122, 0.27, C[i], S0); } L.handlamp(0.7, 0, 0.35, { power: 2.4, reach: 4 });
      L.see("marks", 0, 1.35, 0.2, "Read the wall", "LEAVE THE BIG ONE FULL. It's been painted over and over, in every colour that anybody had. In the thick places you can count five coats.");
    } },
    { id: "boots", room: ["side", "rest", "hall"], after: "marks", size: [2.2, 1.1], build: (L, T) => {
      L.handlamp(0.95, 0, 0.4, { power: 2, reach: 3.8 });
      if (T.is("brother")) { const h = L.bunk(-0.15, 0.42, "made", [0.24, 0.36, 0.42], 1.7); L.boots(-0.6, 0.95, 0, { c: [0.3, 0.22, 0.16] }); L.box(0.25, h, 0.36, 0.45, h + 0.004, 0.5, [0.78, 0.74, 0.62], S0); L.box(0.5, h, 0.3, 0.53, h + 0.012, 0.48, [0.5, 0.3, 0.2], TAIL_PLAIN); }
      if (T.is("things")) { const h = L.table(0, 0.42, 1.3, 0.55); L.sheet(-0.1, h, 0.42, { turn: 0.05 }); for (let i = 0; i < 9; i++) L.box(0.18 + (i % 3) * 0.12, h, 0.26 + Math.floor(i / 3) * 0.11, 0.26 + (i % 3) * 0.12, h + 0.004, 0.32 + Math.floor(i / 3) * 0.11, CHALK, S0); L.box(-0.5, h, 0.3, -0.38, h + 0.07, 0.42, TIN, TAIL_PLAIN); }
      if (T.is("nothing")) { L.box(-0.75, 0.6, 0.07, 0.55, 1.5, 0.085, [0.68, 0.64, 0.54], S0); L.box(-0.55, 0.7, 0.085, 0.35, 1.05, 0.088, [0.2, 0.36, 0.42], S0); L.box(-0.3, 0.72, 0.088, 0.1, 0.92, 0.091, [0.14, 0.16, 0.16], S0); for (let i = 0; i < 9; i++) L.box(-0.34 + i * 0.055, 0.7, 0.091, -0.31 + i * 0.055, 0.73, 0.094, [0.76, 0.5, 0.38], S0); for (const x of [-0.2, 0.0]) L.box(x - 0.02, 0.86, 0.091, x + 0.02, 0.9, 0.094, CHALK, S0); for (const x of [-0.45, 0.25]) (L.box(x - 0.03, 1.12, 0.085, x + 0.03, 1.3, 0.088, [0.6, 0.26, 0.2], S0), L.box(x - 0.04, 1.3, 0.085, x + 0.04, 1.38, 0.088, [0.3, 0.2, 0.14], S0)); L.stool(0.2, 0.7); }
      L.see("boots", 0, 0.95, 0.4, { brother: "Look at the bed", things: "Read the list", nothing: "Look at the drawing" }[T.truth], {
        brother: "A bed, made, and dusted. A pair of dry boots stands in front of it, toes out. A comb with a note on it: \"MINE. I. You can have it back when I've done the drain.\"",
        things: "A list of forty names, each with a tick. \"Handed in for safety, one tin per family, small. S. will stay with them.\" Behind it, in other ink: \"Two years at the most.\"",
        nothing: "A child's drawing. A tank, and two small people at the edge, holding hands. On the bottom sits somebody with round eyes and nineteen toes. \"HE CAN HEAR YOU TAKE YOUR SOCKS OFF,\" it says.",
      }[T.truth]);
    } },
    { id: "bell", room: ["side", "hall", "way", "rest"], after: "boots", size: [1.4, 0.8], build: (L, T) => {
      if (T.is("brother")) { L.box(-0.3, 1.8, 0.07, 0.3, 1.88, 0.3, WOOD, TAIL_PLAIN); L.box(-0.09, 1.58, 0.12, 0.09, 1.78, 0.3, [0.62, 0.48, 0.24], TAIL_PLAIN); L.box(-0.1, 1.5, 0.11, 0.1, 1.66, 0.31, [0.7, 0.5, 0.48], S0); L.box(-0.11, 1.6, 0.1, 0.11, 1.625, 0.32, [0.5, 0.2, 0.16], S0); L.box(0.22, 0.02, 0.16, 0.235, 1.8, 0.175, [0.62, 0.54, 0.38], S0); for (let i = 0; i < 6; i++) L.box(0.12 + 0.05 * (i % 3), 0.0 + i * 0.012, 0.14 + 0.04 * (i % 2), 0.32 + 0.05 * (i % 3), 0.014 + i * 0.012, 0.156 + 0.04 * (i % 2), [0.62, 0.54, 0.38], { ...S0, turn: [0, i, 0] }); L.pinned(-0.42, 1.45, 211); }
      if (T.is("things")) { L.pinned(0, 1.45, 213); L.box(0.36, 0, 0.12, 0.39, 1.9, 0.15, [0.46, 0.33, 0.2], TAIL_PLAIN); L.box(0.3, 1.88, 0.12, 0.45, 1.91, 0.15, IRON, TAIL_PLAIN); L.box(-0.05, 1.22, 0.086, 0.12, 1.3, 0.09, RED, S0); }
      if (T.is("nothing")) { const h = L.table(0, 0.4, 1.0, 0.5); L.box(-0.2, h, 0.26, 0.2, h + 0.03, 0.52, [0.42, 0.2, 0.22], S0); L.box(-0.19, h + 0.03, 0.27, 0.19, h + 0.034, 0.51, [0.76, 0.72, 0.62], S0); for (let i = 0; i < 6; i++) L.box(-0.17, h + 0.034, 0.3 + i * 0.032, -0.05 + 0.05 * hash(i), h + 0.035, 0.304 + i * 0.032, [0.3, 0.25, 0.22], S0); L.box(0.3, h, 0.3, 0.4, h + 0.05, 0.4, [0.5, 0.42, 0.3], TAIL_PLAIN); }
      L.handlamp(-0.5, 0, 0.35, { power: 2, reach: 3.6 });
      L.see("bell", 0, 1.35, 0.3, { brother: "Look at the bell", things: "Read the notice", nothing: "Read the diary" }[T.truth], {
        brother: "The bell for the drain. A child's vest is wrapped round it, and tied, and there's a note: \"So that S. can sleep. TAKE IT OFF before work. I.\" The rope has been pulled so hard, and so often, that it has come off its hook.",
        things: "Strippers have been here. \"Seen it. Pipes no good. Tank: something in it, the old one says. Diver wouldn't go down. Not worth it.\" Next to the notice stands a pole with a hook. The hook is new, and so is the pole.",
        nothing: "A woman's diary. \"Fished S.'s sister out again. That's the third time. Tonight I've told them about the one at the bottom. I gave him toes.\" And a week later: \"Nobody has swum. I almost feel sorry for him.\"",
      }[T.truth]);
    } },
    { id: "soma", room: ["rest", "hall", "side", "goal", "heart"], after: "marks", who: true, size: [2.2, 1.5], build: (L, T) => {
      const h = L.table(0.72, 0.72, 0.7, 0.8); L.cup(0.55, h, 0.7, { full: [0.24, 0.13, 0.06] }); L.box(0.72, h, 0.5, 0.94, h + 0.13, 0.72, [0.3, 0.42, 0.38], TAIL_PLAIN); L.box(0.79, h + 0.13, 0.57, 0.87, h + 0.17, 0.65, [0.2, 0.2, 0.22], TAIL_PLAIN); L.stool(-0.02, 0.72); L.handlamp(0.95, h, 0.95, { power: 2.4, reach: 4.4 });
      // a brush, a pot, a row of rags hung up to dry
      L.box(-0.95, 1.55, 0.09, -0.3, 1.56, 0.1, [0.7, 0.64, 0.5], S0); for (let i = 0; i < 3; i++) L.cloth(-0.84 + i * 0.22, 1.32, 0.1, 0.16, 0.05, 0.22, [[0.5, 0.3, 0.24], [0.36, 0.46, 0.46], [0.62, 0.56, 0.4]][i]); L.box(-0.8, 0, 0.3, -0.62, 0.18, 0.48, [0.44, 0.44, 0.46], TAIL_PLAIN); L.box(-0.79, 0.18, 0.31, -0.63, 0.182, 0.47, RED, S0); L.box(-0.72, 0.18, 0.38, -0.69, 0.42, 0.41, WOOD, TAIL_PLAIN);
    } },
    { id: "tank", room: ["w-tank"], size: [1.2, 0.6], build: (L, T) => {
      const P = bottomSpot(L), was = TAIL.run.done["took:tins"]; // prettier-ignore
      // up here: a brass plate and a hook for a lamp
      L.box(-0.45, 1.2, 0.07, 0.45, 1.55, 0.09, [0.55, 0.42, 0.22], TAIL_PLAIN); for (let i = 0; i < 3; i++) L.box(-0.36, 1.46 - i * 0.09, 0.09, 0.3 - 0.12 * i, 1.48 - i * 0.09, 0.093, [0.2, 0.15, 0.1], S0); L.handlamp(0.55, 0, 0.35, { power: 2, reach: 3.6 });
      L.see("tank", 0, 1.4, 0.2, "Read the plate", "\"GREAT BASIN. Before work on the drain: ring. After work on the drain: ring. No swimming.\" Somebody has underlined the last two words with a nail.");
      const words = {
        brother: "There's a man on the bottom. He lies by the drain, on his side, as people lie who are cold. His scraper is next to him. The end of a bell rope is wound round his hand, four times, and he has pulled it off the wall.",
        things: "Tins. Forty small ones, in rows, and a name on each. She must have done it from the ladder, with the hook. You shake one. A ring, or a tooth. In another there's a button.",
        nothing: "Nothing. Tiles. You go into every corner of it, to be sure. Then you see that somebody has scratched something round the drain, a long time ago, in a tidy hand. \"Nothing. Don't tell them, they'd swim.\"",
      }[T.truth], label = { brother: "Look at the man", things: "Look at the tins", nothing: "Read what's on the floor" }[T.truth]; // prettier-ignore
      // (without a basin to go down into: what the plate's own drain shows, from a grating in the floor)
      const F = P ? tailLocal(L.K, P.x, P.q, "N", 1.5, 1.2, true) : L, y0 = P ? P.z.floor + 0.03 : 0, dz = P ? -0.0 : 0.35, B = (a, b, c, d, e, f, col, o) => F.box(a, b + y0, c + dz, d, e + y0, f + dz, col, o); // prettier-ignore
      B(0.3, 0, -0.16, 0.62, 0.012, 0.16, IRON, TAIL_PLAIN); for (let i = 0; i < 5; i++) B(0.33 + i * 0.058, 0.012, -0.14, 0.352 + i * 0.058, 0.02, 0.14, [0.1, 0.12, 0.13], TAIL_PLAIN);
      let M = null;
      if (T.is("brother")) { if (P) F.dead("ilko", -0.2, 0.05, "side", 0.6, { h: 1.72, fat: -0.5, broad: 1, skin: 13, hair: [0.24, 0.24, 0.24], style: "short", gaunt: 1, top: "overall", suit: [0.2, 0.28, 0.27], patch: [0.3, 0.3, 0.24], dark: [0.14, 0.17, 0.17], side: 1 }, { y: y0 }); B(0.1, 0, -0.42, 0.55, 0.02, -0.38, WOOD, S0); B(0.5, 0, -0.5, 0.56, 0.025, -0.3, [0.4, 0.3, 0.2], S0); for (let i = 0; i < 8; i++) B(-0.65 + i * 0.09, 0, 0.36 + 0.05 * Math.sin(i * 1.7), -0.55 + i * 0.09, 0.016, 0.378 + 0.05 * Math.sin(i * 1.7), [0.5, 0.46, 0.34], S0); }
      if (T.is("things")) { M = F.mover("tins", 0, y0, dz, b => { for (let i = 0; i < 40; i++) { const x = -0.62 + (i % 8) * 0.105, z = -0.3 + Math.floor(i / 8) * 0.125; b(x - 0.036, 0, z - 0.036, x + 0.036, 0.075, z + 0.036, [0.42 + 0.14 * hash(i), 0.42, 0.4], TAIL_PLAIN); b(x - 0.025, 0.075, z - 0.018, x + 0.025, 0.077, z + 0.018, CHALK, S0); } }); M.hidden = !!was; }
      if (T.is("nothing")) for (let i = 0; i < 26; i++) { const x = -0.55 + (i % 13) * 0.062, z = -0.1 + Math.floor(i / 13) * 0.13; if (i % 13 !== 7) for (let k = 0; k < 3; k++) B(x + 0.04 * hash(i * 5 + k), 0.001, z + 0.03 * k, x + 0.008 + 0.04 * hash(i * 5 + k), 0.003, z + 0.05 + 0.03 * k, [0.72, 0.72, 0.62], S0); }
      // you can look when the water has gone, from close by; the tins you can also take
      const at = F.at(0.05, y0 + 0.35, dz), low = () => !P || (P.z.y - P.z.floor < 0.7 && P.W.water.k >= 0.6); // prettier-ignore
      // (in water up to the knee you see a man's arm; what is flat you can only feel)
      const under = () => !!P && !T.is("brother") && P.z.y - P.z.floor > 0.12, feel = { things: "Something small rolls away from your boot. There's a lot of it, in rows. You can't see a thing. The water would have to go on once more.", nothing: "Tiles. A drain. With your boot you feel something like writing. You can't see a thing. The water would have to go on once more." }[T.truth]; // prettier-ignore
      const dry = () => !TALK.on && low(), can = () => T.is("things") && T.know("bottom") && !T.ended() && !TAIL.run.done["took:tins"]; // prettier-ignore
      L.K.use({ beat: L.id, near: 1.9, at, say: () => (dry() ? (under() && !T.know("bottom") ? "Feel about on the bottom" : can() ? (T.mind.sureT ? "Take the tins. They have names on them" : "Take the tins") : TAIL.run.done["took:tins"] ? "" : label) : ""), go: () => {
        if (under() && !T.know("bottom")) return hudTell(feel, 5);
        if (!can()) return tailLearn("bottom", words);
        if (!T.mind.sureT) return (T.mind.sureT = true), hudTell("Forty families' best things. It isn't much, for forty families, but it's gold, some of it. Again, if you mean it.", 6);
        tailSetDone("took:tins"); sfx("clank", null, 0.7); M.hidden = true; tailGet({ parts: 6, cells: 8 }, true); T.end("took"); hudTell("They don't clink. She has wrapped them, each of them, in a bit of blanket.", 6);
      } }); // prettier-ignore
      L.bottom = { P, at };
    } },
  ],
  people: [{ id: "soma", beat: "soma", who: "soma", seat: [-0.02, 0.72, 0.46, 0], arms: ["lap", "lap"], talk: somaTalk, acts: L => [L.gaze("soma", 0.55, 0.85, 0.7), L.press(1, 0.44, 0.82, 0.74, [0.3, 0, -1], [0.7, 0, 0.7], 0.8, 0.5), ["wait", 3], ["lap", 1, 0.8], L.gaze("soma", 1.8, 1.6, 2), ["wait", 1.2], ["say", "(listening) ... Full.", 1.8], ["wait", 5], ["nod"], ["wait", 4]] }],
  // she hears the water go
  tick: (dt, T, W) => { const Q = W.water; if (Q && !T.mind.wet && Q.at !== 0) ((T.mind.wet = true), worldAfter(2.2, () => TALK.on || (T.who("soma") && len2(T.who("soma").x - BODY.x, T.who("soma").z - BODY.z) < 9 ? T.say("soma", "Not that one! ... Oh, not that one.", 3.5) : hudTell("A long way off a woman calls: \"Not that one!\"", 4)))); }, // prettier-ignore
  notes: [
    ["marks", "LEAVE THE BIG ONE FULL, it says. In five coats of paint."], ["boots", T => ({ brother: "Somebody called I. went to do the drain, and left his boots.", things: "Forty families handed something in for safety. S. was to stay with it.", nothing: "Children were told about somebody on the bottom, with nineteen toes." })[T.truth]],
    ["bell", T => ({ brother: "He had wrapped up the bell himself, so that his sister could sleep. The rope has been torn off.", things: "Strippers think there's something bad in the tank. They have it from the old woman.", nothing: "Her mother made up the one at the bottom, so that they wouldn't swim." })[T.truth]],
    ["soma", "Soma keeps the great tank full. She wants me to promise it."], [T => T.know("soma") && !T.know("bottom") && !T.ended(), "The wheels send the water on, one basin at a time. Then I could go down and look."], ["bottom", T => ({ brother: "Soma's brother lies on the bottom. He rang.", things: "Forty tins lie on the bottom, with names on them.", nothing: "There's nothing on the bottom, and it says so." })[T.truth]],
  ],
  ends: { left: { say: "You left the big one full." }, told: { say: "You told Soma what lies on the bottom." }, lied: { say: "You told Soma something else." }, took: { say: "You took the forty tins." } },
  after: [
    { id: "l1", runs: 0, when: e => e.end === "left", bett: ["And you didn't look? ... You didn't look. I'm going to lie awake now, you know that. I'm going to lie there and think of things."] },
    { id: "l2", runs: 2, when: e => e.end === "left", letter: ["Soma", e => ({ brother: ["It's full to the mark. Thank you.", "I'd like to ask you something, some time. You needn't go and look. Only if you happened to be down there."], things: ["Somebody was here with a saw. I said, feet. He went as white as a plate.", "That makes nine. I'm getting good at the feet."], nothing: ["You're the first who never asked twice. I said good night to him from you.", "It's nice to have somebody to say it from."] })[e.truth]], gift: { cells: 2 } },
    { id: "o1", runs: 0, when: e => e.end === "told", bett: e => ({ brother: e.mind.rang ? ["You told her that he rang. ... Would you want to know that? I'm really asking.", "No. I don't know either."] : ["You told her he was there, and you didn't tell her that he'd rung. I'd have to think about that.", "I've thought. I'd have done the same, and then I'd have been sorry every wash day."], things: ["Forty names, on the open radio, and an old woman sitting on it alone. ... I'll keep the set on tonight."], nothing: ["Fifty years! And there was nobody down there? ... I'm not laughing. It's this biscuit."] })[e.truth] },
    { id: "o2", runs: 1, when: e => e.end === "told" && e.truth === "things", radio: "An old woman, reading, very loud: \"Quist. Bodil and Sten. Maren, one tin. The people with the dog.\" A pause. \"No, not you. I know your voice, you've been here with a saw.\"" },
    { id: "o3", runs: 2, when: e => e.end === "told", letter: ["Soma", e => ({ brother: e.mind.rang ? ["I've had him up. He's where it's dry. I've put his boots on him, it took me all day.", "I took the vest off the bell. I ring it, in the evening. You can't sleep through it. That's right. That's how it should have been."] : ["I went down. I've had him up. He'd got the rope round his hand.", "You saw that. You looked at me so kindly that I knew there was something. I'd like you to know that I'm not cross."], things: ["Thirteen have come. Nine of them were who they said they were.", "One cried over a button. One said, is that all it was? He'd been telling his children about it for twenty years. And Quist's teeth don't fit him any more."], nothing: ["I've been in! It's cold, and it goes up your nose.", "I touched the bottom with my foot. I don't mind telling you that I screamed. Then I did it again."] })[e.truth]], gift: { cells: 3 } },
    { id: "i1", runs: 0, when: e => e.end === "lied", bett: e => ({ brother: ["And she believed you? ... No. No, I don't think so, either. But she'll have liked being asked to."], things: ["So she's packed up. She's sitting at our lock with a paint pot. She asked me whether people had got home all right. I said, which people? She said: all of them."], nothing: ["You told her there WAS somebody? You went all the way down there, and there was nothing, and you... Come here. You've got a bit of tile on your knee."] })[e.truth] },
    { id: "i2", runs: 3, when: e => e.end === "lied", letter: [e => ({ things: "a man with half a label" })[e.truth] || "Soma", e => ({ brother: ["The boat people say they never had an Ilko. I asked, once I'd got somebody to ask.", "I've painted the wall again. I did it in blue, this time. He'd have said it was running."], things: ["I went back for my father's tin. It had his name on it, and mine under it. Somebody had left the water low and the door open, and there wasn't a tin in the place.", "They said there'd been an old woman who stayed with them. Do you know what became of her? I'd like to ask her how she could."], nothing: ["There's a family in the low ways now, with three small ones. I told them about him. I said, somebody has SEEN him.", "The middle one wanted to know how many toes. I'd like to get it right. Did you happen to count?"] })[e.truth]] },
    { id: "t1", runs: 0, when: e => e.end === "took", bett: ["What's in these? ... Buttons. A ring. That's a tooth. You've brought me forty people's teeth.", "I'll sell the gold. I'll do it on my own, tonight. You needn't watch."] },
    { id: "t2", runs: 2, when: e => e.end === "took", letter: ["Soma", ["I've counted. There's none. I've filled it up again, so that it looks right.", "I'll have to tell them something, when they come. I thought of you, and then I thought, no, not that one, that one had such dry shoes."]] },
  ],
}); // prettier-ignore
}

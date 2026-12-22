// ===== High card, acted out (the side job: its talk and what comes of it are in content/quests/intro-side.js) =====
// Kesh sits south of the smoker's old table (10.6 7.1, top .344), you stand or crouch across from him. On the table, each on its own
// (from where you stand: your card near you, the stake in the middle, his card beyond it, the deck by his right hand on your left, his
// left wrist with a card under it on your right). Scenes: `cards` (the stake, the shuffle, the deal), `cardsturn` (it is your move: he
// looks off at the room now and then), then `cardslost`, `cardscheat` or `cardscalled` by what you pressed E on (`cardsgone`: you
// walked away from it), and `keshafter`, what he does from then on.
const LIFE_CARDS = {}; // what the quest's deals ask of the scenes (content/quests/intro-side.js)
(() => {
  // the cards: worn thin steel plates, 6 by 9 cm (256 voxels a cell in the world, the same plates in your hand). A mark on the face (a
  // crown; two bars for Ash-two), the back dark with a worn ring. Their pictures' top is away from you as they lie in front of you
  const MARKS = {
      crown: [".......", ".......", "#..#..#", "##.#.##", "#######", "......."],
      ash: [".......", "#######", ".......", ".......", "#######", "......."],
      back: [".#####.", "##...##", "#.....#", "#.....#", "##...##", ".##.##."],
    },
    colour = (kind, x, y) => {
      const mark = MARKS[kind][7 - y], // (rows 2 to 7 of the plate, the first of the picture at the far end)
        on = mark && mark[x] === "#",
        edge = x === 0 || x === 6 || y === 0 || y === 9;
      if (kind === "back") return on ? 14 : edge ? 13 : 15;
      return on ? 0 : edge ? 13 : 12; // (a fleck of wear)
    },
    card = kind =>
      model(
        7,
        10,
        1,
        k => {
          for (let y = 0; y < 10; y++) for (let x = 0; x < 7; x++) k.box(x, x, y, y, 0, 0, colour(kind, x, y));
        },
        256,
      ),
    heldCard = kind => [
      [8, 11, 1],
      set => {
        for (let y = 0; y < 11; y++)
          for (let x = 0; x < 8; x++)
            set(x, x, y, y, 0, 0, colour(kind, Math.min(6, (x * 7) >> 3), Math.min(9, (y * 10) / 11) | 0));
      },
      [4, 6, 1],
      0,
    ];
  for (const [name, kind] of [
    ["cardback", "back"],
    ["cardcrown", "crown"],
    ["cardash", "ash"],
  ]) {
    STAGE_ITEMS[name] = card(kind);
    HELD[name] = heldCard(kind);
  }
  // the deck: plate edges in stripes down its sides
  STAGE_ITEMS.deck = model(
    7,
    10,
    4,
    k => {
      for (let z = 0; z < 4; z++) k.box(0, 6, 0, 9, z, z, z & 1 ? 14 : 13);
      for (let y = 0; y < 10; y++) for (let x = 0; x < 7; x++) k.box(x, x, y, y, 3, 3, colour("back", x, y));
    },
    256,
  );
  STAGE_ITEMS.halfdeck = model(
    7,
    10,
    2,
    k => {
      k.box(0, 6, 0, 9, 0, 0, 13);
      for (let y = 0; y < 10; y++) for (let x = 0; x < 7; x++) k.box(x, x, y, y, 1, 1, colour("back", x, y));
    },
    256,
  );
  // the pot: your two cells with his two on top, one stack of four
  STAGE_ITEMS.cells4 = model(
    9,
    6,
    8,
    k => {
      for (const b of [0, 4]) {
        k.box(0, 8, 0, 5, b, b, 15);
        for (let z = 1; z <= 2; z++) {
          k.bev(0, 8, 0, 5, b + z, b + z, z & 1 ? 13 : 14, 1);
          for (const y of [0, 5]) k.box(1, 7, y, y, b + z, b + z, 20);
        }
        k.box(4, 4, 0, 5, b, b + 3, 15);
      }
    },
    107,
  );
  HELD.cells4 = heldCells(4);
  TAKE_WORDS.cells4 = "the cells";

  // your hands (13s): a card turned over, the top of the deck palmed, his wrist lifted
  // where your own card lies, seen from your eye (the palm goes from the deck to there)
  VIEW_AT.cardspot = () => {
    const [f, r, u] = viewPoint(10.545, 7.01, 0.35),
      k = Math.min(1, 0.5 / Math.hypot(f, r, u));
    return [(f * k) / HVOX, (r * k) / HVOX, (u * k) / HVOX];
  };
  const low = [58, 46, -112];
  HANDS.turn = {
    dur: 1.5,
    touch: 0.3,
    R: [
      [0, "eye", low, [-0.2, 0, 0], "open"],
      [0.22, "there", [-4, 2, 6], [-0.2, 0, 0], "open"],
      [0.3, "there", [0, 0, 1], [-0.2, 0, 0], "pinch", "cardback"],
      [0.42, "there", [-3, 0, 14], [-0.2, 0, 0.9], "pinch", "cardback"],
      [0.54, "there", [-3, 0, 14], [-0.2, 0, -0.9], "pinch", "cardash"],
      [0.68, "there", [0, 0, 2], [-0.2, 0, 0], "pinch", "cardash"],
      [0.72, "there", [0, 0, 6], [-0.2, 0, 0], "open"],
      [1, "eye", low, [-0.2, 0, 0], "open"],
    ],
  };
  HANDS.palm = {
    dur: 1.7,
    touch: 0.22,
    R: [
      [0, "eye", low, [-0.2, 0, 0], "open"],
      [0.16, "there", [-3, 1, 7], [-0.2, 0, 0], "open"],
      [0.22, "there", [0, 0, 3], [-0.2, 0, 0], "pinch", "cardback"],
      [0.34, "there", [-4, 0, 14], [-0.2, 0, 0.6], "pinch", "cardback"],
      [0.46, "cardspot", [-3, 0, 14], [-0.2, 0, 0.9], "pinch", "cardback"],
      [0.55, "cardspot", [-3, 0, 12], [-0.2, 0, -0.7], "pinch", "cardcrown"],
      [0.68, "cardspot", [0, 0, 2], [-0.2, 0, 0], "pinch", "cardcrown"],
      [0.72, "cardspot", [0, 0, 6], [-0.2, 0, 0], "open"],
      [1, "eye", low, [-0.2, 0, 0], "open"],
    ],
  };
  HANDS.lift = {
    dur: 1.8,
    touch: 0.3,
    R: [
      [0, "eye", low, [-0.2, 0, 0], "open"],
      [0.22, "there", [-6, 3, 6], [-0.2, 0, 0], "open"],
      [0.3, "there", [0, 0, 0], [-0.3, 0, 0.3], "grab"],
      [0.48, "there", [-2, 0, 17], [-0.3, 0, 0.3], "grab"],
      [0.72, "there", [-2, 0, 17], [-0.3, 0, 0.3], "grab"],
      [0.82, "there", [-10, 6, 16], [-0.2, 0, 0], "open"],
      [1, "eye", low, [-0.2, 0, 0], "open"],
    ],
  };

  // ---- the scenes. Everyone and everything by the same names in each, so one goes on from where the other stands
  const kesh =
      'look "' +
      JSON.stringify({
        belt: 14,
        skin: 3,
        hair: 13,
        style: "crest",
        suit: 2,
        dark: 15,
        acc: 27,
        coat: true,
        brow: "thin",
      }).replace(/"/g, "'") +
      '"',
    AT = {
      mine: "10.545 7.01 0.344", // your card
      pot: "10.635 7.075 0.344", // the stake
      his: "10.57 7.105 0.344", // his card
      under: "10.481 7.18 0.344", // the card under his wrist
      deck: "10.71 7.165 0.344",
      top: "10.71 7.165 0.36", // on the deck
      handL: "10.508 7.168 0.346", // his left palm at rest, over that card
      handR: "10.69 7.21 0.346", // his right, by the deck
    };
  const who = `cast ks = ${kesh} at 10.6 7.34 face N pose sit+table name "Kesh" voice high`,
    item = (id, name, at, face = "S", hidden = false) =>
      `cast ${id} = item ${name} at ${AT[at] || at} face ${face}${hidden ? " hidden" : ""}`;
  // the table in the middle of a hand: both cards down, the stake in, a card under his wrist, his hands where they rest
  const laid = `${who}
${item("deck", "deck", "deck")}
${item("mine", "cardback", "mine")}
${item("his", "cardback", "his")}
${item("under", "cardcrown", "under", "E")}
${item("pot", "cells2", "pot", "E")}
${item("kpot", "cells2", "10.635 7.075 0.381", "E")}
0     ks feel calm .7
0     ks touch L ${AT.handL} flat over .01
0     ks touch R ${AT.handR} flat over .01`;

  // "Deal me in": the stake, the shuffle, the deal, and a card edge that shows for a moment under his wrist
  addLifeScene(`
scene cards "Kesh deals"
${who}
${item("deck", "deck", "deck")}
${item("half", "halfdeck", "top", "S", true)}
${item("mine", "cardback", "top", "S", true)}
${item("his", "cardback", "top", "S", true)}
${item("under", "cardcrown", "under", "E", true)}
${item("pot", "cells2", "pot", "E", true)}
${item("kpot", "cells2", "pot", "E", true)}
0     ks feel calm .7
0     ks hold kpot cloak
0.1   ks look at you over .4
0.3   ks touch R ${AT.pot} flat over .5
1.05  ks release R over .4
1.2   gate give-pot
1.21  pot show
1.3   ks look at pot over .3
1.35  ks touch both 10.6 7.26 0.45 flat over .2
1.55  kpot show
1.55  ks hold kpot high over .45
2.0   ks lean in .3 over .5
2.1   ks put kpot at 10.635 7.075 0.381 face E over 1
3.1   sfx tink
3.1   ks lean straight over .5
3.3   ks look at deck over .3
3.3   ks look at you over .6
3.40  ks touch R deck top flat over .4
3.40  ks touch L 10.64 7.19 0.36 flat over .4
3.90  half show
3.90  half slide to 10.655 7.17 0.344 over .2
3.90  ks touch L 10.655 7.17 0.36 flat over .2
4.20  half slide to 10.71 7.165 0.36 over .18
4.20  ks touch L 10.66 7.17 0.385 flat over .18
4.24  sfx tink vol .3
4.50  half slide to 10.655 7.17 0.344 over .2
4.50  ks touch L 10.655 7.17 0.36 flat over .2
4.80  half slide to 10.71 7.165 0.36 over .18
4.80  ks touch L 10.66 7.17 0.385 flat over .18
4.84  sfx tink vol .3
5.10  half slide to 10.655 7.17 0.344 over .2
5.10  ks touch L 10.655 7.17 0.36 flat over .2
5.40  half slide to 10.71 7.165 0.36 over .18
5.40  ks touch L 10.66 7.17 0.385 flat over .18
5.44  sfx tink vol .3
5.80  ks release L over .4
5.90  ks look at deck over .3
6.00  half hide
6.20  ks touch R ${AT.top} flat over .25
6.45  mine show
6.45  mine slide to ${AT.mine} over .45
6.45  sfx rustle vol .5
6.45  ks touch R 10.63 7.1 0.4 over .2
6.50  ks look at mine over .3
6.95  ks touch R ${AT.top} flat over .25
7.25  his show
7.25  his slide to ${AT.his} over .35
7.25  sfx rustle vol .5
7.25  ks touch R 10.66 7.13 0.4 over .2
7.60  ks touch R ${AT.handR} flat over .35
7.70  ks look at you over .4
7.80  under show
7.80  ks touch L 10.555 7.165 0.346 flat over .45
9.00  ks touch L ${AT.handL} flat over .35
9.60  ks look at 8.0 5.95 0.7 over .6
10.10 say ks "Whenever you're ready, runner." for 2
12.10 ks look free over .5
12.70 emit cardsturn
12.90 wait 0.1
`);
  // your move: he waits, watching the table, and every few seconds looks off across the room for two and a half (the deck is yours then)
  addLifeScene(`
scene cardsturn "Your move"
${laid}
0.1   ks look at you over .5
1.6   ks look at mine over .4
2.8   ks look at you over .4
3.6   ks look at 7.6 6.6 0.95 over .5
3.6   ks lean back .8 over .6
3.7   ks lean right .5 over .6
6.6   ks lean straight over .5
6.7   ks look at you over .4
7.4   ks look free over .3
7.8   wait 0.1
`);
  const WATCH = [3.95, 6.55]; // (when he is looking away, on the scene's clock)
  LIFE_CARDS.looksAway = L => L.t > WATCH[0] && L.t < WATCH[1];

  // the pot goes to him: one stack now, drawn in under his hand and into his coat; the cards back on the deck, his hands as before
  const sweep = t => `${t}   pot hide
${t}   kpot hide
${t}   four show
${t}   ks push four to 10.62 7.2 0.344 over .7
${t + 1.6}   ks hold four cloak over .6
${t + 1.6}   sfx tink`;
  const gather = (t, cards) => `${cards.map(c => `${t}   ${c} slide to ${AT.top} over .5`).join("\n")}
${t}   sfx rustle vol .5
${t + 0.5}   ${cards.join(" hide\n" + (t + 0.5) + "   ")} hide`;

  // you turn yours: two bars. He turns his: the crown
  addLifeScene(`
scene cardslost "Ash-two"
${laid}
${item("minef", "cardash", "mine", "S", true)}
${item("hisf", "cardcrown", "his", "S", true)}
${item("four", "cells4", "pot", "E", true)}
0     mine hide
0     ks look at mine over .3
0.6   minef show
0.6   sfx tink vol .4
1.1   ks react nod
1.2   ks touch R his top flat over .5
1.8   his hide
1.8   hisf show
1.8   sfx rustle vol .6
1.8   ks touch R 10.62 7.15 0.39 over .2
2.1   ks touch R ${AT.handR} flat over .4
2.2   ks feel pleased .8 over .4
2.3   ks look at you over .4
2.4   say ks "Ash-two against my crown. Mine. The fleet's luck, runner." for 3.8
${sweep(5)}
6.3   ks look at deck over .3
${gather(7.4, ["minef", "hisf", "under"])}
7.6   gate taken for .05
7.7   ks feel calm .7 over .6
7.9   ks release both over .5
7.9   ks look free over .4
8.6   wait 0.1
`);
  // you turn a crown off the top of the deck. His smile stops: his is a crown too
  addLifeScene(`
scene cardscheat "Two crowns"
${laid}
${item("minef", "cardcrown", "mine", "S", true)}
${item("hisf", "cardcrown", "his", "S", true)}
${item("four", "cells4", "pot", "E", true)}
0     ks feel pleased .9 over .1
0     ks look at you over .2
0.55  ks look at mine over .25
0.9   mine hide
0.9   minef show
0.9   sfx tink vol .4
1.3   ks feel wary .9 over .3
1.4   ks lean in .5 over .6
2.3   ks touch R his top flat over .5
2.9   his hide
2.9   hisf show
2.9   sfx rustle vol .6
2.9   ks touch R 10.62 7.15 0.39 over .2
3.2   ks touch R ${AT.handR} flat over .4
3.4   ks look at you over .5
3.6   say ks "...Crown? I've a crown. Two crowns in one deck." for 3.3
5.4   ks glance at hisf for .8
7.3   say ks "...Funny deck. Take it. Then take a walk." for 2.8
7.3   ks lean straight over .6
8.4   ks look at pot over .3
8.6   pot hide
8.6   kpot hide
8.6   four show
8.6   ks push four to 10.64 7.0 0.344 over .8
10.2  ks look at you over .4
10.4  gate take-four
10.41 four hide
10.8  ks look at 8.0 5.95 0.7 over .6
11.0  ks feel tense .6 over .5
${gather(11.6, ["minef", "hisf", "under"])}
12.6  ks release both over .5
12.8  ks feel calm .7 over .8
12.8  ks look free over .5
13.6  wait 0.1
`);
  // your hand on his wrist, and up: the card lies there. He goes still and looks at the room, and the room looks back
  addLifeScene(`
scene cardscalled "Under the wrist"
${laid}
${item("four", "cells4", "pot", "E", true)}
0     ks touch L 10.505 7.175 0.415 flat over .33
0     ks feel afraid .7 over .2
0     ks react flinch
0.1   ks look at under over .25
1.0   ks look at you over .4
1.9   ks look at 8.0 5.95 0.7 over .6
2.0   emit cardsroom
2.2   ks touch L 10.53 7.19 0.346 flat over .7
3.6   ks look at you over .6
3.8   ks feel tense .8 over .5
4.0   say ks "...Is there. Two cells to forget it." for 2.6
6.8   say ks "And sit somewhere else." for 1.8
7.0   ks look at pot over .3
7.2   pot hide
7.2   kpot hide
7.2   four show
7.2   ks push four to 10.64 7.0 0.344 over .8
8.8   ks look away over .5
9.0   gate take-four
9.01  four hide
9.3   emit cardsroomoff
${gather(9.6, ["mine", "his", "under"])}
10.4  ks touch L ${AT.handL} flat over .5
11.0  ks release both over .5
11.2  ks feel calm .7 over .8
11.2  ks look free over .5
12.0  wait 0.1
`);
  // you got up from it and walked: he draws it all in
  addLifeScene(`
scene cardsgone "He keeps it"
${laid}
${item("four", "cells4", "pot", "E", true)}
0.1   ks look at you over .4
0.8   ks react shrug
0.9   ks look at pot over .3
${sweep(1.2)}
${gather(3.2, ["mine", "his", "under"])}
3.4   gate taken for .05
3.9   ks release both over .5
3.9   ks look free over .4
4.6   wait 0.1
`);
  // from then on: he shuffles to himself; come near, and he draws the deck an inch away from you (part shy)
  addLifeScene(`
scene keshafter "Kesh shuffles"
${who} chat q-kesh
${item("deck", "deck", "deck")}
${item("half", "halfdeck", "top", "S", true)}
0     ks feel calm .7
0.8   ks look at deck over .4
1.20  ks touch R deck top flat over .4
1.20  ks touch L 10.64 7.19 0.36 flat over .4
1.70  half show
1.70  half slide to 10.655 7.17 0.344 over .2
1.70  ks touch L 10.655 7.17 0.36 flat over .2
2.00  half slide to 10.71 7.165 0.36 over .18
2.00  ks touch L 10.66 7.17 0.385 flat over .18
2.04  sfx tink vol .3
2.30  half slide to 10.655 7.17 0.344 over .2
2.30  ks touch L 10.655 7.17 0.36 flat over .2
2.60  half slide to 10.71 7.165 0.36 over .18
2.60  ks touch L 10.66 7.17 0.385 flat over .18
2.64  sfx tink vol .3
2.90  half slide to 10.655 7.17 0.344 over .2
2.90  ks touch L 10.655 7.17 0.36 flat over .2
3.20  half slide to 10.71 7.165 0.36 over .18
3.20  ks touch L 10.66 7.17 0.385 flat over .18
3.24  sfx tink vol .3
3.70  half hide
3.70  ks release both over .5
4.20  ks look free over .5
9.0   wait 0.1
9.2   part shy
9.2   ks look at you over .35
9.4   ks push deck to 10.735 7.2 0.344 over .5
10.9  ks look away over .6
12.0  part
12.0  wait 0.1
`);
  addLife("dry-cell", [
    { scene: "cards", event: "cards", story: true, acted: true },
    { scene: "cardsturn", event: "cardsturn", story: true, acted: true, loop: true },
    { scene: "cardslost", event: "cardslost", story: true, acted: true },
    { scene: "cardscheat", event: "cardscheat", story: true, acted: true },
    { scene: "cardscalled", event: "cardscalled", story: true, acted: true },
    { scene: "cardsgone", event: "cardsgone", story: true, acted: true },
    { scene: "keshafter", always: true, loop: true, when: () => !!questOf("cards").out },
  ]);
  // once it is over he minds you: the deck goes away from you as you come up, and back when you have gone
  let shy = false;
  on("tick", () => {
    const L = lifeOf("keshafter");
    if (!L || L.hidden || LEVEL.id !== "dry-cell") return void (shy = false);
    const d = Math.hypot(P.x - 10.6, P.y - 7.1);
    if (!shy && d < 1.1 && (L.t < 1 || L.t > 5.2) && !L.part) ((shy = true), lifePart(L, "shy"));
    else if (shy && d > 1.7) ((shy = false), lifePart(L, null));
  });
  on("reset", () => (shy = false));
})();

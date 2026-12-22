// ===== High card, acted out (the side job: its talk and what comes of it are in content/quests/intro-side.js) =====
// Kesh sits south of the smoker's old table (10.6 7.1, top .344), you stand or crouch across from him. On the table, each on its own
// (from where you stand: your card near you, his card beyond it, the stake out at your left, the deck behind it by his right hand, his
// left wrist with a card under it on your right). Scenes: `cards` (the stake, the shuffle, the deal), `cardsturn` (it is your move: he
// looks off at the room now and then), then `cardslost`, `cardscheat` or `cardscalled` by what you pressed E on (`cardsgone`: you
// walked away from it), and `keshafter`, what he does from then on.
const LIFE_CARDS = {}; // what the quest's deals ask of the scenes (content/quests/intro-side.js)
(() => {
  // the cards: worn thin steel plates, 10 by 14 cm (256 voxels a cell in the world, the same plates in your hand). A bold mark on the
  // face (a crown; two thick bars for Ash-two), the back dark with a worn ring. Their pictures' top is away from you as they lie
  const bar = ".#########.",
    none = "...........",
    MARKS = {
      crown: [...[none, none], ...[".#...#...#.", ".##..#..##.", ".##.###.##.", ".####.####."], bar, bar, bar, none, bar, bar],
      ash: [none, none, bar, bar, bar, bar, none, none, none, none, bar, bar, bar, bar],
    },
    colour = (kind, x, y) => {
      const edge = x === 0 || x === 10 || y === 0 || y === 15;
      if (kind === "back") {
        const r = Math.hypot(x - 5, (y - 7.5) * 0.8); // (the ring, worn through in places)
        return r > 2.6 && r < 4.2 && (x * 5 + y * 3) % 13 ? 14 : edge ? 13 : 15;
      }
      const on = !edge && MARKS[kind][14 - y]?.[x] === "#"; // (the picture's first row at the far end)
      return on ? 0 : edge ? 13 : 12;
    },
    // a plate, or a pack of n of them with their edges in stripes
    card = (kind, n = 1) =>
      model(
        11,
        16,
        n,
        k => {
          for (let z = 0; z < n; z++) k.box(0, 10, 0, 15, z, z, z & 1 ? 14 : 13);
          for (let y = 0; y < 16; y++) for (let x = 0; x < 11; x++) k.box(x, x, y, y, n - 1, n - 1, colour(kind, x, y));
        },
        256,
      ),
    heldCard = kind => [
      [13, 19, 1],
      set => {
        for (let y = 0; y < 19; y++)
          for (let x = 0; x < 13; x++) set(x, x, y, y, 0, 0, colour(kind, ((x * 11) / 13) | 0, ((y * 16) / 19) | 0));
      },
      [6, 9, 1],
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
  STAGE_ITEMS.deck = card("back", 4);
  STAGE_ITEMS.halfdeck = card("back", 2);
  // the stake: small flat cells lying side by side, two to a row (9 by 5 cm, a soft lit strip): your two are a row, his four two
  for (const rows of [1, 2, 3]) {
    const name = "stake" + rows * 2;
    STAGE_ITEMS[name] = model(
      11,
      rows * 4 - 1,
      2,
      k => {
        for (let r = 0; r < rows; r++)
          for (const x of [0, 6]) {
            const y = r * 4;
            k.box(x, x + 4, y, y + 2, 0, 0, 15);
            k.box(x, x + 4, y, y + 2, 1, 1, 14);
            k.box(x + 1, x + 3, y + 1, y + 1, 1, 1, 4);
          }
      },
      128,
    );
    HELD[name] = [
      [rows * 9 - 2, 26, 4], // (like heldCells: its long side across once turned)
      set => {
        for (let r = 0; r < rows; r++)
          for (const y of [0, 14]) {
            const x = r * 9;
            set(x, x + 6, y, y + 11, 0, 1, 15);
            set(x, x + 6, y, y + 11, 2, 3, 14);
            set(x + 2, x + 4, y + 2, y + 9, 3, 3, 4);
          }
      },
      [rows * 4 + 1, 13, 2],
      Math.PI / 2,
    ];
    TAKE_WORDS[name] = "the cells";
  }

  // your hands (13s): a card turned over, the top of the deck palmed, his wrist lifted
  // where your own card lies, seen from your eye (the palm goes from the deck to there)
  VIEW_AT.cardspot = () => {
    const [f, r, u] = viewPoint(10.56, 7.015, 0.35),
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
      mine: "10.56 7.015 0.344", // your card
      pot: "10.69 7.078 0.344", // the stake, out at the side: six cells, three rows
      yours: "10.69 7.047 0.344", // your row, nearest you
      his4: "10.69 7.093 0.344", // his two rows behind it
      mine4: "10.69 7.063 0.344", // the two rows he pays with when called
      his2: "10.69 7.11 0.344", // and the one he keeps
      his: "10.575 7.1 0.344", // his card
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
${item("pot", "stake2", "yours")}
${item("kpot", "stake4", "his4")}
0     ks feel calm .7
0     ks touch L ${AT.handL} flat over .01
0     ks touch R ${AT.handR} flat over .01`;

  // his palm over a stake lying at from, drawing it to to from t on (the cells lie too low for a push: it would put his arm in the table)
  const drag = (t, id, from, to) => `${t}   ks touch R ${from} 0.37 flat over .4
${(t + 0.45).toFixed(2)}   ${id} slide to ${to} 0.344 over .7
${(t + 0.45).toFixed(2)}   ks touch R ${to} 0.37 flat over .7
${(t + 1.25).toFixed(2)}   ks touch R ${AT.handR} flat over .4`;
  // "Deal me in": the stake, the shuffle, the deal, and a card edge that shows for a moment under his wrist
  addLifeScene(`
scene cards "Kesh deals"
${who}
${item("deck", "deck", "deck")}
${item("half", "halfdeck", "top", "S", true)}
${item("mine", "cardback", "top", "S", true)}
${item("his", "cardback", "top", "S", true)}
${item("under", "cardcrown", "under", "E", true)}
${item("pot", "stake2", "yours", "S", true)}
${item("kpot", "stake4", "10.65 7.19 0.344", "S", true)}
0     ks feel calm .7
0.1   ks look at you over .4
0.3   ks touch R ${AT.pot} flat over .5
1.05  ks release R over .4
1.2   gate give-pot
1.21  pot show
1.3   ks look at pot over .3
1.35  ks touch R 10.65 7.19 0.37 over .3
1.7   kpot show
1.7   ks lean in .3 over .4
${drag(1.75, "kpot", "10.65 7.19", "10.69 7.093")}
2.1   say ks "Two of yours, four of mine. Crown always wins." for 3.2
3.1   sfx tink
3.1   ks lean straight over .5
3.3   ks look at deck over .3
3.3   ks look at you over .6
3.40  ks touch R deck top flat over .4
3.40  ks touch L 10.64 7.19 0.36 flat over .4
3.90  half show
3.90  half slide to 10.66 7.165 0.344 over .2
3.90  ks touch L 10.66 7.16 0.36 flat over .2
4.20  half slide to 10.71 7.165 0.36 over .18
4.20  ks touch L 10.665 7.16 0.385 flat over .18
4.24  sfx tink vol .3
4.50  half slide to 10.66 7.165 0.344 over .2
4.50  ks touch L 10.66 7.16 0.36 flat over .2
4.80  half slide to 10.71 7.165 0.36 over .18
4.80  ks touch L 10.665 7.16 0.385 flat over .18
4.84  sfx tink vol .3
5.10  half slide to 10.66 7.165 0.344 over .2
5.10  ks touch L 10.66 7.16 0.36 flat over .2
5.40  half slide to 10.71 7.165 0.36 over .18
5.40  ks touch L 10.665 7.16 0.385 flat over .18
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
  const sweep = t => `${t - 0.4}   ks lean in .5 over .4
${t}   pot hide
${t}   kpot hide
${t}   six show
${drag(t, "six", "10.69 7.078", "10.63 7.2")}
${t + 1.6}   ks hold six cloak over .6
${t + 1.6}   ks lean straight over .6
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
${item("six", "stake6", "pot", "S", true)}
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
${item("six", "stake6", "pot", "S", true)}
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
8.2   ks lean in .45 over .4
8.6   pot hide
10.4  ks lean straight over .6
8.6   kpot hide
8.6   six show
${drag(8.6, "six", "10.69 7.078", "10.67 7.035")}
10.2  ks look at you over .4
10.4  gate take-six
10.41 six hide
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
${item("four", "stake4", "mine4", "S", true)}
${item("two", "stake2", "his2", "S", true)}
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
6.8   ks lean in .45 over .4
7.2   pot hide
8.5   ks lean straight over .6
7.2   kpot hide
7.2   four show
7.2   two show
${drag(7.2, "four", "10.69 7.063", "10.67 7.035")}
8.8   ks look away over .5
9.0   gate take-four
9.01  four hide
9.3   emit cardsroomoff
${gather(9.6, ["mine", "his", "under"])}
${drag(10.2, "two", "10.69 7.11", "10.63 7.2")}
11.6  ks hold two cloak over .5
10.4  ks touch L ${AT.handL} flat over .5
12.1  ks release both over .5
12.2  ks feel calm .7 over .8
12.2  ks look free over .5
13.0  wait 0.1
`);
  // you got up from it and walked: he draws it all in
  addLifeScene(`
scene cardsgone "He keeps it"
${laid}
${item("six", "stake6", "pot", "S", true)}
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
1.70  half slide to 10.66 7.165 0.344 over .2
1.70  ks touch L 10.66 7.16 0.36 flat over .2
2.00  half slide to 10.71 7.165 0.36 over .18
2.00  ks touch L 10.665 7.16 0.385 flat over .18
2.04  sfx tink vol .3
2.30  half slide to 10.66 7.165 0.344 over .2
2.30  ks touch L 10.66 7.16 0.36 flat over .2
2.60  half slide to 10.71 7.165 0.36 over .18
2.60  ks touch L 10.665 7.16 0.385 flat over .18
2.64  sfx tink vol .3
2.90  half slide to 10.66 7.165 0.344 over .2
2.90  ks touch L 10.66 7.16 0.36 flat over .2
3.20  half slide to 10.71 7.165 0.36 over .18
3.20  ks touch L 10.665 7.16 0.385 flat over .18
3.24  sfx tink vol .3
3.70  half hide
3.70  ks release both over .5
4.20  ks look free over .5
9.0   wait 0.1
9.2   part shy
9.2   ks look at you over .35
9.4   ks push deck to 10.735 7.19 0.344 over .5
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

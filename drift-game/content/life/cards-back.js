// ===== The empty bar and Kesh's quiet table, acted out (the talk and what comes of it are in content/quests/bar-cards.js) =====
// Kesh and his two, Orrin's neighbour beside them, play at table C; the keeper walks over with a cup; Imre gets up and asks you to
// make a fourth; in the back room behind (13,7) you sit across from Kesh. On that table, each on its own: your card near you, his beyond
// it, the stakes at the side, the deck by his right hand, his left wrist with a card under it. The hand's scripts are written
// with the table's middle at (10.6, 7.1) and Kesh to the south; `rot` turns them onto the back room's table, Kesh to the west.
// Scenes: kcards / kalone (table C), cup_SEAT, imre_SEAT, walk_SEAT (into the back), backidle, deal2 / deal4 / dealall,
// bcturn (your move), bcwin, bclose, bcown, bcgun, bcout, bcend.
const LIFE_CARDS = {}, // what the quest's deals ask of the scenes (content/quests/bar-cards.js)
  BACKT = [16.3, 6.7], // the back room's table (content/levels/dry-cell.js has the same)
  rotXY = (x, y) => [+(BACKT[0] - (y - 7.1)).toFixed(3), +(BACKT[1] + (x - 10.6)).toFixed(3)];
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

  // the keeper's cup: dull steel, 8 cm across and 9 high, a handle on one side, a dark brew under a bright rim
  STAGE_ITEMS.bcup = model(
    13,
    9,
    11,
    k => {
      k.cyl(4.5, 4.5, 4.5, 0, 10, 13);
      k.cyl(4.5, 4.5, 4.5, 2, 3, 14);
      k.cyl(4.5, 4.5, 4.5, 10, 10, 12);
      k.cyl(4.5, 4.5, 3.4, 9, 10, k.E);
      k.cyl(4.5, 4.5, 3.4, 8, 8, 2);
      k.box(9, 12, 3, 5, 7, 8, 13); // the handle
      k.box(9, 12, 3, 5, 2, 3, 13);
      k.box(11, 12, 3, 5, 2, 8, 13);
    },
    256,
  );
  // ...and what he pours it from, and the thread of brew between them
  STAGE_ITEMS.bflask = model(
    9,
    9,
    22,
    k => {
      k.cyl(4.5, 4.5, 4.5, 4, 17, 6);
      k.cyl(4.5, 4.5, 4.5, 8, 12, 4);
      k.cyl(4.5, 4.5, 2, 0, 3, 14);
      k.cyl(4.5, 4.5, 3, 18, 21, 15);
    },
    256,
  );
  STAGE_ITEMS.bpour = model(2, 2, 17, k => k.box(0, 1, 0, 1, 0, 16, 4), 256);
  HELD.bcup = [
    [11, 11, 13],
    set => {
      for (let z = 0; z < 13; z++)
        for (let y = 0; y < 11; y++)
          for (let x = 0; x < 11; x++) {
            const r = Math.hypot(x - 5, y - 5);
            if (r <= 5.4) set(x, x, y, y, z, z, z === 12 ? (r < 4 ? 2 : 12) : z === 3 || z === 4 ? 14 : 13);
          }
    },
    [5, 5, 5],
    0,
  ];
  TAKE_WORDS.bcup = "the cup";
  // Kesh's pistol: a pale steel slide with a black muzzle in its end (it points at you), a dark grip
  STAGE_ITEMS.keshgun = model(
    22,
    6,
    14,
    k => {
      k.box(0, 21, 0, 5, 9, 13, 14); // the slide
      k.box(0, 21, 1, 4, 13, 13, 13); // its bright top
      k.box(21, 21, 0, 5, 9, 13, 13); // the muzzle's face...
      k.box(21, 21, 2, 3, 10, 12, 0); // ...and the black hole in it
      k.box(2, 19, 1, 4, 7, 8, 15); // the frame under it
      k.box(2, 7, 1, 4, 0, 6, 15); // the grip
      k.box(9, 11, 2, 3, 4, 6, 14); // the trigger guard
    },
    256,
  );

  // your hands (13s): a cup brought to your mouth and set down, a card turned over, the top of the deck palmed, his wrist lifted
  // where your own card lies, seen from your eye (the palm goes from the deck to there)
  VIEW_AT.cardspot = () => {
    const [f, r, u] = viewPoint(...rotXY(10.56, 7.015), 0.35),
      k = Math.min(1, 0.5 / Math.hypot(f, r, u));
    return [(f * k) / HVOX, (r * k) / HVOX, (u * k) / HVOX];
  };
  const low = [58, 46, -112];
  HANDS.sip = {
    dur: 2.6,
    touch: 0.2,
    R: [
      [0, "eye", low, [-0.2, 0, 0], "open"],
      [0.14, "there", [-7, 4, 5], [0, 0, 0], "open"],
      [0.2, "there", [0, 2, 3], [0, 0, 0], "pinch", "bcup"],
      [0.42, "eye", [46, 6, -42], [-0.1, 0, 0], "pinch", "bcup"],
      [0.52, "eye", [38, 4, -36], [-0.6, 0, 0], "pinch", "bcup"],
      [0.66, "eye", [38, 4, -36], [-0.7, 0, 0], "pinch", "bcup"],
      [0.82, "there", [0, 2, 3], [0, 0, 0], "pinch", "bcup"],
      [0.86, "there", [-4, 4, 8], [0, 0, 0], "open"],
      [1, "eye", low, [-0.2, 0, 0], "open"],
    ],
  };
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

  // ---- the people: by the same names in every scene, so one goes on from where the other stands
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"';
  const look = {
    ks: L({ skin: 3, hair: 13, style: "crest", suit: 2, dark: 15, acc: 27, coat: true, brow: "thin" }),
    vs: L({ skin: 4, hair: 15, style: "bald", suit: 6, dark: 14, acc: 13, coat: true, size: 1.08, beard: 15, bst: "stubble" }),
    im: L({ skin: 12, hair: 2, style: "short", suit: 13, dark: 15, acc: 11, collar: "high", size: 0.97 }),
    hd: L({ suit: 15, dark: 14, acc: 2, skin: 13, hair: 14, style: "buzz", hood: 14, hand: "cig" }),
    kp: L({ suit: 9, dark: 15, acc: 13, skin: 3, hair: 0, style: "buzz", hand: "rag" }),
  };
  const NAMED = {
      ks: 'name "Kesh" voice high',
      vs: 'name "Vash" voice deep',
      im: 'name "Imre" voice mid',
      hd: 'name "Runner" voice high',
    },
    CHATS_OF = { ks: "q-kesh", vs: "bc-vash", im: "bc-imre", hd: "dc-smoker" };
  // a cast line: who, where, facing, pose
  const cast = (id, x, y, face, pose, chat) =>
    `cast ${id} = ${look[id]} at ${x} ${y} face ${face} pose ${pose} ${NAMED[id]}${chat ? " chat " + CHATS_OF[id] : ""}`;
  // round table C, a chair each
  const AT_C = {
      ks: [10.6, 7.34, "N", "sit+table"],
      hd: [10.6, 6.86, "S", "sit+rest"],
      vs: [10.33, 7.12, "E", "sit+cross"],
      im: [11.02, 7.1, "W", "cross"], // (on their feet: the one who fetches people)
    },
    // and in the back: Kesh across from you, Imre at your right, Vash at your left
    AT_B = {
      ks: [16.06, 6.7, "E", "sit+table"],
      im: [16.3, 6.36, "S", "cross"],
      vs: [14.75, 7.0, "E", "cross"], // (by the door)
    };
  const castAt = (at, ids, chat) => ids.map(id => cast(id, ...at[id], chat)).join("\n");

  // ---- table C: the four of them at it, laughing, a hand slapping the top, cells sliding
  const tableC = name => `
scene ${name} "Cards at table C"
${castAt(AT_C, ["ks", "vs", "im", "hd"], true)}
cast deck = item deck at 10.71 7.165 0.344 face S
cast pile = item stake6 at 10.55 7.06 0.344 face S
cast mine = item cardback at 10.66 6.99 0.344 face S
0     ks feel calm .7
0     vs feel bored .7
0     hd feel bored .8
2.0   say ks "Crown. Again." for 2
3.6   im react laugh
3.8   say im "Every time. Every single time." for 2.2
5.0   hd react shrug
6.8   ks touch R 10.6 7.2 0.345 flat over .5
7.4   pile slide to 10.6 7.15 0.344 over .6
7.4   ks touch R 10.6 7.2 0.37 flat over .5
7.5   sfx tink vol .5
8.3   ks release R over .4
9.6   say hd "Ten months no run, and now I lose his dice money." for 3
11.0  im react laugh
12.4  vs react nod
13.0  sfx knock vol .5
13.0  im touch R 10.74 7.12 0.345 flat over .25
13.45 im release R over .4
14.5  say ks "Deal. Stop your noise." for 2
17.0  pile slide to 10.55 7.06 0.344 over .6
19.0  hd loop sit+lips sit+rest sit+rest every 1.8
24    wait 0.1
`;
  addLifeScene(tableC("kcards"));
  // they have gone to the back: the smoker is left with the cup and the pile
  addLifeScene(`
scene kalone "Left at the table"
${cast("hd", ...AT_C.hd, true)}
0     hd loop sit+rest sit+lips sit+rest sit+rest every 1.7
0     hd feel bored .8
9     say hd "Ten months. Not one run." for 2.4
>14   wait 0.1
`);

  // ---- the keeper comes over to your stool (walks inside the ring); the cup is poured when you pay
  const KEEPAT = { stoolS: [8, 6.03] },
    CUPAT = { stoolS: [8.06, 6.47] }, // (the shelf stands between him and the far stools: those he serves from the chat)
    KPATH = { stoolS: [] },
    FACEK = { stoolS: "S" };
  const way = (pts, last) => pts.concat(last).join(", "),
    back = (pts, first) => pts.slice().reverse().concat(first).join(", ");
  for (const seat in KEEPAT) {
    const [x, y] = KEEPAT[seat],
      [cx, cy] = CUPAT[seat];
    const pourer = `cast kp = ${look.kp} at ${x} ${y} face ${FACEK[seat]} name "Barkeep" voice old chat dc-keep`,
      home = t => `${t}   kp look free over .4
${t + 0.4}   kp walk to ${back(KPATH[seat], "8 5.95")} back speed .4
${t + 3.2}   kp face S over .6
${t + 4}   wait 0.1`;
    addLifeScene(`
scene cup_${seat} "Cells first"
cast kp = ${look.kp} at 8 5.95 face S name "Barkeep" voice old chat dc-keep
0     kp walk to ${way(KPATH[seat], `${x} ${y}`)}
2.8   kp face ${FACEK[seat]} over .5
3.2   kp look at you over .4
3.6   say kp "Cells first. Then the cup." for 2.2
4.2   gate ask
${home(5.4)}
`);
    const near = +(cy - 0.17).toFixed(2); // (poured on his side of the counter, then slid across to you)
    addLifeScene(`
scene pour_${seat} "The cup"
${pourer}
cast cup = item bcup at ${cx} ${near} 0.516 face E hidden
cast flask = item bflask at ${cx} ${near} 0.615 face E hidden
cast flow = item bpour at ${cx} ${near} 0.552 face E hidden
0     kp look at cup over .3
0     kp lean in .5 over .5
0     kp touch R ${cx} ${near} 0.56 flat over .4
0.5   sfx knock vol .3
0.5   cup show
0.8   kp touch R ${cx} ${near} 0.66 grip over .4
1.1   flask show
1.3   flow show
1.3   sfx plip vol .9
1.7   sfx plip vol .7
2.1   sfx plip vol .7
2.4   flow hide
2.6   flask hide
2.7   kp touch R ${cx} ${near} 0.545 flat over .3
3.0   cup slide to ${cx} ${cy} 0.516 over .6
3.0   kp touch R ${cx} ${+(near + 0.05).toFixed(2)} 0.545 flat over .3
3.4   kp release R over .5
3.4   kp lean straight over .5
3.5   kp walk to 8 5.98 back speed .4
3.8   kp look at you over .3
3.9   say kp "Drink it or don't. It's paid." for 2.4
${home(5.9)}
`);
  }

  // the cup he leaves on your part of the counter: there till the room is left (drinking it, content/quests/bar-cards.js)
  for (const seat in KEEPAT)
    addLifeScene(`
scene cupat_${seat} "Your cup"
cast cup = item bcup at ${CUPAT[seat].join(" ")} 0.516 face E
0     wait 0.1
`);
  LIFE_CARDS.cupAt = CUPAT;

  // ---- Imre gets up, comes round to you, leans on the counter and asks. Then back to their chair (gate go)
  // out: the way to beside your seat; door: the way on from there to the back room (both kept clear of the furniture)
  const IMRE = {
    stoolS: { out: ["11.3 7.7", "10.2 8.0"], at: [8.57, 6.51], face: "NW", door: ["10.6 7.85", "12.6 7.45"] },
    stoolN: { out: ["11 6.8", "9.1 4.3"], at: [8.56, 4.49], face: "W", door: ["9.1 4.3", "13 7.3"] },
    stoolNW: { out: ["11 6.8", "9.1 4.3"], at: [7.68, 4.39], face: "SW", door: ["9.1 4.3", "13 7.3"] },
    chairA: { out: ["11 6.8", "9.1 4.3"], at: [6.3, 3.75], face: "NW", door: ["10 4.5", "13 7.3"] },
    chairD: { out: [], at: [11.93, 5.55], face: "W", door: ["12.9 7.1"] },
  };
  LIFE_CARDS.imre = IMRE;
  const others = `${castAt(AT_C, ["ks", "vs", "hd"], true)}
cast deck = item deck at 10.71 7.165 0.344 face S
cast pile = item stake6 at 10.55 7.06 0.344 face S
cast mine = item cardback at 10.66 6.99 0.344 face S
0     ks feel calm .7
0     vs feel bored .7
0     hd feel bored .8`;
  const far = pts => pts.reduce((d, q, i) => (i ? d + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0);
  for (const seat in IMRE) {
    const I = IMRE[seat],
      [x, y] = I.at,
      walk = way(I.out, `${x} ${y}`),
      home = back(I.out, "11.02 7.1");
    const T = 1.2 + far([AT_C.im, ...I.out.map(q => q.split(" ").map(Number)), I.at]) / 0.9,
      // at the counter they lean a hand on its top, at a table they lean on it
      edge = [8 + (x - 8) * 0.83, 5.5 + (y - 5.5) * 0.83].map(v => +v.toFixed(2)),
      lean = seat.startsWith("stool")
        ? [`im lean in .5 over .6`, `im touch L ${edge.join(" ")} 0.53 flat over .5`]
        : [`im pose leanTable`, `im look free over .2`],
      at = (v, c) => `${(T + v).toFixed(1)}  ${c}`;
    addLifeScene(`
scene imre_${seat} "Imre comes over"
${others}
${cast("im", ...AT_C.im)}
0     im look at you over .5
0.8   im pose idle
1.2   im walk to ${walk}
${at(3, `im face ${I.face} over .5`)}
${at(3.1, "focus im near 4 zoom .1")}
${at(3.2, lean[0])}
${at(3.3, lean[1])}
${at(3.4, "im look at you over .5")}
${at(3.6, "gate ask")}
${at(3.7, "focus off")}
${at(3.8, "wait 0.1")}
${at(4.1, seat.startsWith("stool") ? "im release L over .4" : "im pose idle")}
${at(4.2, "im lean straight over .4")}
${at(4.3, "im look free over .4")}
${at(4.5, `im walk to ${home}`)}
${at(9, "im face W over .5")}
${at(9.5, "im pose cross")}
${at(10.5, "wait 0.1")}
`);
  }

  // ---- you follow: Imre at the door, Kesh after, Vash last, who shuts it. `from` is where Imre starts (beside your seat, or
  // seated at the table when you walked up to it)
  const walkTo = (name, from, pose, door) => {
    // Imre is at the door after their walk; all that follows is clocked from then
    const pts = [[from[0], from[1]], ...door.map(q => q.split(" ").map(Number)), [13.5, 7.5]],
      off = Math.max(0, 0.6 + far(pts) / 0.9 + 0.3 - 6.5),
      t = v => (v + off).toFixed(1);
    return `
scene ${name} "The back room"
${castAt(AT_C, ["ks", "vs", "hd"])}
${cast("im", from[0], from[1], from[2], pose)}
cast deck = item deck at 16.235 6.81 0.344 face W hidden
0     im look at you over .4
0.1   im pose idle
0.1   im lean straight over .3
0.3   say im "Bring your cells." for 1.6
0.6   im walk to ${door.concat("13.5 7.5").join(", ")}
4.0   ks pose idle
4.5   ks walk to 11.1 7.5, 12.3 7.4
${t(6.5)}   door 13 7 open
${t(6.5)}   sfx hatch vol .7
${t(7.0)}   im walk to 14.6 7.5
${t(8.4)}   say im "Watch your step. Kegs." for 2
${t(9.0)}   gate follow
${t(9.1)}   im walk to 16 6.3, 16.3 6.36
${t(9.1)}   ks walk to 13.5 7.45, 14.6 7.5, 16.06 6.7
${t(12.0)}  im face S over .5
${t(12.3)}  im pose cross
${t(10.6)}  vs walk to 10.1 7.4, 10.8 7.6, 12.6 7.4, 13.5 7.45, 14.6 7.5
${t(13.8)}  ks face E over .5
${t(14.1)}  ks pose sit+table
${t(14.4)}  say ks "Sit. That one." for 2
${t(14.4)}  ks look at you over .4
${t(16.2)}  vs face W over .8
${t(16.6)}  gate in
${t(16.7)}  door 13 7 shut
${t(16.7)}  sfx hatch vol .8
${t(16.8)}  vs look at you over .3
${t(17.6)}  vs walk to 14.75 7.0
${t(20.6)}  vs face E over .4
${t(21.0)}  vs pose cross
${t(21.4)}  deck show
${t(21.6)}  sfx knock vol .5
${t(22.0)}  wait 0.1
`;
  };
  for (const seat in IMRE)
    addLifeScene(walkTo("walk_" + seat, [...IMRE[seat].at, IMRE[seat].face], "leanTable", IMRE[seat].door));
  addLifeScene(walkTo("walk_table", AT_C.im, "cross", []));

  // ---- the table in the back, between hands
  addLifeScene(`
scene backidle "A quiet table"
${castAt(AT_B, ["ks", "im", "vs"], true)}
cast deck = item deck at 16.235 6.81 0.344 face W
0     ks feel calm .7
0     im feel pleased .6
0     vs feel wary .6
0     ks look at you over .4
3.0   im look at ks over .4
5.0   vs look at you over .6
8.0   ks look at deck over .4
10.0  ks look at you over .4
11.0  vs look free over .5
11.5  im look free over .5
12    wait 0.1
`);

  // ---- the hand itself (turned onto the back table from where it was written, at (10.6, 7.1) with Kesh south)
  const rot = src =>
    src
      .replace(/\b(10\.\d+) (7\.\d+)\b/g, (_, x, y) => rotXY(+x, +y).join(" "))
      .replace(/\bface ([NSEW])\b/g, (_, d) => "face " + { N: "E", S: "W", E: "S", W: "N" }[d]);
  const who = `${cast("ks", 10.6, 7.34, "N", "sit+table")}
${cast("vs", 10.9, 8.65, "N", "cross")}
${cast("im", 10.26, 7.1, "E", "cross")}`;
  const AT = {
      mine: "10.56 7.015 0.344", // your card
      pot: "10.69 7.078 0.344", // your stake, out at the side
      yours: "10.69 7.047 0.344", // your row, nearest you
      his4: "10.69 7.093 0.344", // his rows behind it
      his: "10.575 7.1 0.344", // his card
      under: "10.481 7.18 0.344", // the card under his wrist
      deck: "10.71 7.165 0.344",
      top: "10.71 7.165 0.36", // on the deck
      handL: "10.508 7.168 0.346", // his left palm at rest, over that card
      handR: "10.69 7.21 0.346", // his right, by the deck
    },
    item = (id, name, at, face = "S", hidden = false) =>
      `cast ${id} = item ${name} at ${AT[at] || at} face ${face}${hidden ? " hidden" : ""}`;
  // the table in the middle of a hand: both cards down, a card under his wrist, his hands where they rest
  const laid = stake => `${who}
${item("deck", "deck", "deck")}
${item("mine", "cardback", "mine")}
${item("his", "cardback", "his")}
${item("under", "cardcrown", "under", "E")}
${item("pot", "stake" + stake, "yours")}
${item("kpot", "stake" + stake, "his4")}
0     ks feel calm .7
0     ks touch L ${AT.handL} flat over .01
0     ks touch R ${AT.handR} flat over .01`;
  // his palm over a stake lying at from, drawing it to to from t on
  const drag = (t, id, from, to) => `${t}   ks touch R ${from} 0.37 flat over .4
${(t + 0.45).toFixed(2)}   ${id} slide to ${to} 0.344 over .7
${(t + 0.45).toFixed(2)}   ks touch R ${to} 0.37 flat over .7
${(t + 1.25).toFixed(2)}   ks touch R ${AT.handR} flat over .4`;
  const gather = (t, cards) => `${cards.map(c => `${t}   ${c} slide to ${AT.top} over .5`).join("\n")}
${t}   sfx rustle vol .5
${t + 0.5}   ${cards.join(" hide\n" + (t + 0.5) + "   ")} hide`;
  // ...and his stake comes over to yours, to be taken
  const paid = (t, stake) => `${t}   ks lean in .4 over .4
${drag(t, "kpot", "10.69 7.093", "10.69 7.047")}
${t + 1.6}   pot hide
${t + 1.6}   kpot hide
${t + 1.6}   six show
${t + 1.6}   ks lean straight over .5
${t + 1.9}   gate take-six
${t + 1.91}  six hide`;
  const addHand = (name, title, body) =>
    addLifeScene(
      rot(`
scene ${name} "${title}"
${body}
`),
    );

  // the deal: your stake goes in, he puts the same on it, the shuffle, the cards, a card edge under his wrist
  const SAY = {
    2: "Two of yours, two of mine. High card takes it.",
    4: "Four and four. Now it's a game.",
    6: "All of it. Yours against mine.",
  };
  for (const [name, n, stake] of [
    ["deal2", 2, 2],
    ["deal4", 4, 4],
    ["dealall", 6, 6],
  ])
    addHand(
      name,
      "Kesh deals",
      `${who}
${item("deck", "deck", "deck")}
${item("half", "halfdeck", "top", "S", true)}
${item("mine", "cardback", "top", "S", true)}
${item("his", "cardback", "top", "S", true)}
${item("under", "cardcrown", "under", "E", true)}
${item("pot", "stake" + stake, "yours", "S", true)}
${item("kpot", "stake" + stake, "10.65 7.19 0.344", "S", true)}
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
2.1   say ks "${SAY[n]}" for 3
3.1   sfx tink
3.1   ks lean straight over .5
3.3   ks look at deck over .3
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
5.20  ks release L over .4
5.30  ks look at deck over .3
5.40  half hide
5.60  ks touch R ${AT.top} flat over .25
5.85  mine show
5.85  mine slide to ${AT.mine} over .45
5.85  sfx rustle vol .5
5.85  ks touch R 10.63 7.1 0.4 over .2
5.90  ks look at mine over .3
6.35  ks touch R ${AT.top} flat over .25
6.65  his show
6.65  his slide to ${AT.his} over .35
6.65  sfx rustle vol .5
6.65  ks touch R 10.66 7.13 0.4 over .2
7.00  ks touch R ${AT.handR} flat over .35
7.10  ks look at you over .4
7.20  under show
7.20  ks touch L 10.555 7.165 0.346 flat over .45
8.20  ks touch L ${AT.handL} flat over .35
8.80  say ks "Your card, runner." for 1.6
10.00 ks look free over .5
10.60 emit bcturn
10.80 wait 0.1
`,
    );

  // your move: he waits, watching the table, and every few seconds looks off across the room for two and a half (the deck is yours then)
  const turnScene = (name, stake, more = "") =>
    addHand(
      name,
      "Your move",
      `${laid(stake)}
0.1   ks look at you over .5
1.6   ks look at mine over .4
2.8   ks look at you over .4
3.6   ks look at 10.6 7.9 0.95 over .5
3.6   ks lean back .8 over .6
3.7   ks lean right .5 over .6
6.6   ks lean straight over .5
6.7   ks look at you over .4
7.4   ks look free over .3
3.0   im look at mine over .5
5.5   vs look at you over .6
${more}
7.8   wait 0.1
`,
    );
  turnScene("bcturn2", 2);
  turnScene("bcturn4", 4);
  turnScene("bcturnall", 6);
  const WATCH = [3.95, 6.55]; // (when he is looking away, on the scene's clock)
  LIFE_CARDS.looksAway = L => L.t > WATCH[0] && L.t < WATCH[1];

  // you win: your crown, his two bars. He pushes his stake to yours and you take it all
  for (const [name, stake] of [
    ["bcwin2", 2],
    ["bcwin4", 4],
    ["bcwinall", 6],
  ])
    addHand(
      name,
      "Your crown",
      `${laid(stake)}
${item("minef", "cardcrown", "mine", "S", true)}
${item("hisf", "cardash", "his", "S", true)}
${item("six", "stake6", "yours", "S", true)}
0     mine hide
0     ks look at mine over .3
0.3   minef show
0.3   sfx tink vol .4
0.8   ks touch R his top flat over .5
1.4   his hide
1.4   hisf show
1.4   sfx rustle vol .6
1.4   ks touch R 10.62 7.15 0.39 over .2
1.7   ks touch R ${AT.handR} flat over .4
1.8   ks feel sad .5 over .4
2.0   ks look at you over .4
2.1   say ks "Crown. ...Beginner's." for 2.4
2.4   im react laugh
2.6   vs look at mine over .5
${paid(2.8, stake)}
5.3   ks feel calm .7 over .6
${gather(5.6, ["minef", "hisf", "under"])}
6.2   ks release both over .5
6.2   ks look free over .4
6.6   wait 0.1
`,
    );
  // you turn yours: two bars. He turns his: the crown. His stake and yours go into his coat
  for (const [name, stake] of [
    ["bclose2", 2],
    ["bclose4", 4],
    ["bcloseall", 6],
  ])
    addHand(
      name,
      "Ash-two",
      `${laid(stake)}
${item("minef", "cardash", "mine", "S", true)}
${item("hisf", "cardcrown", "his", "S", true)}
${item("six", "stake6", "pot", "S", true)}
${stake === 6 ? item("one", "cells1", "10.62 7.03 0.344", "S", true) : ""}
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
2.4   say ks "My crown. The deck likes me." for 2.6
4.6   ks lean in .5 over .4
5.0   pot hide
5.0   kpot hide
5.0   six show
${drag(5, "six", "10.69 7.078", "10.63 7.2")}
6.6   ks hold six cloak over .6
6.6   ks lean straight over .6
6.6   sfx tink
${gather(7.4, ["minef", "hisf", "under"])}
${
  stake === 6
    ? `8.0   ks look at you over .4
8.2   say ks "Keep one. For the lift." for 2
8.4   one show
8.4   ks touch R 10.62 7.03 0.37 flat over .5
9.2   ks release R over .4
9.6   gate take-one
9.61  one hide
`
    : ""
}9.8   ks feel calm .7 over .6
9.9   ks release both over .5
9.9   ks look free over .4
10.6  wait 0.1
`,
    );

  // you lift his wrist and take what is under it for your own: he cannot say a word without saying why it was there
  addHand(
    "bcown",
    "Under the wrist",
    `${laid(6)}
${item("minef", "cardcrown", "mine", "S", true)}
${item("hisf", "cardash", "his", "S", true)}
${item("six", "stake6", "yours", "S", true)}
0     ks touch L 10.505 7.175 0.415 flat over .33
0     ks feel afraid .7 over .2
0     ks react flinch
0.1   ks look at under over .25
0.4   under slide to ${AT.mine} 0.4 over .5
0.95  under hide
0.95  mine hide
0.95  minef show
0.95  sfx rustle vol .7
1.2   ks touch L ${AT.handL} flat over .6
1.3   ks look at you over .4
2.4   ks feel tense .9 over .4
2.6   vs look at ks over .5
3.0   im look at ks over .5
3.2   gate face
3.3   ks touch R his top flat over .5
3.9   his hide
3.9   hisf show
3.9   sfx rustle vol .6
4.1   ks touch R ${AT.handR} flat over .4
4.4   say ks "...Good game." for 2
${paid(4.8, 6)}
7.4   ks feel calm .7 over .7
${gather(7.6, ["minef", "hisf"])}
8.2   ks release both over .5
8.2   ks look free over .4
8.8   wait 0.1
`,
  );

  // the gun. He brings it up over the table and waits for you; when the man is in the door (gate man) he lets it down
  addHand(
    "bcgun",
    "Kesh's gun",
    `${who}
${item("deck", "deck", "deck")}
${item("kg", "keshgun", "10.61 7.08 0.455", "W", true)}
0     ks feel angry 1 over .2
0     ks look at you over .2
0     ks lean back .4 over .3
0.2   kg show
0.2   ks touch R 10.615 7.14 0.48 grip over .5
0.3   sfx knock vol .8
0.4   sfx knock vol .5
0.5   say ks "Hands where I see them." for 2
0.4   im walk to 10.0 7.1 back speed .5
0.6   vs walk to 10.95 8.8 back speed .5
0.6   vs look at you over .3
0.8   im feel afraid .7 over .4
1.4   gate answer
1.5   wait 0.1
1.7   gate man
1.8   ks look at 10.6 5.4 0.7 over .6
5.6   say ks "...Yours. You should have said." for 2.8
6.0   kg slide to 10.66 7.16 0.344 over .7
6.0   ks touch R 10.665 7.21 0.36 grip over .7
6.9   ks release both over .5
6.4   ks pose sit+rest
6.5   ks lean straight over .5
6.6   kg hide
6.6   ks look away over .6
6.6   ks feel calm .7 over .8
6.8   vs look free over .5
7.0   im feel calm .6 over .8
8.6   wait 0.1
`,
  );

  // you got up: Vash looks at Kesh, Kesh nods, and the door opens. And the same when the hands are over
  const door = (name, title, line, who2) =>
    addLifeScene(`
scene ${name} "${title}"
${castAt(AT_B, ["ks", "im", "vs"])}
cast deck = item deck at 16.235 6.81 0.344 face W
0     ks feel calm .7
0.1   vs look at ks over .4
0.9   ks react nod
0.9   ks look at you over .4
1.4   say ${who2} "${line}" for 2.6
1.8   vs pose idle
2.2   vs walk to 14.7 7.55
4.8   door 13 7 open
4.8   sfx hatch vol .8
5.2   vs face E over .4
6.6   vs walk to 14.75 7.0
9.6   vs face E over .4
10.0  vs pose cross
10.6  wait 0.1
`);
  door("bcout", "Up you get", "Door's there.", "ks");
  door("bcend", "Game's over", "Ha. Come back when you're rich.", "im");

  // ---- who is where
  // held: they never stop short because you are in their way (you sit where they are coming to)
  const story = id => ({ scene: id, event: id, story: true, acted: true, held: true });
  addLife("dry-cell", [
    { scene: "kcards", always: true, loop: true, when: () => !BAR.back },
    { scene: "kalone", always: true, loop: true, when: () => !!BAR.back },
    { scene: "backidle", always: true, loop: true, when: () => !!BAR.back },
    ...Object.keys(KEEPAT).flatMap(s => [story("cup_" + s), story("pour_" + s), story("cupat_" + s)]),
    ...Object.keys(IMRE).flatMap(s => [story("imre_" + s), story("walk_" + s)]),
    story("walk_table"),
    ...["deal2", "deal4", "dealall", "bcwin2", "bcwin4", "bcwinall", "bclose2", "bclose4", "bcloseall"].map(story),
    ...["bcown", "bcgun", "bcout", "bcend"].map(story),
    ...["bcturn2", "bcturn4", "bcturnall"].map(id => ({ ...story(id), loop: true })),
  ]);
})();

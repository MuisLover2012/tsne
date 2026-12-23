// ===== The empty bar and Kesh's quiet table, acted out (the talk and what comes of it are in content/quests/bar-cards.js) =====
// Kesh and his two, Orrin's neighbour beside them, play at table C; the keeper walks over with a cup; Imre gets up and asks you to
// make a fourth; in the back room behind (13,7) you sit across from Kesh. The cards and markers on that table are the game's
// (js/18wh-cards.js); what the three do with them is content/life/card-table.js (the seat coordinates it uses: LIFE_CARDS.tbl).
// Scenes: kcards / kalone (table C), cup_SEAT, imre_SEAT, walk_SEAT (into the back), backidle, bcgun, bcout, bcend, bcdoor.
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
    192,
  );

  // ...the same lying on its side, as he lays it on the table: the slide toward the far side, the grip toward him
  STAGE_ITEMS.keshgunflat = model(
    22,
    14,
    6,
    k => {
      k.box(0, 21, 9, 13, 0, 5, 14); // the slide
      k.box(0, 21, 13, 13, 1, 4, 13);
      k.box(21, 21, 9, 13, 0, 5, 13);
      k.box(21, 21, 10, 12, 2, 3, 0);
      k.box(2, 19, 7, 8, 1, 4, 15); // the frame
      k.box(2, 7, 0, 6, 1, 4, 15); // the grip
      k.box(9, 11, 4, 6, 2, 3, 14); // the trigger guard
    },
    192,
  );
  // where the right hand closes on each (18t thingContact), and the two ways it is carried: brought out over the table, and
  // inside the coat (not seen)
  const grip = (p, n) => ({ pgripR: { p, n, kind: "pgrip", shape: "grip", wrap: 1.3 } });
  STAGE_ITEMS.keshgun.contacts = grip([4.5, 1, 3.5], [0, 1, 0]);
  STAGE_ITEMS.keshgunflat.contacts = grip([4.5, 3, 5], [0, 0, -1]);
  CARRY.aim = { at: [3.8, 15, 39], yaw: -PI / 2, hands: { R: "pgripR" } };
  CARRY.coat = { at: [1.5, 4.5, 36], yaw: -PI / 2, hands: { R: "pgripR" }, hidden: true };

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
    // and in the back: Kesh across from you, Imre at your right, Vash at your left. (`felt`: the hands over the edge of the
    // card table, as far off they are drawn by their pose alone and the touches of the scenes are not worked out)
    AT_B = {
      ks: [15.95, 6.7, "E", "sit+felt"],
      im: [16.3, 6.35, "S", "sit+felt"],
      vs: [16.3, 7.05, "N", "sit+felt"],
    };
  ARM_POSES.felt = [
    [-7.6, 3, 34],
    [-4.8, 8.5, 34.5],
    [7.6, 3, 34],
    [4.8, 8.5, 34.5],
  ];
  const castAt = (at, ids, chat) => ids.map(id => cast(id, ...at[id], chat)).join("\n");

  // ---- the back table in seat coordinates, the same numbers the game lays its cards by (js/18wh): for each of the three the
  // way from the table's middle out to them; `out` cells that way, `side` cells to their right, z above the deck
  const BK = ["ks", "im", "vs"],
    OUT = { ks: [-1, 0], im: [0, -1], vs: [0, 1] },
    seatAt = (id, out, side, z = 0.346) => {
      const [ux, uy] = OUT[id];
      return [BACKT[0] + ux * out + uy * side, BACKT[1] + uy * out - ux * side, z].map(v => +v.toFixed(3)).join(" ");
    },
    // where their hands lie between moves: at the edge, either side of their cards, clear of their markers. Kesh's left
    // lies further in, its wrist over the crown in its place (cardsSleeveAt)
    REST = {
      ks: { L: [0.165, -0.115, 0.357], R: [0.25, 0.07] },
      im: { L: [0.247, -0.085], R: [0.248, 0.082] },
      vs: { L: [0.24, -0.092], R: [0.243, 0.09] },
    },
    MOOD = { ks: "calm .7", im: "pleased .6", vs: "wary .6" },
    MIDDLE = `${BACKT.join(" ")} 0.36`,
    // a hand to a place on the table, the elbow held out so the forearm lies along the top and not through it
    reach = (id, h, place, over, opts = "flat", elbow = ".65 0 .05") =>
      `${id} touch ${h} ${seatAt(id, ...place)} ${opts} over ${over} elbow ${elbow}`,
    restHand = (id, h, over) => reach(id, h, REST[id][h], over),
    // how everyone sits as a back-room scene begins and as it ends: the same in all of them, so none jumps into another
    stance = () =>
      BK.map(id =>
        [`0     ${id} feel ${MOOD[id]} over .05`, `0     ${id} look at ${MIDDLE} over .05`]
          .concat(["L", "R"].map(h => `0     ${restHand(id, h, 0)}`))
          .join("\n"),
      ).join("\n"),
    // both hands to where they lie, from above the edge, never up through the top
    handsBack = (id, T) =>
      [
        ...["L", "R"].map(h => `${T.toFixed(2)}  ${reach(id, h, [REST[id][h][0], REST[id][h][1], 0.44], 0.4)}`),
        `${(T + 0.4).toFixed(2)}  ${id} feel ${MOOD[id]} over .8`,
        `${(T + 0.4).toFixed(2)}  ${id} look at ${MIDDLE} over .6`,
        ...["L", "R"].map(h => `${(T + 0.4).toFixed(2)}  ${restHand(id, h, 0.4)}`),
      ].join("\n"),
    // where somebody stands beside their chair (cells to their right of it: the side they come and go by), and the chair
    BESIDE = { ks: 0.23, im: 0.23, vs: -0.23 },
    spot = (id, side) => seatAt(id, 0.35, side).split(" ").slice(0, 2).join(" "),
    beside = id => spot(id, BESIDE[id]),
    // down beside the chair and across onto it, the hands low until they are there
    sitDown = (id, T) =>
      [
        `${T.toFixed(2)}  ${id} pose sit`,
        `${(T + 0.3).toFixed(2)}  ${id} slide to ${spot(id, 0)} over .45`,
        ...["L", "R"].map(h => `${(T + 0.65).toFixed(2)}  ${reach(id, h, [0.32, REST[id][h][1], 0.42], 0.3)}`),
        handsBack(id, T + 0.95),
      ].join("\n"),
    // and up: the hands off the table, across to beside the chair, then onto their feet
    getUp = (id, T) =>
      [
        ...["L", "R"].map(h => `${T.toFixed(2)}  ${reach(id, h, [0.32, REST[id][h][1], 0.42], 0.25)}`),
        `${(T + 0.2).toFixed(2)}  ${id} release both over .3`,
        `${(T + 0.2).toFixed(2)}  ${id} pose sit`,
        `${(T + 0.25).toFixed(2)}  ${id} slide to ${beside(id)} over .4`,
        `${(T + 0.6).toFixed(2)}  ${id} pose idle`,
      ].join("\n"),
    AWAY = { ks: "15.5 7.65 0.75", vs: "18.5 8.3 0.3" }; // over Kesh's shoulder to the door; past Vash's, the crates and kegs
  LIFE_CARDS.tbl = { BK, seatAt, REST, MIDDLE, AWAY, reach, restHand, stance, people: () => castAt(AT_B, BK) };
  LIFE_CARDS.looksAway = L => L.t >= 3.1 && L.t <= 5.6; // (backidle's own clock: the script below)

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

  // ---- you follow: Imre at the door, Kesh after, Vash last, who shuts it, and each to their chair. `from` is where Imre
  // starts (beside your seat, or seated at the table when you walked up to it)
  const walkTo = (name, from, pose, door) => {
    // Imre is at the door after their walk; all that follows is clocked from then
    const pts = [[from[0], from[1]], ...door.map(q => q.split(" ").map(Number)), [13.5, 7.5]],
      off = Math.max(0, 0.6 + far(pts) / 0.9 + 0.3 - 6.5),
      t = v => (v + off).toFixed(1),
      down = (id, at) => sitDown(id, +t(at));
    return `
scene ${name} "The back room"
${castAt(AT_C, ["ks", "vs", "hd"])}
${cast("im", from[0], from[1], from[2], pose)}
0     im look at you over .4
0.1   im pose idle
0.1   im lean straight over .3
0.3   say im "Bring your cells." for 1.6
0.6   im walk to ${door.concat("13.5 7.5").join(", ")}
4.0   ks pose sit+guard
4.15  ks slide to 10.84 7.34 over .45
4.6   ks pose idle
4.75  ks walk to 11.1 7.5, 12.3 7.4
${t(6.5)}   door 13 7 open
${t(6.5)}   sfx hatch vol .7
${t(7.0)}   im walk to 14.6 7.5
${t(8.4)}   say im "Watch your step. Kegs." for 2
${t(9.0)}   gate follow
${t(9.1)}   im walk to 15.4 6.2, ${beside("im")} speed .9
${t(9.1)}   ks walk to 13.5 7.45, 14.6 7.5, 15.7 7.02, ${beside("ks")} speed .9
${t(11.6)}  im face S over .3
${down("im", 11.85)}
${t(10.6)}  vs walk to 10.15 7.62, 10.8 7.66, 12.6 7.4, 13.5 7.45, 14.6 7.5 speed .9
${t(13.35)}  ks face E over .25
${down("ks", 13.6)}
${t(15.0)}  say ks "Sit. That one." for 2
${t(15.0)}  ks look at you over .4
${t(16.2)}  vs face W over .6
${t(16.4)}  ks look at ${MIDDLE} over .5
${t(16.6)}  gate in
${t(16.7)}  door 13 7 shut
${t(16.7)}  sfx hatch vol .8
${t(16.8)}  vs look at you over .3
${t(17.3)}  vs walk to 15.6 7.3, ${beside("vs")} speed .9
${t(19.15)}  vs face N over .3
${down("vs", 19.4)}
${t(21.0)}  sfx knock vol .5
${t(21.4)}  wait 0.1
`;
  };
  for (const seat in IMRE)
    addLifeScene(walkTo("walk_" + seat, [...IMRE[seat].at, IMRE[seat].face], "leanTable", IMRE[seat].door));
  addLifeScene(walkTo("walk_table", AT_C.im, "cross", []));

  // ---- the table in the back, between hands (and while you think): hands at the edge, a look at your own cards, at you, at
  // each other; once a round Kesh turns to the door and Vash to the kegs at the same moment (LIFE_CARDS.looksAway: the deck
  // is nobody's then)
  const own = id => seatAt(id, 0.205, 0, 0.38);
  addLifeScene(`
scene backidle "A quiet table"
${castAt(AT_B, BK, true)}
${stance()}
0.8   im glance at ${own("im")} for 1.2
1.6   vs look at you over .6
2.7   ks look at ${AWAY.ks} over .45
2.7   vs look at ${AWAY.vs} over .5
3.4   im look at you over .5
4.6   im look at ks over .4
5.6   ks look at ${MIDDLE} over .5
5.6   vs look at ${MIDDLE} over .6
6.0   im look at ${MIDDLE} over .4
6.2   ks glance at you for 1.4
6.4   vs glance at ${own("vs")} for 1.2
7.0   ${reach("im", "R", [0.248, 0.082, 0.362], 0.18)}
7.2   ${restHand("im", "R", 0.14)}
7.4   ${reach("im", "R", [0.248, 0.082, 0.362], 0.18)}
7.6   ${restHand("im", "R", 0.14)}
7.8   im look at vs over .4
8.0   ks glance at ${own("ks")} for 1.1
8.4   vs lean back .5 over .9
9.2   im look at you over .5
10.0  vs lean straight over .9
10.4  ks look at vs over .4
10.6  im look at ${MIDDLE} over .5
11.3  ks look at ${MIDDLE} over .4
12    wait 0.1
`);

  // ---- what stops the game
  const scene = (name, title, body) =>
    addLifeScene(`
scene ${name} "${title}"
${castAt(AT_B, BK)}
${stance()}
${body}
`);

  // the gun: out of their coat and over the table at you, Imre back with their hands up, Vash on their feet; they wait for you, and
  // when the man is in the door (gate man) he lets it down and puts it away
  scene(
    "bcgun",
    "Kesh's gun",
    `cast pg = item keshgun at 16.1 6.7 0.45 face E hidden
0     ks feel angry 1 over .2
0     ks look at you over .2
0     ks lean back .4 over .3
0.05  ks hold pg coat over .3
0.35  pg show
0.35  ks hold pg aim over .55
0.3   sfx knock vol .8
0.4   sfx knock vol .5
0.5   say ks "Hands where I see them." for 2
0.3   im feel afraid .8 over .4
0.3   im release both over .3
0.4   im lean back .9 over .45
0.45  im pose sit+hands
0.5   im look at you over .3
${getUp("vs", 0.3)}
1.2   vs face E over .4
1.2   vs look at you over .3
1.4   gate answer
1.5   wait 0.1
1.7   gate man
1.8   ks look at 18.0 6.7 0.7 over .6
5.6   say ks "...Yours. You should have said." for 2.8
6.0   ks hold pg coat over .7
6.4   ks look away over .6
6.6   ks feel calm .7 over .8
6.7   pg hide
6.75  ${restHand("ks", "R", 0.55)}
6.9   ks lean straight over .5
6.8   vs look free over .5
7.0   im feel pleased .6 over .8
7.0   im lean straight over .6
7.0   im pose sit+felt
${handsBack("im", 7.0)}
7.5   ks look at ${MIDDLE} over .5
7.2   vs face N over .4
${sitDown("vs", 7.6)}
9.5   wait 0.1`,
  );

  // you got up: Vash looks at Kesh, Kesh nods, and the door opens. And the same when the hands are over
  const door = (name, title, line, who2) =>
    scene(
      name,
      title,
      `0.1   vs look at ks over .4
0.9   ks react nod
0.9   ks look at you over .4
1.4   say ${who2} "${line}" for 2.6
${getUp("vs", 1.5)}
2.6   vs walk to 14.7 7.55
4.8   door 13 7 open
4.8   sfx hatch vol .8
5.2   vs face E over .4
6.6   vs walk to 14.75 7.0
9.6   vs face E over .4
10.0  vs pose cross
10.6  wait 0.1`,
    );
  door("bcout", "Up you get", "Door's there.", "ks");
  door("bcend", "Game's over", "Ha. Come back when you're rich.", "im");

  // Vash in front of the door with his arms crossed (the toll: content/quests/bar-cards.js); then aside, and opens it
  scene(
    "bcdoor",
    "Vash at the door",
    `0.1   vs look at ks over .4
0.7   ks react nod
0.9   ks look at you over .4
${getUp("vs", 0.9)}
1.9   vs walk to 14.45 7.5
3.3   vs face E over .4
3.4   vs look at you over .3
3.6   vs pose cross
4.2   gate toll
4.3   vs pose idle
4.5   vs walk to 14.6 6.6
5.6   vs face W over .4
5.8   door 13 7 open
5.8   sfx hatch vol .8
6.2   vs face S over .5
6.7   vs look at you over .4
7.0   wait 0.1`,
  );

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
    ...["bcgun", "bcout", "bcend", "bcdoor"].map(story),
  ]);
})();

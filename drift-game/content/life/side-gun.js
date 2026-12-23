// ===== A sidearm for the drive (content/quests/intro-gun.js), acted out: the pawn keeper behind the hatch in the pawn shop, the old pistol
// on the rack in the back room behind them, and the man by the west pillar with a warden's piece in their coat. Loops and the talk's parts, and the deals
// (js/18wb-deals.js) that play what you chose with your own hands. The things themselves are here too: in the world and in your hand =====
(() => {
  // ---- the things. In the world at 64 voxels a cell (3.5 cm each); in your hand at 300 (js/13s-hands.js) ----
  // the old pistol upright, seen side on, muzzle to the left: a long heavy slide, worn bright at its edges, a raked brown grip with a crack
  const oldGun = k => {
    k.box(0, 8, 0, 1, 5, 6, 14); // the slide
    k.box(1, 8, 0, 1, 7, 7, 13); // its worn top
    k.box(2, 3, 0, 1, 7, 7, 12); // where the lamp catches it
    k.box(0, 0, 0, 1, 5, 6, 15); // the muzzle
    k.box(3, 8, 0, 1, 4, 4, 15); // the frame
    k.box(3, 3, 0, 1, 2, 3, 14); // the trigger guard
    k.box(4, 5, 0, 1, 2, 2, 14);
    k.box(6, 8, 0, 1, 2, 3, 1); // the grip
    k.box(7, 9, 0, 1, 0, 1, 1);
    k.box(8, 8, 0, 1, 1, 2, 13); // the crack
  };
  Object.assign(STAGE_ITEMS, {
    oldgun: model(10, 2, 8, oldGun, 64),
    // on the hook it has its paper tag
    oldguntag: model(
      10,
      3,
      8,
      k => {
        oldGun(k);
        k.box(2, 2, 2, 2, 3, 5, 14); // a short string
        k.box(1, 2, 2, 2, 1, 2, 3); // and the little tag
      },
      64,
    ),
    // laid on its side on the ledge, the grip toward the room
    oldgunflat: model(
      10,
      8,
      2,
      k => oldGun({ box: (x0, x1, y0, y1, z0, z1, c) => k.box(x0, x1, 7 - z1, 7 - z0, y0, y1, c) }),
      64,
    ),
    // the small thing the keeper oils: a slide and its spring on a scrap of cloth
    gunoil: model(
      6,
      4,
      2,
      k => {
        k.box(0, 5, 0, 3, 0, 0, 1);
        k.box(1, 4, 1, 2, 1, 1, 13);
      },
      64,
    ),
    cells4: cellStack(4),
    // a warden's sidearm inside an open coat: the dark lining and the slim gun down it, its cyan line
    coatgun: model(
      7,
      2,
      11,
      k => {
        k.box(0, 6, 0, 0, 0, 10, 15);
        k.box(2, 3, 1, 1, 1, 8, 14); // the slide, muzzle down
        k.box(3, 3, 1, 1, 2, 7, 27);
        k.box(4, 5, 1, 1, 7, 8, 14); // the grip
      },
      64,
    ),
    // the same wrapped in a rag: the cloth, tied, the butt and the muzzle out of it
    wardrag: model(
      10,
      5,
      4,
      k => {
        k.bev(1, 8, 0, 4, 0, 3, 3, 1);
        k.box(3, 3, 0, 4, 0, 3, 2);
        k.box(6, 6, 0, 4, 0, 3, 2);
        k.box(0, 0, 1, 3, 1, 2, 14);
        k.box(0, 0, 2, 2, 2, 2, 27);
        k.box(9, 9, 1, 3, 1, 2, 15);
      },
      64,
    ),
  });
  // in your hand: barrel forward, grip down, and the grip in the middle of the box (that is where the hand takes it)
  HELD.oldgun = [
    [8, 76, 40],
    set => {
      set(1, 6, 36, 75, 24, 31, 14); // the slide
      set(2, 5, 36, 75, 32, 33, 13);
      set(2, 5, 74, 75, 26, 29, 15);
      for (let y = 38; y < 48; y += 3) set(1, 6, y, y, 25, 30, 15);
      set(1, 6, 38, 62, 20, 23, 15); // the frame
      set(3, 4, 46, 54, 14, 15, 14); // the guard
      set(3, 4, 54, 55, 14, 20, 14);
      for (let z = 6; z < 24; z++) set(1, 6, 34 - ((24 - z) >> 2), 43 - ((24 - z) >> 2), z, z, z % 4 ? 1 : 15);
      set(1, 6, 30, 33, 6, 9, 14);
      for (let z = 9; z < 20; z++) set(0, 0, 34 + (z % 3), 34 + (z % 3), z, z, 12); // the crack
    },
    [6, 8, 14],
  ];
  // the warden's, in its rag
  HELD.wardrag = [
    [14, 56, 30],
    set => {
      set(2, 11, 12, 46, 9, 20, 3);
      set(3, 10, 10, 48, 11, 18, 3);
      for (const y of [20, 34]) set(1, 12, y, y + 2, 8, 21, 2);
      set(5, 8, 47, 55, 13, 17, 14);
      set(5, 8, 47, 55, 18, 18, 27);
      set(5, 8, 4, 10, 8, 17, 15);
    },
    [7, 9, 10],
  ];
  HELD.cells4 = heldCells(4);
  // your hand takes a gun: down onto it where it lies on its side, up, turned once so you see it, and into your coat
  HANDS.takegun = {
    dur: 2.3,
    touch: 0.3,
    lies: true,
    R: [
      [0, "eye", [58, 46, -112], [-0.2, 0, 0], "open"],
      [0.12, "eye", [76, 32, -44], [-0.2, 0.15, 0], "open"],
      [0.25, "there", [-8, 5, 9], [-0.2, 0.05, -1.4], "open"],
      [0.3, "there", [0, 0, 0], [-0.2, 0, -1.4], "grab", "right"],
      [0.37, "there", [0, 0, 5], [-0.2, 0, -1.4], "grab", "right"],
      [0.52, "eye", [92, 14, -30], [-1.25, 0, 0], "grab", "right"],
      [0.68, "eye", [92, 12, -30], [-1.4, 0.1, 0.5], "grab", "right"],
      [0.8, "eye", [88, 18, -34], [-0.7, 0.3, 0], "grab", "right"],
      [0.93, "eye", [34, 8, -74], [-1.3, 0.5, 0], "grab", "right"],
      [1, "eye", [28, 20, -125], [-1.3, 0.5, 0], "open"],
    ],
  };
  // turned in both hands at the breast, to be looked over: under the face, not across it
  CARRY.over = { at: [0, 10, 34], yaw: 0, hands: { L: "sideL", R: "sideR" } };
  // inside a coat held open: against the chest, the other hand holding the flap aside
  CARRY.lapel = { at: [-1.5, 6, 34], yaw: 0, hands: { L: "sideL" } };
  // the open hand held out to be paid: well before the coat, at the chest
  CARRY.palm = { at: [6.5, 12, 38], yaw: -PI / 2, hands: { R: "under" } };
  // held up before the chest in both hands, well clear of the coat: here it is
  CARRY.show = { at: [0, 12, 35], yaw: 0, hands: { L: "sideL", R: "sideR" } };

  // ---- the pawn shop. The keeper stands behind the hatch, a little in from 4.55 2.6; the ledge is 0.43, the hook on the wire by their right hand ----
  const L = o => 'look "' + JSON.stringify({ belt: 14, coat: true, collar: "high", ...o }).replace(/"/g, "'") + '"',
    keeper = L({ skin: 13, hair: 12, style: "bald", suit: 11, dark: 15, acc: 22, beard: 12, bst: "full", build: 2 }),
    // where the old sidearm lies on the rack in the back room, the keeper's place before it, and the door they go through
    RACK = "9.72 2.35",
    BACK = "7.5 2.5",
    AT_RACK = "9.47 2.37",
    // where they stand, their hand on the small thing and their cloth, and where they look
    oiling = (t, over) => `
${t}  pk lean in .35 over ${over}
${t}  pk look at oil over ${over}
${t}  pk touch L oil top flat over ${over}
${t}  pk touch R 4.58 2.90 0.478 grip over ${over}`,
    cast = chat => `cast pk = ${keeper} at 4.55 2.70 face S name "Pawn keeper" voice old pose work${chat}
cast oil = item gunoil at 4.64 2.93 0.452 face S
`;
  // every line of a stretch of script, its time put off by dt
  const later = (dt, src) => src.replace(/^\d+(\.\d+)?/gm, n => (+n + dt).toFixed(2));
  // they oil a slide on the ledge and do not look up till you stand there
  const rub = (t0, n) =>
    Array.from(
      { length: n },
      (_, i) => `${(t0 + i * 0.7).toFixed(1)}  pk touch R ${i & 1 ? "4.58" : "4.61"} 2.90 0.478 grip over .5`,
    ).join("\n");
  // the round: oil at the hatch, wipe it down, to the shelf, sit down at the console with their back to the room for twelve seconds, and
  // back. LOOP_END is where it ends; js/18we-brawl.js keeps them at the hatch while you stand there (before LEAVE)
  const loop = `
0     pk feel tired .6${oiling(0, 0.01)}
${rub(1, 7)}
4     say pk "Boots. Tools. Regrets. Nothing for free." for 2.4
7.4   pk release R over .5
8.2   pk glance at 3.5 5.5 0.7 for 1.2
${rub(9.8, 3)}
12.0  pk release both over .5
12.2  pk lean straight over .5
12.6  pk touch L 4.44 2.93 0.445 flat over .5
13.3  pk touch L 4.68 2.93 0.445 flat over .6
14.0  pk touch L 4.44 2.93 0.445 flat over .6
14.7  pk touch L 4.66 2.93 0.445 flat over .6
15.5  pk release L over .4
16.0  pk pose idle
16.0  pk walk to 5.45 2.0, 5.55 1.58 face N speed .7
18.2  pk touch R 5.48 1.34 0.5 grip over .6
19.4  pk touch R 5.70 1.34 0.5 grip over .6
20.6  pk release R over .5
21.0  pk walk to 4.6 1.6, 3.5 1.65 face N speed .9
24.0  pk pose sit over .9
36.2  pk pose idle
37.2  pk walk to 3.8 2.65, 4.55 2.70 face S speed .8
39.8  pk pose work${oiling(40.2, 0.8)}
41.4  wait 0.1`;
  const parts = `
15.1  part hello
15.1  pk look free over .5
15.1  pk lean straight over .9
15.2  pk release R over .5
16.4  pk look at ${BACK} 0.6 over .45
17.8  pk look free over .45
19.6  pk touch L 4.66 2.93 0.445 flat over .5
21.0  pk react nod
22.2  part pre
22.2  pk look free over .4
22.2  pk lean straight over .9
22.3  pk release R over .5
24.0  pk react shrug
25.4  part r0
25.4  pk look at ${BACK} 0.6 over .4
26.6  pk look free over .4
28.0  pk react shake
29.6  pk glance at ${BACK} 0.6 for 1
31.0  part r1
31.0  pk look free over .3
31.9  pk react shake
32.8  pk look at oil over .5
33.0  pk touch R 4.61 2.90 0.478 grip over .5
33.7  pk touch R 4.58 2.90 0.478 grip over .5
34.4  pk touch R 4.61 2.90 0.478 grip over .5
35.4  part say
35.4  pk look free over .3
35.4  pk release R over .4
35.5  pk touch L 4.52 2.93 0.445 flat over .5
36.0  pk lean in .7 over .5
38.4  pk react shake
39.8  part
39.9  wait 0.05`;
  addLifeScene(`
scene pawnIn "Behind the hatch"
${cast(" chat well-pawn")}${loop}
${later(26.5, parts)}
`);
  // the old sidearm on the rack in the back room, with its paper tag
  addLifeScene(`
scene pawnRack "The rack in the back room"
cast pg = item oldguntag at ${RACK} 0.44 face W
0     wait 5
`);
  // you pulled something off its string on your side: they come round through the flap to look, and go back
  addLifeScene(`
scene pawnLook "Round to look"
${cast(" chat well-pawn")}0     pk feel wary .8
0     pk release both over .4
0.2   pk pose idle
0.3   say pk "...What was that." for 2.0
1.0   pk walk to 6.3 2.55, 6.55 3.35, 3.9 3.45 face W speed .9
6.6   pk look at 3.1 3.6 0.05 over .6
7.2   pk pose crouch
9.0   say pk "Strings. Everything comes off its string." for 2.6
11.8  pk pose idle
12.6  pk walk to 6.55 3.35, 6.3 2.66, 4.55 2.70 face S speed .9
18.0  pk look free over .5
18.2  pk pose work${oiling(18.4, 0.8)}
19.6  wait 0.1
`);
  // beaten: down on one knee, where the fight left them (js/18we-brawl.js sets the place)
  addLifeScene(`
scene pawnKnee "Down on one knee"
${cast("").replace("4.55 2.70", "6.0 2.2")}0     pk feel hurt .9
0     pk pose crouch over .5
0.6   pk react wince
1.2   say pk "Enough. ...Enough." for 2.0
3.6   say pk "Take it. Take it and go." for 2.6
6.6   wait 0.1
`);
  // after it is sold: at the hatch
  addLifeScene(`
scene pawnSold "Behind the hatch, the rack lighter"
${cast(" chat well-pawn")}0     pk feel tired .6${oiling(0, 0.01)}
${rub(1, 7)}
4     say pk "Boots. Tools. Regrets. Nothing for free." for 2.4
7.4   pk release R over .5
8.2   pk glance at 3.5 5.5 0.7 for 1.2
${rub(9.8, 6)}
14.2  pk touch R 4.58 2.90 0.478 grip over .5
15    wait 0.1
15.1  part sold
15.1  pk look free over .4
15.1  pk lean straight over .7
15.2  pk release R over .5
16.4  pk react nod
18.0  pk glance at ${BACK} 0.6 for 1.1
20.5  part
20.6  wait 0.05
`);
  // ---- what you paid for: they count, take it down and lay it before you ----
  const stacks = (n, laid = "2.93") => `cast ca = item cells${n} at 4.39 2.95 0.44 face S hidden
cast cb = item cells${n} at 4.52 2.95 0.44 face S hidden
cast pg = item oldguntag at ${RACK} 0.44 face W
cast pg2 = item oldgun at ${RACK} 0.44 face W hidden
cast pgf = item oldgunflat at 4.47 ${laid} 0.44 face S hidden`;
  // to the back room, the gun off the rack without its tag, and back to their place at the hatch with it
  const FETCH = 10.6; // how long that takes
  const fetch = t =>
    later(
      t,
      `
0.00  focus pk for 10.4 slow 1 zoom .1
0.00  pk walk to 6.3 2.5, ${BACK}, ${AT_RACK} face E speed 1.2
1.80  door 7 2 open over .6
4.30  pk take pg front over 1.2
5.55  pg hide
5.55  pg2 show
5.55  pk hold pg2 front
5.90  pk walk to ${BACK}, 6.3 2.66, 4.50 2.70 face S speed 1.2
9.80  door 7 2 shut over .6
10.50 door 7 2 auto`,
    );
  // they take the cells: drawn to them with a finger, counted, swept under the ledge
  const count = t => `
${t.toFixed(2)}  pk look at ca over .3
${(t + 0.2).toFixed(2)}  pk push ca to 4.42 2.90 0.44 over .5
${(t + 1.4).toFixed(2)}  pk push cb to 4.54 2.90 0.44 left over .5
${(t + 1.6).toFixed(2)}  pk react nod
${(t + 2.6).toFixed(2)}  pk react nod
${(t + 2.8).toFixed(2)}  pk touch R ca top flat over .25
${(t + 3.1).toFixed(2)}  pk put ca at 4.45 2.84 0.30 over .5
${(t + 3.5).toFixed(2)}  pk touch L cb top flat over .25
${(t + 3.8).toFixed(2)}  pk put cb at 4.55 2.84 0.30 over .5
${(t + 3.65).toFixed(2)}  ca hide
${(t + 4.35).toFixed(2)}  cb hide`;
  addLifeScene(`
scene pawnbuy "Ten cells for the old sidearm"
${cast("")}${stacks("")}
0     pk feel tired .6${oiling(0, 0.01)}
0.10  pk release R over .4
0.10  pk look at you over .4
0.20  say pk "Count them where I can see them." for 2.3
0.40  pk touch L 4.68 2.93 0.445 flat over .5
1.30  pk touch L 4.68 2.93 0.475 flat over .16
1.50  pk touch L 4.68 2.93 0.445 flat over .12
1.80  pk touch L 4.68 2.93 0.475 flat over .16
2.00  pk touch L 4.68 2.93 0.445 flat over .12
2.50  gate give-ca-cb
2.51  ca show
2.51  cb show
2.70  pk release L over .4
${count(3.0)}
7.60  pk release both over .4
7.60  pk lean straight over .6${fetch(8.0)}${later(
    FETCH - 2.1,
    `
10.40 pk hold pg2 over over .8
10.50 pk look at pg2 over .4
11.90 pk hold pg2 front over .8
13.10 pk lean in .35 over .6
13.20 pk put pg2 at 4.47 2.92 0.44 face S over 1.2
14.07 pg2 hide
14.07 pgf show
14.10 pk touch R 4.47 2.90 0.475 flat over .25
14.50 pk look at you over .6
14.60 say pk "Mind the kick. It's older than the hull it hung in." for 3.4
18.00 pk release R over .6
18.70 gate grab
18.71 pgf hide
19.60 pk react nod${oiling(20.6, 0.8)}
21.80 wait 0.1`,
  )}
`);
  // for nothing (another thread's blackmail, `pawnGive`): they fetch it, say nothing, lay it down and push it across
  addLifeScene(`
scene pawngive "For nothing"
${cast("")}${stacks("")}
0     pk feel angry .5${oiling(0, 0.01)}
0.10  pk release both over .4
0.10  pk look at you over .4
0.10  pk lean straight over .6${fetch(0.7)}${later(
    FETCH - 1.6,
    `
3.00  pk look at you over .6
4.20  pk lean in .35 over .6
4.30  pk put pg2 at 4.47 2.88 0.44 face S over 1.2
5.45  pg2 hide
5.45  pgf show
5.50  pk touch R 4.47 2.84 0.475 flat over .25
5.90  pk put pgf at 4.47 2.93 0.44 face S over .5
5.90  pk touch R 4.47 2.89 0.475 flat over .5
6.80  pk release R over .6
7.60  gate grab
7.61  pgf hide
8.40  pk look away over .6${oiling(9.4, 0.8)}
10.60 wait 0.1`,
  )}
`);
  addLifeScene(`
scene pawnhag "Eight cells, and the look"
${cast("")}${stacks(4, "2.86")}
0     pk feel tired .6${oiling(0, 0.01)}
0.10  pk release both over .4
0.10  pk look at you over .4
0.10  pk lean straight over .6${fetch(0.7)}${later(
    FETCH - 1.6,
    `
4.20  pk hold pg2 over over .7
4.30  pk look at pg2 over .4
5.20  pk touch L pg2 front flat over .4
5.90  pk react nod
6.80  pk look at you over 1.0
8.40  pk react sigh
9.30  say pk "...Eight. And stop looking at me like that." for 3.0
12.40 pk hold pg2 under over .9
12.90 pk lean in .35 over .5
13.10 pk touch L 4.68 2.93 0.445 flat over .5
14.00 gate give-ca-cb
14.01 ca show
14.01 cb show
14.20 pk release L over .3
14.40 pk look at ca over .3
14.60 pk touch L ca top flat over .35
15.05 pk put ca at 4.45 2.84 0.30 over .45
15.50 pk touch L cb top flat over .3
15.45 ca hide
15.90 pk put cb at 4.55 2.84 0.30 over .45
16.30 cb hide
16.40 pk release L over .3
16.50 pk hold pg2 front over .5
17.10 pk put pg2 at 4.50 2.86 0.44 face S over .7
17.60 pg2 hide
17.60 pgf show
17.75 pk touch R 4.47 2.84 0.475 flat over .15
17.95 pk put pgf at 4.47 2.93 0.44 face S over .3
17.95 pk touch R 4.47 2.89 0.475 flat over .25
17.90 pk look at you over .4
18.90 pk release R over .4
19.20 gate grab
19.21 pgf hide
19.90 pk react shake${oiling(20.9, 0.8)}
22.10 wait 0.1`,
  )}
`);
  // what became of the old sidearm and of the keeper decides who is there (js/18we-brawl.js keeps the fight's story)
  const out = () => questOf("gun").out,
    sold = () => ["buy", "haggle", "blackmail"].includes(out()),
    beaten = () => out() === "beat" || PAWN.won;
  // (`held`: behind the cage they never stop for someone standing at the hatch)
  addLife("shop-pawn", [
    { scene: "pawnIn", always: true, loop: true, held: true, when: () => !sold() && !beaten() },
    { scene: "pawnSold", always: true, loop: true, when: sold },
    { scene: "pawnRack", always: true, loop: true, when: () => !sold() && !["backroom", "beat"].includes(out()) },
    { scene: "pawnLook", event: "pawnLook" },
    { scene: "pawnKnee", event: "pawnKnee", story: true },
    { scene: "pawnbuy", event: "pawnbuy", story: true, acted: true, held: true },
    { scene: "pawnhag", event: "pawnhag", story: true, acted: true, held: true },
    { scene: "pawngive", event: "pawngive", story: true, acted: true, held: true },
  ]);

  // ---- the man by the west pillar, against the terrace's face, facing the plaza ----
  const seller = L({ skin: 12, hair: 13, style: "short", suit: 6, dark: 14, acc: 10, brow: "thin", hood: 6 }),
    fence = (at, extra) => `cast fn = ${seller} at ${at} face E name "Runner" voice low pose cross${extra}
cast cg = item coatgun at 9.70 6.22 0.44 face E hidden
`,
    PAST = "14 7.6 0.6"; // over your shoulder
  addLifeScene(`
scene fence "A man who sells off the books"
${fence("9.4 6.2", " chat well-fence")}0     fn feel wary .7
2     fn look at ${PAST} over .5
5     say fn "...Psst." for 1.2
7     fn glance at 11 3.5 0.6 for 1.4
9.5   fn look free over .5
12    wait 0.1
12.1  part hello
12.1  fn look at ${PAST} over .4
13.6  fn glance at 11 3.5 0.6 for 1
14.9  fn look free over .4
15.6  part whose then shut
15.6  fn walk to 9.60 6.26 face 10.5 6.8 speed .5
15.6  fn look free over .4
16.3  fn pose idle
16.5  fn touch L fn.chest flat over .4
16.95 cg show
16.95 fn hold cg lapel over .4
17.9  fn look at cg over .3
18.8  fn look free over .4
21.6  part shut
21.6  fn touch L fn.chest flat over .25
21.9  cg hide
21.9  fn release L over .3
22.1  fn pose cross
22.3  fn walk to 9.4 6.2 face E speed .6
23.1  part r1
23.1  fn look free over .3
23.4  fn react shrug
24.8  fn look at ${PAST} over .5
26.0  part say
26.0  fn look free over .3
26.2  fn react shake
27.6  part
27.7  wait 0.05
`);
  // a warden pair come round from the bar front, walk down the plaza's west side past you, one head turns, and on
  const warden = L({ skin: 4, hair: 0, style: "buzz", suit: 8, dark: 0, acc: 12, build: 2, hood: 8 }),
    warden2 = L({ skin: 12, hair: 15, style: "short", suit: 8, dark: 0, acc: 12, build: 2, hood: 8 });
  addLifeScene(`
scene wardenpass "A warden pair crosses the plaza"
cast wa = ${warden} at 15.9 2.7 face W name "Warden" voice deep hidden
cast wb = ${warden2} at 15.9 2.7 face W name "Warden" voice mid hidden
0     wa show
0     wa walk to 15.4 3.55, 12.6 3.55, 11.1 4.3, 11.0 5.4, 11.0 9.4, 12.0 11.6, 13.0 13.6 speed 1.25
0.6   wb show
0.6   wb walk to 15.4 3.55, 12.6 3.55, 11.6 3.95, 11.45 5.4, 11.5 9.4, 12.6 11.4, 13.6 13.4 speed 1.25
4.6   focus wa for 2.8 slow 1 zoom .05
5.4   wa look at 9.6 6.2 0.6 over .5
7.6   wa look free over .5
15.5  wa hide
16.5  wb hide
17    wait 0.1
`);
  addLifeScene(`
scene fencedeal "A warden's sidearm, off the books"
${fence("9.60 6.26", "")}cast c4 = item cells4 at 9.80 6.36 0.44 face E hidden
cast rag = item wardrag at 9.8 6.3 0.4 face E hidden
0     fn feel wary .8
0     fn pose idle
0     fn face 10.5 6.8 over .01
0     cg show
0     fn hold cg lapel over .01
0.30  fn look at 11.5 4 0.7 over .3
0.60  fn touch L fn.chest flat over .25
0.90  cg hide
0.90  fn release L over .35
1.20  fn pose cross
1.30  fn walk to 9.55 6.20 face 10.5 3.0 speed .4
1.90  fn look at 10.0 3.0 0.9 over .6
5.60  fn glance at 11.1 5.2 0.7 for 1
8.20  fn look at 11.2 10 0.6 over .7
8.60  focus fn for 1.6 slow 1 zoom 0
9.20  fn walk to 9.60 6.26 face 10.1 6.7 speed .4
9.20  fn pose idle
9.60  fn look at 10.05 6.7 0.68 over .4
9.80  fn hold c4 palm over .6
10.60 gate give-c4
10.61 c4 show
11.10 fn hold c4 cloak over .7
11.90 fn hold rag cloak
11.95 fn look free over .4
12.00 rag show
12.00 fn hold rag show over .9
13.20 gate grab
13.21 rag hide
13.70 fn release both over .4
14.00 say fn "Gone. The plaza was empty." for 2.0
14.20 fn walk to 10.0 5.2, 10.3 3.8, 12 3.55, 15.5 3.55, 15.9 2.7 speed 1.3
14.30 fn look free over .4
20.60 fn hide
20.70 wait 0.1
`);
  // they are only there till they have sold it
  // two wardens by the pawn counter once you have beaten its keeper: they watch you go by
  addLifeScene(`
scene pawnWatch "Wardens watching"
cast wa = ${warden} at 12.4 5.6 face W name "Warden" voice deep pose cross chat well-watch
cast wb = ${warden2} at 12.7 6.3 face W name "Warden" voice mid pose idle chat well-watch
0     wa look at you over .6
0.4   wb look at you over .8
3     say wa "That's the one from the pawn." for 2.4
8     say wb "Not today. But we have the face." for 2.6
14    wait 0.1
`);
  addLife("well", [
    { scene: "pawnWatch", always: true, loop: true, when: () => questOf("gun").out === "beat" },
    { scene: "fence", near: [9.4, 6.2, 13], loop: true, when: () => questOf("gun").out !== "stolen" },
    { scene: "fencedeal", event: "fencedeal", story: true, acted: true },
    { scene: "wardenpass", event: "wardenpass", story: true, acted: true },
  ]);
})();

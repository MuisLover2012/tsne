// ===== Two bowls short, acted out (the side job in content/quests/intro-side.js; the deals: js/18wb-deals.js): the dead cell on Tamsa's
// counter, Pim with his two cells held out or running off with the bowl, the cells paid, the full bowl you lift and drink. Tamsa's and
// Pim's looped scenes (content/life/well.js, well-talk.js) share their cast through BOWLS, so a deal starts as they stand. =====
(() => {
  if (typeof addDeal !== "function") return;
  const B = globalThis.BOWLS;
  // the deals' people, as the looped scenes cast them but with no talk of their own (you are in the middle of one with them)
  const mute = src => src.replace(/ chat [\w-]+/g, ""),
    PIM = mute(B.pim),
    NOODLE = mute(B.noodle);
  // ---- the things: a dented steel bowl (empty, and full of broth and noodles), a drained cell, Pim's two, Tamsa's pot and ladle ----
  // (world models at 128 voxels to a cell, the same things in your hand at 300, the same size)
  const bowl = full =>
    model(
      12,
      12,
      5,
      k => {
        for (let z = 0; z < 5; z++)
          for (let y = 0; y < 12; y++)
            for (let x = 0; x < 12; x++) {
              const r = Math.hypot(x - 5.5, y - 5.5),
                out = z ? 4.6 + z * 0.35 : 4;
              if (r > out) continue;
              if (z === 0 || r > out - 1.3) k.box(x, x, y, y, z, z, z === 4 ? 12 : (x + y * 2 + z) % 9 ? 13 : 14);
              else if (full && z < 4) k.box(x, x, y, y, z, z, z === 3 && (x * 3 + y) % 5 < 2 ? 12 : 4);
            }
        k.box(9, 11, 7, 8, 3, 4, 255); // the dent in the rim
        k.box(8, 8, 7, 8, 3, 3, 14);
      },
      128,
    );
  // a cell with its plates gone dark: the same slab as a live one, no light in it
  STAGE_ITEMS.deadcell = model(
    8,
    5,
    3,
    k => {
      k.box(0, 7, 0, 4, 0, 0, 15);
      k.bev(0, 7, 0, 4, 1, 2, 14, 1);
      for (const y of [0, 4]) k.box(1, 6, y, y, 1, 1, 15);
      k.box(3, 3, 0, 4, 0, 2, 15);
    },
    107,
  );
  // Pim's two: small, scratched, the light on each nearly gone
  STAGE_ITEMS.pimcells = model(
    8,
    4,
    2,
    k => {
      for (const x of [0, 4]) {
        k.box(x, x + 3, 0, 3, 0, 1, 13);
        k.box(x + 1, x + 2, 0, 0, 0, 1, 20);
        k.box(x + (x ? 2 : 1), x + (x ? 2 : 1), 1, 2, 1, 1, 14); // scratches
      }
      k.box(3, 4, 0, 3, 1, 1, 15); // the seam between the two
    },
    128,
  );
  STAGE_ITEMS.bowl = bowl(false);
  STAGE_ITEMS.bowlfull = bowl(true);
  STAGE_ITEMS.noodlepot = model(
    12,
    12,
    6,
    k => {
      for (let y = 0; y < 12; y++)
        for (let x = 0; x < 12; x++) {
          const r = Math.hypot(x - 5.5, y - 5.5);
          if (r > 6) continue;
          k.box(x, x, y, y, 0, 0, 15);
          if (r > 4.5) k.box(x, x, y, y, 1, 5, x % 5 === 0 ? 13 : 14);
          else k.box(x, x, y, y, 1, 2, 3);
          if (r > 4.5) k.box(x, x, y, y, 5, 5, 13);
        }
    },
    128,
  );
  STAGE_ITEMS.ladle = model(
    4,
    4,
    12,
    k => {
      k.box(0, 3, 0, 3, 0, 1, 13);
      k.box(1, 2, 1, 2, 1, 1, 255);
      k.box(1, 2, 1, 2, 2, 11, 14);
    },
    128,
  );
  HELD.pimcells = [
    [19, 9, 5],
    set => {
      for (const x of [0, 10]) {
        set(x, x + 8, 0, 8, 0, 4, 13);
        set(x + 2, x + 6, 0, 0, 1, 3, 20);
        set(x + 3, x + 3, 2, 6, 4, 4, 14);
      }
      set(9, 9, 0, 8, 0, 3, 15);
    },
  ];
  // the full bowl between your hands. The box is wider on its right: the thing rides on your right hand, and so sits left of it
  HELD.bowlfull = [
    [32, 22, 11],
    set => {
      for (let z = 0; z < 11; z++)
        for (let y = 0; y < 22; y++)
          for (let x = 0; x < 22; x++) {
            const r = Math.hypot(x - 10.5, y - 10.5),
              out = z < 2 ? 7.4 : 7.6 + z * 0.34;
            if (r > out || (z > 7 && x > 17 && y > 13 && y < 17)) continue;
            if (z < 2 || r > out - 1.8) set(x, x, y, y, z, z, z === 10 ? 12 : (x + y * 2 + z) % 11 ? 13 : 14);
            else if (z < 9) set(x, x, y, y, z, z, z === 8 && (x * 3 + y) % 7 < 3 ? 4 : 3);
          }
    },
  ];
  TAKE_WORDS.pimcells = "the cells";
  // ways of carrying: on the lap, hugged in, in a closed fist at the chest, up between two fingers
  CARRY.lap = { at: [-0.3, 5.6, 29.6], yaw: 0, hands: { L: "underL" } };
  CARRY.hugged = { at: [-0.3, 5.4, 34], yaw: 0, hands: { L: "underL" } };
  CARRY.fist = { at: [1.2, 5, 36], yaw: 0, hands: { R: "under" }, hidden: true };
  CARRY.cupped = { at: [0, 8.6, 33], yaw: 0, hands: { L: "sideL", R: "sideR" } };
  CARRY.tucked = { at: [6, 4.6, 31.5], yaw: -PI / 2, hands: { R: "under" } };
  CARRY.twofingers = { at: [5, 11, 41], yaw: 0, hands: { R: "under" } };
  // you lift the bowl in both hands, drink, and set it down
  HANDS.eat = {
    dur: 3.6,
    touch: 0.2,
    R: [
      [0, "eye", [58, 46, -112], [-0.2, 0, 0], "open"],
      [0.16, "there", [0, 14, 2], [-0.1, -0.4, 0], "cup"],
      [0.2, "there", [0, 11, 0], [-0.1, -0.5, 0], "cup", "right"],
      [0.42, "eye", [66, 17, -20], [-0.2, -0.5, 0], "cup", "right"],
      [0.56, "eye", [54, 16, -10], [0.45, -0.5, 0], "cup", "right"], // the sip
      [0.68, "eye", [53, 16, -8], [0.65, -0.5, 0], "cup", "right"],
      [0.82, "there", [0, 11, 0], [-0.1, -0.5, 0], "cup", "right"],
      [0.84, "there", [0, 13, 1], [-0.1, -0.4, 0], "cup"],
      [1, "eye", [58, 46, -112], [-0.2, 0, 0], "open"],
    ],
    L: [
      [0, "eye", [58, -46, -112], [0.2, 0, 0], "open"],
      [0.16, "there", [0, -10, 2], [-0.1, 0.4, 0], "cup"],
      [0.2, "there", [0, -6, 0], [-0.1, 0.5, 0], "cup"],
      [0.42, "eye", [66, -6, -20], [-0.2, 0.5, 0], "cup"],
      [0.56, "eye", [54, -6, -10], [0.45, 0.5, 0], "cup"],
      [0.68, "eye", [53, -6, -8], [0.65, 0.5, 0], "cup"],
      [0.82, "there", [0, -6, 0], [-0.1, 0.5, 0], "cup"],
      [0.84, "there", [0, -9, 1], [-0.1, 0.4, 0], "cup"],
      [1, "eye", [58, -46, -112], [0.2, 0, 0], "open"],
    ],
  };
  // steam off a full bowl and off the pot: wherever one is to be seen in a scene near you
  const STEAMS = { bowlfull: { up: 0.035, rate: 16 }, noodlepot: { up: 0.055, rate: 18 } };
  // (its own kind: paler and a little thicker than a cigarette's wisp, or it is lost against the lit counter)
  fxBake("noodlesteam", {
    draw: "smoke",
    ramp: [
      [0, 224, 230, 236, 0],
      [0.1, 224, 230, 236, 0.6],
      [0.5, 196, 204, 214, 0.3],
      [1, 170, 180, 192, 0],
    ],
    s0: 0.009,
    s1: 0.085,
    drag: 0,
    g: 0,
    soft: 0.2,
  });
  on("tick", ({ dt }) => {
    if (LEVEL.id !== "well") return;
    for (const L of LIFE.list) {
      if (L.hidden || Math.hypot(L.at[0] - P.x, L.at[1] - P.y) > 9) continue;
      for (const id of L.sc.order) {
        const a = L.sc.actors[id],
          S = a.item && STEAMS[a.name];
        if (!S) continue;
        const q = actorAt(L.sc, id, L.t);
        if (!q.vis) continue;
        const st = (L.steam = L.steam || {})[id] || (L.steam[id] = {});
        fxJet(st, "noodlesteam", [q.x, q.y, q.z + S.up], [0, 0, 1], [0, 0, 0], dt, {
          rate: S.rate,
          speed: 0.1,
          spread: 0.25,
          life: 1.1,
          size: 1.35,
        });
      }
    }
  });
  // ---- what stays behind: the dead cell where she set it down, the empty bowl you drank from. Saved ----
  const BOWL = { cell: false, ate: false, kept: false },
    put = (name, on) => {
      const L = lifeOf(name);
      if (L) L.hidden = !on;
    };
  Object.assign(B, { state: BOWL });
  saveable(
    "bowls",
    () => ({ ...BOWL }),
    d => Object.assign(BOWL, { cell: false, ate: false, kept: false }, d),
  );
  on("newgame", () => Object.assign(BOWL, { cell: false, ate: false, kept: false }));
  on("bowlcell", () => ((BOWL.cell = true), put("bowlcell", true)));
  addLifeScene(`
scene bowlcell "A drained cell on the noodle counter"
cast dc = item deadcell at 11.43 15.11 0.469
0 wait 1
`);
  addLifeScene(`
scene bowlate "Your empty bowl on the noodle counter"
cast eb = item bowl at 11.51 15.14 0.469
0 wait 1
`);
  // Pim after you paid for him: on the end stool with a full bowl, both hands round it. She fed him anyway; nobody says so
  addLifeScene(`
scene pimfed "Pim fed, at the noodle counter"
cast pm = ${B.pim.match(/look ".*?"/)[0]} at 12.2 14.72 face N name "Pim" voice high pose perch up .08 chat q-pim
cast fb = item bowlfull at 12.2 14.6 0.3
0     pm hold fb cupped
0     pm feel calm .6
0     pm look at fb over .01
3     pm lean in .5 over 1
4.6   pm lean straight over 1.2
7     pm look at 11.5 15.5 0.6 over .5
8.6   pm look at fb over .7
11    wait 0.1
`);
  // ---- "Give me two cells": his hand opens with all he has, face turned away, and it is yours to take or leave (gate `choose`) ----
  addLifeScene(`
scene pimgive "All Pim has"${PIM}
cast pc = item pimcells at 9.2 9.1 0.2 hidden
0     pm look at you over .4
0.2   say pm "I haven't got two!" for 1.4
0.2   pm pose floorhalf
0.2   pm feel afraid .6 over .3
1.3   pm pose floor
1.9   say pm "Mam's on the cranks fourteen hours and water's a cell a litre." for 4.2
2.0   pm look at 9.6 9.3 0.0 over .5
2.0   pm feel sad .8 over .8
6.4   say pm "...Fine. Here. That's all of it." for 2.4
6.5   pc show
6.5   pm hold pc cloak
7.2   pm hold pc offer over 1.2
7.6   pm look at 9.3 8.0 0.2 over .8
9.0   gate choose for 40
9.1   pm hold pc cloak over .7
9.1   pm release R over 1
9.9   pc hide
10.0  pm look down over .6
10.0  pm feel tired .6 over .8
11    wait 0.1
`);
  addLifeScene(`
scene pimtook "You took Pim's cells"${PIM}
cast pc = item pimcells at 9.2 9.1 0.2 hidden
0     pm feel sad .8 over .01
0     pm look at 9.3 8.0 0.2 over .01
0     pm hold pc offer
0     pc hide
1.2   pm touch R 9.33 9.13 0.19 palm up fist over .5
1.9   say pm "Hope the noodles are warm, then." for 2.4
2.4   pm look down over .8
4.0   pm touch R 9.215 9.1 0.375 fist over .8
4.8   pm lean in .9 over .6
5.6   pm release R over .9
6.6   pm lean straight over .8
6.8   pm feel tired .6 over .8
8     wait 0.1
`);
  addLifeScene(`
scene pimkept "You let Pim keep them"${PIM}
cast pc = item pimcells at 9.2 9.1 0.2 hidden
0     pm feel sad .8 over .01
0     pm look at 9.3 8.0 0.2 over .01
0     pm hold pc offer
1.4   pm hold pc fist over .25
1.6   pm look at you over .5
2.0   say pm "...What? Why? ...All right." for 2.8
2.2   pm feel curious .7 over .4
4.4   pm feel calm .5 over .8
5.0   pm release R over .8
5.0   pm hold pc cloak over .5
5.4   pm look down over .8
7     wait 0.1
`);
  // ---- "Run. She's coming.": up with the bowl under his arm, out past the stalls and up the stair; "Pim!" from the counter ----
  addLifeScene(`
scene pimrun "Pim runs"${PIM}${NOODLE}
0     pm look at 11.5 15.5 0.6 over .3
0     pm feel afraid 1 over .3
0.5   pm hold eb tucked over .5
1.0   say pm "The Oath keep you, runner!" for 1.8
1.0   pm look at you over .3
1.3   pm pose floorhalf
1.5   pm pose floorup
1.7   pm pose idle
1.9   pm release L over .3
1.9   pm lean in 1 over .4
2.0   focus pm for 3 slow 1 zoom 2.8
2.0   pm walk to 10.4 9.9, 13 10.4, 14.8 10.2, 15.2 11, 15.3 15.5, 15.3 17.2, 15.4 23.5 speed 1.7
2.2   pm look free over .4
2.6   ck look at pm over .3
3.0   say ck "Pim!" for 1.2
3.1   ck react startle
7.0   ck look free over 1
${B.stir(0, 14.4)}
14.4  pm hide
14.4  eb hide
14.5  wait 0.1
`);
  // ---- "I'll pay his two.": your two cells on the counter (gate `give-cells`), a look at them, at you, and they are gone ----
  addLifeScene(`
scene bowlpay "Two cells for Pim's bowls"${NOODLE}
cast cells = item cells2 at 11.47 15.12 0.469 hidden
0     ck look free over .3
0.3   gate give-cells
0.31  cells show
0.5   ck look at cells over .4
1.7   ck look free over .5
2.4   say ck "...You're paying for him? Cells are cells." for 3
3.6   ck look at cells over .3
4.0   ck push cells to 11.45 15.36 0.469 left over .9
5.3   cells hide
5.4   sfx tink vol .6 at 11.45 15.3
5.7   say ck "Don't make a habit of it, they'll queue." for 2.8
5.8   ck look free over .5
${B.stir(0.3, 8.3)}
9     wait 0.1
`);
  // ---- Pim's two on the counter: a bowl ladled full and pushed across (gate `eat`); Pim has turned his head to watch you ----
  const bowled = `
cast cells = item cells2 at 11.47 15.12 0.469 hidden
cast fb = item bowlfull at 11.40 15.42 0.36 hidden`;
  addLifeScene(`
scene bowltook "A bowl on Tamsa"${NOODLE}${PIM}${bowled}
0     ck look free over .3
0.3   gate give-cells
0.31  cells show
0.5   ck look at cells over .4
0.9   say ck "Ha! Then a bowl's on me. Eat it before it's cold." for 3.4
0.9   ck feel pleased .8 over .5
1.6   ck touch L cells top flat over .5
2.1   ck push cells to 11.43 15.36 0.469 left over .5
3.1   cells hide
3.2   fb show
3.2   ck hold fb offer left
3.3   ck hold fb twofingers left over .5
3.8   ck put fb at 11.50 15.2 0.469 over .7
4.6   ck look at fb over .3
5.6   ck push fb to 11.51 15.14 0.469 left over .9
7.0   ck look free over .5
7.0   ck feel calm .8 over 1
2.0   pm look at you over 1.2
${B.stir(0.3, 8.3)}
8.6   gate eat for 45
8.7   fb hide
9     wait 0.1
`);
  addLifeScene(`
scene bowleat "Eating it"${NOODLE}${PIM}
cast ev = item bowl at 11.51 15.14 0.469 hidden
0     pm look at you over .01
0     ck look free over .01
2.35  ev show
3.6   pm look free over .01
3.6   pm look at you over .3
3.7   focus pm for 3.1 slow 1 zoom 5
5.0   ck nod
6.0   pm look down over 1
${B.stir(0, 6.4)}
7     wait 0.1
`);
  addLife("well", [
    { scene: "bowlcell", always: true, loop: true, when: () => BOWL.cell },
    { scene: "bowlate", always: true, loop: true, when: () => BOWL.ate },
    {
      scene: "pimfed",
      always: true,
      loop: true,
      when: () => questOf("bowls").out === "paid" && (!lifeOf("pim") || lifeOf("pim").hidden),
    },
    ...["pimgive", "pimtook", "pimkept", "pimrun", "bowlpay", "bowltook", "bowleat"].map(id => ({
      scene: id,
      event: id,
      story: true,
    })),
  ]);
})();

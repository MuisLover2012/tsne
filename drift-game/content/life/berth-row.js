// ===== Life in Berth Row: little scenes between the people of the hallway (played by js/18v-life.js; how to write them: LIFE.md) =====
// Each is a cutscene script (CUTSCENES.md, ACTING.md) with its own clock. The list at the bottom says what starts each one.
// North doors are at x = 4, 8, 12 ... 32 (y 5), south doors the same (y 9); the row is y 6 to 8, the lift at its east end.
(() => {
  // a person's look as the cast line wants it (single quotes inside)
  const L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"';
  const COAT = { coat: true, collar: "high" };
  const look = {
    tarn: L({ skin: 4, hair: 0, style: "buzz", suit: 7, dark: 15, acc: 3, build: 2 }), // the one who shoves: broad, teal jacket
    venn: L({ skin: 12, hair: 8, style: "long", suit: 14, dark: 15, acc: 4, beard: 8, bst: "stubble" }),
    ketch: L({ skin: 3, hair: 15, style: "bald", suit: 9, dark: 15, acc: 13, ...COAT }),
    maret: L({ skin: 4, hair: 15, style: "bun", suit: 2, dark: 15, acc: 3, brow: "thin" }),
    ilse: L({ skin: 13, hair: 13, style: "bun", suit: 6, dark: 15, acc: 4, brow: "thin", build: 0 }),
    q1: L({ skin: 3, hair: 0, style: "short", suit: 13, dark: 14, acc: 12 }),
    q2: L({ skin: 12, hair: 15, style: "ponytail", suit: 3, dark: 0, acc: 4, ...COAT }),
    q3: L({ skin: 4, hair: 8, style: "mohawk", suit: 8, dark: 15, acc: 10 }),
    vos: L({ skin: 4, hair: 0, style: "buzz", suit: 15, dark: 0, acc: 2, ...COAT }),
    sill: L({ skin: 12, hair: 13, style: "short", suit: 14, dark: 15, acc: 13, beard: 13, bst: "full" }),
    dice1: L({ skin: 3, hair: 15, style: "afro", suit: 7, dark: 15, acc: 13 }),
    dice2: L({ skin: 4, hair: 0, style: "crest", suit: 1, dark: 0, acc: 4 }),
    slump: L({ skin: 12, hair: 8, style: "long", suit: 15, dark: 0, acc: 14, ...COAT, hood: 14 }),
    young: L({ skin: 3, hair: 0, style: "fringe", suit: 9, dark: 15, acc: 11 }),
    patch: L({ skin: 4, hair: 15, style: "ponytail", suit: 6, dark: 15, acc: 4, goggles: 4 }),
    trA: L({ skin: 12, hair: 15, style: "buzz", suit: 14, dark: 0, acc: 3, ...COAT }),
    trB: L({ skin: 3, hair: 13, style: "long", suit: 13, dark: 14, acc: 2, brow: "thin" }),
    odd: L({ skin: 4, hair: 13, style: "bald", suit: 8, dark: 15, acc: 4, build: 0, beard: 13, bst: "stubble" }),
    inn: L({ skin: 4, hair: 0 }),
    peek: L({ skin: 12, hair: 13, style: "short", suit: 8, dark: 14, acc: 11, build: 0, brow: "thin" }),
    out: L({ skin: 3, hair: 15, style: "ponytail", suit: 2, dark: 15, acc: 4, ...COAT }),
    latch: L({ skin: 4, hair: 0, style: "bald", suit: 14, dark: 0, acc: 13, beard: 0, bst: "stubble" }),
  };
  // ---- the shove: the must-have. Tarn is owed cells; he shoves Venn back into his room, follows him in, the door shuts ----
  const slide = []; // Venn staggers back through his doorway a step at a time, still facing Tarn
  for (let i = 1; i <= 7; i++) slide.push(`${(9.3 + i * 0.07).toFixed(2)} venn at 20.5 ${(5.5 - i * 0.2).toFixed(2)} face S`);
  addLifeScene(`
scene shove "Tarn shoves Venn into his room"
cast tarn = ${look.tarn} at 20.5 6.55 face N name "Tarn" voice low
cast venn = ${look.venn} at 20.5 5.55 face S name "Venn" voice mid
cast inn = look "{'skin':4}" at 20.5 3 face S hidden voice muffled
0     tarn feel angry .7
0     venn feel tense .6
0.1   tarn pose explain
0.3   say tarn "Three cells, Venn. You said Tuesday." for 2.2
2.5   venn pose hands
2.5   say venn "Run didn't pay. Nothing paid." for 1.8
4.4   tarn pose idle
4.4   say tarn "Not my problem." for 1.3
5.8   say venn "Then take it up with the Hall." for 1.7
7.6   tarn lean in .6
7.6   say tarn "I'm taking it up with you." for 1.6
8.4   tarn walk to 20.5 6.1 speed 1
9.0   tarn touch both venn.chest flat over .25
9.3   venn react recoil
${slide.join("\n")}
10.1  tarn release both over .3
10.2  tarn walk to 20.5 5.4, 20.3 4.5, 20.5 3.9 speed 1.3
10.5  venn walk to 20.9 3.2 speed 1.5 face N
11.3  door 20 5 shut over .5
11.8  sfx clankL vol .8
12.2  say tarn "Say it again! Say it again, I dare you." for 2.2
14.6  say venn "Get off me, you ape!" for 1.5
16.2  sfx clankL vol .6
16.5  say tarn "Tuesday. TUESDAY." for 1.6
18.4  say venn "...Take it. Take the lot." for 1.8
20.5  sfx deck vol .4
21    wait 0.1
`);
  // ---- a man counting cells in his doorway who shuts the door when you look ----
  addLifeScene(`
scene counter "Ketch counts his cells"
cast ketch = ${look.ketch} at 4.5 9.4 face S name "Ketch" voice low
cast stash = item cells at 4.5 9.4 0.5 hidden
0     ketch hold stash high
0.2   ketch look at 4.5 9.9
1.5   ketch look at 4.5 7
>0.3  ketch feel wary .7
>0.2  say ketch "Mind your own."
>0.3  ketch hold stash cloak over .3
>0.2  ketch walk to 4.5 10.9 face N speed 1.1
>     door 4 9 shut over .5
`);
  // ---- someone pounding on a door ----
  const pounds = [0, 0.5, 1.0, 5.6, 6.1]
    .map(t => `${t} maret touch R 8.4 5.98 0.5 fist over .12\n${(t + 0.2).toFixed(1)} maret release R over .15\n${t} sfx knock vol .9`)
    .join("\n");
  addLifeScene(`
scene pound "Maret pounds on a door"
cast maret = ${look.maret} at 8.5 6.4 face N name "Maret" voice woman
cast inn = ${look.inn} at 8.5 3 face S hidden name "Inside" voice muffled
${pounds}
1.5   maret feel angry .8
1.6   say maret "Open up. I know you're in there."
>1.5  say inn "Go away, Maret."
>0.3  say maret "Pay me and I will."
>1.2  say inn "...Tomorrow."
>0.2  maret react scoff
9.6   wait 0.1
`);
  // ---- a woman mending a boot at her table, an open door ----
  addLifeScene(`
scene mender "Ilse mends a boot"
cast ilse = ${look.ilse} at 13.2 3.5 face N pose sit name "Ilse" voice oldwoman
0     ilse loop work table every 1.1
4     say ilse "Ninth sole this month."
>3.5  say ilse "Boots outlast everyone."
>5    ilse react sigh
13    wait 0.1
`);
  // ---- the line for the washroom ----
  addLifeScene(`
scene washline "The washroom line"
cast w1 = ${look.q1} at 12.3 8.35 face S pose cross name "Runner" voice mid
cast w2 = ${look.q2} at 11.25 8.4 face E pose cross name "Runner" voice woman
cast w3 = ${look.q3} at 10.35 8.35 face E pose cross name "Runner" voice high
0     w1 feel bored .8
0     w2 feel tired .8
1     w2 look at w1
2     say w3 "Somebody's drowning in there."
>0.6  w1 react sigh
>0.4  say w1 "Water's rationed anyway."
>0.8  say w2 "Fifth time this week, the pump."
>1.5  w3 look at w2
>0.3  say w3 "Don't look at me. It's not my pump."
>1.5  w1 react shrug
11    wait 0.1
`);
  // ---- two runners in a berth cleaning a dead charge pack ----
  addLifeScene(`
scene polish "Vos and Sill and a dead pack"
cast vos = ${look.vos} at 17.2 10.55 face W pose sit name "Vos" voice low
cast sill = ${look.sill} at 16.35 10.9 face E name "Sill" voice old
cast pk = item pack at 17.0 10.55 0.45 hidden
0     vos hold pk high
0     sill feel tired .6
1.5   say vos "Cell's cracked. Look at that."
>0.4  sill look at pk
>0.4  say sill "Then it's dead."
>1    vos hold pk offer over .6
>0.3  say vos "Four days of charge in that last week."
>0.8  say sill "Four days of nothing, now."
>1.5  vos hold pk high over .6
10    wait 0.1
`);
  // ---- two at a table playing dice for cells ----
  addLifeScene(`
scene dice "Dice at a small table"
cast d1 = ${look.dice1} at 24.5 10.45 face S pose sit name "Runner" voice mid
cast d2 = ${look.dice2} at 24.5 12.0 face N pose sit name "Runner" voice woman
0     d1 loop table lips every 1.3
0     d2 loop table rest every 1.7
3     say d1 "Double or nothing."
>1.2  say d2 "You've nothing."
>1    say d1 "Then it's easy."
>2.5  d2 react laugh
>0.5  say d2 "Roll."
12    wait 0.1
`);
  // ---- a runner asleep against the wall of the row ----
  addLifeScene(`
scene slump "Asleep against the wall"
cast sl = ${look.slump} at 24.6 8.55 face N pose crouch name "Runner" voice mid
0     sl feel tired 1
6     say sl "...no. Not that one."
>6    wait 0.1
`);
  // ---- a runner patching a wall panel that sparks ----
  addLifeScene(`
scene patch "Patching a wall panel"
cast pt = ${look.patch} at 26.3 6.4 face N pose work name "Runner" voice high
0     pt feel curious .5
3     say pt "Hold still, you."
>3.4  say pt "Ow. Slag it."
>3    say pt "Cheap plate. Cheap everything."
9     wait 0.1
`);
  // ---- trading a ration brick for a charge pack ----
  addLifeScene(`
scene trade "A ration brick for a charge pack"
cast a = ${look.trA} at 28.1 7.0 face E name "Runner" voice low
cast b = ${look.trB} at 28.9 7.0 face W name "Runner" voice woman
cast brick = item brick at 28.1 7.0 0.45 hidden
cast pack = item pack at 28.9 7.0 0.45 hidden
0     a hold brick offer
0     b hold pack offer
1     say a "Two days of food for one charge?"
>0.4  say b "It's a good pack."
>0.4  say a "It's a dead pack."
>0.5  say b "It's a pack. Take it or starve."
>1    a give brick to b offer over 1.4
0     b give pack to a offer over 1.4
`);
  // ---- sweeping the same dirt ----
  addLifeScene(`
scene sweep "Odd sweeps the row"
cast odd = ${look.odd} at 31.2 8.0 face E name "Odd" voice old
cast brm = item broom at 31.2 8.0 0.0 hidden
0     odd hold brm side
0.2   odd walk to 33.2 8.0 speed 0.35
>0.8  say odd "Every day. Same dirt."
>1.5  odd walk to 31.2 8.0 speed 0.35
>0.4  odd face E
`);
  // ---- a cough behind a shut door ----
  addLifeScene(`
scene cough "A cough behind a door"
cast dena = look "{'skin':3}" at 16.5 3 face S hidden name "Dena" voice oldwoman
5     say dena "*cough*... cough."
>10   wait 0.1
`);
  // ---- Hob does his round after your talk: the next late payer ----
  const knock = (who, t) =>
    [0, 0.5, 1.0].map(d => `${t + d} ${who} touch R 16.4 5.98 0.5 fist over .12\n${t + d + 0.2} ${who} release R over .15\n${t + d} sfx knock vol .9`).join("\n");
  addLifeScene(`
scene hobround "Hob knocks on the next late payer"
cast hob = hob at 8.5 8.3 face E
cast dena = ${look.inn} at 16.5 3 face S hidden name "Dena" voice oldwoman
0.5   hob walk to 16.5 6.45 face N speed 0.85
>     hob feel tired .8
${knock("hob", 0)}
>0.3  say hob "Rent, Dena."
>1.3  say dena "Next week, Hob."
>0.4  say hob "You said that last week."
>1.2  say dena "...Next week."
>0.5  hob react sigh
>0.8  hob walk to 28.5 8.3 face S speed 0.85
>0.2  say hob "Not again."
>0.4  hob walk to 28.5 10.2, 28.5 12.4 speed 0.9
>0.2  hob hide
`);
  // ---- berth doors that open and close by themselves: someone looks out, someone goes out and comes back, someone locks up ----
  addLifeScene(`
scene peek "Someone looks out of Berth 4"
cast pk = ${look.peek} at 4.5 3.1 face S name "Runner" voice mid
0     pk feel wary .7
2     pk walk to 4.5 4.5 face S speed 0.8
>0.2  door 4 5 open over .6
>0.5  pk walk to 4.5 5.45 speed 0.6
>0.3  pk react lookaround
>0.6  say pk "...Anyone there?"
>1.4  pk look at 9 7
>1.2  pk react shrug
>0.3  pk walk to 4.5 4.3 face S speed 0.9
>0.3  door 4 5 shut over .6
>0.3  pk walk to 4.5 3.1 face S speed 0.9
>3    wait 0.1
`);
  addLifeScene(`
scene outing "Someone steps out into the dark stretch, and back"
cast ot = ${look.out} at 24.5 3.2 face S name "Runner" voice woman
12    door 24 5 open over .6
>0.4  ot walk to 24.5 4.4, 24.5 6.3 speed 0.9
>0.3  ot react lookaround
>0.5  say ot "Pump's dry again."
>1.8  ot look at 21 7
>1.2  ot walk to 24.5 5.0, 24.5 3.2 face S speed 0.9
>0.6  door 24 5 shut over .6
>6    wait 0.1
`);
  addLifeScene(`
scene latch "Someone locks up and goes out"
cast lt = ${look.latch} at 32.5 3.2 face S name "Runner" voice low
0     lt feel wary .6
2     lt walk to 32.5 5.4, 32.5 6.35 speed 0.8
>0.3  door 32 5 shut over .6
>0.4  sfx clankL vol .6
>0.3  say lt "Touch my things and I'll know."
>1.5  lt walk to 34.2 6.4 speed 0.8
>2    lt walk to 32.5 6.35 speed 0.8
>0.3  door 32 5 open over .6
>0.5  lt walk to 32.5 5.2, 32.5 3.2 face S speed 0.9
>4    wait 0.1
`);
  addLife("berth-row", [
    { scene: "shove", near: [20.5, 7, 8] },
    { scene: "counter", near: [4.5, 7, 3.6] },
    { scene: "pound", event: "pound", loop: true }, // starts once Hob has gone (INTRO_DATA.after)
    { scene: "mender", near: [12.5, 7, 8], loop: true },
    { scene: "washline", near: [11.5, 7, 9], loop: true },
    { scene: "polish", near: [16.5, 7, 7], loop: true },
    { scene: "dice", near: [24.5, 7, 7], loop: true },
    { scene: "slump", near: [24.5, 7, 6], loop: true },
    { scene: "patch", near: [26.3, 7, 8], loop: true },
    { scene: "trade", near: [28.5, 7, 7] },
    { scene: "sweep", near: [32, 7, 10], loop: true },
    { scene: "cough", near: [16.5, 7, 7], loop: true },
    { scene: "hobround", event: "hobround" },
    { scene: "peek", near: [4.5, 7, 9], loop: true },
    { scene: "outing", near: [24.5, 7, 9], loop: true },
    { scene: "latch", near: [32.5, 7, 9], loop: true },
  ]);
})();

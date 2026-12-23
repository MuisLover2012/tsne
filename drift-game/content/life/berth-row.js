// ===== Life in Berth Row: little scenes between the people of the hallway (played by js/18v-life.js; how to write them: LIFE.md) =====
// Each is a cutscene script (CUTSCENES.md, ACTING.md) with its own clock. The list at the bottom says what starts each one.
// Berth doors are at x = 2, 5, 8 ... 26 (north y 6, south y 9); the hall is y 7 to 8, the lobby x 29 to 31, the lift beyond it (plan: content/levels/berth-row.js).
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
  // ---- the shove: the must-have. Tarn is owed cells; he shoves Venn back into his berth (N5), follows him in, the door shuts.
  // They stand at the north wall (Venn half out of his doorway, Tarn beside him) so the south lane stays free and you see them from far up
  // the hall. The scene starts when you are about 5 cells off and draws your eye (focus) from just before the push until the door shuts.
  // The push: Tarn steps in, both hands to Venn's chest, his weight goes in behind them and follows through a step; Venn is thrown back
  // through his doorway on real backward steps (ease stumble), arms flailing, catches the frame with his right hand, then backs in. ----
  addLifeScene(`
scene shove "Tarn shoves Venn into his room"
cast tarn = ${look.tarn} at 17.5 7.8 face N name "Tarn" voice low chat row-tarn
cast venn = ${look.venn} at 17.5 7.05 face S name "Venn" voice mid chat row-venn
cast inn = look "{'skin':4}" at 17.5 4.2 face S hidden voice muffled
0     tarn feel angry .7
0     venn feel tense .6
0.1   tarn pose explain
0.2   say tarn "Three cells, Venn. End of watch." for 1.8
2.0   venn pose hands
2.0   say venn "The run didn't pay." for 1.3
2.9   focus tarn venn zoom .3
3.3   tarn pose idle
3.3   say tarn "Not my problem." for 0.9
3.4   venn pose idle
3.45  tarn feel angry 1 over .3
3.5   tarn walk to 17.5 7.36 over .45
3.6   venn feel afraid .7 over .4
3.65  tarn touch both venn.chest flat over .3
3.95  tarn lean in 1.1 over .2
4.05  venn react stumble
4.05  venn walk to 17.5 6.34 back ease stumble over .75
4.2   tarn release both over .35
4.2   tarn walk to 17.5 7.16 over .4 hold give
4.3   tarn lean in .3 over .45
4.6   tarn feel angry .7 over .8
4.75  tarn pose idle
4.55  venn touch R 17.3 6.56 .52 grip palm W over .18
4.9   venn react gasp
5.1   tarn lean straight over .5
5.15  tarn walk to 17.5 6.72 over .5
5.3   venn release R over .3
5.35  venn walk to 17.6 5.5, 17.95 4.5 back speed 1.05 face SW
5.8   tarn walk to 17.5 6.2, 17.5 5.5, 17.45 4.75 speed 1.15
7.1   door 17 6 shut over .5
7.6   focus off
7.7   sfx clankL vol .8
8.0   say tarn "Say it again! Say it again, I dare you." for 2.2
10.2  say venn "Get off me, you ape!" for 1.5
11.8  sfx clankL vol .6
12.1  say tarn "End of watch. END OF WATCH." for 1.6
14.0  say venn "...Take it. Take the lot." for 1.8
16.0  sfx deck vol .4
16.4  wait 0.1
`);
  // ---- a man counting cells in his doorway (S0) who shuts the door when you look ----
  addLifeScene(`
scene counter "Ketch counts his cells"
cast ketch = ${look.ketch} at 2.5 9.45 face S name "Ketch" voice low chat row-ketch
cast stash = item cells at 2.5 9.45 0.5 hidden
0     ketch hold stash high
0.2   ketch look at 2.5 10.2
1.5   ketch look at 2.5 7.5
>0.3  ketch feel wary .7
>0.2  say ketch "Mind your own."
>0.3  ketch hold stash cloak over .3
>0.2  ketch walk to 2.5 11.0 face N speed 1.1
>     door 2 9 shut over .5
`);
  // ---- someone pounding on a door (N2, across from yours) ----
  const pounds = [0, 0.5, 1.0, 5.6, 6.1]
    .map(
      t =>
        `${t} maret touch R 8.4 6.98 0.5 fist over .12\n${(t + 0.2).toFixed(1)} maret release R over .15\n${t} sfx knock vol .9`,
    )
    .join("\n");
  addLifeScene(`
scene pound "Maret pounds on a door"
cast maret = ${look.maret} at 8.5 7.45 face N name "Maret" voice woman chat row-maret
cast inn = ${look.inn} at 8.5 4.5 face S hidden name "Inside" voice muffled
${pounds}
1.5   maret feel angry .8
1.6   say maret "Open up. I know you're in there."
>1.5  say inn "Go away, Maret."
>0.3  say maret "Pay me and I will."
>1.2  say inn "...Tomorrow."
>0.2  maret react scoff
9.6   wait 0.1
`);
  // ---- a woman mending a boot at her desk (N4, an open door) ----
  addLifeScene(`
scene mender "Ilse mends a boot"
cast ilse = ${look.ilse} at 15.3 3.35 face N pose sit name "Ilse" voice oldwoman chat row-ilse
0     ilse loop work table every 1.1
4     say ilse "Ninth sole this month."
>3.5  say ilse "Boots outlast everyone."
>5    ilse react sigh
13    wait 0.1
`);
  // ---- the line for the washroom (S3): three along the south wall, facing the door ----
  addLifeScene(`
scene washline "The washroom line"
cast w1 = ${look.q1} at 11.5 8.55 face S pose cross name "Runner" voice mid chat row-w1
cast w2 = ${look.q2} at 12.55 8.55 face W pose cross name "Runner" voice woman chat row-w2
cast w3 = ${look.q3} at 13.5 8.55 face W pose cross name "Runner" voice high chat row-w3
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
  // ---- two runners in a berth (S4) cleaning a dead charge pack: one sits by the desk, one stands ----
  addLifeScene(`
scene polish "Vos and Sill and a dead pack"
cast vos = ${look.vos} at 15.25 11.6 face W pose sit name "Vos" voice low chat row-vos
cast sill = ${look.sill} at 14.55 11.7 face E name "Sill" voice old chat row-sill
cast pk = item pack at 15.0 11.6 0.45 hidden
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
  // ---- two at a small desk playing dice for cells (S6) ----
  addLifeScene(`
scene dice "Dice at a small table"
cast d1 = ${look.dice1} at 21.0 11.36 face S pose sit+table name "Runner" voice mid chat row-d1
cast d2 = ${look.dice2} at 21.0 11.84 face N pose sit+table name "Runner" voice woman chat row-d2
0     d1 loop table lips every 1.3
0     d2 loop table rest every 1.7
3     say d1 "Double or nothing."
>1.2  say d2 "You've nothing."
>1    say d1 "Then it's easy."
>2.5  d2 react laugh
>0.5  say d2 "Roll."
12    wait 0.1
`);
  // ---- a runner asleep on a bedroll against the south wall in the dark stretch ----
  addLifeScene(`
scene slump "Asleep against the wall"
cast sl = ${look.slump} at 22.2 8.5 face N pose crouch name "Runner" voice mid chat row-sl
0     sl feel tired 1
6     say sl "...no. Not that one."
>6    wait 0.1
`);
  // ---- a runner patching a wall panel that sparks (north wall, x 22) ----
  addLifeScene(`
scene patch "Patching a wall panel"
cast pt = ${look.patch} at 22.0 7.4 face N pose work name "Runner" voice high chat row-pt
0     pt feel curious .5
3     say pt "Hold still, you."
>3.4  say pt "Ow. Slag it."
>3    say pt "Cheap plate. Cheap everything."
9     wait 0.1
`);
  // ---- trading a ration brick for a charge pack, by the lobby ----
  addLifeScene(`
scene trade "A ration brick for a charge pack"
cast a = ${look.trA} at 26.7 7.45 face E name "Runner" voice low chat row-ta
cast b = ${look.trB} at 27.7 7.45 face W name "Runner" voice woman chat row-tb
cast brick = item brick at 26.7 7.45 0.45 hidden
cast pack = item pack at 27.7 7.45 0.45 hidden
0     a hold brick offer
0     b hold pack offer
1     say a "Two days of food for one charge?"
>0.4  say b "It's a good pack."
>0.4  say a "It's a dead pack."
>0.5  say b "It's a pack. Take it or starve."
>1    a give brick to b offer over 1.4
0     b give pack to a offer over 1.4
`);
  // ---- sweeping the same dirt in the lobby ----
  addLifeScene(`
scene sweep "Odd sweeps the lobby"
cast odd = ${look.odd} at 29.6 6.7 face E name "Odd" voice old chat row-odd
cast brm = item broom at 29.6 6.7 0.0 hidden
0     odd hold brm side
0.2   odd walk to 31.2 6.7 speed 0.35
>0.8  say odd "Every watch. Same dirt."
>1.5  odd walk to 29.6 6.7 speed 0.35
>0.4  odd face E over .8
`);
  // ---- a cough behind a shut door (N3, Dena's) ----
  addLifeScene(`
scene cough "A cough behind a door"
cast dena = look "{'skin':3}" at 11.5 4.5 face S hidden name "Dena" voice oldwoman
5     say dena "*cough*... cough."
>10   wait 0.1
`);
  // ---- Hob does his round after your talk: Dena's door, then the next late payer in the west berths. Stays west of the shove. ----
  const knock = (who, t) =>
    [0, 0.5, 1.0]
      .map(
        d =>
          `${t + d} ${who} touch R 11.4 6.98 0.5 fist over .12\n${t + d + 0.2} ${who} release R over .15\n${t + d} sfx knock vol .9`,
      )
      .join("\n");
  // ---- Hob at your door (js/18u-intro.js): it opens on his raised fist; the talk waits at `talk`, a part for each of its lines
  // (INTRO_DATA.hob); then he holds out five cells and waits at `take-cells` until you take them, and goes on down the row ----
  addLifeScene(`
scene hobdoor "Hob at your door"
cast hob = hob at 8.5 9.2 face S
cast cells = item cells at 8.5 9.2 0.4 hidden
0     door 8 9 open over .7
0     hob look at you over .3
0     hob touch R 8.5 9.42 0.62 fist over .01
0.65   hob release R over .35
1.0   gate talk
1.10 part hello
1.15 hob touch R 8.42 9.50 0.565 palm up over .55
1.20 hob look at you over .3
2.10 hob react shake
3.20 hob release R over .55
3.30 hob react nod
4.40 part job
4.50 hob lean in .7 over .8
6.70 hob look at 12 8.3 over .35
7.80 hob look at 5 8.3 over .5
9.00 hob look free over .4
9.10 hob lean straight over .7
9.30 hob feel pleased .9 over .5
11.00 hob touch R 8.4 9.47 0.66 point over .55
11.65 hob touch R 8.4 9.47 0.54 point over .2
12.20 hob release R over .6
12.30 hob feel calm over .6
13.20 part why
13.25 hob react sigh
15.00 hob touch R 8.29 9.4 0.7 flat palm W over .8
15.10 hob lean right .4 over .9
18.00 hob feel sad .7 over .9
18.50 hob look at 14 8.3 0.6 over .8
20.80 hob feel calm over .5
20.80 hob look free over .45
21.10 hob release R over .6
21.10 hob lean straight over .7
23.50 hob react nod
25.10 part where
25.80 hob touch R 8.34 9.42 0.56 point over .45
26.00 hob look at 8.3 10.0 0.0 over .4
26.35 hob touch R 8.34 9.42 0.47 point over .2
27.00 hob release R over .5
27.10 hob look free over .4
27.80 hob look at 14 8.3 over .4
28.00 hob touch L 8.73 9.3 0.66 point over .55
29.20 hob release L over .55
29.30 hob look at 8.5 10.2 0.1 over .6
30.40 hob look free over .9
31.10 hob react scoff
32.80 part
32.90 hob hold cells cloak over .7
33.70 cells show
33.70 hob hold cells offer over .8
34.00 say hob "Here. Five cells. For some grog." for 2.2
34.60 gate take-cells
34.61 cells hide
34.70 hob release R over .5
35.00 hob react nod
35.90 door 8 9 shut over .9
36.20 hob walk to 8.5 8.3 face E speed 0.9
37.50 hob hide
37.60 wait 0.1
`);
  addLifeScene(`
scene hobround "Hob knocks on the next late payer"
cast hob = hob at 8.5 8.3 face E chat row-hob
cast dena = ${look.inn} at 11.5 4.5 face S hidden name "Dena" voice oldwoman
0.5   hob walk to 11.5 7.45 face N speed 0.85
>     hob feel tired .8
${knock("hob", 0)}
>0.3  say hob "Rent, Dena."
>1.3  say dena "Next week, Hob."
>0.4  say hob "You said that last week."
>1.2  say dena "...Next week."
>0.5  hob react sigh
>0.8  hob walk to 5.5 8.3 face S speed 0.85
>0.2  say hob "Not again."
>0.4  hob walk to 5.5 10.2, 5.5 12.2 speed 0.9
>0.2  hob hide
`);
  // ---- berth doors that open and close by themselves: someone looks out (N0), someone steps into the dark stretch and back (N6) ----
  addLifeScene(`
scene peek "Someone looks out of the first berth"
cast pk = ${look.peek} at 2.5 3.6 face S name "Runner" voice mid chat row-pk
0     pk feel wary .7
2     pk walk to 2.5 5.3 face S speed 0.8
>0.2  door 2 6 open over .6
>0.5  pk walk to 2.5 6.4 speed 0.6
>0.3  pk react lookaround
>0.6  say pk "...Anyone there?"
>1.4  pk look at 9 8
>1.2  pk react shrug
>0.3  pk walk to 2.5 5.0 face S speed 0.9
>0.3  door 2 6 shut over .6
>0.3  pk walk to 2.5 3.6 face S speed 0.9
>3    wait 0.1
`);
  addLifeScene(`
scene outing "Someone steps out into the dark stretch, and back"
cast ot = ${look.out} at 20.5 3.8 face S name "Runner" voice woman chat row-ot
12    door 20 6 open over .6
>0.4  ot walk to 20.5 5.2, 20.5 7.3 speed 0.9
>0.3  ot react lookaround
>0.5  say ot "Pump's dry again."
>1.8  ot look at 17 8
>1.2  ot walk to 20.5 5.4, 20.5 3.8 face S speed 0.9
>0.6  door 20 6 shut over .6
>6    wait 0.1
`);
  addLife("berth-row", [
    { scene: "shove", near: [17.5, 7.5, 5] },
    { scene: "counter", near: [2.5, 8, 4] },
    { scene: "pound", event: "pound", loop: true }, // starts once Hob has gone (INTRO_DATA.after)
    { scene: "mender", near: [15, 8, 8], loop: true },
    { scene: "washline", near: [12, 8, 9], loop: true },
    { scene: "polish", near: [15, 8, 7], loop: true },
    { scene: "dice", near: [21, 8, 7], loop: true },
    { scene: "slump", near: [22, 8, 6], loop: true },
    { scene: "patch", near: [22, 8, 8], loop: true },
    { scene: "trade", near: [27, 8, 7] },
    { scene: "sweep", near: [30, 8, 10], loop: true },
    { scene: "cough", near: [11.5, 8, 7], loop: true },
    { scene: "hobdoor", event: "hobdoor", story: true },
    { scene: "hobround", event: "hobround" },
    { scene: "peek", near: [2.5, 8, 9], loop: true },
    { scene: "outing", near: [20.5, 8, 9], loop: true },
  ]);
  // ---- talk (E): every person in the hall has a word, dry and short (js/18w-chat.js) ----
  if (typeof addChat === "function") {
    const talk = (id, text, ...opts) => addChat(id, { text, opts });
    talk("row-hob", "Go on, kid. The bar. Before I change my mind.", ["Thanks again, Hob.", null]); // Hob on his round, after the cells
    talk("row-tarn", "Back off. Cells are cells.", ["He owes you?", "Three cells. Since the last run."], ["Sorry.", null]);
    talk("row-venn", "Don't. Not today.", ["Need a hand?", "Three cells. You got three cells?"], ["No. Sorry.", null]);
    talk(
      "row-ketch",
      "Mind your own.",
      ["Just passing.", "Then pass."],
      ["What's this row?", "Berth Row. Beds for runners. Cheap, till you can't pay."],
    );
    talk(
      "row-maret",
      "He's in there. I can hear him breathing.",
      ["How much does he owe?", "Enough that I'm standing here."],
      ["Good luck.", null],
    );
    talk(
      "row-ilse",
      "Ninth sole this month. Boots outlast everyone.",
      ["Good work.", "It pays for soup. Mostly."],
      ["Where do I go for work?", "Down the Well. The Hiring Hall, if they're open. Or ask at the Dry Cell."],
    );
    talk("row-w1", "Pump's out again. Wait your turn.", ["How long?", "Till it's your turn."], ["Fine.", null]);
    talk("row-w2", "Water's rationed anyway. Why am I even in this line?", ["Habit?", "Probably."]);
    talk("row-w3", "Not my pump. Don't look at me.", ["Didn't say it was.", "Good."]);
    talk("row-vos", "Cell's cracked. Four days of charge, gone.", ["Can you fix it?", "With what?"], ["Sorry.", null]);
    talk("row-sill", "Leave it, Vos. It's dead.", ["Need anything?", "A new pack. A better week."]);
    talk("row-d1", "Double or nothing. You in?", ["I've got nothing.", "Then you can't lose."], ["No.", null]);
    talk("row-d2", "He's got nothing. He still rolls.", ["Who's winning?", "The dice. Always the dice."]);
    talk("row-sl", "...five more minutes.", ["Wake up.", "Go away. Only dry corner on the row."]);
    talk("row-pt", "Hold still. It bites.", ["That panel's cooked.", "Was cooked when they bolted it on."]);
    talk("row-ta", "Two days of food for a dead pack. Bargain.", ["Is it dead?", "It's a pack. That's all I'll say."]);
    talk("row-tb", "Take it or starve. Those are the rates.", ["What rates?", "The ones I made up."]);
    talk("row-odd", "Every watch. Same dirt.", ["Why bother?", "Something to do with my hands."]);
    talk("row-pk", "...Anyone there? No? Good.", ["Just walking.", "Then walk."]);
    talk("row-ot", "Pump's dry. Wash in the bucket.", ["Which bucket?", "Under the leak. Mind the steam."]);
  }
})();

// ===== Life in the Well: the people of the main hall, busy with each other (played by js/18v-life.js; how to write one: LIFE.md) =====
// Where the shops and the walkway are comes from the level (content/levels/well.js shares WELL_GEO): `at(deg, off)` is a point
// of the walkway (deg 0 at the lift, 450 at the middle; off cells outward, minus is toward the parapet on the hall side) and
// `shop[id].world(depth, side)` a point at a shop (depth 0 is its counter row, minus is the walkway, plus is the room).
(() => {
  const G = WELL_GEO,
    f2 = n => n.toFixed(2),
    pt = (deg, off = 0) => G.at(deg, off).map(f2).join(" "),
    sp = (id, d, l) => G.shop[id].world(d, l).map(f2).join(" "),
    L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"',
    COAT = { coat: true, collar: "high" };
  const K = {
    clerk: L({ skin: 4, hair: 15, style: "bun", suit: 9, dark: 15, acc: 13, brow: "thin" }),
    q1: L({ skin: 3, hair: 0, style: "short", suit: 13, dark: 14, acc: 12 }),
    q2: L({ skin: 12, hair: 15, style: "ponytail", suit: 3, dark: 0, acc: 4, ...COAT }),
    q3: L({ skin: 4, hair: 8, style: "mohawk", suit: 8, dark: 15, acc: 10 }),
    q4: L({ skin: 13, hair: 13, style: "bald", suit: 14, dark: 15, acc: 2, build: 2 }),
    q5: L({ skin: 3, hair: 15, style: "afro", suit: 7, dark: 15, acc: 13 }),
    tout: L({ skin: 4, hair: 0, style: "crest", suit: 4, dark: 15, acc: 3, ...COAT }),
    mark: L({ skin: 12, hair: 8, style: "fringe", suit: 15, dark: 14, acc: 11 }),
    colA: L({ skin: 3, hair: 15, style: "buzz", suit: 15, dark: 0, acc: 2, build: 2, ...COAT }),
    colB: L({ skin: 4, hair: 0, style: "short", suit: 15, dark: 0, acc: 2, ...COAT }),
    debtor: L({ skin: 12, hair: 13, style: "long", suit: 6, dark: 14, acc: 12, beard: 13, bst: "stubble" }),
    patient: L({ skin: 3, hair: 8, style: "short", suit: 13, dark: 15, acc: 4, bandage: true }),
    mender: L({ skin: 13, hair: 15, style: "bald", suit: 12, dark: 15, acc: 22, beard: 15, bst: "full", hand: "cig", coat: true }),
    keeper: L({ skin: 4, hair: 13, style: "short", suit: 10, dark: 15, acc: 13, beard: 13, bst: "full", build: 2 }),
    buyer: L({ skin: 12, hair: 15, style: "bun", suit: 2, dark: 15, acc: 3, brow: "thin" }),
    preach: L({ skin: 3, hair: 12, style: "long", suit: 12, dark: 15, acc: 4, beard: 12, bst: "full", ...COAT, hood: 13 }),
    lis1: L({ skin: 4, hair: 0, style: "buzz", suit: 14, dark: 15, acc: 3 }),
    lis2: L({ skin: 13, hair: 15, style: "ponytail", suit: 3, dark: 14, acc: 4 }),
    dyn1: L({ skin: 4, hair: 0, style: "buzz", suit: 5, dark: 15, acc: 4, build: 2 }),
    dyn2: L({ skin: 12, hair: 15, style: "short", suit: 5, dark: 15, acc: 4 }),
    dyn3: L({ skin: 3, hair: 13, style: "bald", suit: 5, dark: 14, acc: 4, build: 2 }),
    dyn4: L({ skin: 13, hair: 8, style: "bun", suit: 5, dark: 15, acc: 4, brow: "thin" }),
    beggar: L({ skin: 12, hair: 13, style: "long", suit: 15, dark: 0, acc: 14, ...COAT, hood: 14 }),
    drunk: L({ skin: 3, hair: 8, style: "afro", suit: 1, dark: 15, acc: 10, beard: 8, bst: "stubble" }),
    portA: L({ skin: 4, hair: 0, style: "buzz", suit: 12, dark: 14, acc: 13, build: 2 }),
    portB: L({ skin: 13, hair: 15, style: "short", suit: 9, dark: 14, acc: 13 }),
    gA: L({ skin: 4, hair: 0, style: "buzz", suit: 8, dark: 0, acc: 12, build: 2, ...COAT, hood: 8 }),
    gB: L({ skin: 12, hair: 15, style: "short", suit: 8, dark: 0, acc: 12, ...COAT, hood: 8 }),
    lean1: L({ skin: 3, hair: 0, style: "mohawk", suit: 7, dark: 15, acc: 10 }),
    lean2: L({ skin: 12, hair: 15, style: "bun", suit: 14, dark: 15, acc: 11, brow: "thin" }),
    lean3: L({ skin: 4, hair: 13, style: "fringe", suit: 3, dark: 14, acc: 2, ...COAT }),
    lean4: L({ skin: 13, hair: 0, style: "short", suit: 13, dark: 15, acc: 12, beard: 15, bst: "stubble" }),
    sleep: L({ skin: 4, hair: 15, style: "long", suit: 15, dark: 0, acc: 14, ...COAT, hood: 15 }),
  };
  // ---- the Hiring Hall: a queue at the window and a clerk calling numbers ----
  const q = i => sp("hall", -0.85, -0.6 - i * 0.95),
    win = sp("hall", -0.8, 0.1);
  addLifeScene(`
scene hallq "The Hiring Hall queue"
cast clerk = ${K.clerk} at ${sp("hall", 1.1, 0)} face N name "Clerk" voice woman
cast q1 = ${K.q1} at ${q(0)} face S name "Runner" voice mid
cast q2 = ${K.q2} at ${q(1)} face S name "Runner" voice woman
cast q3 = ${K.q3} at ${q(2)} face S name "Runner" voice high
cast q4 = ${K.q4} at ${q(3)} face S name "Runner" voice deep
cast q5 = ${K.q5} at ${q(4)} face S name "Runner" voice low
0     clerk feel bored .9
0     q2 feel tired .8
0     q4 pose cross
1     say clerk "Number forty-one."
>1.2  q1 walk to ${win} speed 0.8 face S
>0.4  say q1 "That's me. Any runs?"
>0.8  say clerk "Not for solo. Next."
>0.6  q1 react shrug
>0.5  say q1 "Tomorrow, then."
>0.7  q1 walk to ${q(0)} speed 0.7 face S
>1    say q3 "Third week I've stood here."
>1.4  say q2 "Stand closer. They count heads."
>1.8  q4 react sigh
>1    say clerk "Forty-two."
>0.5  say q5 "Forty-two is the other line."
>1.2  say clerk "Then why is it in my hand?"
>3    wait 0.1
`);
  // ---- a tout for the loan sharks works the walkway ----
  const loanFront = sp("loan", -0.9, 0);
  addLifeScene(`
scene tout "The loan sharks' tout"
cast tout = ${K.tout} at ${sp("loan", -0.9, -1.4)} face S name "Tout" voice mid
cast mark = ${K.mark} at ${sp("loan", -1.7, -2.5)} face N name "Runner" voice high
cast cells = item cells at ${sp("loan", -0.9, -1.4)} 0.45 hidden
0     mark feel wary .7
0     tout hold cells offer
1     say tout "Cells today. Pay next run."
>1   mark walk to ${sp("loan", -1.2, -2.0)} speed 0.5 face N
>0.4  say mark "What's the next run worth?"
>0.8  say tout "Whatever it is, you owe us a tenth."
>1.2  say mark "A tenth of what?"
>0.8  say tout "Of everything."
>1.2  mark react scoff
>0.2  mark walk to ${sp("loan", -1.7, -2.5)} speed 0.6 face N
>1   say tout "We're here when you're hungry!"
>3   wait 0.1
`);
  // ---- two collectors lean on a debtor against the parapet ----
  const cA = pt(135, -0.5),
    cB = pt(139, -0.3),
    dd = pt(137, -1.25);
  addLifeScene(`
scene collect "Two collectors and a debtor"
cast ca = ${K.colA} at ${cA} face ${dd} name "Collector" voice deep
cast cb = ${K.colB} at ${cB} face ${dd} name "Collector" voice low
cast db = ${K.debtor} at ${dd} face ${pt(137, 0)} name "Debtor" voice mid
0     db feel afraid .8
0     ca feel calm .8
0.5   say ca "Six hundred cells. End of the shift."
>1.4  say db "It's not due till the first."
>1.2  say cb "It's due when we say."
>1.2  ca lean in .6
>0.2  ca walk to ${pt(137, -0.85)} speed 0.8
>0.3  ca touch both db.chest flat over .3
>0.5  db react recoil
>0.2  say db "I'll have it. I swear on the Oath."
>1.4  say ca "The Oath doesn't pay."
>1.2  ca release both over .4
>0.3  ca walk to ${cA} speed 0.8 face ${dd}
>0.6  cb touch R db.shoulderR flat over .5
>0.8  say cb "End of the shift. Friendly reminder."
>1.4  cb release R over .5
>0.3  db react sigh
>4    wait 0.1
`);
  // ---- the clinic: a patient on a crate, the mender smoking ----
  addLifeScene(`
scene clinic "The patient and the mender"
cast pt = ${K.patient} at ${sp("clinic", -1.3, 2.2)} face W pose sit name "Patient" voice mid
cast mn = ${K.mender} at ${sp("clinic", -1.2, 0.7)} face E name "Mender" voice deep
0     pt feel hurt .8
0     mn feel tired .8
1     say pt "Does it have to hurt this much?"
>1.6  mn react sigh
>0.4  say mn "It's cheaper when it hurts."
>1.6  say pt "That's not how it works."
>1.2  say mn "Here it is."
>1.2  mn look at pt
>1    say mn "Come back Thursday. Bring the other half of the fee."
>2    pt react sigh
>3    wait 0.1
`);
  // ---- an argument over a price at the shop ----
  addLifeScene(`
scene haggle "A price at the shop"
cast kp = ${K.keeper} at ${sp("shop", 1.1, 0.3)} face S name "Keeper" voice low
cast by = ${K.buyer} at ${sp("shop", -0.85, 0.4)} face E name "Buyer" voice woman
0     kp feel calm .7
0     by feel tense .6
1     say by "Eleven cells for a filter?"
>1.2  say kp "It's a good filter."
>1.2  say by "It's the same filter as last month. Seven."
>1.4  kp react scoff
>0.3  say kp "Ten. And I'm losing on it."
>1.6  by pose hands
>0.4  say by "Nine, and you keep your pride."
>1.4  say kp "...Nine. Out of my shop."
>1.4  by react nod
>4    wait 0.1
`);
  // ---- a preacher of the Oath on a crate, two listeners ----
  addLifeScene(`
scene preach "A preacher of the Oath"
cast pr = ${K.preach} at ${pt(232, 0.2)} face ${pt(232, -1.2)} name "Preacher" voice old
cast l1 = ${K.lis1} at ${pt(229, -0.9)} face ${pt(232, 0.2)} pose cross name "Runner" voice mid
cast l2 = ${K.lis2} at ${pt(235.5, -0.8)} face ${pt(232, 0.2)} name "Runner" voice woman
0     pr feel proud .8
1     pr pose explain
1     say pr "The machines ate the Earth." for 2.2
>0.6  say pr "They will not have us!" for 1.8
>0.4  pr pose hands
>0.6  say pr "Keep your hands your own. Keep your hearts your own." for 3
>0.6  l2 react nod
>1.4  pr pose explain
>0.2  say pr "Whatever thinks for you, owns you." for 2.6
>0.4  say l1 "Does it own my rent?" for 1.6
>1.8  l1 react scoff
>0.4  say pr "The Oath will keep you warm, brother." for 2.4
>2.5  pr pose idle
>2    wait 0.1
`);
  // ---- dynamo workers trudging in a line ----
  const trud = (a, b) => {
    const p = [];
    for (let g = a; g <= b; g += 10) p.push(pt(g, 0.1));
    return p;
  };
  const lineTo = (a, b) => trud(a, b).join(", "),
    lineBack = (a, b) => trud(a, b).reverse().join(", ");
  addLifeScene(`
scene dynamo "Dynamo workers going home"
cast d1 = ${K.dyn1} at ${pt(290, 0.2)} face ${pt(300, 0)} name "Dynamo hand" voice deep
cast d2 = ${K.dyn2} at ${pt(283, -0.5)} face ${pt(300, 0)} name "Dynamo hand" voice mid
cast d3 = ${K.dyn3} at ${pt(276, 0.3)} face ${pt(300, 0)} name "Dynamo hand" voice low
cast d4 = ${K.dyn4} at ${pt(269, -0.4)} face ${pt(300, 0)} name "Dynamo hand" voice woman
0     d1 feel tired 1
0     d2 feel tired 1
0     d3 feel tired 1
0     d4 feel tired 1
0.2   d1 walk to ${lineTo(300, 350)} speed 0.5
0.6   d2 walk to ${lineTo(300, 343)} speed 0.5
1     d3 walk to ${lineTo(300, 336)} speed 0.5
1.4   d4 walk to ${lineTo(300, 329)} speed 0.5
6     say d3 "Twelve hours on the crank."
>3    say d2 "Fourteen tomorrow."
>3    say d4 "They say the grid's short again."
>4    say d1 "Grid's always short. We're what makes it long."
28    d1 walk to ${lineBack(300, 350)}, ${pt(290, 0.2)} speed 0.55 face ${pt(300, 0)}
28.4  d2 walk to ${lineBack(300, 343)}, ${pt(283, -0.5)} speed 0.55 face ${pt(300, 0)}
28.8  d3 walk to ${lineBack(300, 336)}, ${pt(276, 0.3)} speed 0.55 face ${pt(300, 0)}
29.2  d4 walk to ${lineBack(300, 329)}, ${pt(269, -0.4)} speed 0.55 face ${pt(300, 0)}
62    wait 0.1
`);
  // ---- a beggar by the lift, a drunk at the Dry Cell ----
  addLifeScene(`
scene beggar "A beggar by the lift"
cast bg = ${K.beggar} at ${pt(14, -1.1)} face ${pt(14, 1)} pose crouch name "Beggar" voice oldwoman
0     bg feel sad .8
3     say bg "Any cells? One cell?"
>5    say bg "Spare a ration brick."
>6    bg react sigh
>3    wait 0.1
`);
  const dk = "24.5 29.9",
    dk2 = "26.2 30.4";
  addLifeScene(`
scene drunk "A drunk outside the Dry Cell"
cast dr = ${K.drunk} at ${dk} face N name "Drunk" voice low
0     dr feel drunk 1
1     dr walk to ${dk2} speed 0.35 face S
>0.6  say dr "...Always open."
>2    dr walk to 23.0 30.2 speed 0.3 face N
>0.6  say dr "Door's always open. Funny. They never let you out."
>1.6  dr react laugh
>0.6  dr walk to ${dk} speed 0.35 face N
>3    wait 0.1
`);
  // ---- porters carrying a crate between them, a guard pair on the ramp ----
  const pA = trud(170, 215).map((p, i) => p),
    mk = (deg, off) => pt(deg, off);
  addLifeScene(`
scene porters "Porters with a crate"
cast pa = ${K.portA} at ${mk(110, 0.45)} face ${mk(130, 0)} name "Porter" voice deep
cast pb = ${K.portB} at ${mk(105, -0.45)} face ${mk(130, 0)} name "Porter" voice mid
cast cr = item package at ${mk(108, 0)} 0.1 hidden
0     pa hold cr front
0     pb pose lift
0.2   pa walk to ${trud(110, 160).join(", ")} speed 0.55 hold package
0.2   pb walk to ${trud(105, 155).join(", ")} speed 0.55 hold lift
4     say pb "Left. Your left."
>3    say pa "I know my left."
>3    say pb "Mind the step. There is no step."
>3    say pa "Habit."
22    pa walk to ${trud(110, 160).reverse().join(", ")} speed 0.55 hold package
22    pb walk to ${trud(105, 155).reverse().join(", ")} speed 0.55 hold lift
43    wait 0.1
`);
  const gp = (a, b, o) => {
    const p = [];
    for (let g = a; g <= b; g += 12) p.push(pt(g, o));
    return p;
  };
  addLifeScene(`
scene guards "A guard pair walks the ramp"
cast ga = ${K.gA} at ${pt(150, 0.5)} face ${pt(165, 0)} name "Warden" voice deep
cast gb = ${K.gB} at ${pt(145, -0.5)} face ${pt(165, 0)} name "Warden" voice mid
0     ga feel calm .9
0     gb feel bored .9
0.2   ga walk to ${gp(150, 255, 0.5).join(", ")} speed 0.8
0.2   gb walk to ${gp(145, 250, -0.5).join(", ")} speed 0.8
8    say gb "Quiet shift."
>3    say ga "Don't say that."
>3    say gb "Quiet. Shift."
>2    ga react sigh
40   ga walk to ${gp(150, 255, 0.5).reverse().join(", ")} speed 0.8
40   gb walk to ${gp(145, 250, -0.5).reverse().join(", ")} speed 0.8
85   wait 0.1
`);
  // ---- runners leaning on the parapet looking down, a sleeper by a brazier ----
  addLifeScene(`
scene leaners1 "Two runners on the parapet"
cast a = ${K.lean1} at ${pt(60, -1.15)} face ${pt(60, -3)} pose cross name "Runner" voice mid
cast b = ${K.lean2} at ${pt(64, -1.15)} face ${pt(64, -3)} pose cross name "Runner" voice woman
0     a feel bored .8
2     say a "Hall's busier than the runs."
>2.2  say b "Hall's all there is."
>2.2  a look at b
>0.6  say a "They say the Stranger's paying again."
>1.8  say b "They say a lot."
>2    a react shrug
>3    wait 0.1
`);
  addLifeScene(`
scene leaners2 "Two more at the rail"
cast c = ${K.lean3} at ${pt(318, -1.15)} face ${pt(318, -3)} pose cross name "Runner" voice woman
cast d = ${K.lean4} at ${pt(322, -1.15)} face ${pt(322, -3)} name "Runner" voice low
0     d feel tired .7
2     say d "Look at them. Down there. Like ants."
>2.4  say c "We're up here, so..."
>1.6  d look at c
>0.6  say d "So we're ants with a better view."
>2.2  c react laugh
>3    wait 0.1
`);
  addLifeScene(`
scene sleeper "Asleep by the brazier"
cast sl = ${K.sleep} at ${pt(44, -1.2)} face ${pt(44, 1)} pose crouch name "Runner" voice mid
0     sl feel tired 1
7     say sl "...not my turn."
>7    wait 0.1
`);
  // the Dry Cell's one horn, heard faintly and dull through its door while you are near it (`music` in a life scene: LIFE.md)
  addLifeScene(`
scene barhorn "The horn through the Dry Cell's door"
cast hn = item cells at 24.5 29 0.4 hidden
music tired at 24.5 28.6 vol .5 muffled
0     wait 20
`);
  addLife("well", [
    { scene: "barhorn", near: [24.5, 29, 15], loop: true },
    { scene: "hallq", near: [...G.shop.hall.world(-1, -2), 14], loop: true },
    { scene: "tout", near: [...G.shop.loan.world(-1, -1.5), 14], loop: true },
    { scene: "collect", near: [...G.at(137, -0.5), 13], loop: true },
    { scene: "clinic", near: [...G.shop.clinic.world(-1, 1), 12], loop: true },
    { scene: "haggle", near: [...G.shop.shop.world(-1, 0), 12], loop: true },
    { scene: "preach", near: [...G.at(232, 0), 14], loop: true },
    { scene: "dynamo", near: [...G.at(310, 0), 16], loop: true },
    { scene: "beggar", near: [...G.at(14, 0), 10], loop: true },
    { scene: "drunk", near: [24.5, 30, 12], loop: true },
    { scene: "porters", near: [...G.at(130, 0), 18], loop: true },
    { scene: "guards", always: true, loop: true },
    { scene: "leaners1", near: [...G.at(62, 0), 12], loop: true },
    { scene: "leaners2", near: [...G.at(320, 0), 12], loop: true },
    { scene: "sleeper", near: [...G.at(44, 0), 8], loop: true },
  ]);
})();

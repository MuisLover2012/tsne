// ===== Life in the Well: the people of the main hall, busy with each other (played by js/18v-life.js; how to write one: LIFE.md) =====
// Where things are comes from the level (content/levels/well.js shares WELL_GEO): `at(s, off)` is a point of the ramp (s cells
// down it: 0 on the lift landing, `foot` at the bar on the plaza; off cells outward, minus toward the void), `unit[id].at(depth, side)`
// a point at a shop front (depth 0 is its face, plus inside, minus out on the lane), `stalls`, `benches`, `plaza`, `barDoor`.
// Every person has a short talk (`chat ID`, js/18w-chat.js `addChat`), written for who they are and what they are doing.
(() => {
  const G = WELL_GEO,
    f2 = n => n.toFixed(2),
    xy = p => p.map(f2).join(" "),
    pt = (th, off = 0) => xy(G.at(th, off)),
    ua = (id, d, s = 0) => xy(G.unit[id].at(d, s)),
    L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"',
    COAT = { coat: true, collar: "high" };
  // the talks: one line from them, one or two answers (a reply, or null to end)
  const CHATS = {
    clerk: [
      "Take a number. Solo runners, back of the line.",
      [
        ["Any runs today?", "Crew work. Hauling. Nothing for one."],
        ["Fine.", null],
      ],
    ],
    q1: ["Third shift in this line. They called forty-one twice.", [["Who's forty-one?", "Not me. Never me."]]],
    q2: ["Stand closer. They count heads, not numbers.", [["Does that work?", "No. But it feels like something."]]],
    q3: ["Don't push in. I can see you thinking it.", [["Wasn't going to.", null]]],
    q4: ["I had a crew. Now I have a number.", [["What happened?", "The usual. Debt, then a door."]]],
    q5: ["They want certs now. Certs. For hauling.", [["Got any?", "I've got hands. That used to be the cert."]]],
    tout: [
      "Cells today, pay next run. Easy terms.",
      [
        ["How easy?", "A tenth of everything, till it's paid. Easy to say."],
        ["No.", "You'll be back. Everyone's back."],
      ],
    ],
    mark: ["He's still looking at me. Is he looking at me?", [["He looks at everyone.", "That's worse."]]],
    guard: ["Business is inside. Or move along.", [["Just looking.", "Look from further off."]]],
    colA: ["Private matter. Walk on.", [["Walking.", null]]],
    colB: ["Friendly reminder, that's all this is.", [["Doesn't look friendly.", "Then don't look."]]],
    debtor: ["Don't. Just keep walking. Please.", [["Need help?", "I need six hundred cells. Have you got six hundred cells?"]]],
    patient: [
      "Wait your turn. There's a bench. Sort of.",
      [["What happened to you?", "Panel came off in my hand. Then the hand came off the panel."]],
    ],
    mender: [
      "Mender. Patches, stitches, no questions.",
      [
        ["Is it clean in there?", "Cleaner than out here."],
        ["Later.", null],
      ],
    ],
    keeper: ["Filters, seals, ration bricks. Cash only.", [["What's cheap?", "Nothing. Some things are less dear."]]],
    buyer: ["Eleven for a filter. Eleven.", [["Is that a lot?", "It was seven last cycle."]]],
    preach: [
      "Keep your hands your own, runner.",
      [
        ["What does that mean?", "Whatever thinks for you, owns you."],
        ["Not today.", "Every day is today."],
      ],
    ],
    lis1: ["He's here every shift. Same words.", [["Do you believe him?", "I believe he's warmer than my berth."]]],
    lis2: ["Hush. This is the good part.", [["Sorry.", null]]],
    dyn1: ["Fourteen hours on the crank. Mind out.", [["Long shift?", "Every shift's the long one."]]],
    dyn2: [
      "Grid's short again. They'll want us back early.",
      [["Who does the grid feed?", "Up top first. Then whatever's left."]],
    ],
    dyn3: ["Can't feel my arms. Don't ask me anything.", [["Sorry.", null]]],
    dyn4: ["Home, food, sleep. In that order if I'm lucky.", [["Good luck.", "Luck's for runners."]]],
    gA: ["Keep it moving. No crowding the rail.", [["Trouble here?", "Not while we're walking."]]],
    gB: ["Quiet shift. Don't make it loud.", [["Wouldn't dream of it.", null]]],
    lean1: ["Busier down there than out on the runs.", [["Anything worth doing?", "Watching. Watching's free."]]],
    lean2: ["New face. Fresh from the Row?", [["Is it that obvious?", "You're looking up. Nobody here looks up."]]],
    stallA: ["Hot broth, real salt. Two cells a cup.", [["Real salt?", "Real enough."]]],
    stallB: ["Charge packs, tested. Mostly tested.", [["Mostly?", "The ones that fail, I test again."]]],
    shopper: ["Don't buy the broth. Trust me.", [["Why not?", "Ask what the salt is."]]],
    sitA: ["Sit if you want. Bench doesn't care.", [["Waiting for someone?", "For the shift bell. Same as everyone."]]],
    sitB: ["The fountain ran once. Before my time.", [["What happened?", "Someone needed the pump more."]]],
    drunk: ["The door's always open. They just never let you out.", [["Good bar?", "Only bar. That makes it good."]]],
    beggar: [
      "A cell? One cell, runner.",
      [
        ["Here.", "The Oath keep you."],
        ["Sorry.", "Everyone is."],
      ],
    ],
  };
  if (typeof addChat === "function")
    for (const [id, [text, opts]] of Object.entries(CHATS)) addChat("well-" + id, { text, opts });
  const K = {
    clerk: L({ skin: 4, hair: 15, style: "bun", suit: 9, dark: 15, acc: 13, brow: "thin" }),
    q1: L({ skin: 3, hair: 0, style: "short", suit: 13, dark: 14, acc: 12 }),
    q2: L({ skin: 12, hair: 15, style: "ponytail", suit: 3, dark: 0, acc: 4, ...COAT }),
    q3: L({ skin: 4, hair: 8, style: "mohawk", suit: 8, dark: 15, acc: 10 }),
    q4: L({ skin: 13, hair: 13, style: "bald", suit: 14, dark: 15, acc: 2, build: 2 }),
    q5: L({ skin: 3, hair: 15, style: "afro", suit: 7, dark: 15, acc: 13 }),
    tout: L({ skin: 4, hair: 0, style: "crest", suit: 4, dark: 15, acc: 3, ...COAT }),
    mark: L({ skin: 12, hair: 8, style: "fringe", suit: 15, dark: 14, acc: 11 }),
    guard: L({ skin: 13, hair: 0, style: "buzz", suit: 15, dark: 0, acc: 2, build: 2, ...COAT }),
    colA: L({ skin: 3, hair: 15, style: "buzz", suit: 15, dark: 0, acc: 2, build: 2, ...COAT }),
    colB: L({ skin: 4, hair: 0, style: "short", suit: 15, dark: 0, acc: 2, ...COAT }),
    debtor: L({ skin: 12, hair: 13, style: "long", suit: 6, dark: 14, acc: 12, beard: 13, bst: "stubble" }),
    patient: L({ skin: 3, hair: 8, style: "short", suit: 13, dark: 15, acc: 4, bandage: true }),
    mender: L({
      skin: 13,
      hair: 15,
      style: "bald",
      suit: 12,
      dark: 15,
      acc: 22,
      beard: 15,
      bst: "full",
      hand: "cig",
      coat: true,
    }),
    keeper: L({ skin: 4, hair: 13, style: "short", suit: 10, dark: 15, acc: 13, beard: 13, bst: "full", build: 2 }),
    buyer: L({ skin: 12, hair: 15, style: "bun", suit: 2, dark: 15, acc: 3, brow: "thin" }),
    preach: L({ skin: 3, hair: 12, style: "long", suit: 12, dark: 15, acc: 4, beard: 12, bst: "full", ...COAT, hood: 13 }),
    lis1: L({ skin: 4, hair: 0, style: "buzz", suit: 14, dark: 15, acc: 3 }),
    lis2: L({ skin: 13, hair: 15, style: "ponytail", suit: 3, dark: 14, acc: 4 }),
    dyn1: L({ skin: 4, hair: 0, style: "buzz", suit: 5, dark: 15, acc: 4, build: 2 }),
    dyn2: L({ skin: 12, hair: 15, style: "short", suit: 5, dark: 15, acc: 4 }),
    dyn3: L({ skin: 3, hair: 13, style: "bald", suit: 5, dark: 14, acc: 4, build: 2 }),
    dyn4: L({ skin: 13, hair: 8, style: "bun", suit: 5, dark: 15, acc: 4, brow: "thin" }),
    gA: L({ skin: 4, hair: 0, style: "buzz", suit: 8, dark: 0, acc: 12, build: 2, ...COAT, hood: 8 }),
    gB: L({ skin: 12, hair: 15, style: "short", suit: 8, dark: 0, acc: 12, ...COAT, hood: 8 }),
    lean1: L({ skin: 3, hair: 0, style: "mohawk", suit: 7, dark: 15, acc: 10 }),
    lean2: L({ skin: 12, hair: 15, style: "bun", suit: 14, dark: 15, acc: 11, brow: "thin" }),
    stallA: L({ skin: 13, hair: 13, style: "short", suit: 10, dark: 14, acc: 13, beard: 13, bst: "stubble" }),
    stallB: L({ skin: 4, hair: 15, style: "ponytail", suit: 2, dark: 15, acc: 27 }),
    shopper: L({ skin: 12, hair: 0, style: "fringe", suit: 13, dark: 15, acc: 4, ...COAT }),
    sitA: L({ skin: 3, hair: 13, style: "long", suit: 14, dark: 0, acc: 12, ...COAT }),
    sitB: L({ skin: 13, hair: 15, style: "monk", suit: 12, dark: 14, acc: 4, beard: 15, bst: "full" }),
    drunk: L({ skin: 3, hair: 8, style: "afro", suit: 1, dark: 15, acc: 10, beard: 8, bst: "stubble" }),
    beggar: L({ skin: 12, hair: 13, style: "long", suit: 15, dark: 0, acc: 14, ...COAT, hood: 14 }),
  };
  // a cast line: who, where, facing, shown name, voice, pose and their talk
  const cast = (id, look, at, face, name, voice, extra = "") =>
    `cast ${id} = ${K[look]} at ${at} face ${face} name "${name}" voice ${voice} ${extra} chat well-${look}`;
  // ---- the Hiring Hall: a queue along its front and a clerk at the window calling numbers ----
  const q = i => ua("hall", -0.75, 1.1 + i * 0.85),
    win = ua("hall", -0.55, 0),
    clerkAt = ua("hall", 0.55, 0);
  addLifeScene(`
scene hallq "The Hiring Hall queue"
${cast("clerk", "clerk", clerkAt, win, "Clerk", "woman")}
${cast("q1", "q1", q(0), win, "Runner", "mid")}
${cast("q2", "q2", q(1), q(0), "Runner", "woman")}
${cast("q3", "q3", q(2), q(1), "Runner", "high")}
${cast("q4", "q4", q(3), q(2), "Runner", "deep", "pose cross")}
${cast("q5", "q5", q(4), q(3), "Runner", "low")}
0     clerk feel bored .9
0     q2 feel tired .8
1     say clerk "Number forty-one." for 1.6
3     q1 walk to ${win} speed 0.8 face ${clerkAt}
4.4   say q1 "That's me. Any runs?" for 1.6
6.2   say clerk "Not for solo. Next." for 1.6
8     q1 react shrug
8.6   say q1 "Next shift, then." for 1.4
10    q1 walk to ${q(0)} speed 0.7 face ${win}
12    say q3 "Third week I've stood here." for 2
14.5  say q2 "Stand closer. They count heads." for 2
17    q4 react sigh
18    say clerk "Forty-two." for 1.4
19.6  say q5 "Forty-two is the other line." for 1.8
21.8  say clerk "Then why is it in my hand?" for 2
26    wait 0.1
`);
  // ---- the loan sharks: a tout works the lane, a guard at the grille ----
  addLifeScene(`
scene tout "The loan sharks' tout"
${cast("tout", "tout", ua("loan", -0.8, 0.6), ua("loan", -1.8, 1.6), "Tout", "mid")}
${cast("mark", "mark", ua("loan", -1.9, 2.2), ua("loan", -0.8, 0.6), "Runner", "high")}
${cast("gd", "guard", ua("loan", -0.45, -1.05), ua("loan", -2, -1.05), "Guard", "deep", "pose cross")}
cast cells = item cells at ${ua("loan", -0.8, 0.6)} 0.45 hidden
0     mark feel wary .7
0     gd feel bored 1
0     tout hold cells offer
1     say tout "Cells today. Pay next run." for 2
3.5   mark walk to ${ua("loan", -1.4, 1.5)} speed 0.5 face ${ua("loan", -0.8, 0.6)}
5     say mark "What's the next run worth?" for 1.8
7.2   say tout "Whatever it is, you owe us a tenth." for 2.2
9.8   say mark "A tenth of what?" for 1.4
11.6  say tout "Of everything." for 1.6
13.4  mark react scoff
14    mark walk to ${ua("loan", -1.9, 2.2)} speed 0.6 face ${ua("loan", -0.8, 0.6)}
16    say tout "We're here when you're hungry!" for 2
20    wait 0.1
`);
  // ---- two collectors lean on a debtor against the parapet of the top ring ----
  const cA = pt(48, -0.1),
    cB = pt(52, 0.1),
    dd = pt(50, -1.0);
  addLifeScene(`
scene collect "Two collectors and a debtor"
${cast("ca", "colA", cA, dd, "Collector", "deep")}
${cast("cb", "colB", cB, dd, "Collector", "low")}
${cast("db", "debtor", dd, pt(50, 0.5), "Debtor", "mid")}
0     db feel afraid .8
0     ca feel calm .8
0.5   say ca "Six hundred cells. End of the shift." for 2
3     say db "It's not due till the next cycle." for 2
5.4   say cb "It's due when we say." for 1.8
7.4   ca walk to ${pt(50, -0.4)} speed 0.8
8.2   ca touch both db.chest flat over .3
8.8   db react recoil
9.2   say db "I'll have it. I swear on the Oath." for 2
11.6  say ca "The Oath doesn't pay." for 1.8
13.4  ca release both over .4
13.8  ca walk to ${cA} speed 0.8 face ${dd}
14.8  cb touch R db.shoulderR flat over .5
15.6  say cb "End of the shift. Friendly reminder." for 2.2
18    cb release R over .5
18.6  db react sigh
23    wait 0.1
`);
  // ---- the clinic: a patient on the bench inside its white light, the mender smoking at the door ----
  addLifeScene(`
scene clinic "The patient and the mender"
${cast("pa", "patient", ua("clinic", 0.62, 0), ua("clinic", -1, 0), "Patient", "mid", "pose sit")}
${cast("mn", "mender", ua("clinic", -0.55, 1.15), ua("clinic", 0, 0), "Mender", "deep")}
0     pa feel hurt .8
0     mn feel tired .8
1     say pa "Does it have to hurt this much?" for 2
3.6   mn react sigh
4.2   say mn "It's cheaper when it hurts." for 2
6.8   say pa "That's not how it works." for 1.8
9     say mn "Here it is." for 1.4
11    say mn "Come back next shift. Bring the other half of the fee." for 3.4
15    pa react sigh
19    wait 0.1
`);
  // ---- a price argued at the general store's shutter ----
  addLifeScene(`
scene haggle "A price at the store"
${cast("kp", "keeper", ua("store", 0.55, -1), ua("store", -1, -1), "Keeper", "low")}
${cast("by", "buyer", ua("store", -0.6, -1), ua("store", 0.5, -1), "Buyer", "woman")}
0     kp feel calm .7
0     by feel tense .6
1     say by "Eleven cells for a filter?" for 1.8
3.2   say kp "It's a good filter." for 1.6
5.2   say by "Same filter as last cycle. Seven." for 2
7.6   kp react scoff
8.2   say kp "Ten. And I'm losing on it." for 2
10.6  by pose hands
11    say by "Nine, and you keep your pride." for 2
13.4  say kp "...Nine. Out of my shop." for 2
15.8  by react nod
20    wait 0.1
`);
  // ---- a preacher of the Oath on the plaza, two listening ----
  const pz = G.plaza,
    prAt = xy([pz[0] + 3.2, pz[1] + 0.4]),
    l1 = xy([pz[0] + 2.0, pz[1] + 1.3]),
    l2 = xy([pz[0] + 2.2, pz[1] - 0.8]);
  addLifeScene(`
scene preach "A preacher of the Oath"
${cast("pr", "preach", prAt, xy(pz), "Preacher", "old")}
${cast("la", "lis1", l1, prAt, "Runner", "mid", "pose cross")}
${cast("lb", "lis2", l2, prAt, "Runner", "woman")}
0     pr feel proud .8
1     pr pose explain
1     say pr "The machines ate the Earth." for 2.2
4     say pr "They will not have us!" for 1.8
6.2   pr pose hands
6.8   say pr "Keep your hands your own. Keep your hearts your own." for 3
10.4  lb react nod
11.6  pr pose explain
12    say pr "Whatever thinks for you, owns you." for 2.6
15    say la "Does it own my rent?" for 1.6
17    la react scoff
17.6  say pr "The Oath will keep you warm, brother." for 2.4
21    pr pose idle
24    wait 0.1
`);
  // ---- dynamo workers trudging down the top ring and back up, in a line ----
  const trail = (a, b, o) => {
    const p = [];
    for (let g = a; a < b ? g <= b : g >= b; g += a < b ? 3 : -3) p.push(pt(g, o));
    return p.join(", ");
  };
  addLifeScene(`
scene dynamo "Dynamo workers going home"
${cast("d1", "dyn1", pt(30, 0.3), pt(33, 0.3), "Dynamo hand", "deep")}
${cast("d2", "dyn2", pt(27, -0.4), pt(30, -0.4), "Dynamo hand", "mid")}
${cast("d3", "dyn3", pt(24, 0.4), pt(27, 0.4), "Dynamo hand", "low")}
${cast("d4", "dyn4", pt(21, -0.3), pt(24, -0.3), "Dynamo hand", "woman")}
0     d1 feel tired 1
0     d2 feel tired 1
0     d3 feel tired 1
0     d4 feel tired 1
0.2   d1 walk to ${trail(33, 57, 0.3)} speed 0.5
0.8   d2 walk to ${trail(30, 55, -0.4)} speed 0.5
1.4   d3 walk to ${trail(27, 53, 0.4)} speed 0.5
2     d4 walk to ${trail(24, 51, -0.3)} speed 0.5
8     say d3 "Twelve hours on the crank." for 2
12    say d2 "Fourteen next shift." for 2
16    say d4 "They say the grid's short again." for 2.2
21    say d1 "Grid's always short. We're what makes it long." for 2.6
40    d1 walk to ${trail(57, 30, 0.3)} speed 0.55 face ${pt(33, 0.3)}
40.6  d2 walk to ${trail(55, 27, -0.4)} speed 0.55 face ${pt(30, -0.4)}
41.2  d3 walk to ${trail(53, 24, 0.4)} speed 0.55 face ${pt(27, 0.4)}
41.8  d4 walk to ${trail(51, 21, -0.3)} speed 0.55 face ${pt(24, -0.3)}
84    wait 0.1
`);
  // ---- a warden pair walks the inner ring, down and back ----
  addLifeScene(`
scene guards "A warden pair walks the inner ring"
${cast("ga", "gA", pt(86, 0.5), pt(89, 0.5), "Warden", "deep")}
${cast("gb", "gB", pt(85, -0.5), pt(88, -0.5), "Warden", "mid")}
0     ga feel calm .9
0     gb feel bored .9
0.2   ga walk to ${trail(89, 113, 0.5)} speed 0.75
0.2   gb walk to ${trail(88, 112, -0.5)} speed 0.75
9     say gb "Quiet shift." for 1.4
12    say ga "Don't say that." for 1.4
15    say gb "Quiet. Shift." for 1.4
17.5  ga react sigh
36    ga walk to ${trail(113, 89, 0.5)} speed 0.75 face ${pt(89, 0.5)}
36    gb walk to ${trail(112, 88, -0.5)} speed 0.75 face ${pt(88, -0.5)}
72    wait 0.1
`);
  // ---- two runners lean on the parapet at the top of the ramp, looking down (in the arrival view) ----
  addLifeScene(`
scene leaners "Two runners on the parapet"
${cast("a", "lean1", pt(6, -1.0), pt(6, -3), "Runner", "mid", "pose cross")}
${cast("b", "lean2", pt(8.5, -1.0), pt(8.5, -3), "Runner", "woman")}
0     a feel bored .8
2     say a "Hall's busier than the runs." for 2
4.6   say b "Hall's all there is." for 2
7     a look at b
8     say a "They say the Stranger's paying again." for 2.2
10.8  say b "They say a lot." for 1.6
13    a react shrug
17    wait 0.1
`);
  // ---- the market stalls near the ramp's foot: two keepers and someone shopping between them ----
  const sA = G.stalls[0],
    sB = G.stalls[2],
    before = (s, k = 0.75) => xy([s.x + Math.cos(s.fa) * k, s.y + Math.sin(s.fa) * k]),
    behind = s => xy([s.x - Math.cos(s.fa) * 0.42, s.y - Math.sin(s.fa) * 0.42]);
  addLifeScene(`
scene stalls "Stall keepers and a shopper"
${cast("ka", "stallA", behind(sA), before(sA), "Broth seller", "low")}
${cast("kb", "stallB", behind(sB), before(sB), "Pack seller", "woman")}
${cast("sh", "shopper", before(sA), behind(sA), "Runner", "mid")}
0     sh feel tense .5
1     say ka "Hot broth. Real salt." for 1.8
3.4   say sh "What's in it?" for 1.4
5.2   say ka "Broth." for 1.2
7     sh react scoff
7.6   sh walk to ${before(sB)} speed 0.6 face ${behind(sB)}
11    say kb "Charge packs. Tested." for 1.6
13.2  say sh "Tested how?" for 1.4
15    say kb "They didn't explode." for 1.8
17.4  sh react nod
18.2  sh walk to ${before(sA)} speed 0.6 face ${behind(sA)}
22    say ka "Back for the broth?" for 1.6
24    wait 0.1
`);
  // ---- two on the benches round the dead drain ----
  const b0 = G.benches[0],
    b2 = G.benches[2];
  addLifeScene(`
scene benches "Waiting on the benches"
${cast("sa", "sitA", xy(b0), `${f2(b0[0] + Math.cos(b0[2]))} ${f2(b0[1] + Math.sin(b0[2]))}`, "Runner", "woman", "pose sit")}
${cast("sb", "sitB", xy(b2), `${f2(b2[0] + Math.cos(b2[2]))} ${f2(b2[1] + Math.sin(b2[2]))}`, "Old runner", "old", "pose sit")}
0     sa feel tired .8
3     say sb "Fountain ran once. Before your time." for 2.2
6     say sa "Before everyone's time." for 1.8
9     sb react laugh
15    wait 0.1
`);
  // ---- a drunk before the Dry Cell's door, a beggar by the lift ----
  const bd = G.barDoor,
    dk = xy([bd.out[0] - 1.6, bd.out[1] + 1.4]),
    dk2 = xy([bd.out[0] + 1.2, bd.out[1] + 1.6]);
  addLifeScene(`
scene drunk "A drunk outside the Dry Cell"
${cast("dr", "drunk", dk, `${f2(bd.x)} ${f2(bd.y)}`, "Drunk", "low")}
0     dr feel drunk 1
1     dr walk to ${dk2} speed 0.35
3     say dr "...Always open." for 1.6
5     dr walk to ${dk} speed 0.3
7.6   say dr "Door's always open. Funny. They never let you out." for 3.4
10.6  dr react laugh
14    wait 0.1
`);
  addLifeScene(`
scene beggar "A beggar on the landing"
${cast("bg", "beggar", xy([G.C - 3.3, G.C + 13.5]), xy([G.C - 1, G.C + 11.5]), "Beggar", "oldwoman", "pose crouch")}
0     bg feel sad .8
3     say bg "Any cells? One cell?" for 2
9     say bg "Spare a ration brick." for 2
15    bg react sigh
18    wait 0.1
`);
  // the Dry Cell's one horn, heard faintly and dull through its door while you are near it (`music` in a life scene: LIFE.md)
  addLifeScene(`
scene barhorn "The horn through the Dry Cell's door"
cast hn = item cells at ${f2(bd.x)} ${f2(bd.y)} 0.4 hidden
music tired at ${xy(bd.out)} vol .5 muffled
0     wait 20
`);
  addLife("well", [
    { scene: "barhorn", near: [bd.x, bd.y, 15], loop: true },
    { scene: "hallq", near: [...G.unit.hall.at(-1, 1), 24], loop: true },
    { scene: "tout", near: [...G.unit.loan.at(-1, 1), 16], loop: true },
    { scene: "collect", near: [...G.at(50, -0.5), 18], loop: true },
    { scene: "clinic", near: [...G.unit.clinic.at(-1, 0), 14], loop: true },
    { scene: "haggle", near: [...G.unit.store.at(-1, -1), 16], loop: true },
    { scene: "preach", near: [...G.plaza, 20], loop: true },
    { scene: "dynamo", always: true, loop: true },
    { scene: "guards", always: true, loop: true },
    { scene: "leaners", always: true, loop: true },
    { scene: "stalls", near: [sA.x, sA.y, 16], loop: true },
    { scene: "benches", near: [...G.plaza, 16], loop: true },
    { scene: "drunk", near: [bd.x, bd.y, 14], loop: true },
    { scene: "beggar", near: [G.C, G.C + 13, 10], loop: true },
  ]);
})();

// ===== Life in the Well: the people of the main hall, busy with each other (played by js/18v-life.js; how to write one: LIFE.md) =====
// Where things are comes from the level (content/levels/well.js shares WELL_GEO): `unit[id].at(out, along)` is a point before a
// unit's front (out cells from its face into the floor, along cells south of its door), `shops[id].at(out, along)` the same for
// the plaza's shops and stalls, `stalls`, `stools`, `cases`, `plaza`, `barDoor`, `dock` (the docks corridor).
// The hall's plan is in the level file; here: the deck is y 23..27 (the lift at 16, 28), the stair runs north along x 14..18
// (flight A y 18..23, the landing y 15..18, flight B y 10..15), the plaza is y 3..14, the docks corridor runs east from x 30 at y 24..26.
// Every person has a short talk (`chat ID`, js/18w-chat.js `addChat`), written for who they are and what they are doing.
(() => {
  const G = WELL_GEO,
    f2 = n => n.toFixed(2),
    xy = p => p.map(f2).join(" "),
    P = (x, y) => f2(x) + " " + f2(y),
    ua = (id, o, a = 0) => xy(G.unit[id].at(o, a)),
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
      "Wait your turn. There's a crate. Sort of.",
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
    dyn1: ["Fourteen hours on the crank. Mind out.", [["Long shift?", "Every shift's the long one."]]],
    dyn2: [
      "Grid's short again. They'll want us back early.",
      [["Who does the grid feed?", "Up top first. Then whatever's left."]],
    ],
    dyn3: ["Can't feel my arms. Don't ask me anything.", [["Sorry.", null]]],
    gA: ["Keep it moving. No crowding the rail.", [["Trouble here?", "Not while we're walking."]]],
    gB: ["Quiet shift. Don't make it loud.", [["Wouldn't dream of it.", null]]],
    lean1: ["Busier down there than out on the runs.", [["Anything worth doing?", "Watching. Watching's free."]]],
    lean2: ["New face. Fresh from the Row?", [["Is it that obvious?", "You're looking up. Nobody here looks up."]]],
    stallA: ["Hot broth, real salt. Two cells a cup.", [["Real salt?", "Real enough."]]],
    stallB: ["Charge packs, tested. Mostly tested.", [["Mostly?", "The ones that fail, I test again."]]],
    shopper: ["Don't buy the broth. Trust me.", [["Why not?", "Ask what the salt is."]]],
    sitA: ["Sit if you want. Crate doesn't care.", [["Waiting for someone?", "For the shift bell. Same as everyone."]]],
    sitB: ["The fountain ran once. Before my time.", [["What happened?", "Someone needed the pump more."]]],
    drunk: ["The door's always open. They just never let you out.", [["Good bar?", "Only bar. That makes it good."]]],
    eater: ["Best meal in the Well. Only meal in the Well.", [["Worth a cell?", "It's hot. That's worth a cell."]]],
    water: ["A cell a litre now. For water.", [["Who sets the price?", "Whoever owns the pipe."]]],
    tech: [
      "If it sparks, I can fix it. If it smokes, I could have.",
      [["Busy?", "Everything here is broken. I'm never not busy."]],
    ],
    trader: [
      "Parts, pulled and tested. No returns.",
      [
        ["Where do they come from?", "Ships that don't need them any more."],
        ["Just looking.", null],
      ],
    ],
    pbuyer: ["Nine cells for a seal with a crack in it.", [["Will you pay?", "The pump doesn't care about my pride."]]],
    reader: [
      "Crew of four. Crew of six. Nothing for one.",
      [["Nothing at all?", "Not on the boards. Solo work goes by word. Try the bar."]],
    ],
    cloth: ["Suit liners, hardly worn. Patches free.", [["Hardly worn?", "The last owner made no complaint."]]],
    ration: ["Ration bricks. Dated, not dead.", [["How old?", "Older than you. Keeps better, too."]]],
    dockg: [
      "Docks are closed to walk-ins. Crew and cargo only.",
      [
        ["When do they open?", "When you've a berth on a ship. You haven't."],
        ["Fine.", null],
      ],
    ],
    dockok: ["You're with him. Go on through, runner.", [["Who is he?", "Pays his berth fees. That's all I ask of anyone."]]],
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
    pawn: L({ skin: 13, hair: 12, style: "bald", suit: 11, dark: 15, acc: 22, beard: 12, bst: "full", build: 2, ...COAT }),
    fence: L({ skin: 12, hair: 13, style: "short", suit: 6, dark: 14, acc: 10, brow: "thin", ...COAT, hood: 6 }),
    keeper: L({ skin: 4, hair: 13, style: "short", suit: 10, dark: 15, acc: 13, beard: 13, bst: "full", build: 2 }),
    buyer: L({ skin: 12, hair: 15, style: "bun", suit: 2, dark: 15, acc: 3, brow: "thin" }),
    preach: L({ skin: 3, hair: 12, style: "long", suit: 12, dark: 15, acc: 4, beard: 12, bst: "full", ...COAT, hood: 13 }),
    lis1: L({ skin: 4, hair: 0, style: "buzz", suit: 14, dark: 15, acc: 3 }),
    dyn1: L({ skin: 4, hair: 0, style: "buzz", suit: 5, dark: 15, acc: 4, build: 2 }),
    dyn2: L({ skin: 12, hair: 15, style: "short", suit: 5, dark: 15, acc: 4 }),
    dyn3: L({ skin: 3, hair: 13, style: "bald", suit: 5, dark: 14, acc: 4, build: 2 }),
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
    cook: L({ skin: 13, hair: 0, style: "bun", suit: 12, dark: 14, acc: 3, build: 2 }),
    eater: L({ skin: 4, hair: 8, style: "short", suit: 7, dark: 15, acc: 4 }),
    water: L({ skin: 3, hair: 15, style: "ponytail", suit: 9, dark: 15, acc: 10, ...COAT }),
    tech: L({ skin: 12, hair: 0, style: "mohawk", suit: 3, dark: 15, acc: 13, beard: 0, bst: "stubble" }),
    trader: L({ skin: 4, hair: 13, style: "bald", suit: 7, dark: 0, acc: 11, beard: 13, bst: "full", build: 2, ...COAT }),
    pbuyer: L({ skin: 13, hair: 8, style: "fringe", suit: 14, dark: 15, acc: 4 }),
    reader: L({ skin: 3, hair: 0, style: "crest", suit: 6, dark: 15, acc: 12, ...COAT }),
    cloth: L({ skin: 12, hair: 15, style: "long", suit: 1, dark: 15, acc: 4, brow: "thin" }),
    ration: L({ skin: 4, hair: 0, style: "buzz", suit: 9, dark: 14, acc: 13, build: 2 }),
    dockg: L({ skin: 13, hair: 0, style: "buzz", suit: 8, dark: 0, acc: 11, build: 2, ...COAT, hood: 8 }),
    beggar: L({ skin: 12, hair: 13, style: "long", suit: 15, dark: 0, acc: 14, ...COAT, hood: 14 }),
  };
  // a cast line: who, where, facing, shown name, voice, pose and their talk
  const cast = (id, look, at, face, name, voice, extra = "") =>
    `cast ${id} = ${K[look]} at ${at} face ${face} name "${name}" voice ${voice} ${extra} chat well-${look}`;
  // ---- the Hiring Hall (top gallery, west): a clerk at her desk calling numbers, a queue along the gallery toward the deck ----
  const win = ua("hall", 0.9, -1),
    clerkAt = ua("hall", -0.45, -1), // inside the Hall's bay, behind its counter
    q = i => (i ? ua("hall", 1.6, -1 + i * 0.85) : win);
  addLifeScene(`
scene hallq "The Hiring Hall queue"
${cast("clerk", "clerk", clerkAt, win, "Clerk", "woman")}
${cast("q1", "q1", q(1), win, "Runner", "mid")}
${cast("q2", "q2", q(2), q(1), "Runner", "woman")}
${cast("q3", "q3", q(3), q(2), "Runner", "high")}
0     clerk feel bored .9
0     q2 feel tired .8
1     say clerk "Number forty-one." for 1.6
3     q1 walk to ${win} speed 0.8 face ${clerkAt}
4.4   say q1 "That's me. Any runs?" for 1.6
6.2   say clerk "Not for solo. Next." for 1.6
8     q1 react shrug
8.6   say q1 "Next shift, then." for 1.4
10    q1 walk to ${q(1)} speed 0.7 face ${win}
12    say q3 "Third week I've stood here." for 2
14.5  say q2 "Stand closer. They count heads." for 2
17    q2 react sigh
18    say clerk "Forty-two." for 1.4
19.6  say q3 "Forty-two is the other line." for 1.8
21.8  say clerk "Then why is it in my hand?" for 2
26    wait 0.1
`);
  // ---- the loan sharks (under the west gallery, on the market terrace): a tout works the terrace, a guard at the door ----
  addLifeScene(`
scene tout "The loan sharks' tout"
${cast("tout", "tout", ua("loan", 1.2, 0.6), ua("loan", 2.2, 1.4), "Tout", "mid")}
${cast("mark", "mark", ua("loan", 2.4, 1.6), ua("loan", 1.2, 0.6), "Runner", "high")}
${cast("gd", "guard", ua("loan", 0.4, -0.75), ua("loan", 2, -0.75), "Guard", "deep", "pose cross")}
cast cells = item cells at ${ua("loan", 1.2, 0.6)} 0.45 hidden
0     mark feel wary .7
0     gd feel bored 1
0     tout hold cells offer
1     say tout "Cells today. Pay next run." for 2
3.5   mark walk to ${ua("loan", 1.9, 1.2)} speed 0.5 face ${ua("loan", 1.2, 0.6)}
5     say mark "What's the next run worth?" for 1.8
7.2   say tout "Whatever it is, you owe us a tenth." for 2.2
9.8   say mark "A tenth of what?" for 1.4
11.6  say tout "Of everything." for 1.6
13.4  mark react scoff
14    mark walk to ${ua("loan", 2.4, 1.6)} speed 0.6 face ${ua("loan", 1.2, 0.6)}
16    say tout "We're here when you're hungry!" for 2
20    wait 0.1
`);
  // ---- two collectors lean on a debtor against the rail of the east terrace, before the debt collector's door ----
  const cA = P(20.0, 16.25),
    cB = P(21.0, 16.3),
    dd = P(20.5, 15.42);
  addLifeScene(`
scene collect "Two collectors and a debtor"
${cast("ca", "colA", cA, dd, "Collector", "deep")}
${cast("cb", "colB", cB, dd, "Collector", "low")}
${cast("db", "debtor", dd, P(20.5, 17), "Debtor", "mid")}
0     db feel afraid .8
0     ca feel calm .8
0.5   say ca "Six hundred cells. End of the shift." for 2
3     say db "It's not due till the next cycle." for 2
5.4   say cb "It's due when we say." for 1.8
7.4   ca walk to ${P(20.2, 15.95)} speed 0.8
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
  // ---- the clinic (under the west gallery, past the landing): a patient on a case under its window, the mender smoking at the door ----
  addLifeScene(`
scene clinic "The patient and the mender"
${cast("pa", "patient", ua("clinic", 0.3, 1), ua("clinic", 2, 1), "Patient", "mid", "pose sit")}
${cast("mn", "mender", ua("clinic", 0.45, -0.7), ua("clinic", 0.3, 1), "Mender", "deep")}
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
  // ---- a price argued over the general store's counter (top gallery, east) ----
  addLifeScene(`
scene haggle "A price at the store"
${cast("kp", "keeper", ua("store", -0.45, 0), ua("store", 2, 0), "Keeper", "low")}
${cast("by", "buyer", ua("store", 0.75, 0), ua("store", -0.45, 0), "Buyer", "woman")}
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
17    by pose idle
20    wait 0.1
`);
  // ---- a preacher of the Oath on the landing, west of the stair, one listening ----
  const prAt = P(11.2, 16.6),
    l1 = P(12.4, 17.2);
  addLifeScene(`
scene preach "A preacher of the Oath"
${cast("pr", "preach", prAt, P(13.4, 17.1), "Preacher", "old")}
${cast("la", "lis1", l1, prAt, "Runner", "mid", "pose cross")}
0     pr feel proud .8
1     pr pose explain
1     say pr "The machines ate the Earth." for 2.2
4     say pr "They will not have us!" for 1.8
6.2   pr pose hands
6.8   say pr "Keep your hands your own. Keep your hearts your own." for 3
11.6  pr pose explain
12    say pr "Whatever thinks for you, owns you." for 2.6
15    say la "Does it own my rent?" for 1.6
17    la react scoff
17.6  say pr "The Oath will keep you warm, brother." for 2.4
21    pr pose idle
24    wait 0.1
`);
  // ---- dynamo workers trudging home in a line: out of the docks corridor, along the deck, down flight A, across the
  // landing and up the west middle gallery, then back. They keep to the stair's west side
  const way = [
    [33, 25.3],
    [15, 25.3],
    [14.7, 22.6],
    [14.7, 17.4],
    [13.2, 16.8],
    [7.4, 16.8],
    [6.9, 5],
  ];
  const trail = (off, back) => (back ? way.slice(0, -1).reverse() : way.slice(1)).map(([x, y]) => P(x + off, y + off)).join(", ");
  const start = (i, off) => P(way[0][0] + i * 1.1, way[0][1] + off),
    end = (i, off) => P(way[6][0] + off, way[6][1] + off + i * 1.3),
    west = P(20, 25.3);
  addLifeScene(`
scene dynamo "Dynamo workers going home"
${cast("d1", "dyn1", start(0, 0.2), west, "Dynamo hand", "deep")}
${cast("d2", "dyn2", start(1, -0.2), west, "Dynamo hand", "mid")}
${cast("d3", "dyn3", start(2, 0.2), west, "Dynamo hand", "low")}
0     d1 feel tired 1
0     d2 feel tired 1
0     d3 feel tired 1
0.2   d1 walk to ${trail(0.2)}, ${end(0, 0.2)} speed 0.5
0.2   d2 walk to ${trail(-0.2)}, ${end(1, -0.2)} speed 0.5
0.2   d3 walk to ${trail(0.2)}, ${end(2, 0.2)} speed 0.5
8     say d3 "Twelve hours on the crank." for 2
12    say d2 "Fourteen next shift." for 2
16    say d3 "They say the grid's short again." for 2.2
21    say d1 "Grid's always short. We're what makes it long." for 2.6
130   d3 walk to ${trail(0.2, 1)}, ${start(2, 0.2)} speed 0.55 face ${west}
130   d2 walk to ${trail(-0.2, 1)}, ${start(1, -0.2)} speed 0.55 face ${west}
130   d1 walk to ${trail(0.2, 1)}, ${start(0, 0.2)} speed 0.55 face ${west}
260   wait 0.1
`);
  // ---- a warden pair walks the east top gallery, to its far end and back to the deck ----
  addLifeScene(`
scene guards "A warden pair walks the gallery"
${cast("ga", "gA", P(27.95, 22.5), P(27.95, 20), "Warden", "deep")}
${cast("gb", "gB", P(27.4, 23.3), P(27.4, 20), "Warden", "mid")}
0     ga feel calm .9
0     gb feel bored .9
0.2   ga walk to ${P(27.95, 14)}, ${P(27.95, 5)} speed 0.75
0.2   gb walk to ${P(27.4, 14.8)}, ${P(27.4, 5.8)} speed 0.75
9     say gb "Quiet shift." for 1.4
12    say ga "Don't say that." for 1.4
15    say gb "Quiet. Shift." for 1.4
17.5  ga react sigh
30    ga walk to ${P(27.95, 14)}, ${P(27.95, 22.5)} speed 0.75 face ${P(27.95, 20)}
30    gb walk to ${P(27.4, 14.8)}, ${P(27.4, 23.3)} speed 0.75 face ${P(27.4, 20)}
60    wait 0.1
`);
  // ---- two runners lean on the deck's rail west of the stair, looking down (in the arrival view) ----
  addLifeScene(`
scene leaners "Two runners on the rail"
${cast("a", "lean1", P(11.9, 23.36), P(11.9, 20), "Runner", "mid", "pose leanTable")}
${cast("b", "lean2", P(10.9, 23.36), P(10.9, 20), "Runner", "woman", "pose leanTable")}
0     a feel bored .8
2     say a "Hall's busier than the runs." for 2
4.6   say b "Hall's all there is." for 2
8     say a "They say the Stranger's paying again." for 2.2
10.8  say b "They say a lot." for 1.6
17    wait 0.1
`);
  // ---- the plaza's west row of stalls (broth, charge packs): two keepers and someone shopping between them ----
  const sA = G.stalls[0],
    sB = G.stalls[1],
    before = (s, k = 0.7) => xy([s.x + Math.cos(s.fa) * k, s.y + Math.sin(s.fa) * k]),
    behind = s => xy([s.x - Math.cos(s.fa) * 0.1, s.y - Math.sin(s.fa) * 0.1]);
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
12.5  say kb "Charge packs. Tested." for 1.6
14.7  say sh "Tested how?" for 1.4
16.5  say kb "They didn't explode." for 1.8
18.9  sh react nod
19.7  sh walk to ${before(sA)} speed 0.6 face ${behind(sA)}
25    say ka "Back for the broth?" for 1.6
27    wait 0.1
`);
  // ---- two on cargo cases under the lamp ring ----
  const b0 = G.cases[0],
    b1 = G.cases[1];
  addLifeScene(`
scene cases "Waiting on the cases"
${cast("sa", "sitA", xy(b0), `${f2(b0[0] + Math.cos(b0[2]))} ${f2(b0[1] + Math.sin(b0[2]))}`, "Runner", "woman", "pose sit")}
${cast("sb", "sitB", xy(b1), `${f2(b1[0] + Math.cos(b1[2]))} ${f2(b1[1] + Math.sin(b1[2]))}`, "Old runner", "old", "pose sit")}
0     sa feel tired .8
3     say sb "Fountain ran once. Before your time." for 2.2
6     say sa "Before everyone's time." for 1.8
9     sb react laugh
15    wait 0.1
`);
  // ---- a drunk before the Dry Cell's door, a beggar by the lift ----
  const bd = G.barDoor,
    dk = P(bd.out[0] - 2.2, bd.out[1] + 0.2),
    dk2 = P(bd.out[0] - 1.3, bd.out[1] + 0.9);
  addLifeScene(`
scene drunk "A drunk outside the Dry Cell"
${cast("dr", "drunk", dk, `${f2(bd.x)} ${f2(bd.y)}`, "Drunk", "low")}
0     dr feel drunk 1
1     dr walk to ${dk2} speed 0.35
3     say dr "...Always open." for 1.6
5     dr walk to ${dk} speed 0.3 face ${f2(bd.x)} ${f2(bd.y)}
7.6   say dr "Door's always open. Funny. They never let you out." for 3.4
10.6  dr react laugh
14    wait 0.1
`);
  addLifeScene(`
scene beggar "A beggar on the deck"
${cast("bg", "beggar", P(18.7, 27.4), P(16.5, 25.5), "Beggar", "oldwoman", "pose crouch")}
0     bg feel sad .8
3     say bg "Any cells? One cell?" for 2
9     say bg "Spare a ration brick." for 2
15    bg react sigh
18    wait 0.1
`);
  // ---- the plaza's other trades ----
  const SH = G.shops,
    sa = (id, o, a = 0) => xy(SH[id].at(o, a)),
    stool = G.stools[0];
  // the noodle counter: Tamsa behind it stirring her pot, someone eating on a stool. Her people and the stirring are shared with the
  // deals of her job (content/life/side-bowls.js), which start as this stands
  const BOWLS = (globalThis.BOWLS = globalThis.BOWLS || {}),
    pot = [11.51, 15.27];
  BOWLS.noodle = `
${cast("ck", "cook", P(11.5, 15.465), sa("noodle", 1), "Tamsa", "low", "pose work")}
${cast("et", "eater", xy(stool), sa("noodle", -0.5), "Runner", "mid", "pose perch+bar")}
cast pot = item noodlepot at ${P(...pot)} 0.469
cast lad = item ladle at ${P(pot[0] + 0.01, pot[1])} 0.486
0     ck feel calm .8
0     ck touch R lad top grip over .01
0     et loop perch+bar perch+bar perch+drink perch+bar every 2.4`;
  // the ladle never stops: round the pot once in 1.6 s, from t0 to t1 (both a whole number of turns, so it ends where it began)
  BOWLS.stir = (t0, t1) => {
    let out = "";
    for (let i = 1; i <= Math.round((t1 - t0) / 0.1); i++) {
      const a = ((i * 0.1) / 1.6) * 2 * Math.PI;
      out += `${(t0 + i * 0.1).toFixed(2)} lad at ${P(pot[0] + 0.01 * Math.cos(a), pot[1] + 0.01 * Math.sin(a))} 0.486\n`;
    }
    return out;
  };
  // after the loop: what she does for a line of a talk with you (`part`, LIFE.md). `dead`: the cell she was paid with, up between two
  // fingers for you to see, and down on the counter, where it stays
  addLifeScene(`
scene noodle "The noodle counter"${BOWLS.noodle}
cast dc = item deadcell at 11.30 15.40 0.34 hidden
2     say ck "Noodles. Hot. One cell." for 1.8
6     say et "What's the stock today?" for 1.6
8     say ck "Same as every day." for 1.6
10.2  say et "That's what worries me." for 1.8
${BOWLS.stir(0, 16)}
16    wait 0.1
16.2  part dead
16.3  ck look free over .4
${BOWLS.stir(16.2, 27.4)}
19.5  dc show
19.5  ck hold dc offer left
19.6  ck look at dc over .4
20.4  ck hold dc twofingers left over .8
20.5  ck look free over .5
23.2  ck hold dc twofingers left over .1
23.4  ck look at 11.465 15.11 0.47 over .4
23.3  ck touch L dc top flat over .3
23.6  ck push dc to 11.43 15.11 0.469 left over .5
24.4  sfx tink vol .8 at 11.43 15.11
24.45 emit bowlcell
24.45 dc hide
25.2  ck look free over .5
27.6  part again
27.7  ck look free over .5
${BOWLS.stir(27.6, 29.2)}
29.3  part boy
29.4  ck look at 9.2 9.1 0.3 over .7
29.5  ck touch L 11.22 15.2 0.6 point over .6
${BOWLS.stir(29.3, 34.1)}
31.6  ck release L over .5
32.4  ck look free over .6
34.2  part nothing
34.3  ck look at 9.2 9.1 0.3 over .9
${BOWLS.stir(34.2, 37.4)}
37.0  ck look free over .8
37.6  part
37.7  wait 0.05
`);
  // the water kiosk: someone at its hatch; the repair shop: the mender of machines at her bench inside its bay
  addLifeScene(`
scene water "At the water kiosk"
${cast("wb", "water", sa("water", 0.75), sa("water", 0), "Runner", "woman")}
0     wb feel tense .6
2     say wb "Two litres." for 1.2
5     say wb "...One, then. A cell a litre. For water." for 2.6
8.4   wb react sigh
14    wait 0.1
`);
  addLifeScene(`
scene repair "The repair bench"
${cast("tk", "tech", sa("repair", -0.5, 0.86), sa("repair", -0.5, 1.4), "Fixer", "high", "pose work")}
0     tk feel curious .5
3     say tk "Hold still, you old pump." for 1.8
9     say tk "There. Good for one more cycle." for 2
15    wait 0.1
`);
  // the parts trader inside his bay behind his counter, a buyer before it
  addLifeScene(`
scene parts "Parts and scrap"
${cast("tr", "trader", sa("parts", -0.62), sa("parts", 0.45), "Parts trader", "deep", "pose cross")}
${cast("pb", "pbuyer", sa("parts", 0.45), sa("parts", -0.62), "Runner", "mid")}
0     tr feel calm .8
1     say pb "A seal for a Mark Four pump." for 1.8
3.2   say tr "Got a Mark Three. File it down." for 2
5.6   say pb "That's not how seals work." for 1.8
7.8   say tr "It is down here." for 1.4
9.6   pb react sigh
15    wait 0.1
`);
  // the pawn keeper at his counter's door, and a man by the west pillar who sells what he should not (content/quests/intro-gun.js)
  addLifeScene(`
scene pawn "The pawn counter"
${cast("pk", "pawn", sa("pawn", 0.3, 0.95), sa("pawn", 2, 0.95), "Pawn keeper", "old", "pose cross")}
0     pk feel tired .7
4     say pk "Boots. Tools. Regrets. Nothing for free." for 2.4
12    wait 0.1
`);
  addLifeScene(`
scene fence "A man who sells off the books"
${cast("fn", "fence", P(9.4, 6.2), P(12, 6.4), "Runner", "low", "pose cross")}
0     fn feel wary .7
5     say fn "...Psst." for 1.2
12    wait 0.1
`);
  // the job boards beside the bar: a runner reading them; the east row's stall keepers
  addLifeScene(`
scene board "Reading the job boards"
${cast("rd", "reader", sa("board", 0.75), sa("board", 0), "Runner", "low", "pose cross")}
0     rd feel tired .6
3     say rd "Crew of four. Crew of six." for 2
6     say rd "Nothing for one. Never is." for 2
8.2   say rd "And nobody takes you unarmed. Pawn's got one gun on a hook." for 2.6
8.4   rd react sigh
14    wait 0.1
`);
  const sC = G.stalls[2],
    sR = G.stalls[3];
  addLifeScene(`
scene eastrow "The cloth and ration stalls"
${cast("kc", "cloth", behind(sC), before(sC), "Cloth seller", "woman")}
${cast("kr", "ration", behind(sR), before(sR), "Ration seller", "deep", "pose cross")}
0     kr feel bored .8
2     say kc "Suit liners! Hardly worn." for 1.8
7     say kr "Ration bricks. Dated, not dead." for 2.2
12    kc react shrug
18    wait 0.1
`);
  // ---- the docks gate at the corridor's end: a warden beside its door who turns walk-ins back ----
  const gate = G.dock.gate;
  addLifeScene(`
scene dockgate "The warden at the docks gate"
${cast("dg", "dockg", P(gate[0] - 0.75, gate[1] - 1), P(gate[0] - 6, gate[1]), "Dock warden", "deep", "pose cross")}
0     dg feel calm .9
1     say dg "Docks are closed to walk-ins." for 2.2
6     say dg "Crew and cargo only. Back to the hall." for 2.4
14    wait 0.1
`);
  // the same warden once the man walks you to the docks (js/18u-intro.js starts it, and ends `dockgate`): he lets you through
  addLifeScene(`
scene dockpass "The warden lets you through the docks gate"
${cast("dg", "dockg", P(gate[0] - 0.75, gate[1] - 1), P(gate[0] - 6, gate[1]), "Dock warden", "deep", "pose cross").replace("chat well-dockg", "chat well-dockok")}
0     dg feel calm .9
1.5   dg nod
2     say dg "With him? Go on through." for 2.2
14    wait 0.1
`);
  // the Dry Cell's one horn, heard faintly and dull through its door while you are near it (`music` in a life scene: LIFE.md)
  addLifeScene(`
scene barhorn "The horn through the Dry Cell's door"
cast hn = item cells at ${f2(bd.x)} ${f2(bd.y)} 0.4 hidden
music tired at ${xy(bd.out)} vol .5 muffled
0     wait 20
`);
  addLife("well", [
    { scene: "barhorn", near: [bd.x, bd.y, 13], loop: true },
    { scene: "hallq", near: [...G.unit.hall.at(1.5, 1), 22], loop: true },
    { scene: "tout", near: [...G.unit.loan.at(1.5, 1), 16], loop: true },
    { scene: "collect", near: [20.5, 16, 16], loop: true },
    { scene: "clinic", near: [...G.unit.clinic.at(1, 0), 14], loop: true },
    { scene: "haggle", near: [...G.unit.store.at(1.5, 0), 16], loop: true },
    { scene: "preach", near: [11.5, 16.3, 16], loop: true },
    { scene: "dynamo", always: true, loop: true },
    { scene: "guards", always: true, loop: true },
    { scene: "leaners", always: true, loop: true },
    { scene: "stalls", near: [sA.x, sA.y, 16], loop: true },
    { scene: "cases", near: [...G.plaza, 14], loop: true },
    { scene: "drunk", near: [bd.x, bd.y, 12], loop: true },
    { scene: "beggar", near: [16, 26, 10], loop: true },
    { scene: "noodle", near: [...SH.noodle.at(0.5), 13], loop: true },
    { scene: "water", near: [...SH.water.at(1), 13], loop: true },
    { scene: "repair", near: [...SH.repair.at(1), 13], loop: true },
    { scene: "parts", near: [...SH.parts.at(1), 13], loop: true },
    { scene: "board", near: [...SH.board.at(1), 13], loop: true },
    { scene: "pawn", near: [...SH.pawn.at(1), 13], loop: true },
    { scene: "fence", near: [9.4, 6.2, 13], loop: true },
    { scene: "eastrow", near: [sC.x, 6.4, 14], loop: true },
    { scene: "dockgate", near: [gate[0] - 3, gate[1], 7], loop: true },
    { scene: "dockpass", event: "dockpass", loop: true },
  ]);
})();

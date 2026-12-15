// ===== Life on the docks (content/levels/docks.js): crews and cargo going aboard, the people who wait and watch =====
// Scenes for js/18v-life.js (guide: LIFE.md); places from DOCKS_GEO: the bridges' middles (`bridges[i].m`), the quay's walking
// line, the berth heads under the glass, the collars (x 51). Every person has a short talk (js/18w-chat.js `addChat`).
// - porters: two dock hands carry packs from the cargo block over the middle bridge into berth 2's airlock and come back
// - purser: berth 1's purser checks a line of crew aboard at the north collar
// - weigh: the dock boss and a loader argue over a manifest by the south cargo block
// - parting: one going out for two years, one staying, at the south bridge's mouth
// - watchers: two runners on the quay's rail, looking at the ships
// - wardens: a warden pair walks the quay end to end
// - waiting: one on a bench by the wall; a fitter at a panel and a dock hand resting in the hallway
(() => {
  const G = DOCKS_GEO,
    f2 = n => n.toFixed(2),
    P = (x, y) => f2(x) + " " + f2(y),
    L = o => 'look "' + JSON.stringify({ belt: 14, ...o }).replace(/"/g, "'") + '"',
    COAT = { coat: true, collar: "high" },
    [B1, B2, B3] = G.bridges.map(b => b.m),
    HX = G.headX,
    CX = G.collarX - 0.55; // standing before a collar
  const CHATS = {
    portA: [
      "Berth two. Leaves when she's full. She's never full.",
      [["What's she carry?", "Whatever's paid for. Don't ask what's in the packs."]],
    ],
    portB: ["Mind your feet on the bridge. It's a long way down.", [["Anyone ever fall?", "Not twice."]]],
    purser: [
      "Crew list only. You're not on it.",
      [
        ["Where's she bound?", "The outer moorings, then the graveyards. Salvage. Two years, if the fuel holds."],
        ["Need a hand aboard?", "A solo runner? We've a full crew. Try the boards up in the Well."],
      ],
    ],
    crew1: ["Hold crew. First berth I've had in a year.", [["Good luck.", "Luck's for the ones who stay."]]],
    crew2: ["She's an old tub. They all are. This one still holds air.", [["That's something.", "That's everything."]]],
    crew3: ["Don't cut the line. I slept here to keep this place.", [["Wasn't going to.", null]]],
    boss: [
      "Not now. Forty over on the manifest and nobody saw a thing.",
      [
        ["Forty what?", "Fuel rods, spent ones. Somebody's buying what should go back in the pile."],
        ["Not my business.", "Smart. Keep it so."],
      ],
    ],
    loader: ["The scale's older than the ship. I just carry what I'm told.", [["And the forty?", "Never saw them. Never will."]]],
    goer: ["Two years out. The pay's held till we're back.", [["And if you're not?", "Then it's held a long time."]]],
    stayer: ["They always say two years.", [["Do they come back?", "Some. Thinner."]]],
    watchA: [
      "See the tanker? Nine days tied up. Nobody can pay for what's in her.",
      [["What's in her?", "Water ice, off a rock. A hold full of it, and half the Holdfast on ration."]],
    ],
    watchB: [
      "They say the Concord has a little sun burning in a jar. Power for everyone.",
      [
        ["Fusion? That's a story.", "My gran told it. Hers too. Somebody keeps paying to hear it."],
        ["And if it's true?", "Then somebody's keeping it. That's the part I believe."],
      ],
    ],
    wardA: ["Keep to the quay, runner. The berths are crew only.", [["Just looking.", "Look from here."]]],
    wardB: ["Rail's there for a reason.", [["Noted.", null]]],
    bench: ["Three days on this bench. They said a berth would come up.", [["Has one?", "Ask me in three days."]]],
    fitter: [
      "Lamp ration's cut again. I've nothing left to cut it from.",
      [["Looks bad.", "It's held with tape and the Oath. Mostly tape."]],
    ],
    rester: ["Stairs get longer every shift.", [["Take the lift.", "Cargo only. I'm not cargo. Yet."]]],
  };
  if (typeof addChat === "function")
    for (const [id, [text, opts]] of Object.entries(CHATS)) addChat("docks-" + id, { text, opts });
  const K = {
    portA: L({ skin: 3, hair: 0, style: "buzz", suit: 3, dark: 15, acc: 4, build: 2 }),
    portB: L({ skin: 12, hair: 15, style: "short", suit: 3, dark: 15, acc: 4, beard: 15, bst: "stubble" }),
    purser: L({ skin: 4, hair: 15, style: "bun", suit: 9, dark: 15, acc: 13, ...COAT }),
    crew1: L({ skin: 12, hair: 8, style: "short", suit: 13, dark: 14, acc: 12 }),
    crew2: L({ skin: 3, hair: 0, style: "ponytail", suit: 6, dark: 15, acc: 4, ...COAT }),
    crew3: L({ skin: 4, hair: 13, style: "fringe", suit: 8, dark: 0, acc: 10 }),
    boss: L({ skin: 13, hair: 0, style: "bald", suit: 4, dark: 15, acc: 3, build: 2, ...COAT }),
    loader: L({ skin: 3, hair: 15, style: "mohawk", suit: 15, dark: 0, acc: 3, beard: 15, bst: "stubble" }),
    goer: L({ skin: 12, hair: 0, style: "short", suit: 14, dark: 0, acc: 13, ...COAT }),
    stayer: L({ skin: 4, hair: 15, style: "long", suit: 1, dark: 15, acc: 12 }),
    watchA: L({ skin: 3, hair: 8, style: "crest", suit: 15, dark: 0, acc: 11, ...COAT }),
    watchB: L({ skin: 13, hair: 13, style: "bun", suit: 7, dark: 15, acc: 4 }),
    wardA: L({ skin: 13, hair: 0, style: "buzz", suit: 8, dark: 0, acc: 11, build: 2, ...COAT, hood: 8 }),
    wardB: L({ skin: 4, hair: 0, style: "short", suit: 8, dark: 0, acc: 11, ...COAT, hood: 8 }),
    bench: L({ skin: 12, hair: 13, style: "long", suit: 15, dark: 14, acc: 12, beard: 13, bst: "stubble" }),
    fitter: L({ skin: 4, hair: 0, style: "ponytail", suit: 15, dark: 0, acc: 7 }),
    rester: L({ skin: 3, hair: 13, style: "short", suit: 14, dark: 15, acc: 3, beard: 13, bst: "stubble" }),
  };
  // a cast line: who, where, facing (a point), shown name, voice, pose and their talk
  const cast = (id, at, face, name, voice, extra = "", look = id) =>
    `cast ${id} = ${K[look]} at ${at} face ${face} name "${name}" voice ${voice} ${extra} chat docks-${look}`;
  // ---- two dock hands carry packs from the cargo block over the middle bridge (its north side) into the airlock, and come back ----
  const pile = [38.0, 18.9],
    lane = B2 - 0.95,
    mouth = P(40.6, lane),
    lock = P(CX, lane),
    wait2 = [39.0, 18.2];
  addLifeScene(`
scene porters "Dock hands carry berth 2's cargo aboard"
${cast("portA", P(...pile), mouth, "Dock hand", "deep")}
${cast("portB", P(...wait2), mouth, "Dock hand", "mid")}
cast pa = item pack at ${P(...pile)} 0.45 hidden
cast pb = item pack at ${P(...wait2)} 0.45 hidden
0     portA hold pa high
0     portB hold pb high
0.4   portA walk to ${mouth}, ${lock} speed 0.8
3     say portA "Berth two, last of the lot." for 2
7     portB walk to ${mouth}, ${lock} speed 0.8
9     say portB "Mind the gap. Long way down." for 2.2
18.5  portA hide
18.5  pa hide
25    portB hide
25    pb hide
26    portA show
26.2  portA walk to ${mouth}, ${P(...pile)} speed 0.9 face ${mouth}
33    portB show
33.2  portB walk to ${mouth}, ${P(...wait2)} speed 0.9 face ${mouth}
36    say portA "Forty more on the trolley." for 2
46    pa show
46    portA hold pa high
52    pb show
52    portB hold pb high
54    wait 0.1
`);
  // ---- berth 1: the purser checks a line of crew aboard at the north collar ----
  const pu = P(CX, B1 + 0.55),
    q = i => P(HX - 0.3 - i * 0.85, B1 + 0.5);
  addLifeScene(`
scene purser "Berth 1's purser checks the crew aboard"
${cast("purser", pu, q(0), "Purser", "woman", "pose cross")}
${cast("crew1", q(0), pu, "Deckhand", "mid")}
${cast("crew2", q(1), pu, "Deckhand", "low")}
${cast("crew3", q(2), pu, "Deckhand", "woman", "pose cross")}
0     purser feel calm .9
1     say purser "Name and berth." for 1.6
3.2   say crew1 "Vessa. Hold crew." for 1.8
5.6   purser nod
6     say purser "You're on. Stow it and stand by." for 2.2
10    say crew2 "When does she cast off?" for 2
12.6  say purser "When the fuel's paid for. Next." for 2.2
16    crew3 react scoff
22    wait 0.1
`);
  // ---- the dock boss and a loader argue over a manifest by the south cargo block ----
  const bo = P(37.5, 32.4),
    lo = P(38.35, 32.4);
  addLifeScene(`
scene weigh "The dock boss and a loader argue over a manifest"
${cast("boss", bo, lo, "Dock boss", "deep", "pose cross")}
${cast("loader", lo, bo, "Loader", "mid")}
0     boss feel angry .7
1     boss pose explain
1.2   say boss "Forty over. Count it again." for 2
3.8   say loader "Scale's older than you are." for 2
6.4   say boss "Then it's forty over on an old scale." for 2.4
9.2   loader react shrug
10    boss pose cross
11    say loader "I carry what I'm told." for 1.8
18    wait 0.1
`);
  // ---- a parting at the south bridge's mouth: one going out for two years, one staying ----
  const go = P(40.2, B3 + 0.1),
    st = P(39.45, B3 + 0.1);
  addLifeScene(`
scene parting "Two years out"
${cast("goer", go, st, "Deckhand", "low")}
${cast("stayer", st, go, "Runner", "woman", "pose cross")}
cast bag = item pack at ${go} 0.45 hidden
0     goer hold bag high
0     stayer feel sad .8
2     say stayer "Two years. They always say two years." for 2.4
5.2   say goer "Pay's held till we're back." for 2
8     say stayer "Then come back." for 1.6
10    goer nod
18    wait 0.1
`);
  // ---- two runners on the quay's rail north of the middle bridge, looking out at the ships ----
  const rail = G.gulf.x0 - 0.36;
  addLifeScene(`
scene watchers "Two runners watch the ships"
${cast("watchA", P(rail, 15.4), P(rail + 3, 15.4), "Runner", "mid", "pose leanTable")}
${cast("watchB", P(rail, 16.3), P(rail + 3, 16.3), "Runner", "oldwoman", "pose leanTable")}
0     watchA feel bored .8
2     say watchA "Tanker's been tied up nine days." for 2.2
4.8   say watchB "Nobody can pay for what's in her." for 2.2
9     say watchB "They say the Concord burns a sun in a jar." for 2.6
12.2  say watchA "They say a lot. We still crank for the lamps." for 2.8
22    wait 0.1
`);
  // ---- a warden pair walks the quay, end to end and back ----
  const wx = G.quayX - 0.9;
  addLifeScene(`
scene dockwardens "A warden pair walks the quay"
${cast("wardA", P(wx, 37.5), P(wx, 30), "Dock warden", "deep")}
${cast("wardB", P(wx + 0.6, 38.3), P(wx + 0.6, 30), "Dock warden", "mid")}
0     wardA feel calm .9
0.2   wardA walk to ${P(wx, 24.5)}, ${P(wx, 10)} speed 0.7
0.2   wardB walk to ${P(wx + 0.6, 25.3)}, ${P(wx + 0.6, 10.8)} speed 0.7
12    say wardB "Berth three's fees are a week late." for 2.2
15    say wardA "Then berth three stays tied." for 2
46    wardA walk to ${P(wx, 24.5)}, ${P(wx, 37.5)} speed 0.7 face ${P(wx, 30)}
46    wardB walk to ${P(wx + 0.6, 25.3)}, ${P(wx + 0.6, 38.3)} speed 0.7 face ${P(wx + 0.6, 30)}
60    say wardA "Quiet shift." for 1.4
62    say wardB "Don't say it." for 1.4
94    wait 0.1
`);
  // ---- waiting: one on a bench by the bay's west wall; in the hallway a fitter at a wall panel and a dock hand resting ----
  addLifeScene(`
scene dockbench "Waiting for a berth"
${cast("bench", P(34.25, 26.5), P(36, 26.5), "Runner", "old", "pose sit")}
0     bench feel tired .9
6     say bench "Three days. A berth'll come up." for 2.2
20    wait 0.1
`);
  addLifeScene(`
scene hallhands "A fitter at a panel, a dock hand resting"
${cast("fitter", P(12.5, 20.42), P(12.5, 19), "Fitter", "high", "pose work")}
${cast("rester", P(32.4, 22.75), P(32.4, 21), "Dock hand", "low", "pose sit")}
0     rester feel tired .9
4     say fitter "Hold, you old thing." for 1.6
12    say rester "Stairs get longer every shift." for 2.2
24    wait 0.1
`);
  addLife("docks", [
    { scene: "hallhands", always: true, loop: true },
    { scene: "porters", always: true, loop: true },
    { scene: "purser", near: [HX, B1, 18], loop: true },
    { scene: "weigh", near: [38, 32, 16], loop: true },
    { scene: "parting", near: [40, B3, 16], loop: true },
    { scene: "watchers", near: [40, 16, 18], loop: true },
    { scene: "dockwardens", always: true, loop: true },
    { scene: "dockbench", near: [35, 26.5, 14], loop: true },
  ]);
})();

// ===== The playable intro: its words, numbers and the hand-over scene (js/18u-intro.js plays it) =====
// Where things are lives in the levels (content/levels/berth-row.js: `intro`, `lift`, `life`). Plain data and one scene script.
const INTRO_DATA = {
  // the quest in the log, and the steps the compass marks one after another (`told`: its card comes with this step, once Hob
  // has told you of the job)
  quest: {
    id: "job",
    n: "A job, maybe",
    told: 1,
    d: "You owe Hob the rent again. He says he has found you work instead: a man will meet you at the bar. Get dressed, take the lift at the end of the row down to the Well, and find the Dry Cell.",
    steps: [
      "Answer the door (it's Hob, about the rent)",
      "Get dressed (the locker by the door)",
      "Go down to the bar (the lift at the end of the row)",
      "Meet the man at the bar",
      'Bring the man a sidearm (the quest "A sidearm for the drive")',
    ],
    // step 3 once you are off the row (in the Well): the lift is behind you
    below: "Go down to the bar (the Dry Cell, at the bottom of the Well)",
  },
  // waking: black, three bangs on the door, then the fade up and the stand-up; left alone, Hob knocks again
  wake: {
    // before the three bangs, in the black: Hob works down the row (a heard-before-seen introduction). `len` seconds in all, then
    // the knocks below start (their times count from the end of it). Beats: [time, "knock" | "step" | "shut" | "say", ...]; a far
    // sound is placed in the hall (`hall`, in cells) and muffled by the walls on its own; the whisper is on the other side of your wall
    before: {
      len: 6.6,
      hall: { far: [17.6, 8.2], door: [17.5, 7.3], wall: [7.5, 11.6] },
      beats: [
        [0.6, "knock", 0.22],
        [0.95, "knock", 0.2],
        [1.4, "say", "hob", "Hob (far)", "Rent."],
        [2.4, "say", "neighbour", "Neighbour", "Two days, Hob. Two days."],
        [3.8, "shut"],
        [4.15, "step", 0],
        [4.55, "step", 1],
        [4.95, "step", 2],
        [5.35, "step", 3],
        [5.6, "say", "whisper", "Through the wall", "Thirty-one. He's coming."],
      ],
    },
    knocks: [1.0, 1.55, 2.1],
    fadeFrom: 2.8,
    fadeLen: 1.4,
    riseFrom: 3.4,
    riseLen: 1.6,
    again: 9,
    // Hob's voice through the door, one line after each knock (the first as you sit up), then round again
    calls: [
      "Kid? You in there? It's Hob.",
      "Open up, kid. It's about the rent.",
      "I can hear you in there. Open the door.",
      "Kid. Door. Now. I haven't got all day.",
    ],
    // the first-time hint: far from the door, then close to it (the key is E, or A on a pad)
    hint: ["Someone's at the door. Walk to it (W A S D, look with the mouse).", "{key}: open the door"],
    hintNear: 2.6,
  },
  notDressed: "Not like this. Get dressed first: the locker by the door.",
  // what each step says when it starts (a toast), and a line on each new place as you reach it
  steps: {
    dress: "Get dressed: you can't go out like that. The locker's by the door.",
  },
  places: {
    "berth-row": "Berth Row: cheap beds for runners between jobs. The lift at the far end goes down to the Well.",
    well: "The Well: the Holdfast's market hall. Stalls, shops and debts on three floors. The Dry Cell, the bar, is across the plaza at the bottom.",
    docks: "The docks: where ships tie up to the Holdfast. Crews and cargo cross the gangways to the berths.",
  },
  locker: "Get dressed",
  // the locker in Berth 31 (js/18ua-looks.js): what hangs in it, in this order; the first is picked when it opens.
  // Whatever you pick is yours from then on, and so is the rest of what hung there
  wardrobe: {
    title: "Your locker",
    line: "Not much, but it's yours. Pick something to wear.",
    clothes: ["deckhand", "scav", "stoker", "ductrat"],
  },
  // the character builder before you wake (js/18ua-looks.js)
  builder: {
    title: "Who are you?",
    line: "A runner in Berth 31, behind on the rent, at the mirror before the day starts.",
    go: "Done",
    // the Training page's count of what is left to spend
    points: (s, p) => `${s} stat point${s === 1 ? "" : "s"} · ${p} perk point${p === 1 ? "" : "s"} left`,
  },
  // the money: the few cells you start with, and the five Hob hands over
  cells: { start: 3, give: 5 },
  // Hob's words (sem's own lines; the opener is short). The one answer is sem's line. `scene` acts them (content/life/berth-row.js, a part
  // for each) and hands over the cells
  hob: {
    scene: "hobdoor",
    hello:
      "Rent. You're late again. Same payment as last time. Listen, I like you's, but I need the cash. Can't have everyone know I got a freeloader in here... I got you a job. It pays well. But you'll have to go today.",
    ask: "Why are you helping me?",
    why: "I know it's rough out here, kid. Not too many people looking for a solo runner like yourself. But yas know, when I was your age I was also on my own... Anyway, go down to the bar, get a drink. I told the guy you'd meet him there.",
    listen: "I know. I'm short.",
    where:
      "The Dry Cell. Bottom of the Well, you can't miss it. Lift's at the end of the row. And get dressed first, kid. You can't go out like that.",
    whereAsk: "Where's the bar?",
    take: "Thanks, Hob.",
  },
  // life scenes that start when Hob has gone: he goes on to the next late payer, and across the row someone pounds on a door
  after: ["hobround", "pound"],
  // after the meeting the man walks you from the bar across the Well and down to the docks (js/18u-intro.js, introDocks...).
  // Where he walks and what he says in each place is the level's `guide`; here: who he is, the places in order, his pace
  // (cells a second), how far behind you may fall before he stops and calls, and the end on the dock: his last line once you
  // stand within `near` of him, a pause, then the card
  docks: {
    who: { level: "dry-cell", id: "stranger" },
    route: ["dry-cell", "well", "docks"],
    step: "Follow the man to the docks",
    go: "Not here. Walk with me.",
    pace: 1.75,
    far: 5.5,
    wait: ["Keep up, runner.", "This way.", "I will not wait long."],
    waitEvery: 9,
    // E on him while he walks: he stops, and this is what you can ask; then he goes on. `slow`: the answer that makes him walk slower
    talk: {
      say: "What.",
      opts: [
        ["What's in the box?", "Mine.", null],
        ["Who's after you?", "People with time on their hands. Don't give them yours.", null],
        ["What happened to the last one?", "Lane two. He had questions.", null],
        ["Slow down.", "Fine.", "slow"],
        ["(Nothing. Go on.)", null],
      ],
      on: "(Go on.)",
    },
    slowPace: 1.3,
    hurry: 2.7, // when you have run well ahead of him
    // what he asks you on the way: he stops and waits for your answer (a `says` line of a level's guide that reads "?name")
    asks: {
      air: {
        say: "Your ship. Does she hold air?",
        opts: [
          ["Mostly.", "Mostly will do. Three lanes is short."],
          ["Better than me.", "Good. Something should."],
          ["(Shrug.)", "I'll hold my breath."],
        ],
      },
    },
    // one thing he says from what you told him at the bar (a "@recall" line of a guide): the first of these that you answered
    recall: {
      opened: {
        shut: "You said you'd shut it. Keep that.",
        look: "You said you'd look. Don't.",
        run: "You said you'd run. Run toward the Concord.",
      },
      left: {
        once: "You left someone once. Don't make it twice.",
        no: "You've never left anyone. Don't start today.",
        quiet: "You didn't answer about leaving. That's an answer.",
      },
      rent: {
        work: "Work's come back, for one day.",
        cards: "No cards where we're going.",
        mine: "Keep your own counsel. It suits you.",
      },
    },
    recallNone: "You're quiet. Good.",
    lieLine: "Your coat hangs light for an armed runner.",
    end: {
      near: 3.2,
      line: "So, runner. Which one is yours?",
      opts: ["Berth four. The small one, with the patches.", "The patched one. Don't laugh.", "(Point at berth four.)"],
      pause: 3.4,
      card: "To be continued",
      time: 4.5,
      after: "I will wait here. Not long.",
    },
  },
  // the man at the bar is expected (Hob told him), but he is not there when you come down: the bar brings him (event `barman`, 18uc).
  // His talk is a small tree. `open[how]` is its start by how he came (`line[how]`: what he says over his head as he gets to you);
  // `nodes`: what he says (`say`) and your answers `[words, next, check]`; a node with `hub` takes the topics that are not used yet, in any
  // order. After the 2nd, 4th and 6th topic he asks you one of `asks` in the same breath (`[words, what is kept in INTRO.said, his
  // reply]`). A check is `[stat, rank, the node if you lack it]`; the stat's name shows in front of the words, greyed if you lack it.
  // `next` "go" starts the quest "A sidearm for the drive" (content/quests/intro-gun.js), "lie" ends it as `lie`, "met" you set off.
  // `part`: what he does (content/life/dry-cell-meet.js), the node's name if not said. When you come back with a gun: `remarks` is what
  // he has heard of your side jobs ([quest, outcome, line], the first that fits, else `well`), your answer `show`, then `back[outcome]`
  meet: {
    level: "dry-cell", // where he is: from anywhere else the compass shows the way there
    step: "Wait for Hob's man (take a stool)",
    line: {
      won: "Hob's runner. I've been looking for you.",
      lost: "Hob's runner. I've been looking for you.",
      out: "Hob's runner. I've been looking for you.",
    },
    open: {
      wait: {
        say: "Thirty-one. Hob's runner.",
        part: "hello",
        opts: [
          ["You're Hob's man?", "yes"],
          ["Seat's taken.", "seat"],
          ["(Wait.)", "silent"],
        ],
      },
      found: {
        say: "Hob's runner. I've been looking for you.",
        part: "hello",
        opts: [
          ["Who told you where?", "told"],
          ["I was busy.", "busy"],
          ["(Wait.)", "silent"],
        ],
      },
      gun: {
        say: "Sit if you like. Not long. That was an expensive room.",
        part: "hello",
        opts: [
          ["You paid him.", "paid"],
          ["I had it handled.", "handled"],
          ["(Wait.)", "silent"],
        ],
      },
    },
    nodes: {
      yes: {
        say: "Hob's? No. I'm the man with the load. Hob sold me a berth number.",
        opts: [["And the load?", "job"]],
      },
      seat: { say: "Yes. By me.", opts: [["What do you want?", "job"]] },
      silent: { say: "Good. You wait well. Few do.", opts: [["What's the job?", "job"]] },
      told: { say: "Hob. He talks to whoever keeps his row lit.", opts: [["What's the job?", "job"]] },
      busy: { say: "You were. I watched the door.", opts: [["What's the job?", "job"]] },
      paid: { say: "I did. It comes off yours. A hundred.", opts: [["What's the job?", "job"]] },
      handled: {
        say: "You had a gun in your face. It comes off yours. A hundred.",
        opts: [["What's the job?", "job"]],
      },
      job: { say: "This. It goes to the Concord. It, and me. Three lanes. A thousand cells.", hub: true },
      more: { say: "Ask.", hub: true },
      man: { say: "A man with a load and no ship.", hub: true },
      why: { say: "You fly alone. No crew. No flag. Three weeks behind on a bed. A crew talks.", hub: true },
      inIt: { say: "Mine.", hub: true },
      wants: { say: "...People who'd rather it stayed lost. They don't know it moves today.", hub: true },
      wantsNo: { say: "You're paid to fly. Not to ask.", hub: true },
      price: {
        say: "A thousand. Paid on the Concord's dock. Not a cell before.",
        sayGun: "Nine hundred. Paid on the Concord's dock. I paid Kesh for you already.",
        opts: [
          ["Half now.", "half", ["nrv", 1, "halfNo"]],
          ["Fine.", "more"],
        ],
      },
      half: { say: "Fifty. Not a cell more.", hub: true },
      halfNo: { say: "No.", hub: true },
      way: {
        say: "Three lanes. The first is watched. The second is worse. The third is long. We take the third.",
        hub: true,
      },
      last: { say: "He had a crew. The crew had questions. Lane two.", hub: true },
      ack: { say: "", hub: true },
      arm: {
        say: "Are you armed?",
        opts: [
          ["Yes. (Show him Kesh's pistol.)", "shown", null, () => BAR.pistol === "won"],
          ["Always.", "lie", ["nrv", 1, "lieNo"], () => BAR.pistol !== "won"],
          ["No.", "no", null, () => BAR.pistol !== "won"],
          ["Do I need to be?", "need"],
        ],
      },
      lie: { say: "...Good.", opts: [["(Go with him.)", "met"]] },
      // you won one at the card table (content/quests/bar-cards.js): `out` is how the sidearm quest ends
      shown: {
        say: "Kesh's. He never stakes that. ...He'll want it back. Walk faster than he does.",
        part: "back",
        out: "kesh",
        opts: [["(Go with him.)", "met"]],
      },
      lieNo: { say: "No you're not.", again: "arm" },
      need: { say: "The last one didn't think so. His ship came in without him. Are you armed?", again: "arm" },
      no: { say: "Then get armed. Pawn counter. I wait here. Not long.", opts: [["...I'll find one.", "go"]] },
    },
    hub: [
      ["Who are you?", "man"],
      ["Why me?", "why"],
      ["What's in it?", "inIt"],
      ["Who else wants it?", "wants", ["nrv", 1, "wantsNo"]],
      ["What does it pay?", "price"],
      ["What's the way?", "way"],
      ["What happened to your last runner?", "last"],
      ["(It's too much. You need it anyway.) I'll fly it.", "arm"],
    ],
    asks: {
      rent: {
        ask: "...Why are you behind on the rent?",
        opts: [
          ["Work dried up.", "work", "Work dries. Rent doesn't."],
          ["Bad cards.", "cards", "Then don't play mine."],
          ["That's mine to know.", "mine", "Good answer."],
        ],
      },
      left: {
        ask: "...You ever left someone?",
        opts: [
          ["Once.", "once", "Once is enough to know how."],
          ["No.", "no", "Then you haven't been asked to."],
          ["(Say nothing.)", "quiet", "Hm."],
        ],
      },
      opened: {
        ask: "...What would you do if it opened?",
        opts: [
          ["Shut it.", "shut", "Yes. Quickly."],
          ["Look inside.", "look", "Honest. Don't."],
          ["Run.", "run", "Not far enough. But yes."],
        ],
      },
    },
    wait: "A sidearm, runner. Then we go.",
    leave: "Working on it.",
    well: "Well?",
    remarks: [
      ["cards", "won", "Kesh says you took him at his own table. Good. Keep your hands that quick where we're going."],
      ["cards", "lost", "Kesh says you lost and paid without a word. Good. I've no use for a runner who can't lose quietly."],
      ["cards", "out", "You left Kesh's table with cells still in your hand. Few do."],
      [
        "cards",
        "gun",
        "Kesh's gun is back in his coat. It cost me to put it there. Don't point yours at anything you can't pay for.",
      ],
      ["cards", "cheat", "Kesh says you took him at his own table. Quick hands. Good. Keep them that quick where we're going."],
      ["cards", "called", "Heard you called Kesh's wrist in front of the room. Brave or stupid. I'll find out which."],
      [
        "orrin",
        "straight",
        "Heard you carried Orrin's word up the ramp and every cell of Dace's back down. Honest's rare. We'll see if it's useful.",
      ],
      ["orrin", "pocket", "Orrin's cursing Dace for ten cells Dace swears he paid. Someone's lying. I don't care who. Yet."],
      [
        "orrin",
        "tipoff",
        "Dace left the Well in a hurry. Someone sold Orrin out for five cells. Talk travels down here. Remember that.",
      ],
      ["bowls", "paid", "You paid for a kid's noodles. Soft. ...I don't mind soft. Soft keeps its word."],
      ["bowls", "took", "Shook two cells out of a hungry kid. Well. The work I've got isn't kinder."],
      [
        "bowls",
        "let",
        "You let a hungry kid walk on two cells. The cook's short, the kid's fed. Somebody always pays. Remember who.",
      ],
    ],
    show: "(Show him the sidearm.)",
    back: {
      buy: "The pawn counter's old one. Older than the hull it hangs in. It fires, mostly. Good enough. Walk with me.",
      haggle: "Eight cells for the pawn's old piece? Keeper must like you. Or fear you. Walk with me.",
      stolen:
        "Where'd you get a warden's piece? ...No. Don't tell me. Keep it under the coat till we're clear of the gates. Walk with me.",
      backroom: "The keeper's rack is one short. He'll count it tonight. We'll be gone. Walk with me.",
      beat: "Your knuckles. The keeper's shop is shut. Wardens will ask. Walk faster than you'd like.",
      blackmail: "The keeper gave it to you? They give nothing. ...Keep whatever you have on them. Walk with me.",
    },
    follow: "(Go with him.)",
  },
};

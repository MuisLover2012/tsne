// ===== The playable intro: its words, numbers and the hand-over scene (js/18u-intro.js plays it) =====
// Where things are lives in the levels (content/levels/berth-row.js: `intro`, `lift`, `life`). Plain data and one scene script.
const INTRO_DATA = {
  // the quest in the log, and the three steps the compass marks one after another
  quest: {
    id: "job",
    n: "A job, maybe",
    d: "You owe Hob the rent again. He says he has found you work instead: a man is waiting at the bar. Get dressed, take the lift at the end of the row down to the Well, and find the Dry Cell.",
    steps: [
      "Answer the door (it's Hob, about the rent)",
      "Get dressed (the locker by the door)",
      "Go down to the bar (the lift at the end of the row)",
      "Meet the man at the bar",
    ],
    // step 3 once you are off the row (in the Well): the lift is behind you
    below: "Go down to the bar (the Dry Cell, at the bottom of the Well)",
  },
  // waking: black, three bangs on the door, then the fade up and the stand-up; left alone, Hob knocks again
  wake: {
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
    bar: "Go down to the bar: take the lift at the far end of the row.",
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
  // Hob's words (sem's own lines; the opener is short). The one answer is sem's line
  hob: {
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
  cellsScene: "hobcells",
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
    talk: "We talk at the ship. Walk.",
    end: { near: 3.2, line: "So, runner. Which one is yours?", pause: 3.4, card: "To be continued", time: 4.5, after: "I will wait here. Not long." },
  },
  // the man is late (js/18u-intro.js introArrive): you wait in the bar or the Well; he comes `after` s after you finish a side job
  // (content/quests/intro-side.js), not before `least` s of waiting, and at the latest after `time` s
  late: {
    time: 150,
    after: 6,
    least: 25,
    say: "The man isn't here. He's late. Wait a while: get a drink, look around the bar and the Well.",
    step: "Wait for the man (he's late: look around the bar and the Well)",
    inBar: "The door hisses. A man in a cloak comes in and goes to the counter.",
    away: "Word on the plaza: a man in a cloak just went into the Dry Cell. That'll be him.",
    // what he says after his first line, if he has heard what you did while you waited: [quest, outcome, line], first match wins
    comments: [
      ["cards", "cheat", "Kesh says you took him at his own table. Quick hands. Good. Keep them that quick where we're going."],
      ["cards", "called", "Heard you called Kesh's wrist in front of the room. Brave or stupid. I'll find out which."],
      ["orrin", "straight", "Heard you carried Orrin's word up the ramp and every cell of Dace's back down. Honest's rare. We'll see if it's useful."],
      ["orrin", "pocket", "Orrin's cursing Dace for ten cells Dace swears he paid. Someone's lying. I don't care who. Yet."],
      ["orrin", "tipoff", "Dace left the Well in a hurry. Someone sold Orrin out for five cells. Talk travels down here. Remember that."],
      ["bowls", "paid", "You paid for a kid's noodles. Soft. ...I don't mind soft. Soft keeps its word."],
      ["bowls", "took", "Shook two cells out of a hungry kid. Well. The work I've got isn't kinder."],
    ],
  },
};
// Hob steps into the doorway and holds the cells out; your hand takes them; the door shuts and he goes. About ten seconds.
addScene(`
scene hobcells "Hob hands over the cells"
level berth-row
cast you = you at 8.5 10.35 face N
cast hob = hob at 8.5 8.3 face S
cast cells = item cells at 8.5 8.3 0.4 hidden
0    cam at 7.9 8.4 h .6 look 8.5 9.3
0    hob walk to 8.5 9.05 speed 0.9
>    hob hold cells offer
+0.2 you walk to 8.5 9.45 speed 0.7
>    say hob "Here. Five cells. For some grog." for 2
+0.4 hob give cells to you offer over 1.6
>    emit introcells
+0.1 you hold cells cloak over .6
>0.3 hob nod
+0.8 you walk to 8.5 10.45 face N speed 0.8
+0.2 hob walk to 8.5 8.25 face E speed 0.9
>    door 8 9 shut over .9
+0.2 hob walk to 12 7.7
>0.3 end
`);

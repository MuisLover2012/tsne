// ===== backgrounds: you are a runner; this is how you became one. What each can do lives in js/36-who.js (`canDo`) =====
// line: who you were, in one line (the page where you choose); say: a short piece of your past (your page, later); can: what it gives you to do; cost: what you pay for it; cells: what you wake up with; pic: a picture of it
const BACKGROUNDS = {
  hauler: {
    name: "Dock hauler",
    line: "Nine years of freight on the low quay.",
    say: "Nine years you carried freight on the low quay. Then the lane struck your whole crew off, on one sheet of paper. You still wake before the first shift.",
    can: "You force jammed doors and shove what two others can't. Dockers talk to you as one of theirs.",
    cost: "The lane keeps your crew on a list. Its guards look at you twice.",
    cells: 3,
  },
  fallen: {
    name: "Fallen house",
    line: "Born with warm water, and a name that opened doors.",
    say: "You were born in the upper rings, with warm water and a name that opened doors. One vote, one night, and the name was gone.",
    can: "You can still speak as a house. Shut doors open to that voice, and people answer it before they think.",
    cost: "The Row does not trust how you talk. You wake with a single cell.",
    cells: 1,
  },
  guard: {
    name: "Walked-off guard",
    line: "Six years in the lane guard's coat. Then you took it off.",
    say: "You wore the lane guard's coat for six years. One night they gave you an order. You folded the coat, put it down and walked.",
    can: "You know their rounds: you see where a guard will walk next.",
    cost: "Some of them know your face. People they hurt know it as well.",
    cells: 4,
  },
  thief: {
    name: "Row thief",
    line: "You ate out of other people's pockets.",
    say: "You ate out of other people's pockets. One of them felt your hand, turned round, and offered you work.",
    can: "You take from a pocket without a sound, as long as nobody looks at your hands.",
    cost: "Shopkeepers count their goods when you leave.",
    cells: 5,
  },
  choir: {
    name: "Child of the choir",
    line: "Raised in a cold hall, to sing for the Long Drift.",
    say: "The keepers of the Long Drift raised you, forty children in one cold hall. One day you stopped singing.",
    can: "You know the old words. Believers open their doors for them, and help you without asking why.",
    cost: "To them you are the one who left.",
    cells: 2,
  },
  tinker: {
    name: "Tinker",
    line: "You mended machines nobody is allowed to touch.",
    say: "You mended machines nobody is allowed to touch, at night, for people who never said your name. You got caught once.",
    can: "You wake a dead panel, or put a live one to sleep. Whole halls go light or dark by your hand.",
    cost: "The faithful are afraid of your hands. Your tools cost you most of what you had.",
    cells: 2,
  },
}; // prettier-ignore
// how you came to run for others: two questions. Kept as facts, `you.why` and `you.owes`, for anybody who writes a scene
const ASKED = [
  {
    key: "you.why",
    ask: "What made you a runner?",
    answers: [
      ["debt", "I owed money", "Running pays quickest. You are not done paying."],
      ["blame", "I took the blame", "Something broke. They needed a name, and yours was closest."],
      ["chosen", "I chose it", "A runner walks out of any door. You wanted that."],
    ],
  },
  {
    key: "you.owes",
    ask: "Who helped you, that first week?",
    answers: [
      ["hob", "Hob did", "He let the first month's rent go. He has never once brought it up."],
      ["crew", "An old runner", "They taught you the ways down. Then they went on a job and never came back."],
      ["nobody", "Nobody", "You remember every face that looked away."],
    ],
  },
]; // prettier-ignore
// what the cost on each card comes to: who thinks less of you from the start (trust, 26-minds), looks at you twice, and says it once.
// at: the place; more than 0: they are glad of you. The two shops greet you by themselves (well-shops.js), the docks' guard too (choices.js: docksWords)
const WARY = {
  hauler: [
    { at: "well", id: "lane2", trust: -14, say: "Struck-off crew. Eyes on that one." },
    { at: "docks", id: "dguard", trust: -14, say: "Still looking at you, hauler." },
    { at: "docks", id: "dock1", trust: 20, say: "Look who it is! They never filled your place." },
  ],
  fallen: [
    { at: "berth-row", id: "w1", trust: -14, say: "Quiet. The upper rings are listening." },
    { at: "berth-row", id: "patch", trust: -12, say: "You say 'please' like it's an order." },
    { at: "well", id: "tess", trust: -10, say: "One cell. Same for you as for anybody." },
    { at: "bar", id: "keeper", trust: -10, say: "We don't bow in here." },
  ],
  guard: [
    { at: "berth-row", id: "w2", trust: -14, say: "That one wore the coat. Don't forget it." },
    { at: "well", id: "lane2", trust: -16, say: "I know that face. You left us a man short." },
    { at: "well", id: "issa", trust: -18, say: "Your lot broke my table. I remember you." },
    { at: "docks", id: "dguard", trust: -10, say: "Six years in the coat. For this?" },
  ],
  thief: [
    { at: "well", id: "sava", trust: -14, say: "I counted these before you came." },
    { at: "well", id: "ulm", trust: -12, say: "Hands out of your pockets, you." },
    { at: "bar", id: "keeper", trust: -10, say: "Eleven cups. I count them at closing." },
  ],
  choir: [
    { at: "berth-row", id: "ilse", trust: -10, say: "You're the one who left. They still leave a gap when they sing." },
    { at: "well", id: "runa", trust: -12, say: "The one who left. You eat well without us?" },
    { at: "docks", id: "dock3", trust: -10, say: "You left the hall. The Drift didn't leave you." },
  ],
  tinker: [
    { at: "berth-row", id: "ilse", trust: -12, say: "Keep those hands off my heater. It's asleep." },
    { at: "well", id: "runa", trust: -14, say: "Don't touch my stove. I know what you wake up." },
    { at: "docks", id: "dock3", trust: -12, say: "We ask before we open them. You people never ask." },
  ],
}; // prettier-ignore
const owedEnd = (is, how, more) => () => (factSet("who.owed." + is, how), more && more());
// who comes back to your two answers in the first hour. call: what they say as you come by; the answer is kept as `who.owed.debt` and so on
// (`you.owes` "hob" comes back at Hob's own door: choices.js)
const OWED = [
  {
    key: "you.why", is: "debt", at: "berth-row", id: "maret", name: "Talk to Maret", call: "You're in my book as well.",
    open: was => !was || (was === "late" && laterOn()),
    tree: () => ({ start: "a", nodes: {
      a: { say: [fact("who.owed.debt") === "late" ? "I didn't find you once. Now I've found you." : "Same book as him in there. Five cells, since the last dark."], opts: [
        ["All five. Cross me out", "paid", owedEnd("debt", "paid", () => (choicePay(5), mindDid("paid", "maret"))), { need: () => QUEST.cells >= 5 }],
        ["One now", "part", owedEnd("debt", "part", () => choicePay(1)), { need: () => QUEST.cells >= 1 }],
        ["You didn't see me", "late", owedEnd("debt", "late"), { need: () => fact("who.owed.debt") !== "late" }],
        ["No", "no", owedEnd("debt", "refused", () => mindDid("unpaid", "maret"))],
      ] },
      paid: { say: ["...Huh. Nobody does that.", "There. No line under your name."] },
      part: { say: ["One. I'll write one. It keeps them off your door a while."] },
      late: { say: ["Then I didn't. Once."] },
      no: { say: ["I'll write that down too. Word for word."] },
    } }),
  },
  {
    key: "you.why", is: "blame", at: "well", id: "oke", name: "Talk to the mender", call: "You. They put the pump on you, didn't they?",
    open: was => !was,
    tree: () => ({ start: "a", nodes: {
      a: { say: ["I had that pump open after. Somebody cut the seal. From the inside.", "You never had a key to the inside."], opts: [
        ["Who had one?", "who", owedEnd("blame", "asked")],
        ["Say that out loud, then", "loud", owedEnd("blame", "loud")],
        ["It's done. Leave it", "leave", owedEnd("blame", "left")],
      ] },
      who: { say: ["Three people. Two are dead. The third gives the lane guards their orders."] },
      loud: { say: ["And lose my bench? ...Ask me again when I'm braver."], run: () => mindFeel("oke", { fear: 12 }) },
      leave: { say: ["If you say so. I kept the seal. In case."] },
    } }),
  },
  {
    key: "you.why", is: "chosen", at: "well", id: "tamsin", name: "Talk to the carrier", call: "They say nobody made you run. Is that true?",
    open: was => !was,
    tree: () => ({ start: "a", nodes: {
      a: { say: ["I've carried the same pack for six years. I look at the lift every day."], opts: [
        ["Then walk into it", "go", owedEnd("chosen", "go", () => mindFeel("tamsin", { trust: 12 }))],
        ["It's cold out there. Keep the pack", "stay", owedEnd("chosen", "stay")],
        ["It was the only door open", "door", owedEnd("chosen", "door", () => mindFeel("tamsin", { trust: 8 }))],
      ] },
      go: { say: ["...After this shift. Maybe after this shift."] },
      stay: { say: ["That's what they all say. The ones who went."] },
      door: { say: ["That isn't what they say about you. I like it better."] },
    } }),
  },
  {
    key: "you.owes", is: "crew", at: "well", id: "hale", name: "Talk to the old one", call: "You take the stairs like Varrok did.",
    open: was => !was,
    tree: () => ({ start: "a", nodes: {
      a: { say: ["Varrok taught you. I can hear it. Heel last.", "They sat here, the night before that job. Left me something to hold."], opts: [
        ["What did they leave?", "what", owedEnd("crew", "asked")],
        ["Did they say where they were going?", "where", owedEnd("crew", "where")],
        ["Keep it. They would want that", "keep", owedEnd("crew", "kept", () => mindFeel("hale", { trust: 20 }))],
      ] },
      what: { say: ["Two cells, and a word: for the one with the light step. Take them. I've been hungry next to them for a year."], run: () => ((QUEST.cells += 2), (QUEST.showCells = 4), sfx("pickup", null, 0.6)) },
      where: { say: ["Under the docks. They said: if I'm late, don't wait. I waited."] },
      keep: { say: ["Then I eat tonight. Both of you, good children."] },
    } }),
  },
  {
    key: "you.owes", is: "nobody", at: "well", id: "pell", name: "Talk to the runner", call: "I saw you, that first week. On the stairs.",
    open: was => !was,
    tree: () => ({ start: "a", nodes: {
      a: { say: ["You asked me for water. I looked at the wall.", "I think about that wall."], opts: [
        ["So do I", "so", owedEnd("nobody", "kept")],
        ["You'd have gone thirsty too. It's done", "done", owedEnd("nobody", "forgiven", () => mindFeel("pell", { trust: 25 }))],
        ["Then make it right. Now", "right", owedEnd("nobody", "paid", () => mindFeel("pell", { trust: -6 }))],
      ] },
      so: { say: ["Yes. I thought you would."] },
      done: { say: ["It isn't. But thank you."] },
      right: { say: ["It's one cell. It's all I've got till the shift."], run: () => ((QUEST.cells += 1), (QUEST.showCells = 4), sfx("pickup", null, 0.6)) },
    } }),
  },
]; // prettier-ignore

// ===== backgrounds: you are a runner; this is how you became one. What each can do lives in js/36-who.js (`canDo`) =====
// say: a short piece of your past; can: what it gives you to do; cost: what you pay for it; cells: what you wake up with; pic: a picture of it
const BACKGROUNDS = {
  hauler: {
    name: "Dock hauler",
    say: "Nine years you carried freight on the low quay. Then the lane struck your whole crew off, on one sheet of paper. You still wake before the first shift.",
    can: "You force jammed doors and shove what two others can't. Dockers talk to you as one of theirs.",
    cost: "The lane keeps your crew on a list. Its guards look at you twice.",
    cells: 3,
  },
  fallen: {
    name: "Fallen house",
    say: "You were born in the upper rings, with warm water and a name that opened doors. One vote, one night, and the name was gone.",
    can: "You can still speak as a house. Shut doors open to that voice, and people answer it before they think.",
    cost: "The Row does not trust how you talk. You wake with a single cell.",
    cells: 1,
  },
  guard: {
    name: "Walked-off guard",
    say: "You wore the lane guard's coat for six years. One night they gave you an order. You folded the coat, put it down and walked.",
    can: "You know their rounds: you see where a guard will walk next.",
    cost: "Some of them know your face. People they hurt know it as well.",
    cells: 4,
  },
  thief: {
    name: "Row thief",
    say: "You ate out of other people's pockets. One of them felt your hand, turned round, and offered you work.",
    can: "You take from a pocket without a sound, as long as nobody looks at your hands.",
    cost: "Shopkeepers count their goods when you leave.",
    cells: 5,
  },
  choir: {
    name: "Child of the choir",
    say: "The keepers of the Long Drift raised you, forty children in one cold hall. One day you stopped singing.",
    can: "You know the old words. Believers open their doors for them, and help you without asking why.",
    cost: "To them you are the one who left.",
    cells: 2,
  },
  tinker: {
    name: "Tinker",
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

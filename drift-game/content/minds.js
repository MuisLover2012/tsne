// ===== Who the people of the station are underneath (played by js/18wd-mind.js) =====
// addMind(key, { who, traits, faction, trust, armed, ties, secrets, tells, lines }):
//   who      the names or ids this mind answers to ("Hesk", "storeIn.hesk", a level person's id); a name merges every scene they act in
//   traits   any of greed, pride, nerve, temper, loyal, wary (0..100); the rest are worked out from the key
//   faction  "wacht" (the wardens), "kade" (the docks), "krediet" (the lenders and collectors): who they report to, whose heat they raise
//   ties     [{ to: mind key, kind: "partner" | "boss" | "crew" | "debtor" | "rival" }]
//   secrets  [{ id, n what it is, hint what Focus 9 sees, proof the item that proves it, where it is found, say: your blackmail line }]
//   tells    [what Focus 3 notices, what Focus 6 understands]: their own, over the plain ones
//   lines    { fight: [...], flee: [...], caught: [...] }: what they shout when they snap, or feel a hand in their coat
//   pockets  [{ k: an item or loot kind, n, depth 1..3 }]: what a hand behind them can lift, shallowest first (js/18wg-hands.js)
// addMindKind(name pattern, def): what everyone of a kind shares; each still has feelings and a memory of their own.
// Not here: the pawn keeper's back room and the gun (content/quests/intro-gun.js); this only says who he is.
addMind("hesk", {
  who: ["Hesk"],
  traits: { greed: 78, pride: 25, nerve: 40, temper: 30, loyal: 30, wary: 45 },
  tells: ["Her eyes go to your cells before your face.", "Money talks to her; nothing else does."],
});
addMind("sef", {
  who: ["Sef"],
  traits: { greed: 15, pride: 72, nerve: 60, temper: 35, loyal: 75, wary: 40 },
  faction: "wacht",
  tells: ["Stands like someone who has seen worse than you.", "Coin insults her. Ask her as a professional."],
});
addMind("kord", {
  who: ["Kord"],
  traits: { greed: 82, pride: 55, nerve: 50, temper: 72, loyal: 25, wary: 60 },
  faction: "krediet",
  ties: [{ to: "ysa", kind: "boss" }],
  secrets: [
    {
      id: "skim",
      n: "Kord keeps back a cut of what he collects for Ysa",
      hint: "Two ledgers on the desk, and he keeps one closed.",
      proof: "kordLedger",
      where: "his second ledger, under the counter",
      say: "I've read your other ledger. So has nobody else. Yet.",
    },
  ],
  tells: ["His thumb never stops tapping.", "Short fuse. Push slowly or not at all."],
  lines: { fight: ["Out of my office, runner!", "You'll owe me teeth."] },
  pockets: [
    { k: "cells", n: 9, depth: 1 },
    { k: "kordLedger", depth: 3 }, // the second ledger: proof of the skim
  ],
});
addMind("ysa", {
  who: ["Ysa"],
  traits: { greed: 60, pride: 65, nerve: 80, temper: 20, loyal: 90, wary: 75 },
  faction: "krediet",
  ties: [{ to: "brug", kind: "crew" }],
  tells: ["She hasn't blinked yet.", "Nothing you say leaves this room unless she wants it to."],
  pockets: [{ k: "ysaCard", depth: 2 }], // the loan office safe's keycard
});
addMind("brug", {
  who: ["Brug"],
  traits: { greed: 40, pride: 60, nerve: 85, temper: 80, loyal: 85, wary: 50 },
  faction: "krediet",
  armed: true,
  ties: [{ to: "ysa", kind: "boss" }],
  tells: ["He's waiting for a reason.", "Threaten him and he will take it as an invitation."],
  lines: { fight: ["Finally."] },
});
addMind("pawn", {
  who: ["Pawn keeper", "Tamo"],
  traits: { greed: 80, pride: 45, nerve: 25, temper: 40, loyal: 20, wary: 55 },
  secrets: [
    {
      id: "affair",
      n: "The pawn keeper is seeing someone behind his partner's back",
      hint: "He checks his console like someone waiting for a message.",
      proof: "pawnMessage",
      where: "a message on the console behind his counter",
      say: "Who's the message from, Tamo? Does your partner know?",
    },
  ],
  tells: ["He sweats when you lean on the counter.", "Greedy and scared. Easy to squeeze, easy to spook."],
});
addMind("ketch", {
  who: ["Ketch"],
  traits: { greed: 70, pride: 40, nerve: 35, temper: 45, loyal: 20, wary: 85 },
  tells: ["He counts with his back to the wall.", "He will feel a hand in his pocket before it gets there."],
  pockets: [
    { k: "cells", n: 14, depth: 1 }, // what he is counting
    { k: "pick1", depth: 2 },
  ],
  lines: { caught: ["Those are counted, thief!"] },
});
addMind("barkeep", {
  who: ["Barkeep"],
  traits: { greed: 50, pride: 40, nerve: 55, temper: 35, loyal: 40, wary: 55 },
  pockets: [{ k: "dryKey", depth: 1 }], // the toilets key, on a loop of wire
});
addMind("hob", {
  who: ["Hob"],
  traits: { greed: 55, pride: 50, nerve: 70, temper: 30, loyal: 50, wary: 50 },
});
addMind("tamsa", {
  who: ["Tamsa"],
  traits: { greed: 35, pride: 55, nerve: 55, temper: 50, loyal: 40, wary: 35 },
});
addMind("dockWarden", {
  who: ["Dock warden"],
  traits: { greed: 75, pride: 40, nerve: 55, temper: 40, loyal: 25, wary: 45 },
  faction: "wacht",
  armed: true,
  tells: ["His eyes slide off the gate when you come close.", "He has a price. Not a high one."],
});
addMindKind(/warden/i, { faction: "wacht", armed: true, traits: { loyal: 70, nerve: 65 } });
addMindKind(/collector|tout/i, { faction: "krediet", traits: { greed: 65, temper: 60, loyal: 60 } });
addMindKind(/dock hand|dock boss|loader|purser|deckhand|porter|dynamo|fitter/i, { faction: "kade", traits: { loyal: 55 } });
// the training deck's market (content/levels/training-deck.js)
addMind("quay", { who: ["Mother Quay"], traits: { nerve: 70, temper: 25, greed: 55 } });

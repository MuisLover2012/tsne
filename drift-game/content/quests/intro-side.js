// ===== Side jobs in the Dry Cell and the Well (the intro, js/18u-intro.js): ways to earn the cells for the sidearm (intro-gun.js). Three small quests in the Dry Cell and the Well,
// each with more than one way to end. Quests: addQuest (js/18y-quests.js); talks: addChat with a function, so what people say follows
// the quest (js/18w-chat.js); an answer's third item runs when you pick it. Who stands where: content/life/*.js and *-talk.js.
(() => {
  if (typeof addQuest !== "function" || typeof addChat !== "function") return;
  const Q = questOf,
    end = (id, out) => questSet(id, 0, out),
    short = n => S.cr < n;
  // ---- Orrin's thirty: Orrin, drunk at the counter, is owed thirty by Dace, who keeps his head down on the plaza ----
  // his mark while he is where he always is, or while one of the deals has him
  const spot =
    (id, ...scenes) =>
    () =>
      scenes.map(s => lifeSpot(s, id)).find(Boolean) || null;
  addQuest({
    id: "orrin",
    n: "Orrin's thirty",
    d: "Orrin, drunk at the Dry Cell's counter, says Dace owes him thirty cells from a salvage they ran. His legs don't do the ramp any more.",
    steps: [
      ["Find Dace on the plaza, by the parts shop", spot("dc", "dace", "daceten", "dacefive")],
      [
        "Bring Dace's cells back to Orrin",
        spot("bd", "drinker", "orrintwo", "orrinten", "orrinbroke", "orrintwoN", "orrintenN", "orrinbrokeN"),
      ],
    ],
    outs: {
      straight: "You gave Orrin every cell Dace sent.",
      pocket: "You kept Dace's ten and told Orrin he paid nothing.",
      tipoff: "You warned Dace instead. He paid you five and left the Well.",
    },
  });
  // what comes of each answer, played out (content/life/side-orrin.js)
  // at the bar, one for each side of him you may be standing on (the plain id south of him, N north)
  const barDeal = id => id + (P.y < 5.5 ? "N" : "");
  for (const n of ["", "N"]) {
    addDeal("orrintwo" + n, {
      from: "drinker",
      gates: { "take-c": () => void (questSet("orrin", 1), questCells(2, "from Orrin")) },
    });
    addDeal("orrinten" + n, {
      from: "drinker",
      gates: { "give-a-b": () => void (questCells(-10, "to Orrin"), end("orrin", "straight")) },
    });
    addDeal("orrinbroke" + n, { from: "drinker" });
  }
  addDeal("daceten", {
    from: "dace",
    gates: { ten: () => void (questCells(10, "Orrin's, from Dace"), questSet("orrin", 2)) },
    asks: { ten: [{ t: "Take the cells", at: [21.13, 10.2, 0.47], hands: "takeTwo", with: ["cells", "cells"] }] },
  });
  addDeal("dacefive", {
    from: "dace",
    gates: { "take-a": () => void (questCells(5, "from Dace"), end("orrin", "tipoff")) },
  });
  addChat("dc-drinker", () => {
    const q = Q("orrin");
    if (q.out === "straight")
      return {
        text: "Straight runner. Don't see many. I'd stand you a drink if I had the cells.",
        part: "after",
        opts: [["Some other time.", null]],
      };
    if (q.out === "pocket")
      return { text: "Dace. Broke. Always broke when it's my turn.", part: "after", opts: [["Sorry.", null]] };
    if (q.out === "tipoff")
      return {
        text: "Dace ran out of the Well like his boots were on fire. Someone warned him. ...Wasn't you, was it?",
        part: "saw",
        opts: [["No.", null]],
      };
    if (q.at === 2)
      return {
        text: "You saw him? What did he say?",
        part: "saw",
        opts: [
          [
            "He sent ten. Here.",
            null,
            () => (short(10) ? "That's not ten. Come back when it is." : void dealPlay(barDeal("orrinten"))),
          ],
          ["He says he's broke. Nothing.", null, () => void (end("orrin", "pocket"), dealPlay(barDeal("orrinbroke")))],
        ],
      };
    if (q.at === 1)
      return { text: "Well? Dace. On the plaza, by the parts shop. Thirty.", part: "well", opts: [["Going.", null]] };
    const turn = {
      text: "Dace. Ran a salvage with me and owes me thirty for it. He's on the plaza by the parts shop. Tell him: thirty, or I tell the collectors who cut the cargo straps.",
      part: "turn",
      opts: [
        ["I'll tell him.", null, () => void dealPlay(barDeal("orrintwo"))],
        ["Not my business.", null],
      ],
    };
    return {
      text: "Used to be you could taste it. ...You going up into the Well? Do me a turn.",
      part: "hello",
      opts: [
        ["What turn?", turn],
        [
          "Taste what?",
          { text: "Anything. Sit if you're staying. The stool bites.", part: "taste", opts: [["What turn?", turn]] },
        ],
      ],
    };
  });
  // Dace hands over ten for Orrin, or buys your silence when he hears about the collectors
  const takeTen = ["I'll take it to him.", null, () => void dealPlay("daceten")];
  addChat("q-dace", () => {
    const q = Q("orrin");
    if (q.out === "tipoff") return { text: "I was never here. Neither were you.", opts: [["Right.", null]] };
    if (q.out) return { text: "Tell Orrin I'll pay the rest. Someday. Maybe.", part: "goon", opts: [["Sure.", null]] };
    if (q.at === 2) return { text: "Go on. Ten's all there is.", part: "goon", opts: [["Going.", null]] };
    if (q.at === 1)
      return {
        text: "What. Who sent you?",
        part: "hello",
        opts: [
          [
            "Orrin. He wants his thirty.",
            {
              text: "Thirty. ...I haven't got thirty. Here's ten. Tell him ten, and the rest after my next run.",
              part: "thirty",
              opts: [takeTen],
            },
          ],
          [
            "Pay, he says, or he tells the collectors about the cargo straps.",
            {
              text: "He WHAT. ...He'd sell me for thirty cells. Listen. You never found me. Five says you never found me.",
              part: "what",
              opts: [
                ["Five. I never found you.", null, () => void dealPlay("dacefive")],
                [
                  "Just pay him.",
                  { text: "...Fine. Ten. It's all I've got. The rest comes later.", part: "fine", opts: [takeTen] },
                ],
              ],
            },
          ],
        ],
      };
    return { text: "Waiting on someone. Not you.", part: "wait", opts: [["Right.", null]] };
  });
  // ---- Two bowls short: Tamsa at the noodle counter was paid with a drained cell by Pim, a hungry kid by the west pillar ----
  addQuest({
    id: "bowls",
    n: "Two bowls short",
    d: "Tamsa at the noodle counter says a boy called Pim ate two bowls and paid with a drained cell. She wants her two cells.",
    steps: [
      ["Find Pim by the pillar on the plaza's west side", () => lifeSpot("pim", "pm")],
      ["Bring Tamsa her two cells", () => lifeSpot("noodle", "ck")],
    ],
    outs: {
      took: "You shook two cells out of Pim for Tamsa. She poured you a bowl.",
      paid: "You paid for Pim's bowls yourself.",
      let: "You let Pim go. Tamsa is two cells short.",
    },
  });
  // what you settle is played out (content/life/side-bowls.js): the cells and the job change when the thing changes hands
  const BOWL = (globalThis.BOWLS || {}).state || {};
  addDeal("pimgive", {
    from: "pim",
    asks: {
      choose: [
        {
          t: "Take the cells",
          at: [9.33, 9.13, 0.2],
          hands: "take",
          with: ["pimcells"],
          on() {
            (questCells(2, "Pim's last"), questSet("bowls", 2), dealPlay("pimtook"));
          },
        },
        { t: "Let him keep them", at: [9.19, 9.07, 0.34], on: () => ((BOWL.kept = true), dealPlay("pimkept")) },
      ],
    },
  });
  addDeal("pimtook", { from: "pim" });
  addDeal("pimkept", { from: "pim" });
  addDeal("pimrun", { from: ["pim", "noodle"] });
  addDeal("bowlpay", {
    from: "noodle",
    gates: { "give-cells": () => (questCells(-2, "for Pim's bowls"), end("bowls", "paid")) },
  });
  addDeal("bowltook", {
    from: ["noodle", "pim"],
    gates: { "give-cells": () => (questCells(-2, "to Tamsa"), end("bowls", "took")) },
    asks: { eat: [{ t: "Eat", at: [11.51, 15.14, 0.49], hands: "eat", with: ["bowlfull"], on: () => dealPlay("bowleat") }] },
  });
  addDeal("bowleat", {
    from: ["noodle", "pim"],
    done() {
      const L = lifeOf("bowlate");
      BOWL.ate = true;
      if (L) L.hidden = false;
    },
  });
  const payFor = [
    "I'll pay his two.",
    null,
    () => (short(2) ? "You haven't got two. Go and find the boy, then." : void dealPlay("bowlpay")),
  ];
  addChat("well-cook", () => {
    const q = Q("bowls");
    if (q.out === "took")
      return { text: "There's the runner who gets things done. Bowl's on me, I said. Eat.", opts: [["Thanks.", null]] };
    if (q.out === "paid")
      return {
        text: "Here's the one who pays for other people's dinners. Noodles? You pay for those too.",
        opts: [["Later.", null]],
      };
    if (q.out === "let")
      return { text: "That boy's gone, and my cells with him. Noodles, one cell. Paid first now.", opts: [["Later.", null]] };
    if (q.at === 2)
      return {
        text: "Well? My two cells.",
        opts: [
          ["Here. Two, from Pim.", null, () => (short(2) ? "That's not two." : void dealPlay("bowltook"))],
          ["He had nothing.", { text: "Nothing. Course he didn't.", part: "nothing" }, () => void end("bowls", "let")],
        ],
      };
    if (q.at === 1)
      return {
        text: "Well? Did you find him?",
        opts: [
          payFor,
          ["Couldn't find him.", "Course not. Gone up the stair with my cells.", () => void end("bowls", "let")],
          ["Still looking.", null],
        ],
      };
    return {
      text: "Noodles, hot. One cell a bowl. ...Unless you're that boy. Two bowls, and he paid me with a dead cell.",
      part: BOWL.cell ? "again" : "dead",
      opts: [
        [
          "What boy?",
          {
            text: "Pim. Grey hood, eats like the fleet's ending. Squatting by the pillar on the west side. Get my two cells back and I'll pour you one free.",
            part: "boy",
            opts: [
              ["I'll talk to him.", "Talk, shake him, whatever gets my cells.", () => void questSet("bowls", 1)],
              payFor,
              ["Not my problem.", "Nothing's anyone's problem. That's the problem."],
            ],
          },
        ],
        ["What's in the stock?", "Water. Mostly."],
      ],
    };
  });
  addChat("q-pim", () => {
    const q = Q("bowls");
    if (q.out === "took") return { text: "...You again. I've got nothing left. Honest.", opts: [["Sorry.", null]] };
    if (q.out === "paid")
      return { text: "You paid her? For me? ...Why? ...Thanks, runner. The Oath keep you.", opts: [["Eat slower.", null]] };
    if (q.out === "let") return { text: "Going, going!", opts: [["Go.", null]] };
    if (q.at === 2) return { text: "You've got it. Go on, then. Tell her it was warm.", opts: [["Right.", null]] };
    if (q.at === 1) {
      const run = ["Run. She's coming.", null, () => (end("bowls", "let"), void dealPlay("pimrun"))];
      return BOWL.kept
        ? { text: "...You said I could keep them.", opts: [run, ["I did.", null]] }
        : {
            text: "...What. I paid. It had a light on it. Mostly.",
            opts: [["Give me two cells for the cook.", null, () => void dealPlay("pimgive")], run],
          };
    }
    return { text: "Got a cell? Not to take. Just to look at.", opts: [["No.", null]] };
  });
  // ---- High card: Kesh deals at the smoker's table. Played straight he always wins (the card under his wrist) ----
  addQuest({
    id: "cards",
    n: "High card",
    d: "Kesh deals high card for two cells a hand at a table in the Dry Cell. Crown always wins, he says.",
    steps: [["Sit in on Kesh's game", () => lifeSpot("kesh", "ks") || (lifeOf("kesh") ? { x: 10.6, y: 7.34 } : null)]], // (mid-hand a deal has him)
    outs: {
      lost: "You played Kesh straight and lost two cells. Nobody wins at Kesh's table.",
      cheat: "You palmed a card and took Kesh for four. He knows. He paid anyway.",
      called: "You called the card under Kesh's wrist. He paid you two to sit somewhere else.",
    },
  });
  // the hand is played out at the table (content/life/side-cards.js): your two go in as your hands lay them (he puts four on them), the job ends by what you
  // pressed E on, and cells won change hands as you take them
  const won = (out, n) => () => (questCells(n, "off Kesh"), end("cards", out)),
    lost = () => Q("cards").out || end("cards", "lost"),
    CARDS = { from: ["kesh", "keshafter"] };
  addDeal("cards", { ...CARDS, gates: { "give-pot": () => questCells(-2, "Kesh's table") }, rest: lost });
  addDeal("cardsturn", {
    ...CARDS,
    asks: {
      loop: [
        { t: "Turn your card", at: [10.56, 7.015, 0.35], hands: "turn", on: () => dealPlay("cardslost") },
        {
          t: "Take the top one instead",
          at: [10.71, 7.165, 0.36],
          hands: "palm",
          when: L => LIFE_CARDS.looksAway(L),
          on: () => dealPlay("cardscheat"),
        },
        { t: "Lift his hand", at: [10.502, 7.185, 0.37], hands: "lift", on: () => dealPlay("cardscalled") },
      ],
    },
    rest: lost,
  });
  addDeal("cardslost", { ...CARDS, gates: { taken: lost } });
  addDeal("cardscheat", { ...CARDS, gates: { "take-six": won("cheat", 6) } });
  addDeal("cardscalled", { ...CARDS, gates: { "take-four": won("called", 4) } });
  addDeal("cardsgone", { ...CARDS, gates: { taken: lost } });
  on("cardsturn", () => DEAL.id === "cards" && dealPlay("cardsturn"));
  on("cardsroom", () => ["keep", "smoker"].forEach(id => lifeOf(id) && lifePart(lifeOf(id), "cardsee")));
  on("cardsroomoff", () => ["keep", "smoker"].forEach(id => lifeOf(id) && lifePart(lifeOf(id), null)));
  // get up and walk away from a hand in play, and he keeps the stake
  on("tick", () => {
    if (DEAL.id === "cardsturn" && Math.hypot(P.x - 10.6, P.y - 7.1) > 2.2) dealPlay("cardsgone");
  });
  addChat("q-kesh", () => {
    const out = Q("cards").out;
    if (out === "cheat") return { text: "Not you. Hands where I can see them, quick-fingers.", opts: [["Fair.", null]] };
    if (out === "called") return { text: "Sit somewhere else, I said. You're bad for business.", opts: [["Going.", null]] };
    if (out === "lost") return { text: "Back for another? No? Wise. The deck likes me.", opts: [["I noticed.", null]] };
    return {
      text: "Two cells a hand. High card takes it. Sit, if you've two.",
      opts: [
        ["Deal me in.", null, () => (short(2) ? "Come back when you've two." : void dealPlay("cards"))],
        ["Not today.", null],
      ],
    };
  });
})();

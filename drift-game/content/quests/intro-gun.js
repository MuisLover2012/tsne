// ===== A sidearm for the drive (the intro, js/18u-intro.js): the man at the bar will not take an unarmed runner through the lanes. One goal,
// three ways to meet it: buy the pawn counter's old sidearm (the cells come from the side jobs, content/quests/intro-side.js), haggle the
// keeper down if you have the Nerve, or buy a warden's piece from a man who should not have it. The man at the bar has a line for each
// (INTRO_DATA.meet.back, content/intro.js), and the footlocker in the ambush gives you that gun (AMBUSH_DATA.ship.tookBy). =====
(() => {
  if (typeof addQuest !== "function" || typeof addChat !== "function") return;
  const PRICE = { buy: 10, haggle: 8, stolen: 4 }, // cells for each way
    WHY = { buy: "the old sidearm", haggle: "the old sidearm, haggled", stolen: "a warden's sidearm" },
    Q = () => questOf("gun"),
    open = () => Q().at && !Q().out, // the quest is on and not yet done
    // start what you chose playing out (18wb), or say what is missing. The cells go and the quest ends as the things change hands
    pick = (out, scene, first) => () => {
      if (S.cr < PRICE[out]) return `That's ${S.cr}. It's ${PRICE[out]}. Come back with the rest.`;
      if (first) lifeStart(first);
      return void dealPlay(scene);
    },
    pay = out => () => questCells(-PRICE[out], WHY[out]),
    done = out => () => questSet("gun", 0, out),
    // the compass: the shop's door from the Well, the keeper once you are in
    mark = () => {
      if (LEVEL.id === "well") return { x: 10.5, y: 3 };
      return LEVEL.id === "shop-pawn" ? lifeSpot("pawnIn", "pk") || lifeSpot(DEAL.id, "pk") : null;
    };
  addDeal("pawnbuy", {
    from: ["pawnIn", "pawnSold"],
    gates: { "give-ca-cb": pay("buy"), grab: done("buy") },
    asks: { grab: [{ t: "Take the sidearm", at: "pgf", hands: "takegun", with: ["oldgun"] }] },
  });
  addDeal("pawnhag", {
    from: ["pawnIn", "pawnSold"],
    gates: { "give-ca-cb": pay("haggle"), grab: done("haggle") },
    asks: { grab: [{ t: "Take the sidearm", at: "pgf", hands: "takegun", with: ["oldgun"] }] },
  });
  addDeal("fencedeal", {
    from: "fence",
    gates: { "give-c4": pay("stolen"), grab: done("stolen") },
    asks: { grab: [{ t: "Take it", at: "rag", hands: "takegun", with: ["wardrag"] }] },
  });
  addQuest({
    id: "gun",
    n: "A sidearm for the drive",
    d: "The man at the Dry Cell has a run for you: a ship, a crate, three lanes. He won't take an unarmed runner. The pawn counter by the bar has an old sidearm on a hook, and the Well has other sellers.",
    steps: [["Get a sidearm (the pawn counter in the Well)", mark, "well"]],
    outs: {
      buy: "You bought the pawn counter's old sidearm for ten cells.",
      haggle: "You talked the pawn keeper down to eight cells for the old sidearm.",
      stolen: "You bought a warden's sidearm off the books for four cells. It was never his to sell.",
      lie: "You told the man you were armed. You weren't.",
    },
  });
  // the pawn keeper: the price is ten; with some Nerve it is eight
  addChat("well-pawn", () => {
    const out = Q().out,
      nerve = rankOf("nrv") >= 1;
    if (out === "buy" || out === "haggle")
      return {
        text: "Mind the kick. It's older than the hull it hangs in. ...Than it hung in.",
        part: "sold",
        opts: [["I will.", null]],
      };
    if (!open())
      return {
        text: "Pawn. Boots, tools, regrets.",
        part: "pre",
        opts: [
          [
            "What's on the hook?",
            "A sidearm. Ten cells. I sell it to someone with a reason. Have you a reason? No. It keeps hanging.",
          ],
          ["Nothing.", null],
        ],
      };
    return {
      text: "Pawn. ...The sidearm? Older than the hull it hangs in. Fires, mostly. Ten cells.",
      opts: [
        ["Ten cells. Here.", null, pick("buy", "pawnbuy")],
        nerve
          ? ["(Nerve) The grip's cracked. Eight.", null, pick("haggle", "pawnhag")]
          : ["(Nerve) The grip's cracked. Eight.", "Ten. You haggle like a lost kid. Ten, or the hook."],
        ["Not now.", null],
      ],
    };
  });
  // the man by the west pillar sells a warden's piece cheap, and says so only when you are looking
  addChat("well-fence", () => {
    if (!open()) return { text: "Sell? Me? I sell nothing. Ask the wardens.", opts: [["Right.", null]] };
    return {
      text: "You want something that bangs? Cheap. Don't ask whose.",
      opts: [
        [
          "Whose?",
          {
            text: "A warden's. He doesn't need it. He's asleep. ...Mostly. Four cells, and you never saw me.",
            part: "whose",
            opts: [
              ["Four cells. Here.", null, pick("stolen", "fencedeal", "wardenpass")],
              ["No.", "Your loss. Wardens always keep spares."],
            ],
          },
        ],
        ["No.", null],
      ],
    };
  });
})();

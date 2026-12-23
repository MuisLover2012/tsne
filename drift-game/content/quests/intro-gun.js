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
    from: ["pawnIn", "pawnSold", "pawnRack"],
    gates: { "give-ca-cb": pay("buy"), grab: done("buy") },
    asks: { grab: [{ t: "Take the sidearm", at: "pgf", hands: "takegun", with: ["oldgun"] }] },
  });
  addDeal("pawnhag", {
    from: ["pawnIn", "pawnSold", "pawnRack"],
    gates: { "give-ca-cb": pay("haggle"), grab: done("haggle") },
    asks: { grab: [{ t: "Take the sidearm", at: "pgf", hands: "takegun", with: ["oldgun"] }] },
  });
  addDeal("pawngive", {
    from: ["pawnIn", "pawnSold", "pawnRack"],
    gates: { grab: done("blackmail") },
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
    d: "The man at the Dry Cell has a run for you: a ship, a crate, three lanes. He won't take an unarmed runner. The pawn keeper by the bar keeps an old sidearm in their back room, and the Well has other sellers.",
    steps: [["Get a sidearm (the pawn counter in the Well)", mark, "well"]],
    outs: {
      buy: "You bought the pawn counter's old sidearm for ten cells.",
      haggle: "You talked the pawn keeper down to eight cells for the old sidearm.",
      stolen: "You bought a warden's sidearm off the books for four cells. It was never his to sell.",
      backroom: "You took the old sidearm off the pawn keeper's rack while their back was turned.",
      beat: "You beat the pawn keeper with your hands and took the old sidearm. Their shop is shut.",
      blackmail: "The pawn keeper handed you the old sidearm for nothing, and did not look at you.",
      kesh: "You won Kesh's own pistol off him at his table.",
      lie: "You told him you were armed. You are not.",
    },
  });
  addChat("well-watch", { text: "Walk on. We are only looking.", opts: [["Right.", null]] });
  // the pawn keeper: the price is ten; with some Nerve it is eight
  addChat("well-pawn", () => {
    const out = Q().out,
      nerve = rankOf("nrv") >= 1;
    if (!pawnHome()) return { text: "In a moment.", opts: [["Right.", null]] };
    if (PAWN.won) return { text: "{hurt} You have what you came for. Go.", opts: [["Going.", null]] };
    if (out === "backroom" && PAWN.shouted)
      return {
        text: "{wary} You. Something of mine walked out of here. Know anything?",
        opts: [
          ["No.", "Then count your own strings. Out of my light."],
          ["It's walking with me.", "...Then let it walk. Till somebody asks who sold it."],
        ],
      };
    if (out === "blackmail") return { text: "{angry} You have it. We are done.", opts: [["For now.", null]] };
    if (out === "buy" || out === "haggle")
      return {
        text: "Mind the kick. It's older than the hull it hung in.",
        part: "sold",
        opts: [["I will.", null]],
      };
    if (!open())
      return {
        text: "Pawn. Boots, tools, regrets.",
        part: "pre",
        opts: [
          [
            "What's in the back?",
            "A sidearm. Ten cells. I sell it to someone with a reason. Have you a reason? No. It stays in the back.",
          ],
          ["Let me see what you've got.", "", () => tradeOpen("pawn")],
          ["Nothing.", null],
        ],
      };
    return {
      text: PAWN.lost
        ? "You. Hands on your own side of the ledge. ...The sidearm is still ten."
        : "Pawn. ...The sidearm? It's in the back. Older than this hull. Fires, mostly. Ten cells.",
      opts: [
        ["Ten cells. Here.", null, pick("buy", "pawnbuy")],
        nerve
          ? ["(Nerve) The grip's cracked. Eight.", null, pick("haggle", "pawnhag")]
          : ["(Nerve) The grip's cracked. Eight.", "Ten. You haggle like a lost kid. Ten, or it stays back there."],
        ...PAWN_MORE.map(f => f()).filter(Boolean),
        ["Let me see what you've got.", "", () => tradeOpen("pawn")],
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
  // the keeper's secret (content/minds.js): the message on their console is the proof, and with a hold over them the gun is free. Pushed
  // too far they come at you with their hands
  on("read", r => r && r.proof && gainEvidence(r.proof, 2, "The keeper is meeting someone. The partner doesn't know."));
  swayChat("well-pawn", {
    id: "pawnGun",
    want: "give me the sidearm",
    ways: ["blackmail"],
    when: p => open() && (!!secretFor(p) || !!swayHold(p)),
    ask: "{wary} ...Give? I sell. What's this about?",
    lines: { ok: { hold: "{cross} ...Keep your voice down. Wait here." } },
    give: () => (PAWN.give = true), // (they fetch it once the talk is over and they stand at the hatch)
  });
  on("tick", () => {
    if (PAWN.give && !open()) PAWN.give = false;
    if (PAWN.give && !TALK.p && pawnGive()) PAWN.give = false;
  });
  let snapped = false;
  on("mind:snap", d => (snapped = LEVEL.id === "shop-pawn" && d.to === "fight"));
  on("tick", () => snapped && !TALK.p && ((snapped = false), pawnFight()));
})();

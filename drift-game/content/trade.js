// ===== Trade in the Well's shops: the goods, and the keepers who sell, buy, haggle and lend (played by js/18wc-trade.js) =====
// GOODS: n name, d what it does (on the ledger card), cr what it is worth in cells, model (18c ITEM_MODELS), has() how many you carry,
// give() / take() one more or one fewer, ok() a reason you can't have it now, service: a job done for you, never out of stock.
// A keeper: who, shop, sells { good: how many on the shelf }, buys [goods], and their own numbers (18wc TRADE_DEF): mark (their mark-up),
// floor (the least they take, a share of the worth), give (how readily they give way), patience (misses a visit), buyAt / buyTop (what
// they pay for your things, first and at most), flaws { good: [what you say (Nerve), what they answer ({p}: the new price)] }, lines.
// tradeTalk(chat id, keeper) puts the trade in front of the keeper's own talk (content/life/shops.js).
(() => {
  // one fewer of a count of yours, never under none
  const less = k => () => (S[k] = Math.max(0, S[k] - 1));
  addGoods({
    stim: {
      n: "Stim",
      d: `Heals ${STIM.heal} over ${STIM.time} s. F, or d-pad down, uses one.`,
      cr: 6,
      model: "stim",
      has: () => S.stims,
      give: () => S.stims++,
      take: less("stims"),
    },
    rattle: {
      n: "Rattle tin",
      d: "A noise-maker: a tin of loose bolts with a pull-pin. Throw it (G) and guards go to look at the sound.",
      cr: 3,
      model: "decoy",
      has: () => S.decoys,
      give: () => S.decoys++,
      take: less("decoys"),
    },
    seal: {
      n: "Suit sealant",
      d: `Mends ${SUIT.seal} integrity of a space suit you wear. Scarce: few in the Well have a suit to mend.`,
      cr: 5,
      model: "seal",
      has: () => GEAR_ST.seal,
      give: () => GEAR_ST.seal++,
      take: () => (GEAR_ST.seal = Math.max(0, GEAR_ST.seal - 1)),
    },
    packs: {
      n: "Charge packs ×6",
      d: "Six rounds' worth for any gun. No use without one.",
      cr: 4,
      model: "cells",
      has: () => Math.floor(S.res / 6),
      give: () => (S.res += 6),
      take: () => (S.res = Math.max(0, S.res - 6)),
    },
    wrap: {
      n: "Scrap wrap",
      d: `Chest armour: hull plate scraps stitched to a harness. Takes some of a hit (${ARMORS.wrap.ar}). Someone's, once.`,
      cr: 12,
      model: "wrap",
      has: () => +(S.armor === "wrap"),
      ok: () => (armorNow().ar >= ARMORS.wrap.ar ? "{shrug} You've better on already." : null),
      give: () => (wearArmor("wrap"), (S.ap = Math.round(ARMORS.wrap.dur * 0.7)), P && buildPlayer()),
      take: () => (wearArmor("none"), P && buildPlayer()),
    },
    patch: {
      n: "Patch you up",
      d: "Sef cleans it, closes it and tapes it. Back to whole.",
      cr: 3,
      service: true,
      has: () => 0,
      ok: () => (S.hp >= S.maxHp ? "{shrug} Nothing to patch. Come back bleeding." : null),
      give: () => ((S.hp = S.maxHp), (P.healLeft = 0)),
    },
  });

  // Hesk minds the store room: counts every tin twice, gives way on nothing, and can't stand waste
  addTrader("store", {
    who: "Hesk",
    shop: "The store room",
    sells: { rattle: 4, seal: 2, pick1: 2, pick2: 1, jack: 1 }, // picks and a jack: js/18wg-hands.js
    buys: ["rattle", "seal", "packs"],
    floor: 0.75,
    give: 0.35,
    patience: 2,
    flaws: {
      rattle: ["(Nerve) Half those bolts are rust.", "{shrug} Rust rattles too. ...{p}."],
      seal: ["(Nerve) That seal's been opened.", "{sigh} Once. A little. {p}, and you didn't hear it from me."],
    },
    lines: {
      list: ["Tins are counted, not sold. Rattles and sealant I sell.", "Look with your eyes. Hands are for paying."],
      pick: ["{n}. {p} cells. Counted.", "{n}. {p}. Same as yesterday."],
      win: ["{sigh} {o}. I'll write it as {o}. Don't make me write it twice."],
      meet: ["{shake} {o}? I'll split it. {p}."],
      lose: ["{shake} No.", "{cross} The price was counted. Twice."],
      insult: ["{angry} {o}? I've counted better offers off the floor."],
      tired: ["{cross} Enough. {p}, or out of my light."],
      sold: ["{nod} One less to count.", "{nod} Gone. Write it down. ...I'll write it down."],
      broke: ["{shake} {p}. You've {c}. I can count, runner."],
      bye: ["Don't lean on the way out.", "Count your change. I did."],
    },
  });
  // Sef at the clinic: fair and firm on medicine, but she won't watch someone bleed over a cell
  addTrader("clinic", {
    who: "Sef",
    shop: "The clinic",
    sells: { stim: 3, patch: 1 },
    buys: ["stim"],
    floor: 0.85,
    give: 0.4,
    patience: 3,
    buyAt: 0.5,
    buyTop: 0.7,
    flaws: { stim: ["(Nerve) That batch is past its date.", "{wary} ...The date's a guess anyway. {p}. Use it soon."] },
    lines: {
      list: ["Stims, or I patch you. Pay first.", "What hurts?"],
      pick: ["{n}. {p} cells.", "{n}. {p}. It's medicine, not a stall."],
      win: ["{sigh} {o}. Because you asked nicely."],
      meet: ["{shake} {p}. I pay for these too."],
      lose: ["{shake} No. Medicine isn't for haggling.", "{p}. The filters don't fix themselves."],
      insult: ["{angry} {o}? Someone dies for want of that stim and you want it for {o}?"],
      tired: ["{cross} I've patients. {p}, or let me work."],
      sold: ["{nod} Keep it close. You'll want it.", "{nod} Don't waste it."],
      broke: ["{shake} {p}. You've {c}. ...Come back."],
      bye: ["Breathe through the nose.", "Try not to need me."],
    },
  });
  // Kord sells what the debts left behind, cheap, and buys anything, cheaper. He knows to the cell who owes whom
  addTrader("debt", {
    who: "Kord",
    shop: "The debt collector",
    sells: { wrap: 1, packs: 2, rattle: 1 },
    buys: ["stim", "rattle", "seal", "packs", "wrap"],
    mark: 0.9,
    floor: 0.6,
    give: 0.5,
    patience: 3,
    buyAt: 0.35,
    buyTop: 0.55,
    flaws: {
      wrap: ["(Nerve) There's a hole in it. A round one.", "{shrug} He didn't need it after. You might. {p}."],
      packs: ["(Nerve) Those were in the damp.", "{nod} They were. {p}."],
    },
    hello: () =>
      tradeDebt() ? `{wary} Name... yours. ${tradeDebt()} cells, to Ysa. In my book already. Paid, it comes out.` : null,
    lines: {
      list: ["All of it was someone's. Now it's for sale.", "Promises, at a discount."],
      pick: ["{n}. {p}. It was a promise once.", "{n}. {p} cells."],
      win: ["{nod} {o}. Write it down. ...I wrote it down."],
      meet: ["{shake} {o}. No. {p}. We both pretend."],
      lose: ["{shake} No.", "{p}. It's in the book as {p}."],
      insult: ["{angry} {o}. I'll put your name in the book for that."],
      tired: ["{cross} Book's closed for haggling. {p}."],
      sold: ["{nod} One promise kept.", "{nod} Off the book."],
      broke: ["{shake} You have {c}. It's {p}. Ysa lends. I don't."],
      offer: ["{n}. {o}. That's what it's worth to me.", "{n}? {o}."],
      bye: ["Pay what you owe.", "Everyone comes back here. Eventually."],
    },
  });
  // the pawn keeper buys anything and pays the best for it (it's a pawn), and sells what was never redeemed. No guns over this
  // counter: the old sidearm changes hands by hand (content/quests/intro-gun.js). Their talk opens it: tradeOpen("pawn")
  addTrader("pawn", {
    who: "Pawn keeper",
    shop: "The pawn shop",
    sells: { packs: 3, seal: 1, rattle: 2 },
    buys: ["stim", "rattle", "seal", "packs", "wrap"],
    mark: 1.1,
    floor: 0.7,
    give: 0.45,
    patience: 3,
    buyAt: 0.45,
    buyTop: 0.7,
    flaws: { seal: ["(Nerve) That can's dented.", "{shrug} Dented holds. ...{p}."] },
    lines: {
      list: ["Boots, tools, regrets. The regrets aren't for sale.", "Unredeemed. All of it. Look."],
      pick: ["{n}. {p} cells. Tagged.", "{n}. {p}. The tag says so."],
      offer: ["{n}. {o}, and a tag with your name on it.", "{n}? {o}."],
      bought: ["{nod} {o}. Tagged. Thirty days, then it's mine to sell."],
      bye: ["Mind the cage.", "Come back and redeem it. Nobody does."],
    },
  });
  // Ysa lends: cells now, a fifth more later. Brug walks the late ones to the lift
  addTrader("loan", {
    who: "Ysa",
    shop: "The loan sharks",
    loan: { amounts: [5, 10], rate: 0.2 },
    hello: () => (tradeDebt() ? `{calm} You owe me ${tradeDebt()}. A mark is legal. So is Brug.` : null),
  });
  // Ysa's answers: borrow, or pay back
  const loanOpts = () => {
    const L = TRADERS.loan.loan,
      d = TRADE.debt;
    if (d)
      return [
        S.cr > 0 && [
          `Pay back what I owe — ${d.owed} cells`,
          "",
          () => {
            tradeRepay();
            return {
              text: TRADE.debt ? "{nod} Part of it. The rest by the bell." : "{nod} Clean. Your mark comes out.",
              opts: [["Leave.", null]],
            };
          },
        ],
      ].filter(Boolean);
    return L.amounts.map(n => [
      `Lend me ${n} cells.`,
      "",
      () => {
        tradeLoan("loan", n);
        return {
          text: `{nod} ${n} now. ${TRADE.debt.owed} back. Make your mark. ...Good. Brug remembers faces.`,
          opts: [["Leave.", null]],
        };
      },
    ]);
  };

  // Sef won't watch someone bleed over a cell: hurt and broke, you may tell her so, once
  const mercyOpts = () => {
    const st = tradeSt("clinic");
    if (st.mercy || S.hp >= S.maxHp || S.cr >= tradeAsk("clinic", "patch")) return [];
    return [
      [
        "(Honest) I'm hurt, and I've nothing.",
        "",
        () => {
          st.mercy = true;
          GOODS.patch.give();
          tradeMood("clinic", 1);
          return { text: "{sigh} Sit. ...Don't move. There. Pay me when you can. You won't.", opts: [["Thank you.", null]] };
        },
      ],
    ];
  };

  tradeTalk("storeIn-hesk", "store");
  tradeTalk("clinicIn-sef", "clinic", mercyOpts);
  tradeTalk("debtIn-kord", "debt");
  tradeTalk("loanIn-ysa", "loan", loanOpts);
})();

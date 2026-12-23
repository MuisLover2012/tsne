// ===== The empty bar, Imre's chair and Kesh's poker table in the back: what you choose and what comes of it =====
// The scenes are content/life/cards-back.js (the bar, the back room, the gun) and content/life/card-table.js (the table); the game is
// js/18wh-cards.js. You sit; the keeper comes over with his "cells first"; Imre asks you to make a fourth; in the back five hands of
// poker. What can come of it: Kesh has a crown under his wrist in two of them (look at it: say it out loud, or make him fold); you can
// swap a card while nobody looks (caught: the gun); Imre can lose the month's air (give ten back and they tell you about the wrist);
// Kesh, broke, stakes his pistol (win it and nobody pulls it on you, and the man in the cloak has his armed runner); walk out with a lot
// and Vash is in the door. However it ends, the man in the cloak is told by the event `barman` { how: "gun" | "won" | "lost" | "out" |
// "wait" } (content/intro.js brings him in). After "gun" the scene waits at its gate `man` until `manready` (he stands in the back
// room's door). Quest `cards` keeps the outcome: won, cheat (you won and had swapped), lost, out, gun (caught at it), called (you named
// his card out loud).
const BAR = {}; // where this evening stands (saved)
(() => {
  if (typeof addQuest !== "function" || typeof addChat !== "function") return;
  const fresh = () => ({
    stage: "", // "" in the bar, "walk" after Imre, "game", "gun", "end" (hands done, still in the back), "done"
    back: false, // the crew are in the back room
    offer: "", // "no" once you have said you are waiting
    sent: "", // what `barman` was told
    t: 0, // seconds in the bar
    sit: 0, // seconds sat
    idle: 0, // seconds sat since you turned the chair down
    cup: 0, // 1 the keeper has been over
    hand: 0, // hands dealt
    paid: 0, // cells you bought markers for
    chips: 0, // the markers you have (as this hand began)
    gain: 0, // cells up or down at the end
    imre: "", // "broke" you (or the table) took all Imre had; "kept" you gave ten back
    pistol: "", // Kesh's, once he has staked it: "table" it lies there for you, "won" you have it
    leaned: false, // you made Kesh fold over the crown under his wrist
    sus: 0, // how often Vash has had cause to look
    saw: false, // the card under Kesh's wrist
    how: "", // how the game ended
    why: "", // ...and at gunpoint, which of the two ("gun" caught, "called" you named his card)
    cheated: false,
  });
  Object.assign(BAR, fresh());
  const BC = { ask: null, near: 0, wait: 0, man: -1, look: 0 }; // the talk that waits for you, and the clocks that are not saved
  const bar = () => LEVEL.id === "dry-cell" && INTRO.on && INTRO.step === 5 && !questOf("gun").at;
  const offering = () => bar() && !BAR.sent && !INTRO.come && BAR.stage === "" && !questOf("cards").out;
  addQuest({
    id: "cards",
    n: "Kesh's table",
    once: true,
    d: "Imre asked you to make a fourth at Kesh's quiet table, behind the Dry Cell: five hands of poker, four cells to sit down.",
    steps: [["Sit in on Kesh's game", () => lifeSpot("backidle", "ks")]],
    outs: {
      won: "You got up from Kesh's table with more than you sat down with.",
      cheat: "You palmed your way past Kesh. He paid.",
      lost: "Kesh took your cells, and gave one back for the lift.",
      out: "You got up from Kesh's table before the end.",
      gun: "Kesh caught you at it and put a gun on you. The man in the cloak spoke for you.",
      called: "You named the card up Kesh's sleeve. He put a gun on you; the man in the cloak spoke for you.",
    },
  });
  // tell whoever brings in the man (once)
  const send = how => {
    if (BAR.sent) return;
    BAR.sent = how;
    emit("barman", { how });
  };

  // ---- a question put to you by someone in a scene: it waits for your answer. nodes: { name: { say, opts: [[words, next]], end } };
  // next is a node's name, or what comes of the answer (run as the talk ends); a node with `end` is their last word
  function barAsk(Q) {
    const L = lifeOf(Q.scene);
    if (!L || L.hidden) return false;
    const sp = lifeSpeaker(L, Q.who),
      q = actorAt(L.sc, Q.who, L.t);
    Object.assign(sp, { x: q.x, y: q.y, fa: q.fa });
    sp.aside = BAR.stage === "gun"; // the gun is what you look at: the words stand at the left, clear of it (18uc)
    BC.ask = Object.assign(Q, { sp, act: null, quiet: 0, open: true });
    sp.talk = (p, node) => {
      const N = Q.nodes[node] || Q.nodes[Q.at];
      if (N.end) Q.act = N.end;
      else Q.at = Q.nodes[node] ? node : Q.at;
      const say = typeof N.say === "function" ? N.say() : N.say;
      if (N.end) return { text: say, opts: [["Leave.", () => null]] };
      return {
        text: say,
        opts: N.opts
          .filter(o => !o[2] || o[2]())
          .map(([words, next]) => [words, () => (typeof next === "string" ? next : ((Q.act = next), null))]),
      };
    };
    chatWith(sp, L, Q.who, true);
    startTalk(sp, Q.at);
    return true;
  }
  on("talkend", ({ who }) => {
    const Q = BC.ask;
    if (!Q || who !== Q.sp) return;
    Q.open = false;
    if (Q.act) ((BC.ask = null), Q.act());
    else if (Q.walked) ((BC.ask = null), Q.walked()); // saying nothing and leaving is an answer too
  });
  // ...and when the talk was broken off, E takes it up again
  on("prompt", A => {
    const Q = BC.ask;
    if (!Q || Q.open || TALK.p) return;
    if (Math.hypot(Q.sp.x - P.x, Q.sp.y - P.y) > 2.2) return;
    A.t = "Answer " + Q.sp.name;
    A.cb = () => barAsk(Q);
  });
  // a question left hanging: after `after` seconds they go on without you
  const hanging = dt => {
    const Q = BC.ask;
    if (!Q || !Q.silent) return;
    Q.quiet += dt;
    if (Q.quiet < Q.after) return;
    BC.ask = null;
    if (TALK.p === Q.sp) endTalk();
    Q.silent(Q.sp);
  };

  // ---- the barkeep: he comes over to a stool once, "cells first"
  const noCup = line => () => {
    const L = lifeOf(DEAL.id);
    if (L) bark(lifeSpeaker(L, "kp"), line, 2.4);
    lifeGo(DEAL.id, "ask");
  };
  for (const seat in LIFE_CARDS.cupAt) {
    addDeal("cup_" + seat, { from: "keep", gates: { ask: () => {} } });
    addDeal("pour_" + seat, { from: "keep", done: () => lifeStart("cupat_" + seat) });
  }
  on("lifeat", ({ scene, name }) => {
    if (scene !== DEAL.id) return;
    if (scene.startsWith("cup_") && name === "ask")
      barAsk({
        scene,
        who: "kp",
        at: "ask",
        after: 14,
        silent: noCup("Suit yourself."),
        walked: noCup("Suit yourself."),
        nodes: {
          ask: {
            say: "Cells first. Then the cup.",
            opts: [
              [
                "One cup. (1 cell)",
                () => {
                  if (S.cr < 1) return noCup("That's none.")();
                  questCells(-1, "a cup of grog");
                  BAR.cup = 2;
                  dealPlay("pour_" + scene.slice(4));
                },
              ],
              ["I'm waiting for someone.", noCup("Wait, then. Waiting's free. For now.")],
              ["Nothing.", noCup("Nothing's free either. Air isn't.")],
            ],
          },
        },
      });
    else if (scene.startsWith("imre_") && name === "ask") askImre(scene);
    else if (scene === "bcdoor" && name === "toll") askToll();
    else if (scene === "bcgun" && name === "answer") askGun();
  });
  // the cup is yours to drink, once
  let sipped = null;
  const myCup = () => Object.keys(LIFE_CARDS.cupAt).find(s => lifeOf("cupat_" + s) && !lifeOf("cupat_" + s).hidden);
  on("prompt", A => {
    const seat = BAR.cup === 2 && !TALK.p && !DEAL.id && !handing() && myCup();
    if (!seat) return;
    const [x, y] = LIFE_CARDS.cupAt[seat],
      k = dealAim([x, y, 0.53]);
    if (k === null || k > DEALING.aim) return;
    A.t = "Drink";
    A.cb = () =>
      handDo(
        "sip",
        () => [x, y, 0.516, -PI / 2],
        () => {
          const L = lifeOf("cupat_" + seat);
          L.hidden = true;
          sipped = { L, t: TIME + 1.7 };
          BAR.cup = 3;
        },
      );
  });
  on("tick", () => sipped && TIME > sipped.t && ((sipped.L.hidden = false), (sipped = null)));

  // ---- Imre's offer, from beside your seat or from their own chair
  const shrug = () => {
    BAR.offer = "no";
    if (DEAL.id && DEAL.id.startsWith("imre_")) lifeGo(DEAL.id, "ask"); // (they go back to their chair)
  };
  const join = () => {
    if (S.cr < 1) {
      shrug();
      return toast('Imre: "Come back when you\'ve a cell."', 2.4);
    }
    Object.assign(BAR, { stage: "walk", hand: 0, paid: 0, chips: 0, sus: 0, saw: false });
    BC.wait = 0;
    questSet("cards", 1);
    dealPlay(DEAL.id && DEAL.id.startsWith("imre_") ? "walk_" + DEAL.id.slice(5) : "walk_table");
  };
  const askImre = scene =>
    barAsk({
      scene,
      who: "im",
      at: "ask",
      after: 30,
      silent: sp => (bark(sp, "Suit yourself. Chair's there.", 2.2), shrug()),
      walked: () => shrug(),
      nodes: {
        ask: {
          say:
            scene === "kcards"
              ? "You're hovering like someone who's waiting. We've a chair free. In the back."
              : "You sit like someone who's waiting. We've a chair free. In the back.",
          opts: [
            ["What's the game?", "game"],
            ["Deal me in.", "yes"],
            ["I'm waiting for someone.", "no"],
            ["(say nothing)", "no"],
          ],
        },
        game: {
          say: "Poker. Four cells buys you in. Those Hob's? That's rent money you're holding.",
          opts: [
            ["Who's playing?", "who"],
            ["Why the back?", "why"],
            ["Deal me in.", "yes"],
            ["I'm waiting for someone.", "no"],
          ],
        },
        who: {
          say: "Kesh. Vash, who don't talk. Me, who do.",
          opts: [
            ["Why the back?", "why"],
            ["Deal me in.", "yes"],
            ["I'm waiting for someone.", "no"],
          ],
        },
        why: {
          say: "Barkeep likes his tables quiet.",
          opts: [
            ["Who's playing?", "who"],
            ["Deal me in.", "yes"],
            ["I'm waiting for someone.", "no"],
          ],
        },
        yes: { say: "Good. Bring your cells.", end: join },
        no: { say: "Then wait. Chair's there.", end: shrug },
      },
    });
  // the offer stays open till the man is in: E on Imre asks again; walk up to the table and they ask by themselves
  on("prompt", A => {
    const f = CHAT.near;
    if (!offering() || TALK.p || DEAL.id || !f || f.L.id !== "kcards" || f.id !== "im" || A.cb === null) return;
    A.t = "Talk to Imre";
    A.cb = () => askImre("kcards");
  });
  addChat("bc-imre", { text: "Sit or don't. Don't stand in the light.", opts: [["Sorry.", null]] });
  addChat("bc-vash", { text: "{wary} ...", opts: [["Right.", null]] });
  addChat("q-kesh", () => {
    const out = questOf("cards").out;
    if (out === "cheat" || out === "called" || out === "gun")
      return { text: "Not you. Hands where I can see them.", opts: [["Fair.", null]] };
    if (out === "lost") return { text: "Back for another? No? Wise.", opts: [["I noticed.", null]] };
    if (out) return { text: "Table's shut. Come back with more.", opts: [["Right.", null]] };
    return { text: "Out here I don't deal. Imre does the asking.", opts: [["Right.", null]] };
  });

  // ---- into the back: Imre waits at the door for you, Vash shuts it behind you
  const walkOff = () => {
    if (BAR.back) return;
    Object.assign(BAR, { stage: "", offer: "no" });
    const D = DOORS[7 * MW + 13];
    if (D) D.hold = 0;
  };
  for (const s of [...Object.keys(LIFE_CARDS.imre), "table"])
    addDeal("walk_" + s, {
      from: ["kcards", "backidle", "kalone"],
      gates: { follow: () => {}, in: () => (BAR.back = true) },
      rest: walkOff,
      done: () => BAR.back && ((BAR.stage = "game"), (BC.wait = 0)),
    });
  for (const s in LIFE_CARDS.imre) addDeal("imre_" + s, { from: "kcards", gates: { ask: () => {} } });
  const walking = dt => {
    const L = DEAL.id && DEAL.id.startsWith("walk_") && lifeOf(DEAL.id),
      g = L && L.gates.find(q => q.there && !q.open);
    if (!g) return;
    if (g.name === "follow") {
      if (!SEAT.on && (P.x > 13 || Math.hypot(P.x - 13, P.y - 7.5) < 1.9))
        lifeGo(L.id, "follow"); // (or ahead of them)
      else if ((BC.wait += dt) > 30) {
        toast('Imre shrugs: "Another night."', 2.4);
        dealBack(L, DEALS[L.id]);
        DEAL.id = null;
        walkOff();
      }
    } else if (P.x > 14.2) lifeGo(L.id, "in");
  };

  // ---- the game (js/18wh-cards.js): five hands of fleet poker at Kesh's table, four cells to sit down
  const CELL = 10, // markers to a cell
    BUY = 4, // cells to sit in, at most
    HANDS_N = 5,
    CREW = [
      // in the order they act: Imre, you, Vash, and Kesh, who deals
      { id: "im", n: "Imre", way: [0, -1], tight: 0.15, bluff: 0.3, tell: ["goes quiet", "talks with their hands"] },
      { id: "you", n: "You", way: [1, 0], you: true },
      { id: "vs", n: "Vash", way: [0, 1], tight: 0.75, bluff: 0.08, tell: ["sits very still", "looks away"] },
      { id: "ks", n: "Kesh", way: [-1, 0], tight: 0.4, bluff: 0.25, tell: ["leans in", "rubs his wrist"] },
    ];
  const voice = (id, line, t = 2.2) => {
    const L = lifeOf(DEAL.id || "backidle");
    if (L && L.sc.actors[id]) bark(lifeSpeaker(L, id), line, t);
  };
  // Kesh's pistol on the table, from when his hand has left it until somebody has it
  const pistolDraw = () => {
    if (!(G().pistol || BAR.pistol === "table") || DEAL.id === "ct_ks_pistol") return;
    const [x, y, z, fa] = LIFE_CARDS.pistolAt;
    drawVox(STAGE_ITEMS.keshgunflat, x, y, fa, false, z);
  };
  // act something out at the table: the scene ct_WHO_ACT (content/life/card-table.js); false when there is none
  const beat = (who, act, pace = 1) => {
    const id = `ct_${who}_${act}`,
      L = lifeOf(id);
    if (!L || !DEALS[id]) return false;
    dealPlay(id);
    L.pace = pace;
    return true;
  };
  for (const id of LIFE_CARDS.beats || []) addDeal(id, { from: "backidle" });
  const G = () => CARDS.on;
  // sit in: your cells go over the table and come back as markers
  const sitIn = () => {
    const n = Math.min(BUY, S.cr);
    Object.assign(BAR, { hand: 0, paid: n, chips: 0 });
    handGive(
      ["cells"],
      () => [BACKT[0] + 0.12, BACKT[1], 0.35, 0],
      () => {
        questCells(-n, "forty markers");
        const g = cardsOpen({
          at: [...BACKT, 0.345],
          hands: HANDS_N,
          ante: 2,
          chips: BUY * CELL,
          seats: CREW,
          sleeve: [3, 5],
          beat,
          busy: () => !!TALK.p || !!BC.ask || handing() || (DEAL.id && !DEAL.id.startsWith("ct_")),
          acting: () => !!DEAL.id && DEAL.id.startsWith("ct_"),
          tells: p => !!(CARDS.know[p.id] || {})[p.mood] || readLevel() >= 2,
          extra: myExtras,
          hands_: myHands,
          draw: pistolDraw,
          on: (what, d) => TABLE[what] && TABLE[what](d),
        });
        cardsYou(g).stack = n * CELL;
        nextHand();
      },
    );
  };
  const nextHand = () => {
    BAR.hand = G().hand + 1;
    BAR.chips = cardsCash();
    BAR.bust = null;
    cardsHand();
    BC.look = TIME + 1.2;
  };
  // your own hands on the table
  const spot = (ux, uy = 0) => [BACKT[0] + ux, BACKT[1] + uy, 0.36, 0];
  const myHands = act =>
    act === "check"
      ? handDo(
          "knock",
          () => spot(0.17, 0.02),
          () => cardsHit(G()),
        )
      : act === "fold"
        ? handDo(
            "foldcards",
            () => spot(0.2),
            () => cardsHit(G()),
          )
        : handDo(
            "pushchips",
            () => spot(0.19, -0.1),
            () => cardsHit(G()),
          );
  // what you know changes what you may do: the crown under his wrist
  const myExtras = g => {
    const K = cardsSeat("ks");
    if (!BAR.saw || !K.sleeve || K.folded) return [];
    return [
      [
        '"Fold, Kesh. Or I turn your wrist over."',
        () => {
          BAR.leaned = true;
          BAR.saw = false;
          voice("ks", "...", 1.6);
          g.todo = g.todo.filter(p => p !== K);
          cardsAct(g, K, { act: "fold", mood: null });
          g.todo.unshift(cardsYou(g));
        },
      ],
      ['"There\'s a crown under your wrist."', () => gun("called")],
    ];
  };
  // ---- what comes of it, as the game tells it
  const TABLE = {
    hand({ hand }) {
      if (hand === HANDS_N) voice("ks", "Last hand.", 1.8);
    },
    win({ id, got, shown }) {
      BAR.last = id;
      if (id === "you" && got >= 40) voice("im", shown ? "Oh, that's cold." : "Nobody had the stomach.", 2);
      if (id === "ks" && cardsSeat("ks").cheated === G().hand) voice("ks", "Crowns. The deck likes me.", 2.2);
    },
    bust({ id }) {
      BAR.bust = id;
      if (id === "im" && !BAR.imre) ((BAR.imre = "broke"), voice("im", "...That was the month's air.", 3));
      if (id === "vs") voice("vs", "Hm. Done.", 2);
      if (id === "ks") {
        if (G().pistol) {
          G().pistol = false;
          if (BAR.last === "you")
            BAR.pistol = "table"; // (it lies there, yours to take)
          else voice("im", "Put it away, Kesh. You'd only shoot yourself.", 2.6);
        } else if (!BAR.pistol && G().hand < HANDS_N) {
          G().pistol = true;
          const K = cardsSeat("ks");
          Object.assign(K, { stack: 40, out: false });
          beat("ks", "pistol");
          voice("ks", "Then this. Forty. It runs true.", 3);
        }
      }
    },
    end({ last }) {
      const g = G(),
        you = cardsYou(g),
        crew = g.seats.filter(p => !p.you && p.stack > 0).length;
      BAR.chips = you.stack;
      BAR.saw = false;
      const opts = [],
        over = last || g.hand >= HANDS_N || !crew;
      if (BAR.pistol === "table") opts.push(["Take Kesh's pistol", takePistol]);
      if (you.stack <= 0) {
        if (!over && S.cr >= 1) opts.push([`Buy in again (${Math.min(BUY, S.cr)} cells)`, buyAgain]);
        opts.push(["Get up. You're out.", () => finish()]);
      } else {
        if (BAR.imre === "broke" && you.stack >= 12) opts.push(["Push ten markers back to Imre", giveImre]);
        if (!over) opts.push(["Next hand", nextHand]);
        const c = Math.round(you.stack / CELL);
        opts.push([over ? `Cash in (${c} cells)` : `Get up with what you have (${c} cells)`, () => finish(over ? null : "out")]);
      }
      Object.assign(g, { opts, sel: 0 });
    },
  };
  const again = () => TABLE.end({ last: false });
  const buyAgain = () => {
    const n = Math.min(BUY, S.cr);
    questCells(-n, "markers");
    BAR.paid += n;
    cardsYou(G()).stack = n * CELL;
    nextHand();
  };
  const takePistol = () =>
    handDo(
      "takegun",
      () => spot(-0.02),
      () => ((BAR.pistol = "won"), voice("ks", "It pulls left. ...You'll see.", 2.6), again()),
      ["oldgun"],
    );
  // ten back to Imre: their air, and something they know
  const giveImre = () => {
    const Y = cardsYou(G()),
      I = cardsSeat("im");
    Y.stack -= 10;
    Object.assign(I, { stack: I.stack + 10, out: false });
    BAR.imre = "kept";
    BAR.hint = true;
    beat("im", "thanks");
    voice("im", "...Why? ...Watch his left wrist.", 3.4);
    again();
  };

  // ---- before the first hand: Kesh names the price, Imre tells you the game if you ask
  const askKesh = () => {
    const sit = ["Deal me in.", () => sitIn(), () => S.cr > 0],
      out = ["Not tonight.", () => finish("out")],
      how = ["How does it go?", "how"],
      run = ["Who do you run for?", "run"];
    barAsk({
      scene: "backidle",
      who: "ks",
      at: "ask",
      after: 40,
      silent: sp => (bark(sp, "Well, runner? Cells or door.", 2.6), (BC.wait = 0)),
      nodes: {
        ask: { say: "Five hands. Four cells buys you forty markers. My deck, my deal.", opts: [sit, how, run, out] },
        how: {
          say: "Poker. Two cards are yours. Five on the table are everyone's. Best five wins. Bet if you like yours. Bet if you don't, and look like you do.",
          opts: [sit, ["What beats what?", "beats"], out],
        },
        beats: {
          say: "Pair, two pair, three. Straight, flush, full house, four. Crown's the top card, then Captain, then Mate. It's all on the slate beside you.",
          opts: [sit, out],
        },
        run: { say: "Myself. And people who don't like questions. Your cells.", opts: [sit, how, out] },
      },
    });
  };

  // ---- what you may do by looking at it, on your turn
  // Kesh and Vash both looking elsewhere: the deck is yours for a moment (18v: the loop's clock)
  const watched = () => {
    const L = lifeOf("backidle");
    return !L || L.hidden || !LIFE_CARDS.looksAway(L);
  };
  const palm = () => {
    if (watched()) {
      if (BAR.sus++) return gun("gun");
      voice("ks", "Hands.", 1.6); // the one warning
      return;
    }
    BAR.cheated = true;
    if (++BAR.sus >= 3) return gun("gun");
    const g = G(),
      Y = cardsYou(g),
      worst = Y.hole[0].r < Y.hole[1].r ? 0 : 1,
      top = g.deck.splice(-6), // (the best of what your thumb finds)
      v = c => cardsOdds([Y.hole[1 - worst], c], g.board, 1, 40),
      best = top.reduce((a, b) => (v(b) > v(a) ? b : a));
    g.deck.push(...top.filter(c => c !== best), Y.hole[worst]);
    Y.hole[worst] = best;
    sfx("rustle", 0.3);
    if (BAR.sus === 2) voice("vs", "Hm.", 1.4);
    cardsAskAgain();
  };
  const cardsAskAgain = () => G() && G().turn && G().turn.you && cardsAsk(G());
  on("prompt", A => {
    const g = G();
    if (!g || !g.turn || !cardsTurn() || SEAT.on !== "card" || handing()) return;
    const K = cardsSeat("ks"),
      sees = [];
    if (K.sleeve && !K.folded && !BAR.saw)
      sees.push([
        "Look at his wrist",
        cardsSleeveAt(g),
        () => {
          BAR.saw = true;
          toast("A crown, tucked under Kesh's left wrist.", 3);
          sfx("tink", 0.5);
          cardsAskAgain();
        },
      ]);
    if (cardsYou(g).hole.length && g.phase === "bets")
      sees.push([
        "Swap your worst card with the deck",
        [g.deckAt[0], g.deckAt[1], 0.38],
        () => handDo("palm", () => [...g.deckAt.slice(0, 2), 0.37, 0], palm, ["cardback"]),
      ]);
    let best = null,
      off = 0.16;
    for (const q of sees) {
      const k = dealAim(q[1]);
      if (k !== null && k < off) ((off = k), (best = q));
    }
    if (best) ((A.t = best[0]), (A.cb = best[2]));
  });

  // ---- the game is over: markers back to cells, and what they think of it
  const pay = n => n > 0 && questCells(n, "off Kesh's table");
  function finish(how) {
    if (BAR.stage !== "game") return;
    const played = !!G(),
      back = played ? Math.round(cardsCash() / CELL) : 0,
      gain = back - (played ? BAR.paid : 0);
    if (BAR.pistol === "table") BAR.pistol = "";
    if (!played || (how === "out" && gain <= 0 && back > 0)) how = "out";
    else how = gain < 0 || !back ? "lost" : BAR.cheated ? "cheat" : "won";
    cardsStop();
    pay(back);
    if (played && S.cr < 1) questCells(1, "for the lift");
    Object.assign(BAR, { stage: "end", how, chips: 0, gain });
    SEAT.quiet = false;
    questSet("cards", 0, how);
    // they don't like to see that much walk out: Vash is in the door
    if (gain >= 4 && beat2("bcdoor")) return;
    dealPlay(how === "out" ? "bcout" : "bcend");
  }
  const beat2 = id => !!lifeOf(id) && (dealPlay(id), true);
  addDeal("bcout", { from: "backidle" });
  addDeal("bcend", { from: "backidle" });
  addDeal("bcdoor", { from: "backidle", gates: { toll: () => {} } });
  // Vash in front of the door: his two cells, the crown you saw, the pistol you won, or Kesh's
  const askToll = () => {
    const pass = () => lifeGo("bcdoor", "toll"),
      armed = BAR.pistol === "won";
    barAsk({
      scene: "bcdoor",
      who: "vs",
      at: "ask",
      after: 30,
      silent: pass,
      walked: pass,
      nodes: {
        ask: {
          say: "That's a lot of table to walk out with. Two cells for the door.",
          opts: [
            ["Two cells. Here.", () => (questCells(-2, "the door"), pass())],
            ["(Let him see the pistol.)", "gun", () => armed],
            ["The bar might like to hear about Kesh's wrist.", "wrist", () => BAR.leaned],
            ["No.", "no"],
          ],
        },
        gun: { say: "{afraid} ...Door's open.", end: pass },
        wrist: { say: "{wary} ...Let them out, Vash says. Vash means Kesh says.", end: pass },
        no: {
          say: armed ? "{tense} ...No. Then no." : "{angry} No?",
          end: () => (armed ? pass() : ((BAR.stage = "game"), gun("gun"))),
        },
      },
    });
  };

  // ---- the gun
  function gun(why) {
    if (BAR.stage !== "game") return;
    if (BAR.pistol === "won") {
      // his pistol is in your coat: there is nothing to point at you
      cardsStop();
      Object.assign(BAR, { stage: "end", how: why === "called" ? "called" : "cheat", chips: 0 });
      questSet("cards", 0, BAR.how);
      voice("ks", "...You've got my gun. Get out of my room.", 3);
      return dealPlay("bcout");
    }
    Object.assign(BAR, { stage: "gun", how: "gun", chips: 0 });
    cardsStop();
    BC.ask = null;
    BC.man = -1;
    BAR.why = why; // (the log hears of it when the man has come in: its words are about him)
    dealPlay("bcgun");
  }
  // your answer buys time: the door, and the man
  const doorNow = () => {
    lifeGo("bcgun", "answer");
    send("gun");
    const D = DOORS[7 * MW + 13];
    if (D) D.hold = 1;
    BC.man = 0;
  };
  const askGun = () => {
    const body = rankOf("body") >= 2;
    const hit = () => {
      if (!body) ((P.shake = 0.8), (P.dip = 1.6), (BC.hit = TIME), sfx("knock", 1));
      else P.shake = 0.3;
      doorNow();
    };
    barAsk({
      scene: "bcgun",
      who: "ks",
      at: "ask",
      after: 18,
      silent: sp => (bark(sp, "Say something or don't. Same to me.", 2.4), doorNow()),
      walked: doorNow,
      nodes: {
        ask: {
          say: "Hands. Or you leave them here.",
          opts: [
            ["Hands up.", "up"],
            ["It's your crown. Turn his wrist over.", "crown"],
            ["Take it all.", "all"],
            ["(grab the barrel)", "grab"],
          ],
        },
        up: { say: "Good. Now hold very still.", end: doorNow },
        crown: { say: "{wary} Talk like that and the next one's yours.", end: doorNow },
        all: { say: "{angry} Take it with what hands?", end: doorNow },
        grab: { say: body ? "{tense} ...Let go." : "{angry} Bad idea.", end: hit },
      },
    });
  };
  addDeal("bcgun", {
    from: "backidle",
    gates: { answer: () => {}, man: () => {} },
    done: () => {
      BAR.stage = "done";
      told();
      seatUp();
    },
  });
  const told = () => BAR.why && !questOf("cards").out && questSet("cards", 0, BAR.why);
  on("manready", () => (told(), BC.man >= 0 && ((BC.man = -1), lifeGo("bcgun", "man"))));
  const manTick = dt => {
    if (BC.man < 0) return;
    BC.man += dt;
    // nobody to bring him in: the scene goes on by itself (and, at the last, when somebody never answers)
    if (BC.man > ((BUS.barman || []).length ? 30 : 2)) ((BC.man = -1), told(), lifeGo("bcgun", "man"));
  };
  // struck: down toward the table, and slowly up
  on("tick", () => {
    if (!BC.hit) return;
    const k = (TIME - BC.hit) / 3;
    if (SEAT.on && k < 1) P.jz -= 0.1 * (1 - smooth01(k));
    else BC.hit = 0;
  });

  // as a hand begins your eyes go down to the table (yours again the moment you look about: a second, no more)
  on("tick", ({ dt }) => {
    if (!(TIME < BC.look) || SEAT.on !== "card") return;
    P.pitch += (-72 - P.pitch) * Math.min(1, dt * 4);
    P.a += angDiff(P.a, Math.PI + 0.13) * Math.min(1, dt * 4); // (a little to the right: the panel stands there)
  });

  // ---- the chair: getting up is leaving the table; with a gun on you, you don't
  on("stand", ({ id }) => {
    if (id !== "card") return;
    if (BAR.stage === "game" && BAR.hand > 0) finish("out");
    else if (BAR.stage === "gun") ((P.x = 16.6), (P.y = 6.7), seatSit("card"), toast('Kesh: "Sit. Down."', 2));
  });
  on("sit", () => (BAR.sit = 0));

  // at the table nobody is for small talk (what you do there is the game's)
  on("prompt", A => {
    if (BAR.stage === "game" && SEAT.on === "card" && !DEAL.id && A.t && A.t.startsWith("Talk to ")) A.t = A.cb = null;
  });

  // ---- each frame
  on("tick", ({ dt }) => {
    // in the back, with the door shut or a gun on you: no talk from the bar
    LIFE.quiet = LEVEL.id === "dry-cell" && P.x > 13 && (BAR.stage === "game" || BAR.stage === "gun");
    if (LEVEL.id !== "dry-cell") return;
    hanging(TALK.p ? dt * 0.5 : dt);
    walking(dt);
    manTick(dt);
    if (BAR.stage === "game") {
      SEAT.quiet = SEAT.on === "card";
      if (SEAT.on === "card" && !CARDS.on && !handing() && !DEAL.id && !TALK.p && !BC.ask && (BC.wait += dt) > 0.8) askKesh();
      return;
    }
    if (BAR.stage === "gun") SEAT.quiet = true;
    if ((BAR.stage === "end" || BAR.stage === "done") && P.x < 13) {
      if (BAR.stage === "end") send(BAR.how === "out" || BAR.how === "lost" ? BAR.how : "won");
      BAR.stage = "done"; // (the crew stay in the back till the room is made anew: nobody pops back to their table behind you)
    }
    if (!offering()) return;
    BAR.t += dt;
    if (SEAT.on) BAR.sit += dt;
    if (DEAL.id || TALK.p || BC.ask) return;
    if (cupSeatFree() && BAR.sit > 2) ((BAR.cup = 1), dealPlay("cup_" + SEAT.on));
    else if (!BAR.offer && SEAT.on && LIFE_CARDS.imre[SEAT.on] && BAR.sit > 20) dealPlay("imre_" + SEAT.on);
    else if (!BAR.offer && !SEAT.on && Math.hypot(P.x - 10.6, P.y - 7.1) < 1.1) (BC.near += dt) > 0.8 && askImre("kcards");
    if (BAR.offer === "no" && SEAT.on) BAR.idle += dt;
    if (BAR.idle > 25 || BAR.t > 90) send("wait");
  });
  const cupSeatFree = () => !BAR.cup && SEAT.on && LIFE_CARDS.cupAt[SEAT.on];
  on("newgame", () => {
    cardsStop();
    Object.assign(BAR, fresh());
    BC.ask = null;
  });
  on("reset", () => {
    cardsStop();
    Object.assign(BC, { ask: null, near: 0, wait: 0, man: -1, hit: 0 });
    if (BAR.stage === "done") BAR.back = false;
  });
  saveable(
    "barcards",
    () => ({ ...BAR }),
    d => Object.assign(BAR, fresh(), d),
  );
  // loaded in the middle of it (the deals have just been settled, 18wb): you are back in the bar, or he is on his way
  on("load", () => {
    BC.ask = null;
    if (!["walk", "game", "gun", "end"].includes(BAR.stage)) return;
    const was = BAR.stage;
    Object.assign(BAR, { back: false, stage: was === "walk" || was === "game" ? "" : "done" });
    if (was === "game" && BAR.chips) ((S.cr += Math.round(BAR.chips / 10)), (BAR.chips = 0)); // (the hand is off: your markers are cells again)
    if (was === "gun") ((BAR.sent = ""), send("gun"));
    if (was === "end") send(BAR.how === "out" || BAR.how === "lost" ? BAR.how : "won");
    if (P.x > 13) {
      seatDrop();
      SEAT.rise = null; // (and not back to the chair's side)
      Object.assign(P, { x: 12.5, y: 7.5, jz: 0 });
    }
  });
})();

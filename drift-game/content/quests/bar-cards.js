// ===== The empty bar, Imre's chair and High card in the back: what you choose and what comes of it =====
// The scenes are content/life/cards-back.js. You sit; the keeper comes over with his "cells first"; Imre asks you to make a fourth; in
// the back room Kesh deals three hands (bait, up to you, all or nothing with a crown up his sleeve). However it ends, the man in the
// cloak is told by the event `barman` { how: "gun" | "won" | "lost" | "out" | "wait" } (content/intro.js brings him in). After "gun"
// the scene waits at its gate `man` until `manready` (he stands in the back room's door). Quest `cards` keeps the outcome:
// won, cheat (you won by palming), lost, out, gun (caught at it), called (you named his card out loud).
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
    stake: 0, // your cells on the table
    start: 0, // your cells as you sat in
    sus: 0, // how often Vash has had cause to look
    saw: false, // the card under Kesh's wrist
    how: "", // how the game ended
    why: "", // ...and at gunpoint, which of the two ("gun" caught, "called" you named his card)
    cheated: false,
  });
  Object.assign(BAR, fresh());
  const BC = { ask: null, near: 0, wait: 0, man: -1 }; // the talk that waits for you, and the clocks that are not saved
  const bar = () => LEVEL.id === "dry-cell" && INTRO.on && INTRO.step === 5 && !questOf("gun").at;
  const offering = () => bar() && !BAR.sent && !INTRO.come && BAR.stage === "" && !questOf("cards").out;
  addQuest({
    id: "cards",
    n: "High card",
    once: true,
    d: "Imre asked you to make a fourth at Kesh's quiet table, behind the Dry Cell: three hands, and Crown wins.",
    steps: [["Sit in on Kesh's game", () => lifeSpot("backidle", "ks")]],
    outs: {
      won: "You beat Kesh with his own crown and let him keep his face.",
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
    else if (scene === "bcown" && name === "face") askFace();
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
    if (S.cr < 2) {
      shrug();
      return toast('Imre: "Come back when you\'ve two."', 2.4);
    }
    Object.assign(BAR, { stage: "walk", hand: 0, stake: 0, start: S.cr, sus: 0, saw: false });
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
          say: "High card. Two cells a hand. Those Hob's? That's rent money you're holding.",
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

  // ---- the three hands
  const tag = () => (BAR.stake > 4 || BAR.hand === 3 ? "all" : BAR.stake);
  const deal = n => () => {
    BAR.hand++;
    BAR.stake = n || S.cr;
    dealPlay("deal" + (BAR.hand === 3 ? "all" : n));
  };
  // what Kesh asks between hands
  const who = {
    say: "Myself. And people who don't like questions. Your cells.",
    opts: [],
  };
  const askKesh = () => {
    const h = BAR.hand,
      out = ["I'm out.", () => finish("out")],
      say = [
        "Three hands. Two cells the first. The sit's paid for.",
        "Beginner's luck. Two, or four?",
        "Last one. All of it, or you walk with what you have.",
      ][h],
      stake =
        h === 0
          ? [["Deal me in.", deal(2)]]
          : h === 1
            ? [
                ["Raise. Four.", deal(4), () => S.cr >= 4],
                ["Lower. Two.", deal(2), () => S.cr >= 2],
              ]
            : [["All of it.", deal(0), () => S.cr > 0]];
    const opts = [...stake, ["Who do you run for?", "who"], out];
    barAsk({
      scene: "backidle",
      who: "ks",
      at: "ask",
      after: 25,
      silent: sp => (bark(sp, "Well, runner? Cells or door.", 2.6), (BC.wait = 0)),
      nodes: { ask: { say, opts }, who: { ...who, opts: [...stake, out] } },
    });
  };

  // ---- playing a hand: by what you look at
  const at = (x, y, z) => [...[16.3 - (y - 7.1), 6.7 + (x - 10.6)], z];
  const turn = () => dealPlay((BAR.hand === 1 ? "bcwin" : "bclose") + tag());
  const caught = why => () => gun(why);
  const palm = () => {
    const L = lifeOf(DEAL.id);
    if (!LIFE_CARDS.looksAway(L)) {
      if (BAR.sus) return gun("gun");
      BAR.sus = 1; // the one warning: his hand on the deck, and Vash's eyes on yours
      bark(lifeSpeaker(L, "ks"), "Hands.", 1.6);
      return;
    }
    if (++BAR.sus >= 3) return gun("gun");
    BAR.cheated = true;
    if (BAR.sus === 2) bark(lifeSpeaker(L, "vs"), "Hm.", 1.4);
    dealPlay("bcwin" + tag());
  };
  const last = () => BAR.hand === 3;
  const loop = [
    { t: "Turn your card", at: at(10.56, 7.015, 0.35), hands: "turn", on: turn },
    { t: "Take the top one instead", at: at(10.71, 7.165, 0.36), hands: "palm", on: palm },
    {
      t: "Look at his sleeve",
      at: at(10.481, 7.18, 0.37),
      when: () => last() && !BAR.saw,
      on: () => ((BAR.saw = true), toast("There: a crown, under his left wrist.", 3), sfx("tink", 0.5)),
    },
    {
      t: "Use it (lift his wrist, take it)",
      at: at(10.502, 7.185, 0.37),
      hands: "lift",
      when: () => last() && BAR.saw,
      on: () => dealPlay("bcown"),
    },
    { t: "Take the whole pot", at: at(10.69, 7.06, 0.36), hands: "lift", when: () => BAR.hand > 1, on: caught("gun") },
    {
      t: "Talk to Kesh",
      at: [16.06, 6.7, 0.58],
      on: () =>
        barAsk({
          scene: DEAL.id,
          who: "ks",
          at: "ask",
          nodes: {
            ask: {
              say: "{wary} What?",
              opts: [
                ["Who do you run for?", "who"],
                ["That card under your wrist. Turn it over.", () => gun("called"), () => BAR.saw],
                ["I'm out.", () => finish("out")],
                ["Nothing.", () => {}],
              ],
            },
            who: {
              ...who,
              opts: [
                ["That card under your wrist. Turn it over.", () => gun("called"), () => BAR.saw],
                ["Nothing.", () => {}],
              ],
            },
          },
        }),
    },
  ];
  const stakeBack = () => ((S.cr += BAR.stake), (BAR.stake = 0)); // (broken off by a load: the hand is not played)
  const after = () => {
    BAR.stake = 0;
    BC.wait = 0; // (and Kesh asks about the next)
  };
  const pay = () => questCells(-BAR.stake, "Kesh's table");
  // what you take when you win: your stake and as much again; the last hand (all of it) leaves you ten up on the night
  const win = () => questCells(BAR.hand < 3 ? 2 * BAR.stake : BAR.start + 10 - S.cr, "off Kesh");
  const BACK = { from: "backidle" };
  for (const n of [2, 4, "all"]) {
    addDeal("deal" + n, { ...BACK, gates: { "give-pot": pay }, rest: stakeBack });
    addDeal("bcturn" + n, { ...BACK, asks: { loop }, rest: stakeBack });
    addDeal("bcwin" + n, {
      ...BACK,
      gates: { "take-six": win },
      done: () => (BAR.hand >= 3 ? finish("cheat") : after()),
    });
    addDeal("bclose" + n, {
      ...BACK,
      gates: { "take-one": () => questCells(1, "for the lift") },
      done: () => (BAR.hand >= 3 ? finish("lost") : after()),
    });
  }
  on("bcturn", () => DEAL.id && DEAL.id.startsWith("deal") && dealPlay("bcturn" + DEAL.id.slice(4)));
  addDeal("bcown", {
    ...BACK,
    gates: { face: () => {}, "take-six": win },
    done: () => finish("won"),
  });
  const askFace = () => {
    const nothing = () => lifeGo("bcown", "face");
    barAsk({
      scene: "bcown",
      who: "ks",
      at: "ask",
      after: 20,
      silent: nothing,
      walked: nothing,
      nodes: {
        ask: {
          say: "{tense} ...",
          opts: [
            ["Good game. We both know which card that was.", nothing],
            ["(take the pot, say nothing)", nothing],
            ["You cheat.", () => gun("called")],
          ],
        },
      },
    });
  };
  addDeal("bcout", { from: "backidle" });
  addDeal("bcend", { from: "backidle" });
  // the hands are over: the door, and out
  function finish(how) {
    if (BAR.stage !== "game") return;
    Object.assign(BAR, { stage: "end", how, stake: 0 });
    SEAT.quiet = false;
    questSet("cards", 0, how);
    dealPlay(how === "out" ? "bcout" : "bcend");
  }

  // ---- the gun
  function gun(why) {
    if (BAR.stage !== "game") return;
    Object.assign(BAR, { stage: "gun", how: "gun", stake: 0 });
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
    ...BACK,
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
      if (SEAT.on === "card" && !DEAL.id && !TALK.p && !BC.ask && (BC.wait += dt) > 0.8) askKesh();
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
    Object.assign(BAR, fresh());
    BC.ask = null;
  });
  on("reset", () => {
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
    Object.assign(BAR, { back: false, stage: was === "walk" || was === "game" ? "" : "done", stake: 0 });
    if (was === "gun") ((BAR.sent = ""), send("gun"));
    if (was === "end") send(BAR.how === "out" || BAR.how === "lost" ? BAR.how : "won");
    if (P.x > 13) {
      seatDrop();
      SEAT.rise = null; // (and not back to the chair's side)
      Object.assign(P, { x: 12.5, y: 7.5, jz: 0 });
    }
  });
})();

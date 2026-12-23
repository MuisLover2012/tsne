// ===== sway: talking someone round (haggling, bribes, appeals, threats, blackmail), all of it Resist vs Lever (design: SOCIAL.md) =====
// No dice. Every push compares what they resist with what you bring, from their mind (18wd) and your stats, and lands when your lever
// reaches their resist: the same push on the same person in the same mood ends the same way. Each answer that pushes carries a read
// bar (readOpt): how sure you can be depends on Focus. A failed push costs patience, moves their feelings, and a thought says why.
//   haggle      (18wc) a floor per keeper and thing (tradeFloor): greed raises it, trust and Nerve lower it; a rival's price (swayLearn,
//               from a price board or a word overheard), a real flaw seen with a good read and a hold over them lower it further
//   bribe       cells, times how greedy they are, against loyalty, pride and wariness. A failed bribe to a loyal person is a crime
//   persuade    four appeals (gain, pride, others, duty), each as strong as the trait it speaks to; their best one always fits
//   intimidate  Body, a drawn gun and what they remember of you against nerve, pride and the friends standing near them
//   blackmail   a secret you hold proof of (secretFor): proof x 30 and Nerve against pride, loyalty and anyone in earshot. It wins a hold:
//               favours, discounts, free goods; each demand makes them more desperate, and one too many breaks it. Failing it is the
//               likeliest way to make a calm person go for you (mindSnap)
// A chat opts in with `sway: { id, want, give(p), ways, when(), ask, lines }` on its def (or swayChat(id, sway) from content): it gets
// one answer "(Ask) I need you to WANT." that opens the approaches. A keeper's talk (18wc tradeTalk) gets blackmail when you hold proof.
const SWAY = { comp: {}, holds: {}, done: {} }; // comp: rival prices you know { good: { p, who } }; holds by mind key { s, n }; done: favours had
const SWAY_N = { max: 120, ear: 4, help: 7, bribe: [3, 6], pat: 25 }; // the read bar's scale, earshot and help in cells, bribes, patience a miss
// the four appeals: the trait each speaks to, its tag and what you say
const SWAY_APPEALS = {
  greed: ["Gain", "There's something in it for you."],
  pride: ["Pride", "Someone like you decides for themselves."],
  fear: ["Others", "Better me than whoever comes asking next."],
  loyal: ["Duty", "Your own people want this done."],
};
// what people say to a push that lands, and to one that doesn't (a sway def's `lines` may say its own)
const SWAY_LINES = {
  ok: {
    bribe: "{nod} ...I didn't see a thing.",
    persuade: "{sigh} ...Fine. This once.",
    intimidate: "{wary} All right. All right.",
    blackmail: "{wary} ...What do you want?",
    hold: "{cross} Fine. And then we're done.",
  },
  no: {
    bribe: "{shake} Put that away.",
    persuade: "{shake} No.",
    intimidate: "{laugh} Try that again and see.",
    blackmail: "{angry} You don't know who you're talking to.",
    hold: "{angry} No more. Tell who you like.",
    tired: "{cross} I'm done talking to you.",
  },
};

// ---- where people are, and who stands with them ----
// where a person stands (a stand-in with no place stands by you)
const swayAt = p => (p.x != null ? p : P);
// how many others with a mind stand within r cells of them, that `ok` says count
function swayNear(p, r, ok = () => true) {
  const at = swayAt(p),
    key = mindKey(p);
  return mindsAbout().filter(o => mindKey(o.p) !== key && Math.hypot(o.x - at.x, o.y - at.y) < r && ok(o.p)).length;
}
// the friends near them that make a threat weaker: wardens, and their own faction
function swayHelp(p) {
  const f = mindOf(p).d.faction;
  return swayNear(p, SWAY_N.help, q => {
    const g = mindOf(q).d.faction;
    return g && (g === "wacht" || g === f);
  });
}
// how well each appeal fits them: the trait it speaks to, lifted so that their best one fits at least 60
function swayFit(p) {
  const T = mindOf(p).T,
    f = { greed: T.greed, pride: T.pride, fear: 100 - T.nerve, loyal: T.loyal },
    lift = Math.max(0, 60 - Math.max(...Object.values(f)));
  for (const k in f) f[k] += lift;
  return f;
}

// ---- the pushes: resist, lever, and why it failed ----
// one push weighed: { res, lev, why } (arg: the cells of a bribe, the appeal of a persuasion)
function swayWeigh(p, way, arg) {
  const { T, s } = mindOf(p),
    sp = stat("speech", 0);
  if (way === "bribe")
    return {
      res: 20 + 0.7 * T.loyal + 0.3 * T.pride + 0.2 * T.wary - 0.2 * s.trust + 0.3 * s.anger,
      lev: arg * (4 + T.greed / 10) + sp * 4,
      why: T.loyal >= 60 ? "Not for sale. Not for that, not to you." : "Not enough for what you asked of them.",
    };
  if (way === "persuade") {
    const fit = swayFit(p)[arg];
    return {
      res: 30 + 0.4 * T.wary + 0.2 * T.nerve + 0.5 * s.anger + 0.3 * s.wary,
      lev: sp * 6 + stat("persuade", 0) * 0.6 + fit * 0.6 + s.trust * 0.3,
      why: fit < 50 ? "That isn't what moves them." : "Close. They don't trust you enough yet.",
    };
  }
  if (way === "intimidate") {
    const help = swayHelp(p);
    return {
      res: T.nerve + T.pride / 2 + help * 20,
      lev: 10 + rankOf("body") * 8 + (S.armed ? 30 : 0) + (mindRemembers(p, "threatened") ? 15 : 0) + s.fear / 2,
      why: help
        ? "Their friends are close, and they know it."
        : S.armed
          ? "They don't think you'll use it."
          : "You don't scare them.",
    };
  }
  const sec = secretFor(p),
    ear = swayNear(p, SWAY_N.ear);
  return {
    res: T.pride + T.loyal / 2 + (ear ? 20 : 0) + s.anger / 4,
    lev: 30 * (sec ? sec[2] : 0) + sp * 5,
    why: ear ? "Too many ears. They can't be seen to give in." : "Your proof isn't strong enough to scare them.",
  };
}
// the read bar for a push
const swayRead = (p, way, arg) => {
  const w = swayWeigh(p, way, arg);
  return readOpt(p, w.res, w.lev, SWAY_N.max, way + (arg || ""));
};
// make a push: it lands when the lever reaches the resist. Feelings move either way; a failure costs patience and says why
function swayPush(p, way, arg) {
  const w = swayWeigh(p, way, arg),
    M = mindOf(p),
    ok = M.s.pat > 0 && w.lev >= w.res;
  emit("sway", { who: p, way, ok });
  if (ok) {
    if (way === "bribe") ((S.cr -= arg), mindProvoke(p, "paid"), mindRemember(p, "paid", 1));
    else if (way === "persuade") mindFeel(p, { trust: 4 });
    else if (way === "intimidate") (mindProvoke(p, "threat"), mindRemember(p, "threatened", 1));
    else
      ((SWAY.holds[M.key] = { s: secretFor(p)[2], n: 0 }),
        mindRemember(p, "blackmailed", 2),
        mindFeel(p, { fear: 20 }),
        crimeHold(p));
    return true;
  }
  mindFeel(p, { pat: -SWAY_N.pat });
  mindThought(M.s.pat <= 0 && w.lev >= w.res ? "They've stopped listening to you." : w.why);
  if (way === "bribe") {
    mindProvoke(p, "insult");
    if (M.T.loyal >= 70) emit("crime", { kind: "bribe", sev: 1, x: swayAt(p).x, y: swayAt(p).y, victim: p });
  } else if (way === "persuade") mindFeel(p, { wary: 10 });
  else if (way === "intimidate") mindProvoke(p, "threatFail");
  else {
    mindRemember(p, "blackmailed", 1);
    mindProvoke(p, "threatFail");
    mindProvoke(p, "exposed", swayNear(p, SWAY_N.ear) ? 1.5 : 1);
  }
  return false;
}
// the hold you have over someone, if any
const swayHold = p => SWAY.holds[mindKey(p)] || null;
// you call in your hold: they give way, more desperate each time; once desperation and pride pass 100 they break, and go for you
function swayDemand(p) {
  const h = swayHold(p),
    M = mindOf(p);
  if (!h) return false;
  h.n++;
  if ((h.n * 25) / h.s + M.T.pride / 2 > 100) {
    delete SWAY.holds[M.key];
    mindFeel(p, { anger: 50 });
    mindProvoke(p, "threatFail");
    mindThought("Pushed too far. They'd rather lose it all than pay you again.");
    return false;
  }
  mindFeel(p, { fear: 10 });
  mindRemember(p, "blackmailed", 1);
  return true;
}
// you learn what a keeper sells something for (a price board read, a word overheard): other keepers can be held to it
function swayLearn(who, prices, why) {
  let news = false;
  for (const g in prices)
    if (!SWAY.comp[g] || SWAY.comp[g].p > prices[g]) ((SWAY.comp[g] = { p: prices[g], who }), (news = true));
  if (news && why) mindThought(why);
}
on("read", r => r && r.learn && swayLearn(r.learn[0], r.learn[1], r.learn[2]));

// ---- in a talk: the answers that push ----
// a line of theirs for a push (their own from the sway def, else the plain one)
const swayLine = (def, k, way) => (def && def.lines && def.lines[k] && def.lines[k][way]) || SWAY_LINES[k][way];
// the approaches for a favour (def.want), or, with no favour, the blackmail alone: [answer, reply, act, read]
function swayAnswers(p, def) {
  const ways = def.ways || ["bribe", "persuade", "intimidate", "blackmail"],
    sec = secretFor(p),
    tried = p.swayTried || [],
    act = (way, arg) => () => swayAct(p, def, way, arg),
    out = [];
  if (mindOf(p).s.pat <= 0) return out;
  if (swayHold(p) && def.want)
    out.push([`(Hold) ${def.want[0].toUpperCase() + def.want.slice(1)}. Or people hear.`, "", act("hold")]);
  if (!swayHold(p) && sec && ways.includes("blackmail") && !tried.includes("blackmail"))
    out.push([`(Blackmail) ${sec[1].say || "I know what you're hiding."}`, "", act("blackmail"), q => swayRead(q, "blackmail")]);
  if (!def.want) return out;
  if (ways.includes("bribe"))
    for (const n of def.bribe || SWAY_N.bribe)
      if (S.cr >= n && !tried.includes("bribe" + n))
        out.push([`(Bribe) ${cellsN(n)}.`, "", act("bribe", n), q => swayRead(q, "bribe", n)]);
  if (ways.includes("persuade"))
    for (const k in SWAY_APPEALS)
      if (!tried.includes("persuade" + k))
        out.push([`(${SWAY_APPEALS[k][0]}) ${SWAY_APPEALS[k][1]}`, "", act("persuade", k), q => swayRead(q, "persuade", k)]);
  if (ways.includes("intimidate") && !tried.includes("intimidate"))
    out.push(["(Threaten) Don't make me ask twice.", "", act("intimidate"), q => swayRead(q, "intimidate")]);
  return out;
}
// a push picked in a talk: what they say, and where the talk goes (the favour done, back to the approaches, or they go for you)
function swayAct(p, def, way, arg) {
  const ok = way === "hold" ? swayDemand(p) : swayPush(p, way, arg),
    snap = mindOf(p).s.last;
  if (!ok) (p.swayTried = p.swayTried || []).push(way + (arg || ""));
  if (snap) return { text: mindLine(p, snap === "fight" ? "fight" : "flee"), opts: [["Back off.", null]] };
  if (ok && def.want && way !== "blackmail") {
    SWAY.done[def.id] = 1;
    if (def.give) def.give(p);
    return { text: swayLine(def, "ok", way), opts: [["Good.", null]] };
  }
  const text = swayLine(def, ok ? "ok" : "no", ok || mindOf(p).s.pat > 0 ? way : "tired");
  return def.want ? swayMenu(p, def, text) : swayTop(p, text);
}
// the approaches for a favour, as a chat of their own, with the way back
function swayMenu(p, def, text) {
  return { text, opts: [...swayAnswers(p, def), ["Never mind.", "", () => swayTop(p)]] };
}
// the person's own talk with the sway answers added after its own: the favour's "(Ask)", a keeper's blackmail
function swayTop(p, text) {
  const base = p.chatBase,
    def = base.sway,
    opts = [...base.opts];
  if (base.keeper) opts.push(...swayAnswers(p, { id: "keeper" }));
  if (def && def.want && !SWAY.done[def.id] && (!def.when || def.when(p)))
    opts.push(
      mindOf(p).s.pat > 0
        ? [`(Ask) I need you to ${def.want}.`, "", () => swayMenu(p, def, def.ask || "{wary} ...Go on.")]
        : ["(Ask) About that favour...", "", () => swayTop(p, SWAY_LINES.no.tired)],
    );
  return { ...base, text: text ?? base.text, opts, swayed: true };
}
// give a chat (content/life/*.js) a favour you can push for, without touching its file
function swayChat(id, sway) {
  const base = CHATS[id];
  addChat(id, (...a) => {
    const c = typeof base === "function" ? base(...a) : base;
    return c && { ...c, sway };
  });
}
// a word you can get out of someone in their talk: an answer that tells you a rival's price
function swayGossip(id, answer, reply, who, prices, why) {
  const base = CHATS[id];
  addChat(id, (...a) => {
    const c = typeof base === "function" ? base(...a) : base;
    const tell = () => (swayLearn(who, prices, why), { text: reply, opts: [["Thanks.", null]] });
    return c && { ...c, opts: [...c.opts, [answer, "", tell]] };
  });
}
// a talk begins: a chat with a favour, or a keeper's, gets the sway answers
const chatTalkBase = chatTalk;
chatTalk = (p, node) => {
  const d = p.chatDef;
  if ((node === "hello" || !p.chatNow) && d && (d.sway || d.keeper) && !d.swayed) {
    p.chatBase = d;
    p.swayTried = [];
    p.chatDef = swayTop(p);
  }
  return chatTalkBase(p, node);
};

// ---- in a trade (18wc): the floor, the ceiling, patience, a rival's price and a hold ----
// the mind of a keeper: the person you talk to if it is them, else a stand-in by name
function tradeMind(tid) {
  const who = TRADERS[tid].who,
    me = { id: who, name: who };
  return TALK.p && mindKey(TALK.p) === mindKey(me) ? TALK.p : me;
}
// a keeper's patience now, 0..100 (their mind's)
const tradePat = tid => mindOf(tradeMind(tid)).s.pat;
// a keeper tires: pips of their patience go (at none they trust you less)
function tradeTire(tid, pips) {
  const m = tradeMind(tid),
    was = tradePat(tid);
  mindFeel(m, { pat: (-pips * 100) / TRADERS[tid].patience });
  if (was > 0 && tradePat(tid) <= 0) mindFeel(m, { trust: -8 });
}
// the least a keeper takes for a thing now: worth x mark-up x floor, raised by greed, lowered by trust and Nerve, then by a rival's
// price you named (they come down to it) and a flaw you pointed out
function tradeFloor(tid, g) {
  const K = TRADERS[tid],
    h = TRADE.h && TRADE.h.g === g ? TRADE.h : {},
    { T, s } = mindOf(tradeMind(tid)),
    c = SWAY.comp[g];
  let f = GOODS[g].cr * K.mark * K.floor * (1 + (T.greed - 50) / 250 - (s.trust - 45) / 300 - stat("persuade", 0) / 500);
  if (h.comp && c) f = Math.min(f, c.p);
  if (h.flaw) f *= 1 - K.cut;
  return Math.max(1, Math.round(f));
}
// the most a keeper pays for a thing of yours: their top, lowered by greed, raised by trust and Nerve
function tradeCeil(tid, g) {
  const { T, s } = mindOf(tradeMind(tid)),
    k = 1 - (T.greed - 50) / 250 + (s.trust - 45) / 300 + stat("persuade", 0) / 500;
  return Math.max(tradeBid(tid, g), Math.round(GOODS[g].cr * TRADERS[tid].buyTop * k));
}
// "(Rival) WHO sells it for N.": when you know a lower price from another keeper; they come down to it if their floor lets them
function tradeRivalOpt(tid, g) {
  const c = SWAY.comp[g],
    h = TRADE.h;
  if (!c || c.who === TRADERS[tid].who || h.comp || c.p >= h.ask) return null;
  return tradeOpt(`(Rival) ${c.who} sells it for ${c.p}.`, () => {
    h.comp = true;
    const was = h.ask;
    h.ask = Math.min(h.ask, Math.max(tradeFloor(tid, g), c.p));
    return tradeItem(tid, g, tradeLine(tid, h.ask < was ? "match" : "lose", { p: h.ask, w: c.who }));
  });
}
// "(Hold) Call it a gift.": with a hold over the keeper, half price on a rumour, free on real proof (a demand: 18we swayDemand)
function tradeHoldOpt(tid, g) {
  const m = tradeMind(tid),
    hold = swayHold(m),
    h = TRADE.h;
  if (!hold || h.held) return null;
  return tradeOpt(hold.s >= 2 ? "(Hold) Call it a gift." : "(Hold) Half. You know why.", () => {
    h.held = true;
    if (!swayDemand(m)) return tradeItem(tid, g, SWAY_LINES.no.hold);
    h.ask = hold.s >= 2 ? 0 : Math.ceil(h.ask / 2);
    return tradeItem(
      tid,
      g,
      hold.s >= 2 ? "{cross} ...Take it. Get out of my sight." : `{cross} ${h.ask}. And keep your voice down.`,
    );
  });
}

on("newgame", () => Object.assign(SWAY, { comp: {}, holds: {}, done: {} }));
saveable(
  "sway",
  () => SWAY,
  d => Object.assign(SWAY, { comp: (d && d.comp) || {}, holds: (d && d.holds) || {}, done: (d && d.done) || {} }),
);

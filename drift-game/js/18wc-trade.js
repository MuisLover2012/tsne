// ===== trade: buying, selling and haggling with the keepers of the Well's shops (content/trade.js) =====
// A keeper's talk (18w) gets "Show me what you sell." and "I've got something to sell."; what follows is still that talk, so you keep
// your feet and your view. Their stock is a list of answers ("Stim — 5 cells"); picking one opens it: what it is, the price, and the ways
// to answer it:
//   Buy          at the price that stands now
//   (Haggle)     a fair offer, a fifth under: they take it, meet you halfway, or lose a bit of patience
//   (Lowball)    half: below what they will ever take it insults them (two patience, and they like you less); above it, a fair offer
//   (Nerve)      a flaw you point out (with a point in Nerve): a fifth off, once an item, and no patience spent. Without Nerve they laugh
// A keeper's patience is the number of misses they stand a visit (filled again when you come back into the room); at none they haggle
// no more. Their mood remembers you across visits: fair dealing and buying warm them, insults cool them, and a cold keeper charges more.
// The Speech stats lower every price (stat "price") and Nerve's persuade (stat "persuade") makes every offer land more often.
// Selling works the same way round: they offer a share of what it is worth, and you may haggle up to a ceiling.
// While a trade is open a ledger card stands at the side (#trade): the thing picked out, turning, what it does, its price (the first
// price struck through once you have haggled it down), the keeper's patience and your cells.
// Loans (content/trade.js `loan`) are a trade too: cells now, more owed; the debt is kept and other keepers know of it (tradeDebt).
const GOODS = {}, // what can change hands: { n, d, cr, model, has(), give(), take(), ok() }
  TRADERS = {}, // keepers by id: { who, shop, sells: { good: stock }, buys: [good], mark, floor, give, patience, buyAt, buyTop, flaws, lines }
  TRADE = {
    st: {}, // per keeper: { stock, mood, pat, flaw: [goods whose flaw was used this visit] }
    debt: null, // a loan you owe: { to, owed, took }
    h: null, // the deal open now: { tid, g, sell, ask, first }
    n: 0, // lines said, to turn through the keepers' lines
    cv: null, // the ledger card's canvas, the model on it and its angle
    m: null,
    a: 0.6,
  };
// the numbers every keeper starts from, unless their own say otherwise
const TRADE_DEF = { mark: 1, floor: 0.7, give: 0.45, patience: 3, buyAt: 0.4, buyTop: 0.65, cut: 0.2, low: 0.5, mood: [-3, 3] };
// the lines every keeper starts from: {n} the thing, {p} the price, {o} your offer. "{shrug} ..." is what they do with it (18w)
const TRADE_LINES = {
  list: ["What'll it be?", "Look, don't lick.", "It's all for sale. Even the shelf."],
  pick: ["{n}. {p} cells."],
  win: ["{sigh} {o}. Fine. Don't tell anyone.", "{nod} {o}. Done."],
  meet: ["{shake} {o}? No. {p}, and we're both unhappy."],
  lose: ["{shake} No.", "{p}. The price is the price."],
  insult: ["{angry} {o}? Do I look like I'm closing down?"],
  tired: ["{cross} I'm done haggling. {p} or the door."],
  sold: ["{nod} Pleasure.", "{nod} It's yours. No returns."],
  broke: ["{shake} That's {p} cells. You've {c}."],
  out: ["{shrug} Gone. Sold the last one."],
  laugh: ["{laugh} Says who? {p}."],
  buyList: ["Let's see it, then."],
  offer: ["{n}? I'll give you {o}."],
  bought: ["{nod} {o}. Pleasure doing business."],
  firm: ["{shake} {o} is what it's worth to me."],
  nothing: ["{shrug} You've nothing I want."],
  bye: ["Come back with cells.", "Mind the door."],
};
// add goods (content/trade.js)
function addGoods(o) {
  Object.assign(GOODS, o);
}
// add a keeper (content/trade.js)
function addTrader(id, def) {
  TRADERS[id] = { ...TRADE_DEF, ...def, id, lines: { ...TRADE_LINES, ...def.lines } };
}
// a keeper's state, made on first sight
function tradeSt(tid) {
  const T = TRADERS[tid];
  return (TRADE.st[tid] ??= { stock: { ...T.sells }, mood: 0, pat: T.patience, flaw: [] });
}
// one of a keeper's lines, filled in, turning through them as the talk goes on
function tradeLine(tid, k, f = {}) {
  const L = [].concat(TRADERS[tid].lines[k]),
    s = L[TRADE.n++ % L.length];
  return s.replace(/\{([npoc])\}/g, (_, x) => f[x] ?? (x === "c" ? S.cr : ""));
}
// how much a keeper's mood moves what they ask (cold: more) and what they offer (warm: more)
const tradeMoodMul = tid => 1 - 0.03 * Math.max(0, tradeSt(tid).mood) + 0.1 * Math.max(0, -tradeSt(tid).mood);
// what a keeper asks for a thing before you haggle: its worth, their mark-up, your Speech and their mood
const tradeAsk = (tid, g) => Math.max(1, Math.round(GOODS[g].cr * TRADERS[tid].mark * stat("price", 1) * tradeMoodMul(tid)));
// the least they will ever take for it
const tradeFloor = (tid, g) => Math.max(1, Math.floor(GOODS[g].cr * TRADERS[tid].mark * TRADERS[tid].floor));
// what they offer for a thing of yours, and the most you can talk them up to
const tradeBid = (tid, g) => Math.max(1, Math.round((GOODS[g].cr * TRADERS[tid].buyAt) / tradeMoodMul(tid)));
const tradeTop = (tid, g) => Math.max(tradeBid(tid, g), Math.round(GOODS[g].cr * TRADERS[tid].buyTop));
// warm a keeper to you, or cool them
function tradeMood(tid, d) {
  const s = tradeSt(tid),
    [lo, hi] = TRADERS[tid].mood;
  s.mood = Math.max(lo, Math.min(hi, s.mood + d));
}
// how likely an offer lands with this keeper now: their give, your persuasion, their mood
const tradeOdds = tid => TRADERS[tid].give + stat("persuade", 0) / 100 + 0.06 * tradeSt(tid).mood;
// a number of cells, said right
const cellsN = n => n + (n === 1 ? " cell" : " cells");
// a chat of the trade (18w): it says it is one, and which thing each answer is about, for the ledger card
const tradeChat = (tid, text, opts, goods, focus) => ({ text, opts, trade: tid, goods, focus });
// an answer that goes on to another chat of the trade
const tradeOpt = (label, next) => [label, "", () => next()];
// the way out of a trade: a line from the keeper, and the talk ends
const tradeBye = tid => ["That's all.", null, () => ((TRADE.h = null), tradeLine(tid, "bye"))];
// open a keeper's stock: what they sell, each with its price and how many are left
function tradeOpen(tid, text) {
  const s = tradeSt(tid),
    list = Object.keys(s.stock).filter(g => s.stock[g] > 0 || GOODS[g].service);
  TRADE.h = null;
  return tradeChat(
    tid,
    text || tradeLine(tid, "list"),
    [
      ...list.map(g => tradeOpt(`${GOODS[g].n} — ${cellsN(tradeAsk(tid, g))}`, () => tradeItem(tid, g))),
      TRADERS[tid].buys && tradeOpt("I've got something to sell.", () => tradeSellList(tid)),
      tradeBye(tid),
    ].filter(Boolean),
    [...list, null, null],
  );
}
// one thing of theirs picked out: the price as it stands, and the ways you may answer it
function tradeItem(tid, g, text) {
  const s = tradeSt(tid),
    T = TRADERS[tid];
  let h = TRADE.h;
  if (!h || h.g !== g || h.sell || h.tid !== tid) {
    const ask = tradeAsk(tid, g);
    h = TRADE.h = { tid, g, sell: false, ask, first: ask };
  }
  const ask = h.ask,
    fair = Math.max(1, ask - Math.max(1, Math.round(ask * T.cut))),
    low = Math.max(1, Math.floor(ask * T.low)),
    flaw = T.flaws && T.flaws[g],
    canHaggle = s.pat > 0 && ask > 1,
    opts = [
      [`Buy it — ${cellsN(ask)}`, "", () => tradeBuy(tid, g)],
      canHaggle && fair < ask && tradeOpt(`(Haggle) ${fair}.`, () => tradeOffer(tid, g, fair, false)),
      canHaggle && low < fair && tradeOpt(`(Lowball) ${low}.`, () => tradeOffer(tid, g, low, true)),
      canHaggle && flaw && !s.flaw.includes(g) && tradeOpt(flaw[0], () => tradeFlaw(tid, g)),
      tradeOpt("Something else.", () => tradeOpen(tid)),
      tradeBye(tid),
    ].filter(Boolean);
  return tradeChat(
    tid,
    text || tradeLine(tid, "pick", { n: GOODS[g].n, p: ask }),
    opts,
    opts.map(() => g),
    g,
  );
}
// you name a price: they take it, meet you halfway, or say no (and lose a little patience); far too low insults them
function tradeOffer(tid, g, o, lowball) {
  const h = TRADE.h,
    s = tradeSt(tid),
    floor = tradeFloor(tid, g),
    p = tradeOdds(tid),
    r = Math.random(),
    f = { n: GOODS[g].n, o };
  if (o < floor && lowball) {
    s.pat = Math.max(0, s.pat - 2);
    tradeMood(tid, -1);
    return tradeItem(tid, g, tradeLine(tid, "insult", f));
  }
  if (r < p && o >= floor) {
    h.ask = o;
    return tradeItem(tid, g, tradeLine(tid, "win", f));
  }
  const mid = Math.max(floor, Math.round((h.ask + o) / 2));
  if (r < p + 0.3 && mid < h.ask) {
    h.ask = mid;
    return tradeItem(tid, g, tradeLine(tid, "meet", { ...f, p: mid }));
  }
  s.pat--;
  return tradeItem(tid, g, tradeLine(tid, s.pat > 0 ? "lose" : "tired", { ...f, p: h.ask }));
}
// you point out what is wrong with it: with Nerve they give a fifth (never under the least they take); without, they laugh and tire
function tradeFlaw(tid, g) {
  const h = TRADE.h,
    s = tradeSt(tid);
  s.flaw.push(g);
  if (rankOf("nrv") < 1) {
    s.pat--;
    return tradeItem(tid, g, tradeLine(tid, s.pat > 0 ? "laugh" : "tired", { p: h.ask }));
  }
  h.ask = Math.max(tradeFloor(tid, g), h.ask - Math.max(1, Math.round(h.ask * TRADERS[tid].cut)));
  return tradeItem(tid, g, TRADERS[tid].flaws[g][1].replace(/\{p\}/g, h.ask));
}
// the cells go, the thing is yours: a little warmer with them, one fewer on the shelf, and the story keeps it (18za kitKeep)
function tradeBuy(tid, g) {
  const s = tradeSt(tid),
    G = GOODS[g],
    price = TRADE.h ? TRADE.h.ask : tradeAsk(tid, g),
    no = G.ok && G.ok();
  if (!G.service && !(s.stock[g] > 0)) return tradeOpen(tid, tradeLine(tid, "out"));
  if (no) return tradeItem(tid, g, no);
  if (S.cr < price) return tradeItem(tid, g, tradeLine(tid, "broke", { p: price }));
  S.cr -= price;
  if (!G.service) s.stock[g]--;
  G.give();
  tradeMood(tid, TRADE.h && TRADE.h.ask < TRADE.h.first ? 0.25 : 0.5);
  emit("buy", { item: G.n, cr: price, from: tid });
  sfx("tink", 0.6);
  toast(`−${cellsN(price)}: ${G.n}`, 2);
  TRADE.h = null;
  if (KIT.on) kitKeep();
  return tradeOpen(tid, tradeLine(tid, "sold", { n: G.n }));
}
// what of yours this keeper would buy
function tradeSellList(tid, text) {
  const mine = TRADERS[tid].buys.filter(g => GOODS[g].has() > 0);
  TRADE.h = null;
  if (!mine.length) return tradeOpen(tid, tradeLine(tid, "nothing"));
  return tradeChat(
    tid,
    text || tradeLine(tid, "buyList"),
    [
      ...mine.map(g => tradeOpt(`${GOODS[g].n} (you have ${GOODS[g].has()})`, () => tradeSellItem(tid, g))),
      tradeOpt("Never mind.", () => tradeOpen(tid)),
    ],
    [...mine, null],
  );
}
// one thing of yours they look at: their offer, and haggling it up
function tradeSellItem(tid, g, text) {
  const s = tradeSt(tid);
  let h = TRADE.h;
  if (!h || h.g !== g || !h.sell) {
    const bid = tradeBid(tid, g);
    h = TRADE.h = { tid, g, sell: true, ask: bid, first: bid };
  }
  const up = Math.min(tradeTop(tid, g), h.ask + Math.max(1, Math.round(h.ask * TRADERS[tid].cut))),
    opts = [
      [`Deal — ${cellsN(h.ask)}`, "", () => tradeSold(tid, g)],
      s.pat > 0 && up > h.ask && tradeOpt(`(Haggle) ${up}.`, () => tradeAskUp(tid, g, up)),
      tradeOpt("Keep it.", () => tradeSellList(tid)),
    ].filter(Boolean);
  return tradeChat(
    tid,
    text || tradeLine(tid, "offer", { n: GOODS[g].n, o: h.ask }),
    opts,
    opts.map(() => g),
    g,
  );
}
// you ask more for your thing: they come up to it, or stay, and tire
function tradeAskUp(tid, g, o) {
  const s = tradeSt(tid);
  if (Math.random() < tradeOdds(tid)) {
    TRADE.h.ask = o;
    return tradeSellItem(tid, g, tradeLine(tid, "win", { o }));
  }
  s.pat--;
  return tradeSellItem(tid, g, tradeLine(tid, s.pat > 0 ? "firm" : "tired", { o: TRADE.h.ask, p: TRADE.h.ask }));
}
// you hand it over and the cells are yours
function tradeSold(tid, g) {
  const G = GOODS[g],
    o = TRADE.h.ask,
    s = tradeSt(tid);
  G.take();
  S.cr += o;
  if (s.stock[g] !== undefined) s.stock[g]++; // what they buy, they sell again
  tradeMood(tid, 0.25);
  emit("sell", { item: G.n, cr: o, to: tid });
  sfx("tink", 0.6);
  toast(`+${cellsN(o)}: ${G.n}`, 2);
  TRADE.h = null;
  if (KIT.on) kitKeep();
  return TRADERS[tid].buys.some(k => GOODS[k].has() > 0)
    ? tradeSellList(tid, tradeLine(tid, "bought", { o }))
    : tradeOpen(tid, tradeLine(tid, "bought", { o }));
}
// a keeper's own talk with the trade's answers added in front of its own (a chat id of content/life/*.js); a loan keeper adds theirs
function tradeTalk(chatId, tid, extra) {
  const base = CHATS[chatId];
  addChat(chatId, p => {
    const c = typeof base === "function" ? base(p) : base;
    if (!c) return c;
    const T = TRADERS[tid],
      text = T.hello ? T.hello() || c.text : c.text;
    return {
      ...c,
      text,
      opts: [
        T.sells && ["Show me what you sell.", "", () => tradeOpen(tid)],
        T.buys && !T.sells && ["I've got something to sell.", "", () => tradeSellList(tid)],
        ...((extra && extra()) || []),
        ...c.opts,
      ].filter(Boolean),
    };
  });
}
// a loan: cells now, owed with interest. One at a time; their muscle knows your face (content/trade.js loan)
function tradeLoan(tid, n) {
  const L = TRADERS[tid].loan;
  TRADE.debt = { to: tid, owed: Math.round(n * (1 + L.rate)), took: n };
  S.cr += n;
  sfx("tink", 0.6);
  toast(`+${n} cells: a loan. You owe ${TRADE.debt.owed}.`, 3);
  if (KIT.on) kitKeep();
}
// pay back what you owe, all of it or what you have
function tradeRepay() {
  const d = TRADE.debt,
    n = Math.min(S.cr, d.owed);
  S.cr -= n;
  d.owed -= n;
  toast(`−${n} cells: repaid${d.owed ? ", " + d.owed + " still owed" : ""}`, 2.4);
  if (!d.owed) TRADE.debt = null;
  if (KIT.on) kitKeep();
  return n;
}
// what you owe, if anything (other keepers know: content/trade.js)
const tradeDebt = () => (TRADE.debt ? TRADE.debt.owed : 0);

// ---- the ledger card at the side while a trade is open
// the chat of the trade on screen now, if one is
const tradeOn = () => TALK.p && TALK.p.chatNow && TALK.p.chatNow.trade && TALK.p.chatNow;
// the card's contents: the thing picked out (the highlighted answer's, or the one the trade is about), its price, patience, your cells
function tradeCard(dt) {
  const c = tradeOn(),
    el = $("trade");
  el.style.display = c ? "" : "none";
  if (!c) return;
  const tid = c.trade,
    T = TRADERS[tid],
    s = tradeSt(tid),
    g = (c.goods && c.goods[TALK.sel]) ?? c.focus,
    G = g && GOODS[g],
    h = TRADE.h && TRADE.h.g === g ? TRADE.h : null,
    ask = h ? h.ask : G ? (c.goods.includes(g) && TRADE.h && TRADE.h.sell ? tradeBid(tid, g) : tradeAsk(tid, g)) : 0,
    first = h && h.first !== h.ask ? `<s>${h.first}</s> ` : "",
    left = G && !G.service && s.stock[g] !== undefined ? ` · ${s.stock[g]} on the shelf` : "",
    pips = "●".repeat(Math.max(0, s.pat)) + "○".repeat(Math.max(0, T.patience - s.pat));
  put("trHead", `${T.who} · ${T.shop}`);
  put("trName", G ? G.n : "");
  put("trWhat", G ? G.d : "");
  put("trPrice", G ? `${first}<b>${ask}</b> cells${h && h.sell ? " offered" : ""}${left}` : "", 1);
  put(
    "trPat",
    `Patience <span>${pips}</span>${s.mood <= -1 ? " · they don't like you" : s.mood >= 1.5 ? " · they like you" : ""}`,
    1,
  );
  put("trCells", `You have <b>${S.cr}</b> cells${tradeDebt() ? ` · you owe ${tradeDebt()}` : ""}`, 1);
  const m = G && G.model && ITEM_MODELS[G.model] ? itemModel({ id: "trade-" + G.model, model: ITEM_MODELS[G.model] }) : null;
  TRADE.cv ??= $("trModel");
  TRADE.cv.style.visibility = m ? "" : "hidden";
  if (!m) return;
  TRADE.a += (dt || 0) * 0.6;
  if (m !== TRADE.m || dt) drawVoxTurn(TRADE.cv, (TRADE.m = m), TRADE.a);
}
on("ui", d => tradeCard(d && d.dt));
on("talkend", () => (($("trade").style.display = "none"), (TRADE.h = null)));
// back in the room: every keeper's patience is whole again, and flaws can be pointed out again
on("reset", () => {
  for (const tid in TRADE.st) Object.assign(TRADE.st[tid], { pat: TRADERS[tid] ? TRADERS[tid].patience : 3, flaw: [] });
});
on("newgame", () => Object.assign(TRADE, { st: {}, debt: null, h: null }));
saveable(
  "trade",
  () => ({ st: TRADE.st, debt: TRADE.debt }),
  d => Object.assign(TRADE, { st: (d && d.st) || {}, debt: (d && d.debt) || null, h: null }),
);

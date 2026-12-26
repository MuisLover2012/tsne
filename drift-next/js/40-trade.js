// ===== trade: the shop screen. You point at a thing, and then there are three buttons (CLEAR.md): pay the price, offer less, use something =====
// First the sums (pure: a deal goes in, an answer comes out; no screen, no dice). Then the screen. A keeper is SHOPS[id] (content/well-shops.js).
//
// How it goes: every price has a least under it that they would take (dealLeast): you don't see it, but their face and one line say how near your number is.
// OFFER LESS: you choose the number. Yes: it is yours for that. No: they say why, and come down a bit if you were near. Three times; then the price is what it is.
// USE SOMETHING: a thing of yours goes against the price, or something you know about them, or what you were before. Only what you really have stands there.
// Selling is the same, the other way round: sell it for that, ask for more, use something. Every button says beforehand what it does.
//   TRADE.stage: "pick" (the shelf and your things) > "deal" (the three buttons) > "offer" (your number) or "use" (what you have)
//   A row of theirs: { thing, name, full, least, got, note, say, gun, aside, paid }. full = least: nothing to argue about. got: what happens when it is yours.
//   TRADE_KNOW[id]: { pieces: () => [{ id, name, say }], press: (deal, ids) => ({ say, ok, shut }) }: what you know about them, and what saying it does.

// ---------- the sums ----------
const DEAL_TRIES = 3;
const between = (a, b, k) => a + (b - a) * k;
// a new deal. d: { id, seed, k: 1 (their price) .. 0 (the least there is), low: how far down they would go, pat: how often they still listen }
function dealNew(d) {
  const D = { his: [], mine: [], cells: 0, owe: 0, off: 0, k: 1, pat: DEAL_TRIES, n: 0, last: null, ...d };
  D.low = Math.min(D.k, d.low ?? 0.05 + 0.25 * hash((D.seed || 0) % 997));
  return D;
}
// what the things on both sides come to. A row on their side: { full, least }; on yours: { base, most }. gap: what you still have to lay down (under 0: they pay you)
function dealSum(D) {
  const his = D.his.reduce((n, r) => n + dealOne(D, r), 0),
    mine = D.mine.reduce((n, r) => n + dealOne(D, r), 0),
    room = D.his.reduce((n, r) => n + r.full - r.least, 0) + D.mine.reduce((n, r) => n + r.most - r.base, 0);
  return { his, mine, room, gap: his - mine - D.cells - D.owe - (his ? Math.min(D.off, his) : -D.off) };
}
const dealOne = (D, r) =>
  "full" in r ? Math.max(r.free ? 0 : 1, Math.round(between(r.least, r.full, D.k))) : Math.round(between(r.most, r.base, D.k));
// their price now, and the least they would take (both under 0 when they pay you)
const dealAsk = D => dealSum(D).gap + D.cells + D.owe;
const dealLeast = D => dealAsk({ ...D, k: D.low });
// is there anything to argue about?
const dealFixed = D => dealAsk(D) - dealLeast(D) < 1;
// how a number sits with them: "yes" "near" "low" "rude"
function dealFeel(D, n) {
  const least = dealLeast(D), d = (least - n) / Math.max(4, Math.abs(least), Math.abs(dealAsk(D))); // prettier-ignore
  return d <= 0 ? "yes" : d <= 0.12 ? "near" : d <= 0.34 ? "low" : "rude";
}
// you say a number. Gives { ok } or { how, left: how often they still listen }
function dealOffer(D, n) {
  if (D.pat <= 0 || dealFixed(D)) return { ok: false, how: "fixed", left: 0 };
  const how = dealFeel(D, n), first = !D.n++; // prettier-ignore
  if (how === "yes") return { ok: true, how, first, left: D.pat };
  D.pat--;
  D.last = n;
  // (near: they come half the way to the least they would take. A number that is no number moves nobody)
  D.k = Math.max(D.low, D.k - (D.k - D.low) * { near: 0.5, low: 0.3, rude: 0 }[how]);
  return { ok: false, how, first, left: D.pat };
}

// ---------- the screen ----------
const TRADE = { on: null, k: 0, stage: "pick", z: "his", i: 0, n: 0, spin: 0, lean: 0, press: null, his: [], mine: [], strip: [], sig: "", show: null };
const TRADE_KNOW = {};
const tradeSeed = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
const tradeBuys = () => TRADE.on.his.length > 0; // (else you sell)
// what you were before is good for something, once with each keeper until you have traded
const TRADE_OWN = {
  hauler: { name: "Carry crates for them", say: "You carry their crates up a shelf. That takes something off the price." },
  fallen: { name: "Name your old house", say: "They still sell to houses like yours, and they know what things cost there." },
  guard: { name: "Tell them you were a guard", say: "You wrote reports about shops. Nobody wants a report." },
  thief: { name: "Show them how you'd break in", say: "Their lock is bad. They would like to know how bad." },
  choir: { name: "Bless their shop", say: "It costs you nothing, and it means something to them." },
  tinker: { name: "Mend their lamp", say: "The lamp over the counter flickers. You can see why." },
};
// their goods as rows. A thing on the counter has L (38-gear); others say themselves what happens when it is yours (got)
function tradeHis(id) {
  const S = SHOPS[id],
    row = (thing, o) => {
      const full = shopPrice(id, thing);
      return { thing, name: THINGS[thing].name, full, least: Math.max(1, Math.round(full * (S.trade.least || 0.6))), ...o };
    };
  return [
    ...(S.extra ? S.extra().map(o => row(o.thing, o)) : []),
    ...GEAR.laid.filter(L => L.ware && L.ware.shop === id).map(L => row(L.id, { L })),
    ...(S.under && shopUnder(id) ? S.under.filter(t => !gearHas(t)).map(t => row(t, { note: "Under the counter", got: () => gearGive(t) })) : []),
  ]; // prettier-ignore
}
// your goods as rows: one for each kind; what they do not want stands there dimmed, with the reason
function tradeMine(id) {
  const S = SHOPS[id],
    D = gearData(),
    all = D.have.map(r => ({ id: r.id, hot: r.hot || "", n: r.n }));
  if (D.hand && !all.some(r => r.id === D.hand.id && r.hot === (D.hand.hot || "")))
    all.unshift({ id: D.hand.id, hot: D.hand.hot || "", n: 1, hand: true });
  return all
    .filter(r => THINGS[r.id] && THINGS[r.id].worth > 0 && (!THINGS[r.id].big || THINGS[r.id].arm))
    .map(r => {
      const T = THINGS[r.id],
        base = shopPays(id, r.id, r.hot),
        no =
          r.hot === id
            ? "You took that from here"
            : !S.wants.includes(T.kind)
              ? "They don't buy this here"
              : (r.hot || T.kind === "hot") && !S.hot
                ? "It is stolen. They don't buy that here"
                : "";
      return { thing: r.id, name: T.name, hot: r.hot, n: r.n, hand: r.hand, base, most: Math.max(base + (T.worth > 3 ? 1 : 0), Math.round(base * 1.5)), no }; // prettier-ignore
    })
    .sort((a, b) => !!a.no - !!b.no);
}
// how much they let you owe
const tradeTrust = id => {
  const m = mindOf(id).trust,
    D = gearData();
  return D.debt[id] > 0 || ["angry", "cold"].includes(mindMood(id)) || isFrom("thief") ? 0 : m >= 60 ? 9 : m >= 45 ? 5 : 0;
};
// what this keeper remembers of your bargaining: { by: { thing: k }, pat, t, helped, k: that of the gun of the story (content/story.js reads it) }
function tradeKept(id) {
  const G = gearData(),
    R = ((G.deals ||= {})[id] ||= {});
  R.by ||= {};
  if (R.pat === undefined || (G.clock || 0) - (R.t || 0) > 300) Object.assign(R, { pat: DEAL_TRIES, by: {} }); // (five minutes later they listen again)
  return R;
}
function tradeKeep() {
  const D = TRADE.on, R = tradeKept(TRADE.id), r = D.his[0] || D.mine[0]; // prettier-ignore
  if (!r) return;
  if (D.pat < DEAL_TRIES) R.t = gearData().clock || 0;
  R.pat = D.pat;
  R.by[r.thing] = D.k;
  if (r.gun) R.k = D.k;
}
// open the screen with a keeper. o.want: a ware (L) or a row's thing you ask about; o.give: a thing of yours you want to sell
function tradeOpen(id, o = {}) {
  const S = SHOPS[id],
    p = mindBody(id);
  if (!p || TRADE.on) return;
  if (shopBarred(id)) return shopTalk(id);
  shopStop(p);
  if (TALK.on) ((TALK.done = null), talkShut());
  Object.assign(TRADE, { on: dealNew({ id }), id, p, stage: "pick", z: "his", i: 0, n: 0, lean: 0, press: null, his: tradeHis(id), mine: tradeMine(id), after: null, sig: "", said: "", wait: 0, show: null }); // prettier-ignore
  // (you stand still and look at them, as in a talk; the words are ours)
  Object.assign(TALK, { on: { start: "", nodes: {} }, person: p, done: () => shopGoOn(p), node: { say: [""], opts: [] }, id: "trade", page: 0, ready: true, opts: [] }); // prettier-ignore
  if (!TRADE.e) tradeMake();
  hudShow(TRADE.e, true);
  document.documentElement.classList.add("trading");
  if (document.pointerLockElement) document.exitPointerLock();
  const why = shopWhy(id),
    want = o.want && TRADE.his.find(r => r.L === o.want || r.thing === o.want),
    give = o.give && TRADE.mine.find(r => r.thing === o.give);
  if (want || give) tradePut(want || give);
  if (!TRADE.on.his.length && !TRADE.on.mine.length && !TRADE.his.length && TRADE.mine.some(r => !r.no)) TRADE.z = "mine";
  if (give && give.no) tradeSay(tradeNo(give), "no");
  else tradeSay([why, TRADE.stage === "pick" ? S.trade.open : tradePriceWords()].filter(Boolean).join(" "));
  tradeDraw();
}
const tradeNo = r => (r.hot && !SHOPS[TRADE.id].hot && SHOPS[TRADE.id].mark) || SHOPS[TRADE.id].no;
// lay a thing on the counter, or take it off again. Theirs or yours to sell: that is what it is about; yours against theirs: it comes off the price
function tradePut(r) {
  if (!r || r.no) return;
  const D = TRADE.on, L = "full" in r ? D.his : D.mine; // prettier-ignore
  if (r.on) {
    r.on = false;
    L.splice(L.indexOf(r), 1);
    if (!D.his.length && ("full" in r || !D.mine.length)) return tradePick();
  } else {
    if (!D.his.length && !D.mine.length) {
      const R = tradeKept(TRADE.id), mood = mindMood(TRADE.id), from = dealNew({ k: 1, seed: tradeSeed(TRADE.id + r.thing) }); // prettier-ignore
      Object.assign(D, { k: Math.min(from.k, R.by[r.thing] ?? 1), pat: R.pat, seed: from.seed, last: null, n: 0, off: 0 });
      D.low = Math.min(D.k, from.low + ({ angry: 0.35, cold: 0.15, warm: -0.1 }[mood] || 0), 0.9);
      D.low = Math.max(0, D.low);
    }
    r.on = true;
    L.push(r);
    r.model ||= uiModel(THINGS[r.thing].make);
  }
  D.cells = Math.min(D.cells, tradeMost());
  D.owe = 0;
  tradeTo("deal");
}
// back to the shelf: nothing is on the counter
function tradePick() {
  const D = TRADE.on, was = D.his[0] || D.mine[0]; // prettier-ignore
  tradeKeep();
  for (const r of [...D.his, ...D.mine]) r.on = false;
  Object.assign(D, { his: [], mine: [], cells: 0, owe: 0, off: 0 });
  tradeTo("pick");
  if (was) ((TRADE.z = "full" in was ? "his" : "mine"), (TRADE.i = Math.max(0, TRADE[TRADE.z].indexOf(was))));
}
function tradeTo(stage) {
  const D = TRADE.on;
  Object.assign(TRADE, { stage, i: 0, show: D.his[0] || D.mine[0] || null });
  TRADE.z = stage === "pick" ? "his" : "acts";
  if (stage === "offer") {
    // (it begins a little under their price: how far down you go is yours)
    const [a, b] = tradeRange();
    TRADE.n = clamp(D.last === null ? b - Math.floor((b - a) * 0.2) : D.last + 1, a, b);
    TRADE.lean = 0.5;
  }
}
const tradeAsk = () => dealAsk(TRADE.on);
// the most cells that make sense here: what is missing, or all you have
const tradeMost = () => Math.max(0, Math.min(QUEST.cells || 0, tradeAsk()));
// the numbers you can say: from far too low to one under their price. (Selling: both under 0)
function tradeRange() {
  const n = tradeAsk();
  return n > 0 ? [Math.min(n - 1, Math.max(1, Math.round(n * 0.4))), n - 1] : [Math.min(n - 2, Math.round(n * 1.9)), n - 1];
}
const tradeCap = s => s.replace(/^./, c => c.toUpperCase());
const tradeWord = (s, n = Math.abs(tradeAsk())) => (Array.isArray(s) ? s[(TRADE.on.seed + TRADE.on.n) % s.length] : s).replaceAll("#", gearCount(n)).replace(/(^|[.?!] )(\w)/g, (_, a, b) => a + b.toUpperCase()); // prettier-ignore
function tradePriceWords() {
  const T = SHOPS[TRADE.id].trade, n = tradeAsk(); // prettier-ignore
  return tradeWord(n > 0 ? T.price : n < 0 ? T.pay : T.even);
}
// they speak, and their body says how they mean it. how: "yes" "near" "low" "rude" "no"
function tradeSay(text, how = "") {
  const p = TRADE.p;
  TRADE.said = text;
  if (typeof voiceSay === "function") voiceSay(text, p.head(), p.voice, p.id);
  p.talk = 0.3 + text.length * 0.052; // (their mouth)
  if (TRADE.e) hudText(TRADE.words, text);
  tradeBody(how);
}
// slow and small, the head and the back only: they lean in, they tilt their head, they lean away, they look away
const TRADE_BODY = { yes: [0.09, 0, "you"], near: [0.03, 0.12, "you"], low: [-0.1, -0.06, "you"], rude: [-0.15, -0.08, "off"], no: [-0.1, -0.06, "you"], "": [0, 0, "you"] };
function tradeBody(how) {
  const p = TRADE.p, [lean, tilt, look] = TRADE_BODY[how] || TRADE_BODY[""]; // prettier-ignore
  p.leanWant = lean;
  p.tiltWant = tilt;
  p.look_ = look === "off" ? () => { const h = p.head(); return [h[0] + Math.cos(p.yaw + 0.75) * 1.4, h[1] - 0.35, h[2] + Math.sin(p.yaw + 0.75) * 1.4]; } : "you";
  if (how === "yes") p.nod = 1;
}
// what their face says to the number you are at. Near the edge it could be either; whoever reads faces (skill "face") sees which
function tradeFeel(n = TRADE.n) {
  const D = TRADE.on, how = dealFeel(D, n); // prettier-ignore
  if (skill("face")) return how;
  const slack = Math.max(1, Math.round(Math.abs(dealAsk(D)) * 0.08));
  return how === "yes" && dealFeel(D, n - slack) !== "yes" ? "near" : how;
}
const tradeFace = () => TRADE.stage === "offer" && tradeBody(tradeFeel());
const tradeTheir = () => SHOPS[TRADE.id].their || "their";
const TRADE_FEEL = {
  yes: n => `${n} would take that.`,
  near: n => `${n} thinks about it. It could be yes, it could be no.`,
  low: n => `${n} shakes ${tradeTheir()} head. That is not enough.`,
  rude: n => `${n} looks away. That number is an insult.`,
};
const TRADE_FEEL_SELL = { ...TRADE_FEEL, yes: n => `${n} would pay that.`, low: n => `${n} shakes ${tradeTheir()} head. That is too much.` };
// ---------- what you do ----------
// pay their price (or take their money). n: another number they said yes to
function tradePay(n = tradeAsk()) {
  const D = TRADE.on;
  if (!D.his.length && !D.mine.length) return void (tradeSay(SHOPS[TRADE.id].trade.open), tradeDraw());
  const need = Math.max(0, n) - D.owe;
  if (need > (QUEST.cells || 0)) return void (tradeSay(tradeWord(SHOPS[TRADE.id].trade.poor, Math.max(0, n)), "no"), tradeDraw());
  const s = dealSum(D), all = s.his - s.mine; // prettier-ignore
  if (s.room) D.k = clamp(D.k - (all - Math.min(D.off, s.his) - n) / s.room, 0, 1); // (what it came to, for who asks later: deeds, the next time)
  D.cells = Math.max(0, need);
  tradeDone({ deal: true, back: Math.max(0, -n) });
}
// you say your number
function tradeTry(n = TRADE.n) {
  const D = TRADE.on, T = SHOPS[TRADE.id].trade; // prettier-ignore
  if (Math.max(0, n) > (QUEST.cells || 0)) return void (tradeSay(tradeWord(T.poor, n), "no"), tradeDraw());
  const r = dealOffer(D, n);
  if (r.ok) return tradePay(n);
  mindFeel(TRADE.id, r.how === "rude" ? { anger: 7, trust: -2 } : { anger: 1 });
  sfx("switch", null, 0.3);
  tradeTo(D.pat > 0 && !dealFixed(D) ? "offer" : "deal");
  tradeSay(`${tradeWord(T[r.how])} ${D.pat > 0 ? tradePriceWords() : tradeWord(T.fixed)}`, r.how);
  tradeDraw();
}
// lay down what is on the counter now: the price, whole. (The older name; content and tools call it)
const tradeOffer = n => (n === undefined ? tradePay() : tradeTry(n));
// it is a deal: the things go over the counter
function tradeDone(r) {
  const D = TRADE.on,
    id = TRADE.id,
    S = SHOPS[id],
    p = TRADE.p,
    G = gearData(),
    { his, mine, cells, owe } = D,
    back = r.back || 0,
    won = D.k < 0.55;
  mindDid("paid", id);
  if (won) lean("speak.lies"); // (talked round, as much as with words)
  if (won) mindFeel(id, { trust: 4 }); // (somebody who can do this is worth knowing)
  if (owe) {
    G.debt[id] = (G.debt[id] || 0) + owe;
    G.since = G.clock;
    factSet(shopFact(id, "owed"), G.debt[id]);
  }
  for (const m of mine) {
    if (m.hand && GEAR.hand) gearFree();
    else gearOut(m.thing, m.hot);
    factAdd(shopFact(id, "sold"));
  }
  const give = () => {
    for (const h of his) {
      if (h.L) {
        ((G.sold ||= {})[id] ||= {})[h.L.ware.i] = Math.max(1, G.clock);
        h.L.ware = null;
        gearAway(h.L);
        gearGive(h.thing);
      } else if (h.got) h.got({ cells, goods: mine.length, owe, won });
    }
    if (back) ((QUEST.cells += back), (QUEST.showCells = 4), sfx("cell", S.yours, 0.9));
  };
  (G.deals ||= {})[id] = {}; // (a new day: they listen again, and your help is worth something again)
  TRADE.last = { id, his: his.map(h => h.thing), mine: mine.map(m => m.thing), cells, owe, back, k: D.k };
  tradeSay(his.length ? S.trade.done : S.trade.sold, "yes");
  TRADE.after = () => (cells ? shopPay(id, cells, give) : (give(), worldAfter(0.6, () => shopGoOn(p))));
  TRADE.wait = 1.5;
  tradeDraw();
}
function tradeShut(quiet) {
  const D = TRADE.on;
  if (!D) return;
  const after = TRADE.after,
    p = TRADE.p;
  if (!after) tradeKeep();
  Object.assign(TRADE, { on: null, after: null, leave: false, wait: 0, lean: 0, press: null, show: null });
  hudShow(TRADE.e, false);
  uiHook("tradeOff");
  document.documentElement.classList.remove("trading");
  Object.assign(p, { leanWant: 0, tiltWant: 0, look_: "you" });
  if (TRADE.k > 0.5 && TRADE.yaw !== undefined) ((BODY.yaw = TRADE.yaw), (BODY.pitch = TRADE.pitch)); // (you go on looking where you looked: the picture does not swing back)
  if (after) TALK.done = null;
  talkShut();
  if (after) after();
  if (!quiet && PLAYWITH.now === "keys" && cv.requestPointerLock && PLAYING) {
    PLAYWITH.lockAt = performance.now();
    const p = cv.requestPointerLock();
    if (p && p.catch) p.catch(() => {});
  }
}
// you say what you know about them
function tradeTell() {
  const K = TRADE_KNOW[TRADE.id],
    on = TRADE.press && Object.keys(TRADE.press.on).filter(k => TRADE.press.on[k]),
    r = K.press(TRADE.on, on && on.length ? on : K.pieces().map(q => q.id), false);
  TRADE.press = null;
  tradeTo("deal");
  tradeSay(r.say, r.ok ? "low" : "no");
  if (r.shut) ((TRADE.leave = true), (TRADE.wait = 2.6));
}
// ---------- the buttons ----------
const tradeWho = () => SHOPS[TRADE.id].who || SHOPS[TRADE.id].name; // (as a sentence begins with it)
const tradeN = n => `${n}<s> ${n === 1 ? "cell" : "cells"}</s>`;
// the three, and why one of them can't be pressed. Each { name, about, tag, off, go }
function tradeActs() {
  const D = TRADE.on, n = tradeAsk(), have = QUEST.cells || 0, buys = tradeBuys(), S = SHOPS[TRADE.id], use = tradeUses(), short = n - have; // prettier-ignore
  const fixed = dealFixed(D);
  return [
    n > 0
      ? { name: "Pay the price", tag: tradeN(n), about: short > 0 ? `You have ${gearCount(have)}. You need ${short} more.` : "It is yours.", off: short > 0, main: true, go: () => tradePay() }
      : n < 0
        ? { name: buys ? "Trade it" : "Sell it", tag: `+${tradeN(-n)}`, about: buys ? "It is yours, and you get the rest in cells." : `You get ${gearCount(-n)}.`, main: true, go: () => tradePay() }
        : { name: "Take it", tag: "", about: "Nothing more to pay.", main: true, go: () => tradePay() },
    ...(n === 0 ? [] : [{
      name: n > 0 ? "Offer less" : "Ask for more",
      tag: fixed || D.pat <= 0 ? "" : D.pat === 1 ? "last try" : `${D.pat} tries`,
      about: D.pat <= 0 ? `${tradeWho()} has heard enough. The price stays.` : fixed ? "There is nothing to argue about here. The price is the price." : `You choose the number. ${tradeWho()} says yes or no.`,
      off: fixed || D.pat <= 0,
      go: () => tradeTo("offer"),
    }]),
    ...(use.length ? [{
      name: "Use something",
      tag: D.mine.length && buys ? D.mine.map(r => r.name).join(", ") : "",
      about: use.some(u => u.know) ? "Something of yours, or something you know." : use.some(u => u.r) ? "Give something of yours. It comes off the price." : use[0].name + ".",
      go: () => tradeTo("use"),
    }] : []),
  ];
} // prettier-ignore
// what you have that works on this price: a thing of yours, what you know, what you were, their trust
function tradeUses() {
  const D = TRADE.on, id = TRADE.id, S = SHOPS[id], n = tradeAsk(), have = QUEST.cells || 0, K = TRADE_KNOW[id], buys = tradeBuys(), pieces = K ? K.pieces() : [], own = TRADE_OWN[fact("you.from")], R = tradeKept(id), rows = []; // prettier-ignore
  if (pieces.length) rows.push({ know: true, name: pieces.length > 1 ? `Say what you know about ${tradeWho()}` : pieces[0].name, about: pieces.map(q => q.say).join(" "), tag: "secret", go: () => tradeTell() });
  if (buys && n > 0) for (const r of TRADE.mine) if (!r.no && !r.on) rows.push({ r, name: `Give: ${r.name}`, about: `${tradeWho()} counts it for ${gearCount(dealOne(D, r))}.${r.hot ? " It is stolen, but nobody asks here." : ""}`, tag: `${dealOne(D, r)} less`, go: () => (tradePut(r), tradeSay(tradePriceWords(), "near"), sfx("pickup", null, 0.35)) });
  if (buys) for (const r of D.mine) rows.push({ r, name: `Take back: ${r.name}`, about: "You keep it, and the price goes up again.", tag: "", go: () => (tradePut(r), tradeSay(tradePriceWords()), sfx("pickup", null, 0.35)) });
  if (own && !R.helped && Math.abs(n) >= 5) {
    const less = Math.max(1, Math.round(Math.abs(n) * 0.12));
    rows.push({ name: own.name, about: own.say, tag: buys ? `${less} less` : `${less} more`, go: () => ((R.helped = true), (D.off += less), tradeTo("deal"), tradeSay(`${S.trade.help} ${tradePriceWords()}`, "yes"), sfx("cell", null, 0.4)) });
  }
  const short = n - have, a = D.his.length === 1 && !D.mine.length && D.his[0].aside ? D.his[0] : null; // prettier-ignore
  if (short > 0 && short <= tradeTrust(id)) rows.push({ name: "Pay the rest later", about: `${tradeWho()} trusts you for ${gearCount(short)}. You pay ${gearCount(have)} now.`, tag: `${short} owed`, go: () => ((D.owe = short), tradePay()) });
  if (a && have >= ASIDE_LEAST && short > 0) rows.push({ name: "Pay a part now", about: `${tradeWho()} keeps it for you, and your ${gearCount(have)} come off the price.${a.paid ? ` You have paid ${a.paid} before.` : ""}`, tag: tradeN(have), go: () => tradeAside(have) });
  return rows;
} // prettier-ignore
// ---- a thing they keep for you: some cells now, and it waits ----
const ASIDE_LEAST = 5;
function tradeAside(n) {
  const id = TRADE.id, r = TRADE.on.his[0]; // prettier-ignore
  if (!r || !r.aside || n < ASIDE_LEAST || n >= r.full) return;
  factAdd(shopFact(id, "aside"), n);
  tradeSay(SHOPS[id].trade.aside, "yes");
  TRADE.after = () => shopPay(id, n, () => {});
  TRADE.wait = 1.8;
  tradeDraw();
}
// ---------- what stands on the screen ----------
function tradeMake() {
  const P = uiPanel("trade");
  TRADE.e = P.e;
  hudText(
    P.e,
    `<header><b class="who"></b><p class="words"></p></header>
    <div class="shelf"><div class="side his"><h2></h2><div class="tiles"></div></div><div class="side mine"><h2></h2><div class="tiles"></div></div><p class="about"></p></div>
    <div class="deal"><div class="thing"><canvas width="160" height="160"></canvas><div><b></b><p></p><em></em></div></div>
      <div class="less"><small></small><div class="count"><button data-c="-1">−</button><b></b><button data-c="1">+</button></div><div class="bar"><i></i></div><p class="feel"></p></div>
      <div class="acts"></div></div>
    <button class="leave" data-out="1"></button><p class="purse"></p>`,
  );
  const q = s => P.e.querySelector(s);
  TRADE.words = q(".words");
  TRADE.big = q(".thing canvas");
  TRADE.q = q;
  P.e.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || TRADE.wait > 0 || !TRADE.on) return;
    const d = b.dataset;
    if (d.c) tradeNumber(+d.c);
    else if (d.out) tradeBack();
    else if (d.z) ((TRADE.z = d.z), (TRADE.i = +d.i), tradePress());
  });
  P.e.addEventListener("pointermove", e => {
    const b = e.target.closest("button[data-z]");
    if (!b || e.pointerType === "touch" || !(e.movementX || e.movementY) || (b.dataset.z === TRADE.z && +b.dataset.i === TRADE.i)) return;
    ((TRADE.z = b.dataset.z), (TRADE.i = +b.dataset.i), tradeMark());
  });
}
// your number, up or down
function tradeNumber(d) {
  if (TRADE.stage !== "offer") return;
  const [a, b] = tradeRange(), was = TRADE.n; // prettier-ignore
  TRADE.n = clamp(TRADE.n + (tradeAsk() > 0 ? d : -d), a, b);
  if (TRADE.n !== was) (sfx("cell", null, 0.2), (TRADE.lean = 0.35));
  tradeDraw();
}
// the rows of the stage you are at
function tradeStrip() {
  const D = TRADE.on;
  if (TRADE.stage === "deal") return tradeActs();
  if (TRADE.stage === "use") return [...tradeUses(), { name: "Back", about: "", back: true, go: () => tradeTo("deal") }];
  if (TRADE.stage === "offer") {
    const n = Math.abs(TRADE.n), poor = tradeAsk() > 0 && n > (QUEST.cells || 0); // prettier-ignore
    return [
      { name: tradeAsk() > 0 ? `Offer ${gearCount(n)}` : `Ask ${gearCount(n)}`, tag: D.pat === 1 ? "last try" : `${D.pat} tries`, about: poor ? `You have ${gearCount(QUEST.cells || 0)}.` : "Yes, and it is done. No costs you a try.", off: poor, main: true, go: () => tradeTry() },
      { name: "Back", about: "", back: true, go: () => tradeTo("deal") },
    ]; // prettier-ignore
  }
  return [];
}
const tradeTile = (r, z, i) =>
  `<button data-z="${z}" data-i="${i}" class="${r.no ? "off" : ""}"><canvas width="72" height="72"></canvas><span>${r.name}${r.n > 1 ? `<i class="x">${r.n}</i>` : ""}</span><em>${r.no ? "" : "full" in r ? r.full : r.base}</em></button>`;
function tradeDraw() {
  const D = TRADE.on;
  if (!D) return;
  const q = TRADE.q,
    keys = PLAYWITH.now === "keys",
    pad = PLAYWITH.now === "pad",
    key = (k, p) => (keys ? `<b>${k}</b>` : pad ? `<b>${padName(p)}</b>` : "");
  TRADE.e.dataset.stage = TRADE.wait > 0 ? "done" : TRADE.stage;
  hudText(q(".who"), SHOPS[TRADE.id].name);
  TRADE.e.classList.toggle("sells", !TRADE.his.length);
  hudText(TRADE.words, TRADE.said);
  hudText(q(".his h2"), "Buy");
  hudText(q(".mine h2"), "Sell");
  hudText(q(".purse"), `You have ${uiCells(QUEST.cells || 0)}`);
  // (the tiles are made again only when what is in them changes: their pictures stay)
  const sig = JSON.stringify([TRADE.his.map(r => [r.thing, r.full]), TRADE.mine.map(r => [r.thing, r.base, r.no, r.n])]);
  if (sig !== TRADE.sig) {
    TRADE.sig = sig;
    for (const z of ["his", "mine"]) {
      const box = q(`.${z} .tiles`);
      hudText(box, TRADE[z].length ? TRADE[z].map((r, i) => tradeTile(r, z, i)).join("") : `<p class="none">${z === "his" ? "Nothing for sale here." : "You have nothing to sell."}</p>`);
      [...box.querySelectorAll("canvas")].forEach((c, i) => ((TRADE[z][i].c = c), (TRADE[z][i].model ||= uiModel(THINGS[TRADE[z][i].thing].make)), uiTurn(c, TRADE[z][i].model, 0.6))); // prettier-ignore
    }
  }
  const r = TRADE.show;
  if (r) {
    hudText(q(".thing b"), r.name);
    hudText(q(".thing p"), uiVal(r.say) || THINGS[r.thing].say || "");
    hudText(q(".thing em"), r.hot ? "Stolen" : r.note || "");
    uiTurn(TRADE.big, r.model, 0.6 + TRADE.spin * 0.55);
  }
  if (TRADE.stage === "offer") {
    const [a, b] = tradeRange(), n = tradeAsk(), sell = n < 0, how = tradeFeel(), kn = keys ? "A D" : ""; // prettier-ignore
    hudText(q(".less small"), sell ? `They pay ${gearCount(-n)}. You ask${kn && ` <u>${kn}</u>`}` : `The price is ${gearCount(n)}. You offer${kn && ` <u>${kn}</u>`}`);
    hudText(q(".less .count b"), String(Math.abs(TRADE.n)));
    q(".less").dataset.how = how;
    q(".bar").style.setProperty("--at", (b === a ? 1 : (TRADE.n - a) / (b - a)).toFixed(3));
    hudText(q(".feel"), (sell ? TRADE_FEEL_SELL : TRADE_FEEL)[how](tradeWho()));
  }
  hudText(q(".leave"), `${key("Esc", "B")}${TRADE.stage === "pick" ? "Leave" : "Back"}`);
  TRADE.strip = tradeStrip();
  if (TRADE.stage !== "pick" && TRADE.i >= TRADE.strip.length) TRADE.i = 0;
  hudText(
    q(".acts"),
    TRADE.strip
      .map((r, i) => `<button data-z="acts" data-i="${i}" class="${r.off ? "off" : ""}${r.main ? " main" : ""}${r.back ? " back" : ""}">${keys && i < 9 && !r.back ? `<b>${i + 1}</b>` : ""}<span>${r.name}${r.about ? `<small>${r.about}</small>` : ""}</span>${r.tag ? `<em>${r.tag}</em>` : ""}</button>`) // prettier-ignore
      .join(""),
  );
  tradeMark();
}
// which one is chosen, and what it is
function tradeMark() {
  const L = tradeZone();
  TRADE.i = clamp(TRADE.i, 0, Math.max(0, L.length - 1));
  for (const b of TRADE.e.querySelectorAll("button[data-z]")) {
    const on = b.dataset.z === TRADE.z && +b.dataset.i === TRADE.i;
    if (on && !b.classList.contains("on") && PLAYWITH.now !== "touch") b.scrollIntoView({ block: "nearest", inline: "nearest" });
    b.classList.toggle("on", on);
  }
  const r = TRADE.stage === "pick" && L[TRADE.i];
  hudText(TRADE.q(".about"), !r ? "" : `<b>${r.name}</b> ${r.no ? r.no + "." : uiVal(r.say) || THINGS[r.thing].say || ""}${r.hot && !r.no ? " <em>Stolen</em>" : ""}${r.note ? ` <em>${r.note}</em>` : ""}`); // prettier-ignore
  uiHook("trade", TRADE);
}
const tradeZone = () => (TRADE.stage === "pick" ? TRADE[TRADE.z] || [] : TRADE.strip || []);
// press what is chosen
function tradePress() {
  if (TRADE.wait > 0) return;
  const r = tradeZone()[TRADE.i];
  if (!r) return;
  if (TRADE.stage === "pick") {
    if (r.no) tradeSay(tradeNo(r), "no");
    else {
      tradePut(r);
      sfx("pickup", null, 0.35);
      tradeSay(tradePriceWords());
    }
  } else if (r.off) sfx("locked", null, 0.2); // (the line under it says why)
  else r.go();
  if (TRADE.on) tradeDraw();
}
// one step back: from your number to the buttons, from the buttons to the shelf, from the shelf out
function tradeBack() {
  if (TRADE.stage === "pick") return tradeShut();
  if (TRADE.stage === "deal") tradePick();
  else tradeTo("deal");
  tradeBody("");
  tradeDraw();
}
// arrows, WASD, the cross: through the tiles and over to the other side; up and down the buttons; left and right: your number
function tradeGo(dx, dy) {
  const n = tradeZone().length;
  if (TRADE.stage !== "pick") {
    if (dx && TRADE.stage === "offer") return tradeNumber(dx);
    TRADE.i = (TRADE.i + (dy || dx) + n) % Math.max(1, n);
  } else {
    const b = TRADE.q(`.${TRADE.z} .tiles`), f = b.firstElementChild, w = f && f.offsetWidth ? Math.max(1, Math.floor((b.clientWidth + 8) / (f.offsetWidth + 6))) : 1, c = TRADE.i % w, over = z => ((TRADE.z = z), (TRADE.i = 0)); // prettier-ignore
    if (dx > 0 && TRADE.z === "his" && (c + 1 >= w || TRADE.i + 1 >= n)) over("mine");
    else if (dx < 0 && TRADE.z === "mine" && c === 0) over("his");
    else if (TRADE.i + dx + dy * w < n) TRADE.i = Math.max(0, dy ? (TRADE.i + dy * w < 0 ? TRADE.i : TRADE.i + dy * w) : TRADE.i + dx);
  }
  sfx("switch", null, 0.12);
  tradeMark();
}
function tradeKey(c) {
  const go = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[c]; // prettier-ignore
  if (TRADE.wait > 0) return void (["Enter", "Space", "KeyE", "Escape"].includes(c) && (TRADE.wait = 0.01));
  if (go) tradeGo(...go);
  else if (c === "Escape" || c === "Tab" || c === "Backspace") tradeBack();
  else if (c === "KeyE" || c === "Enter" || c === "Space" || c === "KeyF") tradePress();
  else if (c === "Minus" || c === "KeyQ") tradeNumber(-1);
  else if (c === "Equal" || c === "KeyR") tradeNumber(1);
  else if (/^Digit[1-9]$/.test(c) && TRADE.stage !== "pick" && TRADE.strip[+c[5] - 1]) ((TRADE.i = +c[5] - 1), tradePress());
}
// a pad: the cross and A, B goes back, the shoulders change your number
function tradePad(hit) {
  if (hit(14)) tradeKey("ArrowLeft");
  if (hit(15)) tradeKey("ArrowRight");
  if (hit(12)) tradeKey("ArrowUp");
  if (hit(13)) tradeKey("ArrowDown");
  if (hit(0)) tradeKey("KeyE");
  if (hit(1) || hit(9)) tradeKey("Escape");
  if (hit(4)) tradeKey("KeyQ");
  if (hit(5)) tradeKey("KeyR");
}
addEventListener(
  "keydown",
  e => {
    if (!TRADE.on || e.metaKey || e.ctrlKey || e.altKey || HUD.menu) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (PLAYWITH.now !== "keys") ((PLAYWITH.now = "keys"), tradeDraw());
    if (!e.repeat || /Arrow|Minus|Equal|Key[QRAD]/.test(e.code)) tradeKey(e.code);
  },
  true,
);
addEventListener("load", () => {
  const cam0 = uiCam,
    tick0 = sceneTick,
    stop0 = playStop,
    part0 = playPart,
    fresh0 = playFresh;
  // your eyes: on the keeper, so that their face stands in the upper part, over the scale
  uiCam = (cam, dt) => {
    TRADE.k = clamp(TRADE.k + (TRADE.on ? dt : -dt) * 2.2, 0, 1);
    if (TRADE.on) UI.zoom = Math.max(0, UI.zoom - dt * 1.7); // (a talk before it leans your eyes aside: that goes out while you trade, so nothing swings when you are done)
    cam0(cam, TRADE.on ? 0 : dt);
    if (!TRADE.k || !TRADE.p || !TRADE.p.head) return;
    const k = smooth(TRADE.k),
      h = TRADE.p.head(),
      low = innerHeight < 500,
      tall = innerWidth < innerHeight,
      x = h[0] - cam.eye[0],
      z = h[2] - cam.eye[2],
      fov = low ? 0.78 : tall ? 1.05 : 0.8,
      up = Math.atan2(h[1] - 0.05 - cam.eye[1], len2(x, z)) - Math.atan((low ? 0.76 : tall ? 0.82 : 0.68) * Math.tan(fov / 2));
    cam.fov = lerp(cam.fov, fov, k);
    if (!TRADE.on) return; // (it is over: your eyes are your own again at once)
    cam.yaw += turnTo(cam.yaw, Math.atan2(z, x)) * k;
    cam.pitch = lerp(cam.pitch, up, k);
    TRADE.yaw = cam.yaw;
    TRADE.pitch = cam.pitch;
    cam.roll = 0;
  };
  sceneTick = dt => {
    tick0(dt);
    if (!TRADE.on) return;
    if (TRADE.wait > 0 && (TRADE.wait -= dt) <= 0) return tradeShut();
    // (their body follows your number a moment after you stop at it)
    if (TRADE.lean > 0 && (TRADE.lean -= dt) <= 0) tradeFace();
    // the things turn: the chosen one all the time, the others one by one
    if ((TRADE.t = (TRADE.t || 0) + dt) < 0.045) return;
    TRADE.spin += TRADE.t;
    TRADE.t = 0;
    const a = 0.6 + TRADE.spin * 0.55,
      all = [...TRADE.his, ...TRADE.mine];
    for (let i = 0; i < 2 && all.length; i++) {
      const r = all[(TRADE.next = ((TRADE.next || 0) + 1) % all.length)];
      if (r.c && r.c.isConnected) uiTurn(r.c, r.model, a);
    }
    const r = tradeZone()[TRADE.i];
    if (r && r.c && r.c.isConnected) uiTurn(r.c, r.model, a * 2);
    if (TRADE.show && TRADE.big && TRADE.big.isConnected && TRADE.stage !== "pick") uiTurn(TRADE.big, TRADE.show.model, a);
  };
  const off = () => TRADE.on && ((TRADE.after = null), tradeShut(true));
  playStop = m => (off(), stop0(m));
  playPart = id => (off(), part0(id));
  playFresh = () => (off(), fresh0());
});

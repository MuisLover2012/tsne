// ===== trade: the shop screen: wares, prices, and haggling as a game of its own =====
// First the sums (pure: a deal goes in, an answer comes out; no screen, no dice). Then the screen: his things and yours side by side, the
// scale between them, the keeper himself above it. A keeper is SHOPS[id] (content/well-shops.js): `trade` there says what they fall for.
//
// How it is played: every price a keeper names, they name in a certain way, in words and in body: proud of the thing, unsure of it, guessing,
// in a hurry, or talking too much. Each of those has one answer that works (TELLS). Read it right and the price drops; read it wrong and
// it costs patience. When their patience is gone, the price stands.
// Words bring them down to D.stop. The last bit costs something else (tradeAsks): a thing of yours in it, a favour, or your name.
// Under DEAL_SMALL cells nobody bargains.

// ---------- the sums ----------
const TELLS = { proud: "praise", shaky: "fault", guess: "other", hurry: "leave", talky: "quiet" };
// what you can do. (your background's own is added by tradeMoves)
const MOVES = {
  praise: { name: "Praise it", say: "It is a fine one. I can see somebody looked after it." },
  fault: { name: "Find the fault", say: "It is cracked here. You saw that. So did I." },
  other: { name: "Name another price", say: "I was asked less for one of these. Not far from here." },
  quiet: { name: "Say nothing", say: "" },
  leave: { name: "Turn to go", say: "Then I'll leave it." },
};
const MOVES_OWN = {
  hauler: { name: "Offer your back", tag: "Hauler", say: "Those crates want to go up a shelf. I'll do it now." },
  fallen: { name: "Say what it cost upstairs", tag: "Fallen house", say: "In the upper rings they throw these out in spring." },
  guard: { name: "Look under the counter", tag: "Guard", say: "I used to write the reports on this shop." },
  thief: { name: "Show the weak spot", tag: "Thief", say: "Your lock opens with a spoon. That is worth something to you." },
  choir: { name: "Bless the shelf", tag: "Choir", say: "May it be full, and may it be light to carry." },
  tinker: { name: "Mend their lamp", tag: "Tinker", say: "That lamp. The contact is loose. There." },
};
const between = (a, b, k) => a + (b - a) * k;
// a new deal. d: { id, trade: what they fall for, seed, pat: 0..6, k: 1 (their price) .. 0 (the least they take) }
function dealNew(d) {
  const D = { his: [], mine: [], cells: 0, owe: 0, k: 1, pat: 5, n: 0, used: {}, offers: 0, last: -1, tell: "", ...d };
  D.tell = dealTell(D);
  return D;
}
const DEAL_STOP = 0.34, DEAL_SMALL = 5; // prettier-ignore
// is there too little in it to talk about? (only where a last bit is asked for: a real shop)
const dealSmall = D => !!D.stop && ((s, all) => Math.max(s.his, all) < DEAL_SMALL)(dealSum(D), dealSum(D).mine);
// has talking brought them as far as talking can?
const dealAtStop = D => !!D.stop && !D.given && D.k <= D.stop + 0.005;
// so far down, but not under where words end
const dealDown = (D, by) => (D.k = Math.max(Math.min(D.k, D.given ? 0 : D.stop || 0), D.k - by));
// how they name the price this time: their own ways in turn, first those you have not answered yet
function dealTell(D) {
  const all = D.trade.tells,
    at = (D.seed + D.n) % all.length,
    turned = [...all.slice(at), ...all.slice(0, at)];
  return turned.find(t => !D.used[TELLS[t]] && t !== D.tell) || turned.find(t => t !== D.tell) || turned[0];
}
// what the things on both sides come to. A row on their side: { full, least }; on yours: { base, most }
function dealSum(D) {
  const his = D.his.reduce((n, r) => n + Math.max(r.free ? 0 : 1, Math.round(between(r.least, r.full, D.k))), 0),
    mine = D.mine.reduce((n, r) => n + Math.round(between(r.most, r.base, D.k)), 0),
    room = D.his.reduce((n, r) => n + r.full - r.least, 0) + D.mine.reduce((n, r) => n + r.most - r.base, 0);
  return { his, mine, room, gap: his - mine - D.cells - D.owe }; // gap: what is still missing (under 0: they pay you)
}
const dealOne = (D, r) =>
  "full" in r ? Math.max(r.free ? 0 : 1, Math.round(between(r.least, r.full, D.k))) : Math.round(between(r.most, r.base, D.k));
// you do something to bring them down. Gives { ok, big: it was what they were asking for, left: do they still listen }
function dealMove(D, move) {
  if (D.pat <= 0 || dealSmall(D)) return { ok: false, shut: true };
  const own = !(move in MOVES),
    right = !own && TELLS[D.tell] === move,
    again = D.used[move] || 0,
    power = own ? (again ? -1 : 2) : (D.trade.falls[move] || 0) + (right ? 1.6 : -0.7) - again * 1.2,
    ok = power >= 0.5;
  D.used[move] = again + 1;
  if (ok) dealDown(D, 0.15 * Math.min(power, 2.6));
  D.pat = Math.max(0, D.pat - (ok ? ((right || own) && D.n < 2 ? 0 : 1) : move === "leave" ? 3 : power < -1 ? 2 : 1));
  D.n++;
  D.tell = dealTell(D);
  return { ok, big: right || own, gone: !ok && move === "leave", left: D.pat > 0 };
}
// you lay it down and say: this. Gives { deal: true } or how they take it: "low" (an insult), "same" (you said that), "near", "last"
function dealOffer(D) {
  const s = dealSum(D);
  if (s.gap <= 0) return { deal: true, back: -s.gap };
  const given = D.cells + s.mine + D.owe,
    want = s.room ? D.k - s.gap / s.room : -1;
  if (D.pat <= 0 || dealSmall(D)) return { deal: false, how: "last" };
  if (given === D.last) return ((D.pat -= 1), { deal: false, how: "same" });
  D.last = given;
  if (want < -0.25) return ((D.pat = Math.max(0, D.pat - 2)), { deal: false, how: "low" });
  // they come a part of the way: less each time, and never under the least
  const step = s.room ? Math.max(1, s.gap * (D.offers++ ? 0.3 : 0.5)) / s.room : 0;
  dealDown(D, step);
  D.pat = Math.max(0, D.pat - 1);
  const now = dealSum(D);
  return now.gap <= (s.his >= 8 ? 1 : 0) ? { deal: true, came: true, back: 0 } : { deal: false, how: "near" };
}

// ---------- the screen ----------
const TRADE = { on: null, k: 0, z: "his", i: 0, spin: 0, press: null, his: [], mine: [], sig: "" };
const TRADE_KNOW = {}; // keeper: { pieces: () => [{ id, name, say }], press: (deal, ids, loud) => ({ say, done }) }
const tradeSeed = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
const tradeMoves = () => [...Object.keys(MOVES), ...(MOVES_OWN[fact("you.from")] ? [fact("you.from")] : [])];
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
    ...(S.under && shopUnder(id)
      ? S.under.filter(t => !gearHas(t)).map(t => row(t, { note: "Under the counter", got: () => gearGive(t) }))
      : []),
  ];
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
            ? "That is theirs"
            : !S.wants.includes(T.kind)
              ? "Not wanted here"
              : (r.hot || T.kind === "hot") && !S.hot
                ? "Stolen: not here"
                : "";
      return {
        thing: r.id,
        name: T.name,
        hot: r.hot,
        n: r.n,
        hand: r.hand,
        base,
        most: Math.max(base + (T.worth > 3 ? 1 : 0), Math.round(base * 1.5)),
        no,
      };
    });
}
// how much they let you owe
const tradeTrust = id => {
  const m = mindOf(id).trust,
    D = gearData();
  return D.debt[id] > 0 || ["angry", "cold"].includes(mindMood(id)) || isFrom("thief") ? 0 : m >= 60 ? 9 : m >= 45 ? 5 : 0;
};
// open the screen with a keeper. o.want: a ware (L) or a row's thing that lies on the scale from the start; o.give: a thing of yours
function tradeOpen(id, o = {}) {
  const S = SHOPS[id],
    p = mindBody(id);
  if (!p || TRADE.on) return;
  if (shopBarred(id)) return shopTalk(id);
  shopStop(p);
  if (TALK.on) ((TALK.done = null), talkShut());
  const kept = ((gearData().deals ||= {})[id] ||= { k: 1, used: {} }),
    D = dealNew({
      id,
      trade: S.trade,
      seed: tradeSeed(id + (o.want ? o.want.id || o.want : "")),
      k: kept.k,
      used: { ...kept.used },
      stop: DEAL_STOP,
      pat: Math.max(mindOpen(id) ? 1 : 0, Math.min(6, Math.ceil(mindOf(id).pat / 17))),
    });
  // (you promised: this time you pay what they say)
  if (kept.favour) Object.assign(D, { k: 1, pat: 0, favour: true });
  Object.assign(TRADE, {
    on: D,
    id,
    p,
    z: o.give ? "mine" : "his",
    i: 0,
    press: null,
    his: tradeHis(id),
    mine: tradeMine(id),
    owes: 0,
    after: null,
    sig: "",
    said: "",
    wait: 0,
  });
  if (o.want) tradePut(TRADE.his.find(r => r.L === o.want || r.thing === o.want));
  if (o.give) tradePut(TRADE.mine.find(r => r.thing === o.give && !r.no));
  TRADE.i = Math.max(
    0,
    TRADE[TRADE.z].findIndex(r => r.on),
  );
  // (you stand still and look at them, as in a talk; the words are ours)
  Object.assign(TALK, {
    on: { start: "", nodes: {} },
    person: p,
    done: () => shopGoOn(p),
    node: { say: [""], opts: [] },
    id: "trade",
    page: 0,
    ready: true,
    opts: [],
  });
  if (!TRADE.e) tradeMake();
  hudShow(TRADE.e, true);
  document.documentElement.classList.add("trading");
  if (document.pointerLockElement) document.exitPointerLock();
  const why = shopWhy(id);
  tradeSay(
    [why, D.his.length ? tradePriceWords() : D.mine.length ? tradePayWords() : S.trade.open].filter(Boolean).join(" "),
    D.his.length || D.mine.length ? D.tell : "",
  );
  tradeDraw();
}
// lay a thing on the scale, or take it off again
function tradePut(r) {
  if (!r || r.no) return;
  const D = TRADE.on,
    L = "full" in r ? D.his : D.mine;
  r.on = !r.on;
  if (r.on) L.push(r);
  else L.splice(L.indexOf(r), 1);
  D.stop = D.his.some(h => h.gun) ? 0 : DEAL_STOP; // (the gun of the story has its own ways: content/heist.js)
  if (D.given === "thing" && !D.mine.length) ((D.given = ""), (D.k = Math.max(D.k, D.stop)));
  D.cells = Math.min(D.cells, tradeMost());
  D.owe = Math.min(D.owe, Math.max(0, dealSum(D).gap + D.owe));
}
// the most cells that make sense here: what is missing, or all you have
const tradeMost = () => Math.max(0, Math.min(QUEST.cells || 0, dealSum(TRADE.on).gap + TRADE.on.cells));
function tradeCells(d) {
  TRADE.on.cells = clamp(TRADE.on.cells + d, 0, tradeMost());
  sfx("cell", null, 0.25);
  tradeDraw();
}
const tradeAsk = () => {
  const s = dealSum(TRADE.on);
  return Math.max(0, s.his);
};
const tradeCap = s => s.replace(/^./, c => c.toUpperCase());
const tradePriceWords = () => {
  const D = TRADE.on,
    n = tradeAsk(),
    t = SHOPS[TRADE.id].trade.words[D.tell];
  return D.pat <= 0
    ? `${tradeCap(gearCount(n))}. ${SHOPS[TRADE.id].trade.end}`
    : t[(D.seed + D.n) % t.length].replaceAll("#", tradeCap(gearCount(n)));
};
const tradePayWords = () => SHOPS[TRADE.id].trade.pay.replace("#", gearCount(dealSum(TRADE.on).mine));
// they speak, and their body says how they mean it
function tradeSay(text, tell = "") {
  const p = TRADE.p;
  TRADE.said = text;
  if (typeof voiceSay === "function") voiceSay(text, p.head(), p.voice, p.id);
  p.talk = 0.3 + text.length * 0.052; // (their mouth)
  if (TRADE.e) hudText(TRADE.words, text);
  const act = TRADE_ACTS[tell];
  if (act && !p.arms.some(a => a.holding)) actorRun(p.id, act(p));
}
// how each way of naming a price looks. In the person's own axes (hold: right, up, ahead)
const TRADE_ACTS = {
  proud: p => [["look", tradeSpot], ["set", "leanWant", 0.1], ["hold", 1, [-0.12, 0.02, 0.34], [0.2, -0.1, 1], [0, -1, 0], 0.6, 0.25], ["wait", 0.7], ["hold", 1, [0.02, 0.02, 0.34], [0.2, -0.1, 1], [0, -1, 0], 0.6, 0.25], ["wait", 0.6], ["look", "you"], ["set", "tiltWant", 0.09], ["wait", 1.6], ["rest", 1, 0.7], ["set", "tiltWant", 0], ["set", "leanWant", 0]],
  shaky: p => [["look", () => vec.add(p.head(), [0.7, -0.75, 0.5])], ["set", "twistWant", 0.12], ["wait", 1.7], ["look", "you"], ["wait", 0.5], ["look", () => vec.add(p.head(), [0.7, -0.75, 0.5])], ["wait", 1.4], ["set", "twistWant", 0], ["look", "you"]],
  guess: p => [["look", () => vec.add(p.head(), [0.25, 0.6, 0.6])], ["hold", 1, [-0.06, 0.3, 0.2], [0.35, 0.9, 0.1], [0, -0.1, -1], 0.6, 0.6], ["wait", 1.8], ["look", "you"], ["wait", 0.9], ["rest", 1, 0.7]],
  hurry: p => [["look", () => (p.id === "tamo" ? [11.1, 1.5, -6.2] : [48.9, 8.2, 18])], ["set", "leanWant", -0.06], ["hold", 1, [-0.24, -0.02, 0.3], [0.1, -0.2, 1], [0, -1, 0], 0.4, 0.2], ["wait", 0.35], ["hold", 1, [-0.24, 0.04, 0.3], [0.1, 0, 1], [0, -1, 0], 0.16, 0.2], ["hold", 1, [-0.24, -0.02, 0.3], [0.1, -0.2, 1], [0, -1, 0], 0.16, 0.2], ["hold", 1, [-0.24, 0.04, 0.3], [0.1, 0, 1], [0, -1, 0], 0.16, 0.2], ["hold", 1, [-0.24, -0.02, 0.3], [0.1, -0.2, 1], [0, -1, 0], 0.16, 0.2], ["look", "you"], ["wait", 0.9], ["rest", 1, 0.7], ["set", "leanWant", 0]],
  talky: () => [["look", "you"], ["set", "leanWant", 0.12], ["hold", 1, [-0.3, 0.12, 0.3], [0.1, 0.3, 1], [0, 1, 0], 0.4, 0.15], ["hold", 0, [0.3, 0.1, 0.3], [-0.1, 0.3, 1], [0, 1, 0], 0.4, 0.15], ["wait", 0.5], ["hold", 1, [-0.36, 0.05, 0.3], [0, 0.1, 1], [0, 1, 0], 0.3, 0.15], ["wait", 0.7], ["nod"], ["wait", 0.7], ["rest", 1, 0.6], ["rest", 0, 0.6], ["set", "leanWant", 0]],
  yes: () => [["look", "you"], ["nod"], ["set", "leanWant", 0.06], ["wait", 1], ["set", "leanWant", 0]],
  no: () => [["look", "you"], ["set", "leanWant", -0.14], ["set", "tiltWant", -0.08], ["wait", 1.4], ["set", "tiltWant", 0], ["set", "leanWant", 0]],
}; // prettier-ignore
const tradeSpot = () => SHOPS[TRADE.id || "tamo"].yours;
// you do one of the moves
function tradeMove(m) {
  const D = TRADE.on,
    T = SHOPS[TRADE.id].trade;
  if (m === "know") return ((TRADE.press = { on: {} }), (TRADE.z = "moves"), (TRADE.i = 0), tradeDraw());
  if (!D.his.length && !D.mine.length) return void (tradeSay(T.first), tradeDraw());
  if (D.pat <= 0) return void (tradeSay(T.end, "no"), tradeDraw());
  const was = dealSum(D),
    r = dealMove(D, m),
    now = dealSum(D),
    down = was.gap - now.gap;
  mindFeel(TRADE.id, r.ok ? { trust: 1 } : { anger: 2 });
  sfx(r.ok ? "cell" : "switch", null, 0.3);
  D.cells = Math.min(D.cells, tradeMost());
  if (r.gone) {
    tradeSay(T.go, "no");
    TRADE.wait = 1.6;
    TRADE.leave = true;
  } else {
    const say = (r.ok ? T.yes : T.no)[m in MOVES ? m : "own"];
    if (r.ok && dealAtStop(D) && D.pat > 0 && tradeAsks().length) return (tradeSay(`${say} ${T.asks.more}`, "yes"), tradeDraw());
    TRADE.fell = r.ok ? Math.max(0, down) : 0;
    tradeSay(
      `${say} ${r.ok && !down && D.his.length ? "" : D.his.length ? tradePriceWords() : tradePayWords()}`.trim(),
      D.pat > 0 ? D.tell : r.ok ? "yes" : "no",
    );
  }
  tradeDraw();
}
// you lay it down: is it enough?
function tradeOffer() {
  const D = TRADE.on,
    T = SHOPS[TRADE.id].trade;
  if (!D.his.length && !D.mine.length) return void (tradeSay(T.first), tradeDraw());
  const r = dealOffer(D);
  if (r.deal) return tradeDone(r);
  mindFeel(TRADE.id, r.how === "low" ? { anger: 7, trust: -2 } : { anger: 1 });
  tradeSay(`${T[r.how]} ${r.how === "last" ? "" : tradePriceWords()}`.trim(), r.how === "near" ? D.tell : "no");
  tradeDraw();
}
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
  G.deals[id] = { k: 1 - (1 - D.k) * 0.4, used: {}, favour: D.given === "favour" }; // (they remember that you can do it)
  if (D.given === "name") factSet(shopFact(id, "name"));
  TRADE.last = { id, his: his.map(h => h.thing), mine: mine.map(m => m.thing), cells, owe, back, k: D.k };
  tradeSay(won ? S.trade.won : S.trade.done, "yes");
  TRADE.after = () => (cells ? shopPay(id, cells, give) : (give(), worldAfter(0.6, () => shopGoOn(p))));
  TRADE.wait = 1.5;
  tradeDraw();
}
function tradeShut(quiet) {
  const D = TRADE.on;
  if (!D) return;
  const id = TRADE.id,
    after = TRADE.after;
  if (!after) gearData().deals[id] = { k: D.k, used: D.used };
  mindOf(id).pat = Math.min(mindOf(id).pat, D.pat * 17);
  Object.assign(TRADE, { on: null, after: null, leave: false, wait: 0, press: null });
  hudShow(TRADE.e, false);
  uiHook("tradeOff");
  document.documentElement.classList.remove("trading");
  if (after) TALK.done = null;
  talkShut();
  if (after) after();
  if (!quiet && PLAYWITH.now === "keys" && cv.requestPointerLock && PLAYING) {
    PLAYWITH.lockAt = performance.now();
    const p = cv.requestPointerLock();
    if (p && p.catch) p.catch(() => {});
  }
}
// ---- what stands on the screen ----
function tradeMake() {
  const P = uiPanel("trade");
  TRADE.e = P.e;
  hudText(
    P.e,
    `<header><b class="who"></b><div class="patience"><small>Patience</small><div class="meter pat"></div></div><p class="words"></p></header>
    <div class="side his"><h2></h2><div class="tiles"></div></div>
    <div class="mid"><div class="beam"><i></i><div class="pan l"></div><div class="pan r"></div></div><div class="sum"></div>
      <div class="cells"><button data-c="-1">−</button><span></span><button data-c="1">+</button></div><button class="lay" data-lay="1"></button></div>
    <div class="side mine"><h2></h2><div class="tiles"></div></div>
    <p class="about"></p><div class="moves"></div><button class="leave" data-out="1"></button>`,
  );
  const q = s => P.e.querySelector(s);
  TRADE.words = q(".words");
  TRADE.q = q;
  P.e.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || TRADE.wait > 0 || !TRADE.on) return;
    const d = b.dataset;
    if (d.c) tradeCells(+d.c);
    else if (d.lay) tradeOffer();
    else if (d.out) tradeShut();
    else if (d.z) ((TRADE.z = d.z), (TRADE.i = +d.i), tradePress());
  });
  P.e.addEventListener("pointermove", e => {
    const b = e.target.closest("button[data-z]");
    if (!b || e.pointerType === "touch" || (b.dataset.z === TRADE.z && +b.dataset.i === TRADE.i)) return;
    ((TRADE.z = b.dataset.z), (TRADE.i = +b.dataset.i), tradeMark());
  });
}
// the rows of the bottom strip: the moves, or what you know
function tradeStrip() {
  const D = TRADE.on,
    K = TRADE_KNOW[TRADE.id],
    pieces = K ? K.pieces() : [];
  if (TRADE.press) {
    const any = Object.values(TRADE.press.on).some(Boolean);
    return [
      ...pieces.map(q => ({
        name: q.name,
        about: q.say,
        on: TRADE.press.on[q.id],
        go: () => (TRADE.press.on[q.id] = !TRADE.press.on[q.id]),
      })),
      { name: "Say it quietly", about: "Close to the hatch. Only the two of you.", off: !any, go: () => any && tradeTell(false) },
      { name: "Say it out loud", about: "So the plaza hears it.", off: !any, go: () => any && tradeTell(true) },
      { name: "Keep it to yourself", about: "You go back to the price.", go: () => (TRADE.press = null) },
    ];
  }
  // (first a thing, then the talking)
  if (!D.his.length && !D.mine.length) return [];
  const aside = tradeAsideRow(), small = dealSmall(D); // prettier-ignore
  return [
    ...(aside
      ? [
          {
            name: "Put it aside for me",
            tag: aside.paid ? `${aside.paid} paid` : "",
            about:
              D.cells < ASIDE_LEAST
                ? `Lay down ${uiCells(ASIDE_LEAST)} or more. They keep it for you, and it comes off the price.`
                : `They keep it for you. The ${uiCells(D.cells)} come off the price.`,
            off: D.cells < ASIDE_LEAST || D.cells >= aside.full,
            go: tradeAside,
          },
        ]
      : []),
    ...(small || D.favour
      ? []
      : dealAtStop(D) && D.pat > 0
        ? tradeAsks()
        : tradeMoves().map(m => ({
            name: (MOVES[m] || MOVES_OWN[m]).name,
            tag:
              (MOVES_OWN[m] || {}).tag ||
              (skill("face") && D.pat > 0 && TELLS[D.tell] === m && (D.his.length || D.mine.length) ? "In their face" : ""),
            about: TRADE_ABOUT[m] || "You know this trade. It works once.",
            off: D.pat <= 0 || D.used[m] > 1,
            old: D.used[m],
            go: () => tradeMove(m),
          }))),
    ...(pieces.length
      ? [
          {
            name: "What you know",
            tag: String(pieces.length),
            about: "Lay down what people told you about them. Think about how much you have.",
            go: () => tradeMove("know"),
          },
        ]
      : []),
  ];
}
// the last bit of the price: what they want for it. Each is something, and none is always the best
function tradeAsks() {
  const D = TRADE.on, S = SHOPS[TRADE.id], less = dealSum(D).gap - dealSum({ ...D, k: 0 }).gap, off = `${uiCells(less)} less`; // prettier-ignore
  if (less <= 0) return []; // (too little left in it to ask anything for)
  const give = how => () => ((D.given = how), (D.k = 0), tradeSay(S.trade.asks[how] + (D.his.length ? " " + tradePriceWords() : ""), "yes"), sfx("cell", null, 0.4));
  return [
    { name: "Something of yours with it", tag: off, about: D.mine.length ? "They like to have a thing in their hand, not only cells." : "Put a thing of yours on the scale first.", off: !D.mine.length, go: give("thing") },
    { name: "Owe them a favour", tag: off, about: "Next time you pay what they say, and you don't argue.", go: give("favour") },
    ...(fact(shopFact(TRADE.id, "name")) ? [] : [{ name: "Let them use your name", tag: off, about: `Everybody hears that you buy here. ${S.trade.rival} will charge you for it.`, go: give("name") }]),
  ];
} // prettier-ignore
// ---- a thing they keep for you: some cells now, and it waits ----
const ASIDE_LEAST = 5;
const tradeAsideRow = () => (D => (D.his.length === 1 && !D.mine.length && D.his[0].aside ? D.his[0] : null))(TRADE.on);
function tradeAside() {
  const D = TRADE.on, r = tradeAsideRow(), id = TRADE.id, n = D.cells; // prettier-ignore
  if (!r || n < ASIDE_LEAST || n >= r.full) return;
  factAdd(shopFact(id, "aside"), n);
  tradeSay(SHOPS[id].trade.asks.aside, "yes");
  TRADE.after = () => shopPay(id, n, () => {});
  TRADE.wait = 1.6;
  tradeDraw();
}
const TRADE_ABOUT = {
  praise: "For somebody who is proud of the thing.",
  fault: "For somebody who knows it is not whole.",
  other: "For somebody who made the price up just now.",
  quiet: "For somebody who can't stand a silence.",
  leave: "For somebody who needs it sold today. Else they let you go.",
};
function tradeTell(loud) {
  const ids = Object.keys(TRADE.press.on).filter(k => TRADE.press.on[k]),
    r = TRADE_KNOW[TRADE.id].press(TRADE.on, ids, loud);
  TRADE.press = null;
  tradeSay(r.say, r.ok ? "shaky" : "no");
  if (r.shut) ((TRADE.leave = true), (TRADE.wait = 2.4));
}
const tradeTile = (r, z, i) =>
  `<button data-z="${z}" data-i="${i}" class="${r.on ? "laid" : ""}${r.no ? " off" : ""}"><canvas width="72" height="72"></canvas><span>${r.name}${r.n > 1 ? `<i class="x">${r.n}</i>` : ""}</span><em>${r.no ? "" : dealOne(TRADE.on, r)}</em></button>`;
function tradeDraw() {
  const D = TRADE.on;
  if (!D) return;
  const q = TRADE.q,
    S = SHOPS[TRADE.id],
    s = dealSum(D),
    keys = PLAYWITH.now === "keys",
    pad = PLAYWITH.now === "pad",
    key = (k, p) => (keys ? `<b>${k}</b>` : pad ? `<b>${padName(p)}</b>` : "");
  hudText(q(".who"), S.name);
  uiMeterSet(q(".pat"), D.pat, 6);
  hudText(TRADE.words, TRADE.said);
  hudText(q(".his h2"), "On the shelf");
  hudText(q(".mine h2"), "What you have");
  // (the tiles are made again only when what is in them changes: their pictures stay)
  const sig = JSON.stringify([
    TRADE.his.map(r => [r.thing, r.on, dealOne(D, r)]),
    TRADE.mine.map(r => [r.thing, r.on, dealOne(D, r), r.no]),
  ]);
  if (sig !== TRADE.sig) {
    TRADE.sig = sig;
    for (const z of ["his", "mine"]) {
      const box = q(`.${z} .tiles`);
      hudText(
        box,
        TRADE[z].length
          ? TRADE[z].map((r, i) => tradeTile(r, z, i)).join("")
          : `<p class="none">${z === "his" ? "The shelf is bare." : "Nothing they would look at."}</p>`,
      );
      [...box.querySelectorAll("canvas")].forEach(
        (c, i) => (
          (TRADE[z][i].c = c),
          (TRADE[z][i].model ||= uiModel(THINGS[TRADE[z][i].thing].make)),
          uiTurn(c, TRADE[z][i].model, 0.6)
        ),
      );
    }
    for (const [pan, L] of [
      [".l", D.his],
      [".r", D.mine],
    ]) {
      hudText(
        q(pan),
        L.slice(0, 5)
          .map(() => `<canvas width="72" height="72"></canvas>`)
          .join("") + (pan === ".r" ? `<div class="stack"></div>` : ""),
      );
      [...q(pan).querySelectorAll("canvas")].forEach((c, i) => ((L[i].d = c), uiTurn(c, L[i].model, 0.6)));
    }
  }
  hudText(q(".stack"), "<i></i>".repeat(Math.min(24, D.cells)) + (D.owe ? `<u>owed ${D.owe}</u>` : ""));
  const all = D.cells + s.mine + D.owe,
    tilt = s.his || all ? clamp((all - s.his) / Math.max(4, s.his, all), -1, 1) : 0;
  q(".beam").style.setProperty("--tilt", (tilt * -7).toFixed(2) + "deg");
  q(".beam").style.setProperty("--drop", (tilt * 100).toFixed(1));
  hudText(
    q(".sum"),
    s.gap > 0
      ? `<b>${s.his}</b> asked · <b>${all}</b> laid down`
      : s.gap < 0
        ? `They pay you <b>${-s.gap}</b>`
        : s.his
          ? `<b>${s.his}</b> for <b>${all}</b>: even`
          : "Nothing on the scale",
  );
  hudText(q(".cells span"), `<b>${D.cells}</b> of ${uiCells(QUEST.cells || 0)}`);
  q(".cells").classList.toggle("on", TRADE.z === "cells");
  hudText(q(".lay"), `${key("F", "X")}${s.gap <= 0 && (D.his.length || D.mine.length) ? "Shake on it" : "Offer this"}`);
  q(".lay").classList.toggle("even", s.gap <= 0 && D.his.length + D.mine.length > 0);
  hudText(q(".leave"), `${key("Esc", "B")}Leave`);
  TRADE.strip = tradeStrip();
  if (TRADE.z === "moves" && !TRADE.strip.length) ((TRADE.z = "his"), (TRADE.i = 0));
  const talks = TRADE.strip.length > 0 && !dealSmall(D);
  q(".patience").style.visibility = talks ? "" : "hidden";
  hudText(
    q(".moves"),
    TRADE.strip
      .map(
        (r, i) =>
          `<button data-z="moves" data-i="${i}" class="${r.on ? "laid" : ""}${r.off ? " off" : ""}${r.old ? " old" : ""}">${keys && i < 9 ? `<b>${i + 1}</b>` : ""}${r.name}${r.tag ? `<em class="tag">${r.tag}</em>` : ""}</button>`,
      )
      .join(""),
  );
  q(".moves").classList.toggle("press", !!TRADE.press);
  // on credit: a last row of yours
  const owe = tradeTrust(TRADE.id);
  TRADE.credit = s.gap > 0 && s.gap <= owe && D.pat > 0 ? s.gap : 0;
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
  TRADE.q(".cells").classList.toggle("on", TRADE.z === "cells");
  const r = L[TRADE.i],
    T = r && r.thing && THINGS[r.thing];
  hudText(
    TRADE.q(".about"),
    !r
      ? ""
      : TRADE.z === "cells"
        ? TRADE.credit
          ? `Up and down: how many. Press: owe them the last ${TRADE.credit}.`
          : "Up and down: how many cells you lay down. Press: as many as it takes."
        : T
          ? `<b>${r.name}</b> ${r.no ? r.no + "." : uiVal(r.say) || T.say}${r.hot && !r.no ? ` <em class="tag">Stolen</em>` : ""}${r.note ? ` <em class="tag">${r.note}</em>` : ""}`
          : r.about,
  );
  uiHook("trade", TRADE);
}
const tradeZone = () => (TRADE.z === "moves" ? TRADE.strip || [] : TRADE.z === "cells" ? [1] : TRADE[TRADE.z]);
// press what is chosen
function tradePress() {
  if (TRADE.wait > 0) return;
  const D = TRADE.on,
    r = tradeZone()[TRADE.i];
  if (TRADE.z === "cells") {
    const most = tradeMost();
    if (D.cells < most) D.cells = most;
    else if (TRADE.credit) D.owe += TRADE.credit;
    else ((D.cells = 0), (D.owe = 0));
    sfx("cell", null, 0.4);
  } else if (TRADE.z === "moves") {
    if (r) (r.go(), TRADE.press || (TRADE.z = "moves"));
  } else if (r && r.no) tradeSay(SHOPS[TRADE.id][r.hot && !SHOPS[TRADE.id].hot ? "mark" : "no"] || SHOPS[TRADE.id].no, "no");
  else if (r) {
    tradePut(r);
    sfx("pickup", null, 0.35);
    if (D.his.length + D.mine.length) tradeSay(D.his.length ? tradePriceWords() : tradePayWords(), r.on ? D.tell : "");
  }
  tradeDraw();
}
// arrows, WASD, the cross: through the tiles, over to the other side, down to the moves
function tradeGo(dx, dy) {
  const wide = z => {
      const b = TRADE.q(`.${z} .tiles`),
        f = b && b.firstElementChild;
      return f && f.offsetWidth ? Math.max(1, Math.floor((b.clientWidth + 8) / (f.offsetWidth + 8))) : 1;
    },
    z = TRADE.z,
    n = tradeZone().length,
    to = (a, i = 0) => ((TRADE.z = a), (TRADE.i = i));
  if (z === "moves") {
    if (dx) TRADE.i = (TRADE.i + dx + n) % Math.max(1, n);
    else if (dy < 0) to("cells");
  } else if (z === "cells") {
    if (dy) {
      if (dy > 0 && !TRADE.on.cells && TRADE.strip.length) to("moves");
      else return tradeCells(-dy);
    } else to(dx < 0 ? "his" : "mine", dx < 0 ? 0 : 0);
  } else {
    const w = wide(z),
      c = TRADE.i % w;
    if (dx) {
      const i = TRADE.i + dx;
      if (z === "his" && (c + dx >= w || i >= n)) to("cells");
      else if (z === "mine" && c + dx < 0) to("cells");
      else TRADE.i = clamp(i, 0, n - 1);
    } else if (dy) {
      const i = TRADE.i + dy * w;
      if (i >= n || !n) TRADE.strip.length && to("moves");
      else if (i >= 0) TRADE.i = i;
    }
  }
  sfx("switch", null, 0.12);
  tradeMark();
}
function tradeKey(c) {
  const go = {
    ArrowLeft: [-1, 0],
    KeyA: [-1, 0],
    ArrowRight: [1, 0],
    KeyD: [1, 0],
    ArrowUp: [0, -1],
    KeyW: [0, -1],
    ArrowDown: [0, 1],
    KeyS: [0, 1],
  }[c];
  if (TRADE.wait > 0) return void (["Enter", "Space", "KeyE", "Escape"].includes(c) && (TRADE.wait = 0.01));
  if (go) tradeGo(...go);
  else if (c === "Escape" || c === "Tab") TRADE.press ? ((TRADE.press = null), tradeDraw()) : tradeShut();
  else if (c === "KeyE" || c === "Enter" || c === "Space") tradePress();
  else if (c === "KeyF") tradeOffer();
  else if (c === "Minus" || c === "KeyQ") tradeCells(-1);
  else if (c === "Equal" || c === "KeyR") tradeCells(1);
  else if (/^Digit[1-9]$/.test(c) && TRADE.strip[+c[5] - 1]) ((TRADE.z = "moves"), (TRADE.i = +c[5] - 1), tradePress());
}
// a pad: cross and A, X offers, B leaves, the shoulders count cells
function tradePad(hit) {
  if (hit(14)) tradeKey("ArrowLeft");
  if (hit(15)) tradeKey("ArrowRight");
  if (hit(12)) tradeKey("ArrowUp");
  if (hit(13)) tradeKey("ArrowDown");
  if (hit(0)) tradeKey("KeyE");
  if (hit(2)) tradeKey("KeyF");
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
    if (!e.repeat || /Arrow|Minus|Equal|KeyQ|KeyR/.test(e.code)) tradeKey(e.code);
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
    cam.yaw += turnTo(cam.yaw, Math.atan2(z, x)) * k;
    cam.pitch = lerp(cam.pitch, up, k);
    cam.roll = 0;
  };
  sceneTick = dt => {
    tick0(dt);
    if (!TRADE.on) return;
    if (TRADE.wait > 0 && (TRADE.wait -= dt) <= 0) return tradeShut();
    // the things turn: the chosen one and those on the scale all the time, the others one by one
    if ((TRADE.t = (TRADE.t || 0) + dt) < 0.045) return;
    TRADE.spin += TRADE.t;
    TRADE.t = 0;
    const a = 0.6 + TRADE.spin * 0.55,
      all = [...TRADE.his, ...TRADE.mine];
    for (const r of [...TRADE.on.his, ...TRADE.on.mine]) if (r.d && r.d.isConnected) uiTurn(r.d, r.model, a);
    for (let i = 0; i < 2 && all.length; i++) {
      const r = all[(TRADE.next = ((TRADE.next || 0) + 1) % all.length)];
      if (r.c && r.c.isConnected) uiTurn(r.c, r.model, a);
    }
    const r = tradeZone()[TRADE.i];
    if (r && r.c && r.c.isConnected) uiTurn(r.c, r.model, a * 2);
  };
  const off = () => TRADE.on && ((TRADE.after = null), tradeShut(true));
  playStop = m => (off(), stop0(m));
  playPart = id => (off(), part0(id));
  playFresh = () => (off(), fresh0());
});

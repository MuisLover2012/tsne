// ===== poker: the rules of Texas hold'em, no drawing at all (tools/cards-test.js plays thousands of hands with it). The table: 25b-table.js =====
// A deck of 52: four suits (s: 0 spades, 1 hearts, 2 diamonds, 3 clubs), r: 2 to 10, 11 jack, 12 queen, 13 king, 14 ace (also below the 2 in a
// straight). Two cards each, five open for all, the best five of those seven win. The button goes round; the two after it put in blinds.

const CARD_HANDS = [
  "High card",
  "Pair",
  "Two pair",
  "Three of a kind",
  "Straight",
  "Flush",
  "Full house",
  "Four of a kind",
  "Straight flush",
];
const CARD_SUITS = ["spades", "hearts", "diamonds", "clubs"],
  CARD_TALL = { 11: "jack", 12: "queen", 13: "king", 14: "ace" };
// the letter or number on a card, and its name in words (n: more than one of them)
const cardFace = r => (r < 11 ? String(r) : "JQKA"[r - 11]);
const cardWord = (r, n) => (CARD_TALL[r] || r) + (n ? "s" : "");
const cardSay = c => `${cardWord(c.r)} of ${CARD_SUITS[c.s]}`;
function cardsShuffled(rnd = Math.random) {
  const d = [];
  for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) d.push({ r, s });
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1)),
      c = d[i];
    d[i] = d[j];
    d[j] = c;
  }
  return d;
}
const HAND_N = new Int8Array(16),
  HAND_S = new Int8Array(4),
  HAND_TOP = new Int8Array(5);
// the highest card of five in a row among the bits of `has`, or 0 (an ace counts below the 2 as well)
function cardsRun(has) {
  if (has & (1 << 14)) has |= 2;
  for (let r = 14; r >= 5; r--) if (((has >> (r - 4)) & 31) === 31) return r;
  return 0;
}
// what up to seven cards are worth: a number, the higher wins. First its kind (into CARD_HANDS), then the five that count
function cardsValue(list) {
  const n = HAND_N.fill(0),
    suits = HAND_S.fill(0),
    top = HAND_TOP.fill(0);
  let has = 0,
    flush = -1,
    ofSuit = 0,
    cat = 0,
    k = 0;
  for (let i = 0; i < list.length; i++) {
    n[list[i].r]++;
    has |= 1 << list[i].r;
    if (++suits[list[i].s] === 5) flush = list[i].s;
  }
  if (flush >= 0) for (let i = 0; i < list.length; i++) if (list[i].s === flush) ofSuit |= 1 << list[i].r;
  let a = 0,
    b = 0; // the biggest group and the next one
  for (let r = 14; r >= 2; r--)
    if (n[r] > n[a]) ((b = a), (a = r));
    else if (n[r] > n[b]) b = r;
  const straight = cardsRun(has),
    sf = flush >= 0 ? cardsRun(ofSuit) : 0;
  if (sf) ((cat = 8), (top[k++] = sf));
  else if (n[a] === 4) ((cat = 7), (top[k++] = a));
  else if (n[a] === 3 && n[b] >= 2) ((cat = 6), (top[k++] = a), (top[k++] = b));
  else if (flush >= 0) for (let r = ((cat = 5), 14); r >= 2 && k < 5; r--) ofSuit & (1 << r) && (top[k++] = r);
  else if (straight) ((cat = 4), (top[k++] = straight));
  else if (n[a] === 3) ((cat = 3), (top[k++] = a));
  else if (n[a] === 2 && n[b] === 2) ((cat = 2), (top[k++] = a), (top[k++] = b));
  else if (n[a] === 2) ((cat = 1), (top[k++] = a));
  // the cards beside it, highest first, until there are five
  const beside = [5, 3, 1, 2, 0, 0, 0, 1, 0][cat],
    own = k;
  if (beside)
    for (let r = 14; r >= 2 && k < own + beside; r--)
      if (n[r] && !(cat && (r === top[0] || (cat === 2 && r === top[1])))) top[k++] = r;
  let v = cat;
  for (let i = 0; i < 5; i++) v = v * 15 + top[i];
  return v;
}
const cardsKind = v => Math.floor(v / 15 ** 5);
const cardsTop = (v, i) => Math.floor(v / 15 ** (4 - i)) % 15;
// that hand in words
function cardsWords(v) {
  const a = cardsTop(v, 0),
    b = cardsTop(v, 1),
    A = cardWord(a),
    AA = cardWord(a, 2);
  return [
    `${A} high`,
    `a pair of ${AA}`,
    `two pair, ${AA} and ${cardWord(b, 2)}`,
    `three ${AA}`,
    `a straight, up to the ${A}`,
    `a flush, ${A} high`,
    `a full house, ${AA} and ${cardWord(b, 2)}`,
    `four ${AA}`,
    a === 14 ? "a royal flush" : `a straight flush, up to the ${A}`,
  ][cardsKind(v)];
}
// which of the cards make that hand (not the ones beside it)
function cardsMaking(list, v) {
  const cat = cardsKind(v),
    a = cardsTop(v, 0),
    b = cardsTop(v, 1);
  if (cat === 0) return list.filter(c => c.r === a).slice(0, 1);
  if (cat === 6) return [...list.filter(c => c.r === a), ...list.filter(c => c.r === b).slice(0, 2)];
  if (cat === 2) return list.filter(c => c.r === a || c.r === b);
  if (cat < 4 || cat === 7) return list.filter(c => c.r === a);
  const s = [0, 1, 2, 3].find(q => list.filter(c => c.s === q).length >= 5);
  if (cat === 5) return list.filter(c => c.s === s).sort((x, y) => y.r - x.r).slice(0, 5); // prettier-ignore
  const low = r => (r === 14 && a === 5 ? 1 : r),
    run = list.filter(c => low(c.r) <= a && low(c.r) > a - 5 && (cat === 4 || c.s === s));
  return run.filter((c, i) => run.findIndex(q => q.r === c.r) === i);
}

// ---------- a game ----------
// seats [{ id, stack, ... }] in the order they act (clockwise). All that happens is told in G.events, in order:
// { k: "blind", "deal", "check", "call", "raise", "fold", "back" (what nobody matched), "sweep" (bets to the middle), "board", "show", "win", "over" }
function pokerGame(seats, sb = 1, bb = 2, rnd = Math.random) {
  return { seats: seats.map(s => ({ hole: [], bet: 0, put: 0, saw: -1, folded: true, out: false, ...s })), sb, bb, rnd, button: -1, board: [], burnt: [], deck: [], pot: 0, bet: 0, min: bb, raises: 0, need: [], turn: -1, last: -1, open: false, over: true, stash: null, events: [] }; // prettier-ignore
}
const pokerLive = G => G.seats.filter(p => !p.folded);
// the seats from the one after `i` round to `i` itself, those that pass `f`
const pokerRing = (G, i, f) => G.seats.map((_, k) => (i + 1 + k) % G.seats.length).filter(k => f(G.seats[k]));
function pokerPay(p, n) {
  n = Math.min(n, p.stack);
  p.stack -= n;
  p.bet += n;
  p.put += n;
  return n;
}
// a new hand: the button goes on by one, the two after it put in the blinds (with two players the button has the small one), two cards each
function pokerDeal(G) {
  Object.assign(G, { board: [], burnt: [], deck: cardsShuffled(G.rnd), pot: 0, open: false, over: false, stash: null, last: -1 });
  for (const p of G.seats) Object.assign(p, { hole: [], bet: 0, put: 0, saw: -1, out: p.stack <= 0, folded: p.stack <= 0 });
  G.button = pokerRing(G, G.button, p => !p.out)[0];
  const ring = pokerRing(G, G.button, p => !p.out),
    [a, b] = ring.length === 2 ? [ring[1], ring[0]] : ring;
  G.blinds = [a, b];
  G.events.push({ k: "blind", who: G.seats[a].id, n: pokerPay(G.seats[a], G.sb), big: false });
  G.events.push({ k: "blind", who: G.seats[b].id, n: pokerPay(G.seats[b], G.bb), big: true });
  for (let i = 0; i < 2; i++) for (const k of ring) G.seats[k].hole.push(G.deck.pop());
  G.events.push({ k: "deal", order: ring.map(k => G.seats[k].id) });
  // the first word is to the one after the big blind; the big blind speaks last
  Object.assign(G, { bet: G.bb, min: G.bb, raises: 0, need: pokerRing(G, b, p => !p.folded && p.stack > 0) });
  if (G.need.length === 1 && G.seats[G.need[0]].bet >= Math.max(...G.seats.map(p => p.bet))) G.need = []; // (all the others are all in for no more)
  pokerNext(G);
}
// a cheat's card: the highest one left goes out of the deck before anybody sees it (G.stash)
function pokerStash(G) {
  let b = 0;
  for (let i = 1; i < G.deck.length; i++) if (G.deck[i].r > G.deck[b].r) b = i;
  G.stash = G.deck.splice(b, 1)[0];
}
// which of seat p's two cards that one would be better than, with the board as it is (-1: neither)
function pokerSwaps(G, p) {
  const worth = j => cardsValue([G.stash, p.hole[1 - j], ...G.board]),
    j = worth(0) >= worth(1) ? 0 : 1;
  return worth(j) > cardsValue([...p.hole, ...G.board]) ? j : -1;
}
// ... and it comes into his hand for the other. Gives which of the two went
function pokerSwap(G, p) {
  const j = pokerSwaps(G, p),
    c = p.hole[j];
  if (j < 0) return j;
  p.hole[j] = G.stash;
  G.stash = c;
  return j;
}
// the bets go to the middle; what nobody matched goes back first
function pokerSweep(G) {
  const by = [...G.seats].sort((a, b) => b.bet - a.bet),
    extra = by[0].bet - by[1].bet;
  if (extra > 0 && !by[0].folded) {
    by[0].stack += extra;
    by[0].bet -= extra;
    by[0].put -= extra;
    G.events.push({ k: "back", who: by[0].id, n: extra });
  }
  let n = 0;
  for (const p of G.seats) ((n += p.bet), (p.bet = 0));
  G.pot += n;
  if (n) G.events.push({ k: "sweep", n });
}
// a round of betting after open cards: the first word is to the first one after the button
function pokerRound(G) {
  const able = pokerRing(G, G.button, p => !p.folded && p.stack > 0);
  for (const p of G.seats) p.saw = -1;
  Object.assign(G, { bet: 0, min: G.bb, raises: 0, last: -1, need: able.length > 1 ? able : [] });
  pokerNext(G);
}
// the next to speak, or the next open cards, or the end
function pokerNext(G) {
  const live = pokerLive(G);
  if (live.length === 1) return (pokerSweep(G), pokerEnd(G));
  if (G.need.length) return void (G.turn = G.need.shift());
  G.turn = -1;
  pokerSweep(G);
  // nobody can bet any more: the cards go open before the rest of the board comes. Who bet last shows first
  if (!G.open && (G.board.length === 5 || live.filter(p => p.stack > 0).length < 2)) {
    G.open = true;
    const from = G.last >= 0 ? G.last - 1 : G.button;
    for (const i of pokerRing(G, from, p => !p.folded)) G.events.push({ k: "show", who: G.seats[i].id });
  }
  if (G.board.length === 5) return pokerEnd(G);
  G.burnt.push(G.deck.pop());
  const cards = [];
  for (let i = G.board.length ? 1 : 3; i--; ) cards.push(G.deck.pop());
  G.board.push(...cards);
  G.events.push({ k: "board", cards });
  pokerRound(G);
}
// what the one whose turn it is may do: due (to stay in), the least and the most a bet can go to (0: no raise). A raise that was too small
// to be a real one (somebody all in) does not let those who had spoken raise again
function pokerMay(G) {
  const p = G.seats[G.turn],
    due = Math.min(G.bet - p.bet, p.stack),
    most = p.bet + p.stack,
    shut = p.saw >= 0 && G.bet - p.saw < G.min,
    alone = !G.seats.some(q => q !== p && !q.folded && q.stack > 0), // (all the others are all in: there is nobody to raise)
    can = most > G.bet && !shut && !alone;
  return { due, least: can ? Math.min(most, G.bet + G.min) : 0, most: can ? most : 0, all: due >= p.stack };
}
// they do it: { act: "check" | "call" | "raise" | "fold", to }
function pokerAct(G, d) {
  const p = G.seats[G.turn],
    may = pokerMay(G),
    to = d.act === "raise" && may.most ? Math.max(may.least, Math.min(may.most, Math.round(d.to))) : 0;
  if (d.act === "fold") ((p.folded = true), G.events.push({ k: "fold", who: p.id }));
  else if (to) {
    const first = !G.bet,
      n = pokerPay(p, to - p.bet);
    G.min = Math.max(G.min, to - G.bet);
    G.bet = to;
    G.raises++;
    G.last = G.turn;
    // everybody after them has to answer it
    G.need = pokerRing(G, G.turn, q => q !== p && !q.folded && q.stack > 0);
    G.events.push({ k: "raise", who: p.id, n, to, first, all: !p.stack });
  } else if (may.due) G.events.push({ k: "call", who: p.id, n: pokerPay(p, may.due), all: !p.stack });
  else G.events.push({ k: "check", who: p.id });
  p.saw = G.bet;
  pokerNext(G);
}
// the pots: who can win what. All in for less wins only as much from each: [{ n, who: [seats] }]
function pokerPots(seats) {
  const pots = [],
    levels = [...new Set(seats.filter(p => !p.folded).map(p => p.put))].sort((a, b) => a - b);
  let low = 0;
  levels.forEach((lv, i) => {
    const cap = i === levels.length - 1 ? Infinity : lv, // (what folded hands paid above the last level belongs to it too)
      n = seats.reduce((s, p) => s + Math.max(0, Math.min(p.put, cap) - low), 0);
    if (n) pots.push({ n, who: seats.filter(p => !p.folded && p.put >= lv) });
    low = lv;
  });
  return pots;
}
// the hand is over: the best hand of each pot takes it. An odd chip goes to the first after the button
function pokerEnd(G) {
  const shown = pokerLive(G).length > 1,
    ring = pokerRing(G, Math.max(0, G.button), () => true),
    pots = pokerPots(G.seats);
  pots.forEach((pot, j) => {
    const val = p => (shown ? cardsValue([...p.hole, ...G.board]) : 1),
      best = Math.max(...pot.who.map(val)),
      won = pot.who
        .filter(p => val(p) === best)
        .sort((a, b) => ring.indexOf(G.seats.indexOf(a)) - ring.indexOf(G.seats.indexOf(b)));
    won.forEach((p, i) => {
      const n = Math.floor(pot.n / won.length) + (i < pot.n % won.length ? 1 : 0);
      if (!n) return;
      p.stack += n;
      G.pot -= n;
      const had = G.events.find(e => e.k === "win" && e.who === p.id); // (several pots to one: told as one)
      if (had) had.n += n;
      else G.events.push({ k: "win", who: p.id, n, v: shown ? best : 0, split: won.length > 1, side: j });
    });
  });
  Object.assign(G, { turn: -1, need: [], over: true });
  G.events.push({ k: "over" });
}

// ---------- how good cards are, and what somebody does with them ----------
// how often these two cards win against `n` others with this board: `tries` more dealings added to o = { won, of }
function cardsOdds(o, hole, board, n, tries = 20, rnd = Math.random) {
  const used = c => hole.some(q => q.r === c.r && q.s === c.s) || board.some(q => q.r === c.r && q.s === c.s);
  for (let t = 0; t < tries; t++) {
    const d = cardsShuffled(rnd).filter(c => !used(c)),
      b = [...board, ...d.splice(0, 5 - board.length)],
      mine = cardsValue([...hole, ...b]);
    let k = 1;
    for (let i = 0; i < n && k; i++) {
      const v = cardsValue([d[i * 2], d[i * 2 + 1], ...b]);
      if (v > mine) k = 0;
      else if (v === mine) k /= 2;
    }
    o.won += k;
    o.of++;
  }
  return o.won / o.of;
}
// what one of them does, by how good their cards are (odds), what it costs, and who they are: tight 0..1 (what they need to stay in),
// bluff 0..1 (how often they bet with nothing), bold 0..1 (how much they bet), sticky 0..1 (how badly they let go).
// mood: "strong", "weak" (they bet with nothing) or null: what their body may give away
function pokerThink(G, p, odds, rnd = Math.random) {
  const live = pokerLive(G).length,
    good = odds * live, // 1: as good as anybody's
    may = pokerMay(G),
    bold = p.bold ?? 0.5,
    sticky = p.sticky ?? 0.3,
    pot = G.pot + G.seats.reduce((s, q) => s + q.bet, 0),
    price = may.due / (pot + may.due || 1),
    scare = may.due / (p.stack + 1),
    to = f => G.bet + Math.max(G.min, Math.round((pot + may.due) * f * (0.6 + bold * 0.8)));
  if (may.most && G.raises < 3 && good > 1.5 + p.tight * 0.4 && rnd() < 0.6 + bold * 0.35)
    return { act: "raise", to: to(good > 2.2 && rnd() < 0.5 ? 1 : 0.55), mood: "strong" };
  if (may.most && G.raises < 2 && good < 0.95 && rnd() < p.bluff * (G.raises ? 0.3 : 1))
    return { act: "raise", to: to(0.65), mood: "weak" };
  if (!may.due) return { act: "check", mood: null };
  if (
    odds > price * (0.8 + p.tight * 0.45 - sticky * 0.35) + scare * 0.24 * (0.4 + p.tight) * (1 - sticky * 0.6) ||
    (may.due <= G.bb && good > 0.5 + p.tight * 0.35)
  )
    return { act: "call", mood: good > 1.6 ? "strong" : null };
  return { act: "fold", mood: null };
}
// a word for how good your cards are now, for who never played: odds against `n` others, what it costs, what is in the middle
function pokerHint(odds, n, due, pot) {
  const good = odds * (n + 1),
    ten = Math.round(odds * 10),
    how = good > 1.9 ? "Very good cards" : good > 1.35 ? "Good cards" : good > 0.9 ? "Fair cards" : "Weak cards",
    often = `against ${n === 1 ? "one other" : n + " others"} they win ${ten < 1 ? "less than 1 time" : ten === 1 ? "1 time" : ten + " times"} in 10`,
    price = due / (pot + due || 1);
  if (!due) return `${how}: ${often}. ${good > 1.35 ? "A bet makes the others pay" : "Checking costs nothing"}`;
  return `${how}: ${often}. ${odds > price * 1.12 ? "Worth the price" : odds > price * 0.85 ? "The price is about right" : "Too dear, unless they give up"}`;
}
// (end of the rules)

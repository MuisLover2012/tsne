// ===== five-card: the fleet's poker, played for real at a table in the world =====
// Everybody holds two cards, five lie open for all, and the best five of those seven win the pot. Four suits of twelve: 1 to 9, Mate,
// Captain, Crown. You check, bet, raise, go all in or fold; so do the others, by what they hold, what it costs and who they are.
// This file is the game: the deck and what beats what (`cardsBest`), the others' choices (`cardsThink`), a hand from the ante to the pot
// (`cardsNext`), the cards and markers lying on the table (`cardsDraw`), the panel beside it and your choices (`cardsPanel`).
// The place and the people are the content's (content/quests/bar-cards.js): cardsOpen({
//   at: [x, y, z]      the middle of the table's top
//   hands, ante, chips how many hands, what each costs to be in, the markers everyone starts with
//   seats: [{ id, n, way: [ux, uy], you, nerve, tight, bluff, tell: [strong, weak] }]  the dealer last; way: from the middle to them;
//                      tight 0..1 what they need to stay in; bluff 0..1; tell: what they do, in words, when they hold good or bad cards
//   beat(who, act)     act it out: true when a scene plays (it says `emit cardhit` as the hand touches). Acts: deal, board, check, bet,
//                      allin, fold, show, slip, rake, strong, weak
//   busy()             true while something else has the table (a talk): the game waits
//   sleeve: [hand...]  the hands in which the dealer has a crown under their wrist
//   on(what, data)     told of: hand, bust, win, end })
// CARDS.on is the game being played, or null. cardsStop() clears it away; cardsCash() what your markers are worth now.
const CARDS = { on: null, know: {}, help: true };
const CARD_SUITS = ["Lamps", "Air", "Cells", "Hulls"],
  CARD_RANKS = ["", "1", "2", "3", "4", "5", "6", "7", "8", "9", "Mate", "Captain", "Crown"],
  CARD_HANDS = [
    "High card",
    "Pair",
    "Two pair",
    "Three of a kind",
    "Straight",
    "Flush",
    "Full house",
    "Four of a kind",
    "Straight flush",
  ],
  CARD_HOW = [
    "nothing else: the highest card counts",
    "two the same",
    "two and two",
    "three the same",
    "five in a row",
    "five of one suit",
    "three and two",
    "four the same",
    "five in a row, one suit",
  ];

// ---- the deck, and what beats what
const cardsRank = r => (r === 1 || (r > 1 && r < 10) ? CARD_RANKS[r] + "s" : CARD_RANKS[r] + "s");
function cardsDeck() {
  const d = [];
  for (let s = 0; s < 4; s++) for (let r = 1; r <= 12; r++) d.push({ r, s });
  for (let i = d.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}
// the best five of up to seven cards: { v: the higher wins, cat: into CARD_HANDS, top: the ranks that count, first to last }
function cardsBest(list) {
  const n = new Array(13).fill(0),
    suits = [0, 0, 0, 0];
  for (const c of list) (n[c.r]++, suits[c.s]++);
  const run = has => {
      for (let r = 12, k = 0; r >= 1; r--) {
        k = has(r) ? k + 1 : 0;
        if (k === 5) return r + 4;
      }
      return 0;
    },
    fs = suits.findIndex(k => k >= 5),
    of = fs >= 0 ? list.filter(c => c.s === fs).map(c => c.r) : [],
    by = [];
  for (let k = 4; k > 0; k--) for (let r = 12; r >= 1; r--) if (n[r] === k) by.push([r, k]);
  const rest = (used, m) => {
      const out = [];
      for (let r = 12; r >= 1 && out.length < m; r--)
        if (!used.includes(r)) for (let i = 0; i < n[r] && out.length < m; i++) out.push(r);
      return out;
    },
    [a, b] = [by[0], by[1] || [0, 0]],
    sf = fs >= 0 ? run(r => of.includes(r)) : 0,
    st = run(r => n[r] > 0),
    // the best pair to go under three of a kind may be the third in the list (three and three)
    pick = () => {
      if (sf) return [8, [sf]];
      if (a[1] === 4) return [7, [a[0], ...rest([a[0]], 1)]];
      if (a[1] === 3 && b[1] >= 2) return [6, [a[0], b[0]]];
      if (fs >= 0) return [5, of.sort((x, y) => y - x).slice(0, 5)];
      if (st) return [4, [st]];
      if (a[1] === 3) return [3, [a[0], ...rest([a[0]], 2)]];
      if (a[1] === 2 && b[1] === 2) return [2, [a[0], b[0], ...rest([a[0], b[0]], 1)]];
      if (a[1] === 2) return [1, [a[0], ...rest([a[0]], 3)]];
      return [0, rest([], 5)];
    },
    [cat, top] = pick();
  return { v: top.reduce((v, r, i) => v + r * 13 ** (4 - i), cat * 13 ** 5), cat, top };
}
// that hand in words: "Pair of Captains"
function cardsSay({ cat, top }) {
  const [a, b] = top.map(cardsRank);
  return [
    `${CARD_RANKS[top[0]]} high`,
    `Pair of ${a}`,
    `Two pair, ${a} and ${b}`,
    `Three ${a}`,
    `Straight to the ${CARD_RANKS[top[0]]}`,
    `Flush, ${CARD_RANKS[top[0]]} high`,
    `Full house, ${a} over ${b}`,
    `Four ${a}`,
    `Straight flush to the ${CARD_RANKS[top[0]]}`,
  ][cat];
}
// which cards of a list make that hand (for lighting them up): the pairs, the run, the suit
function cardsMade(list, { cat, top }) {
  if (cat === 0) return list.filter(c => c.r === top[0]).slice(0, 1);
  if ([1, 3, 7].includes(cat)) return list.filter(c => c.r === top[0]);
  if (cat === 2 || cat === 6) return list.filter(c => c.r === top[0] || c.r === top[1]);
  const s = [0, 1, 2, 3].find(q => list.filter(c => c.s === q).length >= 5),
    run = c => c.r <= top[0] && c.r > top[0] - 5;
  if (cat === 8) return list.filter(c => c.s === s && run(c));
  if (cat === 5)
    return list
      .filter(c => c.s === s)
      .sort((x, y) => y.r - x.r)
      .slice(0, 5);
  return list.filter((c, i) => run(c) && list.findIndex(q => q.r === c.r) === i);
}

// ---- how good are these two against `n` others, with this board: the share of dealings they win (0..1)
function cardsOdds(hole, board, n, tries = 90) {
  const seen = c => [...hole, ...board].some(q => q.r === c.r && q.s === c.s);
  let won = 0;
  for (let t = 0; t < tries; t++) {
    const d = cardsDeck().filter(c => !seen(c)),
      B = [...board, ...d.splice(0, 5 - board.length)],
      me = cardsBest([...hole, ...B]).v;
    let k = 1;
    for (let i = 0; i < n && k; i++) {
      const v = cardsBest([...d.splice(0, 2), ...B]).v;
      k = v > me ? 0 : v === me ? k / 2 : k;
    }
    won += k;
  }
  return won / tries;
}
// what one of the others does on their turn: { act: "check" | "call" | "bet" | "fold", to } (to: the round's bet after a raise), and
// how they feel about it (mood: "strong", "weak" or null), which their body gives away
function cardsThink(G, p) {
  const live = G.seats.filter(q => !q.folded),
    hole = p.sleeve ? [p.hole.reduce((a, b) => (a.r > b.r ? a : b)), p.sleeve] : p.hole,
    odds = cardsOdds(hole, G.board, live.length - 1),
    even = 1 / live.length, // what an average hand is worth
    k = odds / even, // 1: average; 2: twice as good
    due = G.bet - p.bet,
    cost = due / (G.pot + due || 1),
    big = clamp(due / (p.stack + 1), 0, 1),
    raise = f => Math.min(p.bet + p.stack, G.bet + Math.max(G.ante * 2, Math.round((G.pot * f) / 2) * 2)),
    roll = Math.random(),
    dare = p.bluff * (G.raises ? 0.35 : 1);
  if (G.raises < 3 && k > 1.55 + p.tight * 0.3 && roll < 0.8)
    return { act: "bet", to: raise(k > 2.2 && roll < 0.4 ? 1 : 0.5), mood: "strong" };
  if (G.raises < 2 && k < 0.95 && roll < dare && live.length < 4 - G.raises) return { act: "bet", to: raise(0.6), mood: "weak" };
  if (!due) return { act: "check", mood: null };
  // the price against the chance; a big part of what they have left scares them
  if (odds > cost * (0.75 + p.tight * 0.4) + big * 0.18 * (0.5 + p.tight) || (due <= G.ante && k > 0.55))
    return { act: "call", mood: k > 1.6 ? "strong" : null };
  return { act: "fold", mood: null };
}

// ---- a game
const CARDS_N = {
  far: 0.205, // from the middle to somebody's own two cards, in their rail
  gap: 0.031, // half the way between those two
  row: 0.058, // from one open card to the next
  slide: 0.32, // seconds a card or a marker is on its way
  look: 0.45, // how long everyone looks at a new card before the betting goes on
  hit: 0.7, // when a hand's touch comes at the latest (a beat with no `cardhit`)
  quick: 2.4, // how much faster it goes once you are out of the hand
};
function cardsOpen(def) {
  const G = {
    ...def,
    hand: 0,
    pot: 0,
    bet: 0,
    raises: 0,
    board: [],
    deck: [],
    phase: "between",
    q: [], // steps still to come: { beat: [who, act], hit(), t }
    step: null,
    todo: [], // who still has to act in this round of betting
    turn: null, // who is thinking; you: the panel waits for you
    opts: null,
    sel: 0,
    log: "",
    won: null, // { who: [ids], say, cards }: the pot has gone to them
    things: {}, // what lies on the table, by key: { m, x, y, z, fa, from, t0 }
    seats: def.seats.map(s => ({
      ...s,
      stack: def.chips,
      hole: [],
      bet: 0,
      put: 0,
      folded: true,
      out: false,
      open: false,
      did: "",
      mood: null,
      sleeve: null,
    })),
  };
  CARDS.on = G;
  cardsLay();
  cardsPanel();
  return G;
}
function cardsStop() {
  CARDS.on = null;
  cardsPanel();
}
const cardsYou = G => G.seats.find(p => p.you),
  cardsSeat = id => CARDS.on && CARDS.on.seats.find(p => p.id === id),
  cardsDealer = G => G.seats[G.seats.length - 1],
  cardsLive = G => G.seats.filter(p => !p.folded),
  cardsCash = () => (CARDS.on ? cardsYou(CARDS.on).stack : 0);
// markers go from somebody to the pot
function cardsPut(G, p, n) {
  n = Math.min(n, p.stack);
  p.stack -= n;
  p.bet += n;
  p.put += n;
  G.pot += n;
  if (n) sfx("tink", 0.5);
}
// the next hand: called by the content when everybody is ready for it
function cardsHand() {
  const G = CARDS.on;
  if (!G || G.phase !== "between") return false;
  Object.assign(G, { hand: G.hand + 1, pot: 0, bet: 0, raises: 0, board: [], deck: cardsDeck(), won: null, phase: "deal" });
  for (const p of G.seats) {
    p.out = p.stack <= 0;
    Object.assign(p, { hole: [], bet: 0, put: 0, folded: p.out, open: false, did: "", mood: null, sleeve: null });
  }
  const D = cardsDealer(G);
  G.q.push({
    beat: [D.id, "deal"],
    hit() {
      for (const p of G.seats) if (!p.out) (cardsPut(G, p, G.ante), (p.bet = 0), (p.hole = [G.deck.pop(), G.deck.pop()]));
      // a kind first hand, so that you see what one looks like: something to play with
      if (G.hand === 1)
        for (let i = 0; i < 12 && cardsOdds(cardsYou(G).hole, [], 1, 40) < 0.6; i++)
          G.deck.unshift(...cardsYou(G).hole.splice(0, 2, G.deck.pop(), G.deck.pop()));
      if (!D.out && (G.sleeve || []).includes(G.hand)) D.sleeve = { r: 12, s: (Math.random() * 4) | 0 };
      sfx("rustle", 0.6);
    },
  });
  G.def = null;
  G.on("hand", { hand: G.hand });
  return true;
}
// who acts in a round, starting left of the dealer
const cardsAble = G => G.seats.filter(p => !p.folded && p.stack > 0);
function cardsRound(G) {
  for (const p of G.seats) ((p.bet = 0), p.folded || (p.did = p.stack ? "" : "all in"));
  Object.assign(G, { bet: 0, raises: 0, todo: cardsAble(G).length > 1 ? cardsAble(G) : [], phase: "bets" });
}
// the game's next move, when nothing is on its way: a turn, the next open cards, the showing, the end of the hand
function cardsNext(G) {
  const D = cardsDealer(G),
    live = cardsLive(G);
  if (G.phase === "deal") return cardsRound(G);
  if (G.phase === "bets" && live.length > 1 && G.todo.length) {
    const p = (G.turn = G.todo.shift());
    if (p.you) return cardsAsk(G);
    return cardsAct(G, p, cardsThink(G, p));
  }
  if (G.phase === "bets") {
    G.turn = null;
    if (live.length === 1) return cardsGive(G);
    if (G.board.length === 5) return void (G.phase = "show");
    const n = G.board.length ? 1 : 3;
    G.phase = "board";
    return void G.q.push({
      beat: [D.id, "board"],
      hit: () => (G.board.push(...G.deck.splice(0, n)), sfx("rustle", 0.6)),
      t: CARDS_N.look + n * 0.12,
    });
  }
  if (G.phase === "board") return cardsRound(G);
  if (G.phase === "show") {
    const k = D.sleeve && !D.folded && cardsSleeve(G, D);
    if (k) G.q.push({ beat: [D.id, "slip"], hit: () => ((D.hole = k), (D.cheated = G.hand), (D.sleeve = null)) });
    for (const p of live)
      if (!p.open)
        G.q.push({ beat: p.you ? null : [p.id, "show"], hit: () => ((p.open = true), sfx("tink", 0.5)), t: p.you ? 0.3 : 0.35 });
    G.phase = "shown";
    return;
  }
  if (G.phase === "shown") return cardsGive(G);
  if (G.phase === "paid") {
    Object.assign(G, { phase: "between", turn: null });
    for (const p of G.seats) {
      p.sleeve = null;
      if (!p.out && p.stack <= 0) ((p.out = true), G.on("bust", { id: p.id }));
    }
    return G.on("end", { hand: G.hand, last: G.hand >= G.hands || G.seats.filter(p => p.stack > 0).length < 2 });
  }
}
// the dealer's two cards with the crown from under the wrist in the place of the worse one, if that is any better
function cardsSleeve(G, D) {
  const [a, b] = D.hole,
    v = h => cardsBest([...h, ...G.board]).v,
    best = [
      [a, D.sleeve],
      [D.sleeve, b],
    ].sort((x, y) => v(y) - v(x))[0];
  return v(best) > v(D.hole) ? best : null;
}
// somebody acts: the hand's movement, then what it does on the table
function cardsAct(G, p, d) {
  const due = Math.min(G.bet - p.bet, p.stack),
    all = d.act !== "check" && d.act !== "fold" && (d.act === "bet" ? d.to - p.bet : due) >= p.stack;
  p.mood = d.mood || null;
  const act = d.act === "check" ? "check" : d.act === "fold" ? "fold" : all ? "allin" : "bet",
    hit = () => {
      if (d.act === "fold") {
        p.folded = true;
        p.did = "folds";
        if (p.you) G.on("fold", {});
        sfx("rustle", 0.5);
      } else if (d.act === "check") ((p.did = "checks"), sfx("knock", 0.5));
      else if (d.act === "call") (cardsPut(G, p, due), (p.did = all ? "all in" : "calls " + due));
      else {
        const first = !G.bet;
        cardsPut(G, p, d.to - p.bet);
        G.bet = Math.max(G.bet, p.bet);
        G.raises++;
        p.did = all ? "all in" : first ? "bets " + p.bet : "raises to " + p.bet;
        // everybody after them has to answer it
        const i = G.seats.indexOf(p),
          n = G.seats.length;
        G.todo = G.seats.map((_, k) => G.seats[(i + 1 + k) % n]).filter(q => q !== p && !q.folded && q.stack > 0);
      }
    };
  G.q.push({ beat: p.you ? null : [p.id, act], hit, t: p.you ? 0.45 : 0.15 });
  if (p.mood && !p.you && Math.random() < 0.85) G.q.push({ beat: [p.id, p.mood], hit: () => (p.told = p.mood), t: 0.1 });
}
// the pot goes to the best hand (or whoever is left); all in for less wins only as much from each
function cardsGive(G) {
  // what nobody could match comes back first
  const [a, b] = [...G.seats].sort((x, y) => y.put - x.put);
  if (a.put > b.put) ((a.stack += a.put - b.put), (G.pot -= a.put - b.put), (a.put = b.put));
  const live = cardsLive(G),
    rank = p => (live.length > 1 ? cardsBest([...p.hole, ...G.board]) : { v: 1 }),
    got = {};
  for (const lv of [...new Set(live.map(p => p.put))].sort((a, b) => a - b)) {
    const in0 = Math.max(0, ...live.map(p => p.put).filter(v => v < lv)),
      last = lv === Math.max(...live.map(p => p.put)),
      part = G.seats.reduce((s, p) => s + Math.max(0, Math.min(p.put, last ? Infinity : lv) - in0), 0),
      up = live.filter(p => p.put >= lv),
      top = Math.max(...up.map(p => rank(p).v)),
      w = up.filter(p => rank(p).v === top);
    w.forEach((p, i) => (got[p.id] = (got[p.id] || 0) + Math.floor(part / w.length) + (i < part % w.length ? 1 : 0)));
  }
  const ids = Object.keys(got).sort((a, b) => got[b] - got[a]),
    first = cardsSeat(ids[0]),
    h = live.length > 1 ? rank(first) : null;
  G.won = {
    who: ids,
    got,
    say: h ? cardsSay(h) : "everyone else folded",
    cards: h ? cardsMade([...first.hole, ...G.board], h) : [],
    h,
  };
  for (const p of live)
    if (live.length > 1 && !p.you && p.told) ((CARDS.know[p.id] = { ...CARDS.know[p.id], [p.told]: true }), (p.told = null)); // (now you have seen what it meant)
  G.phase = "paid";
  G.q.push({
    beat: first.you ? null : [first.id, "rake"],
    wait: h ? 1.5 : 0.5,
    hit: () => {
      for (const id of ids) cardsSeat(id).stack += got[id];
      G.pot = 0;
      sfx("tink", 0.8);
    },
    t: h ? 1.6 : 0.8,
  });
  G.on("win", { id: first.id, got: got[first.id], say: G.won.say, shown: !!h });
}

// ---- your turn
function cardsAsk(G) {
  const p = cardsYou(G),
    due = Math.min(G.bet - p.bet, p.stack),
    word = G.bet ? "Raise to " : "Bet ",
    to = f => G.bet + Math.max(G.ante * 2, Math.round((G.pot * f) / 2) * 2),
    max = p.bet + p.stack,
    list = [due ? [due >= p.stack ? `Call, all in (${due})` : `Call ${due}`, { act: "call" }] : ["Check", { act: "check" }]];
  if (due < p.stack) {
    for (const f of [0.5, 1]) if (to(f) < max && (f < 1 || to(1) > to(0.5))) list.push([word + to(f), { act: "bet", to: to(f) }]);
    list.push([`All in (${p.stack})`, { act: "bet", to: max }]);
  }
  if (due) list.push(["Fold", { act: "fold" }]);
  if (G.extra) list.push(...G.extra(G));
  Object.assign(G, { opts: list, sel: 0 });
  cardsPanel();
}
// ...and what you chose
function cardsPick(i = CARDS.on.sel) {
  const G = CARDS.on,
    o = G && G.opts && G.opts[i];
  if (!o || handing() || G.busy()) return;
  sfx("tink", 0.4);
  G.opts = null;
  if (typeof o[1] === "function") o[1]();
  else {
    if (G.hands_) G.hands_(o[1].act);
    cardsAct(G, cardsYou(G), o[1]);
  }
  cardsPanel();
}
const cardsTurn = () => !!(CARDS.on && CARDS.on.opts && !CARDS.on.busy());
function cardsSel(d) {
  const G = CARDS.on;
  G.sel = (G.sel + d + G.opts.length) % G.opts.length;
  cardsPanel();
}
// the panel's keys come before the game's own (1 to 9, the arrows, E or Enter; H the list of hands)
addEventListener(
  "keydown",
  e => {
    if (!CARDS.on || PAUSEO || MENUO || TALK.p) return;
    const c = e.code;
    if (c === "KeyH") CARDS.help = !CARDS.help;
    else if (!cardsTurn()) return;
    else if (/^Digit[1-9]$/.test(c)) cardsPick(+c[5] - 1);
    else if (c === "ArrowLeft" || c === "ArrowUp") cardsSel(-1);
    else if (c === "ArrowRight" || c === "ArrowDown") cardsSel(1);
    else if (c === "Enter" || (c === "KeyE" && !promptCB)) cardsPick();
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
    cardsPanel();
  },
  true,
);
// the pad (event `padkeys`, 09): the cross picks, A says it (or does what you look at), Y the list of hands
on("padkeys", A => {
  if (!CARDS.on || TALK.p) return;
  A.used = true;
  if (pressed(3)) ((CARDS.help = !CARDS.help), cardsPanel());
  if (pressed(9)) togglePause(true);
  if (cardsTurn()) {
    if (pressed(14) || pressed(12)) cardsSel(-1);
    if (pressed(15) || pressed(13)) cardsSel(1);
    if (pressed(0)) promptCB ? promptCB() : cardsPick();
  } else if (pressed(0) && promptCB) promptCB();
});

// ---- its clock
on("tick", ({ dt }) => {
  const G = CARDS.on;
  if (!G) return;
  cardsLay();
  if (G.busy()) return;
  const quick = G.phase !== "between" && cardsYou(G).folded && G.phase !== "paid";
  if (!G.step && G.q.length) {
    const s = (G.step = { ...G.q.shift(), at: 0, done: false });
    s.t0 = s.wait || 0;
  }
  const s = G.step;
  if (!s) {
    if (G.phase !== "between" && !G.opts) (cardsNext(G), cardsPanel());
    return;
  }
  s.at += dt * (quick ? CARDS_N.quick : 1);
  if (s.at < s.t0) return;
  if (!s.begun) {
    s.begun = true;
    s.acting = !!(s.beat && G.beat(...s.beat, quick ? CARDS_N.quick : 1));
    s.by = s.t0 + (s.acting ? CARDS_N.hit * 3 : 0);
  }
  if (!s.done && s.at >= s.by) cardsHit(G);
  if (s.done && s.at > s.end && !(s.acting && G.acting())) ((G.step = null), cardsPanel());
});
// the hand has touched the table: what it does happens now
function cardsHit(G) {
  const s = G.step;
  if (!s || s.done || !s.begun) return;
  s.done = true;
  s.end = s.at + (s.t || 0);
  if (s.hit) s.hit();
  cardsPanel();
}
on("cardhit", () => CARDS.on && cardsHit(CARDS.on));

// ---- the cards themselves: steel plates of 12 by 17 cm, a big mark for the rank and the suit's sign under it, each suit its own colour
const CARD_INK = [2, 9, 7, 0],
  CARD_GLYPH = {
    1: "..#...##....#....#....#....#...###.",
    2: ".###.#...#....#...#...#...#...#####",
    3: "####.....#....#.###.....#....#####.",
    4: "...#...##..#.#.#..#.#####...#....#.",
    5: "######....####.....#....##...#.###.",
    6: ".###.#....#....####.#...##...#.###.",
    7: "#####....#...#...#...#....#....#...",
    8: ".###.#...##...#.###.#...##...#.###.",
    9: ".###.#...##...#.####....#....#.###.",
    10: "#...###.###.#.##.#.##...##...##...#", // M, the Mate
    11: ".#####....#....#....#....#.....####", // C, the Captain
    12: ".....#.#.##.#.######.###.#####.....", // the Crown
  },
  // Lamps: a round lamp; Air: three strokes of it; Cells: an upright cell; Hulls: a pointed hull
  CARD_SIGN = [
    "..###...#####.#########.########.#####...###..",
    ".##..###..##..................##..###..##......",
    "..###...#####..#...#..#...#..#####..#####..#####.",
    "...#.....###...#####..#####.#######.##.##..#...#.",
  ],
  CARD_W = 18,
  CARD_L = 26;
CARD_SIGN[0] = "..###.." + ".#####." + "#######" + "#######" + "#######" + ".#####." + "..###..";
CARD_SIGN[1] = ".##...#" + "#..###." + "......." + ".##...#" + "#..###." + "......." + ".......";
CARD_SIGN[2] = "..###.." + ".#####." + ".#...#." + ".#...#." + ".#####." + ".#####." + ".#####.";
CARD_SIGN[3] = "...#..." + "..###.." + "..###.." + ".#####." + ".#####." + "#######" + "##...##";
// what stands at (x, y) of a card's face, its top row 0: a colour, or 12 (bare steel)
function cardInk(c, x, y) {
  if (x === 0 || y === 0 || x === CARD_W - 1 || y === CARD_L - 1) return 13;
  const gx = (x - 4) >> 1,
    gy = (y - 2) >> 1;
  if (x >= 4 && gx < 5 && y >= 2 && gy < 7 && CARD_GLYPH[c.r][gy * 5 + gx] === "#") return CARD_INK[c.s];
  const sx = x - 5,
    sy = y - 17;
  return sx >= 0 && sx < 7 && sy >= 0 && sy < 7 && CARD_SIGN[c.s][sy * 7 + sx] === "#" ? CARD_INK[c.s] : 12;
}
const CARD_BACK = (x, y) => {
    const r = Math.hypot(x - 8.5, (y - 12.5) * 0.8);
    return x === 0 || y === 0 || x === CARD_W - 1 || y === CARD_L - 1 ? 14 : r > 4 && r < 6.4 ? 3 : r < 1.6 ? 3 : 15;
  },
  CARD_MODELS = {};
// a card's model: "up" and "down" lie flat, "rail" stands leaning in its owner's rail, its face to them
function cardModel(c, how) {
  const k = how === "down" ? "down" : c.r + "." + c.s + how;
  if (CARD_MODELS[k]) return CARD_MODELS[k];
  const ink = (x, y) => (how === "down" ? CARD_BACK(x, y) : cardInk(c, x, y));
  return (CARD_MODELS[k] =
    how === "rail"
      ? model(
          CARD_W,
          18,
          21,
          m => {
            for (let y = 0; y < CARD_L; y++) {
              const up = CARD_L - 1 - y,
                d = 1 + Math.round(up * 0.6),
                z = Math.round(up * 0.78);
              for (let x = 0; x < CARD_W; x++)
                (m.box(x, x, d + 1, d + 1, z, z, CARD_BACK(x, y)), m.box(x, x, d, d, z, z, ink(x, y)));
            }
          },
          340,
        )
      : model(
          CARD_W,
          CARD_L,
          1,
          m => {
            for (let y = 0; y < CARD_L; y++)
              for (let x = 0; x < CARD_W; x++) m.box(x, x, CARD_L - 1 - y, CARD_L - 1 - y, 0, 0, ink(x, y));
          },
          340,
        ));
}
// a column of markers, one plate for every two
const CARD_COLUMN = {};
const cardColumn = n =>
  CARD_COLUMN[n] ||
  (CARD_COLUMN[n] = model(
    8,
    8,
    n * 2,
    m => {
      for (let i = 0; i < n; i++)
        (m.cyl(4, 4, 4, i * 2, i * 2, i % 5 === 4 ? 3 : 13), m.cyl(4, 4, 3.4, i * 2 + 1, i * 2 + 1, i % 5 === 4 ? 4 : 12));
    },
    256,
  ));

// ---- what lies where. Everything has its place by what the game says; a thing whose place has changed slides there
function cardsLay() {
  const G = CARDS.on,
    [cx, cy, cz] = G.at,
    T = G.things,
    seen = {},
    // key, model, place, the way its top points away from (its reader), and which side is up
    put = (key, m, x, y, z, fa) => {
      const o = T[key];
      seen[key] = true;
      if (!o) return void (T[key] = { m, x, y, z, fa, from: G.deckAt || [cx, cy, cz, fa], t0: TIME });
      if (Math.hypot(o.x - x, o.y - y) > 0.004 || Math.abs(o.z - z) > 0.02) {
        const p = cardsPlace(o);
        Object.assign(o, { from: [p[0], p[1], p[2], o.fa], x, y, z, t0: TIME, was: o.m });
      }
      Object.assign(o, { m, fa });
    },
    you = cardsYou(G),
    yf = Math.atan2(-you.way[1], -you.way[0]); // the way you look at the table
  const D = cardsDealer(G),
    [dx, dy] = D.way;
  // the deck at the dealer's right hand
  G.deckAt = [cx + dx * 0.15 + dy * 0.12, cy + dy * 0.15 - dx * 0.12, cz, Math.atan2(-dy, -dx)];
  if (G.deck.length || G.phase === "between") put("deck", cardsDeckModel(), ...G.deckAt);
  // the open cards, in a row across your view, a finger's width toward the dealer
  G.board.forEach((c, i) => {
    const s = (i - 2) * CARDS_N.row,
      lit = G.won && G.won.cards.includes(c) ? 0.012 : 0;
    put(
      "b" + i,
      cardModel(c, "up"),
      cx - you.way[0] * (0.02 - lit) - you.way[1] * -s,
      cy - you.way[1] * (0.02 - lit) + you.way[0] * -s,
      cz + lit,
      yf,
    );
  });
  let out = 0; // cards thrown in so far
  for (const p of G.seats) {
    const [ux, uy] = p.way,
      [tx, ty] = [uy, -ux], // to their left... of the table's edge
      fa = Math.atan2(-uy, -ux);
    if (p.hole.length && !(p.folded && !p.you && p.gone))
      p.hole.forEach((c, i) => {
        const k = (i * 2 - 1) * CARDS_N.gap,
          mine = p.folded ? "down" : p.open ? "up" : "rail",
          far = p.open ? 0.19 : CARDS_N.far;
        if (p.folded) return put(p.id + i, cardModel(c, "down"), ...cardsMuck(G, out++));
        put(p.id + i, cardModel(c, mine), cx + ux * far + tx * k, cy + uy * far + ty * k, cz, p.open && !p.you ? yf : fa);
      });
    cardsColumns(put, p.id + "s", p.stack, cx + ux * 0.2 + tx * 0.125, cy + uy * 0.2 + ty * 0.125, cz, tx, ty);
  }
  // the pot, before you, to the left of your own cards
  cardsColumns(
    put,
    "pot",
    G.pot,
    cx + you.way[0] * 0.12 - you.way[1] * 0.13,
    cy + you.way[1] * 0.12 + you.way[0] * 0.13,
    cz,
    you.way[1],
    -you.way[0],
  );
  // a crown's edge under the dealer's left wrist
  if (D.sleeve) {
    const [x, y] = cardsSleeveAt(G);
    put("sleeve", cardModel(D.sleeve, "up"), x, y, cz, Math.atan2(-dy, -dx) + 0.5);
  }
  for (const k in T) if (!seen[k]) delete T[k];
}
// the n-th card thrown in: on a loose heap beside the deck
const cardsMuck = (G, n) => {
  const [dx, dy] = cardsDealer(G).way,
    k = n % 2 ? 0.008 : -0.006;
  return [
    G.at[0] + dx * 0.13 + dy * 0.18 + k,
    G.at[1] + dy * 0.13 - dx * 0.18 - k,
    G.at[2] + n * 0.003,
    Math.atan2(-dy, -dx) + ((n * 0.9) % 0.7) - 0.35,
  ];
};
const cardsSleeveAt = G => {
  const [dx, dy] = cardsDealer(G).way;
  return [G.at[0] + dx * 0.18 - dy * 0.115, G.at[1] + dy * 0.18 + dx * 0.115, G.at[2] + 0.01];
};
// n markers as columns of ten plates, side by side
function cardsColumns(put, key, n, x, y, z, tx, ty) {
  let left = Math.ceil(n / 2);
  for (let i = 0; left > 0 && i < 6; i++, left -= 10) {
    const a = (i % 3) - 1,
      b = i > 2 ? 0.034 : 0;
    put(key + i, cardColumn(Math.min(10, left)), x + tx * a * 0.034 - ty * b, y + ty * a * 0.034 + tx * b, z, 0);
  }
}
let CARD_DECK = null;
const cardsDeckModel = () =>
  CARD_DECK ||
  (CARD_DECK = model(
    CARD_W,
    CARD_L,
    9,
    m => {
      for (let z = 0; z < 9; z++) m.box(0, CARD_W - 1, 0, CARD_L - 1, z, z, z & 1 ? 14 : 13);
      for (let y = 0; y < CARD_L; y++) for (let x = 0; x < CARD_W; x++) m.box(x, x, y, y, 8, 8, CARD_BACK(x, y));
    },
    340,
  ));
// where a thing is now, on its way over the table
function cardsPlace(o) {
  const k = smooth01(clamp((TIME - o.t0) / CARDS_N.slide, 0, 1)),
    [x, y, z] = o.from;
  return [x + (o.x - x) * k, y + (o.y - y) * k, z + (o.z - z) * k + 0.03 * Math.sin(Math.PI * k), k];
}
function cardsDraw() {
  const G = CARDS.on;
  if (!G) return;
  for (const k in G.things) {
    const o = G.things[k],
      [x, y, z, u] = cardsPlace(o);
    drawVox(u < 0.5 && o.was ? o.was : o.m, x, y, o.fa, false, z);
  }
  if (G.draw) G.draw(); // (what the content has lying there)
}
const cardsLifeDraw = lifeDraw;
lifeDraw = () => {
  cardsLifeDraw();
  cardsDraw();
};

// ---- the panel: what there is to know, beside the table, and your choices under it
const CARD_PICS = {};
// a card as a small picture, the same as on the table (null: its back)
function cardPic(c, on) {
  const k = c ? c.r + "." + c.s : "x";
  if (!CARD_PICS[k]) {
    const cv = document.createElement("canvas"),
      g = cv.getContext("2d");
    Object.assign(cv, { width: CARD_W, height: CARD_L });
    for (let y = 0; y < CARD_L; y++)
      for (let x = 0; x < CARD_W; x++) {
        g.fillStyle = "#" + PAL[c ? cardInk(c, x, y) : CARD_BACK(x, y)];
        g.fillRect(x, y, 1, 1);
      }
    CARD_PICS[k] = cv.toDataURL();
  }
  const name = c ? `${CARD_RANKS[c.r]} of ${CARD_SUITS[c.s]}` : "face down";
  return `<img class="${on ? "on" : ""}" src="${CARD_PICS[k]}" alt="${name}">`;
}
let cardsHtml = "";
function cardsPanel() {
  const G = CARDS.on,
    show = !!G && !TALK.p && !G.away;
  document.body.classList.toggle("carding", !!G);
  $("cards").style.display = show && G.hand ? "flex" : "none";
  $("cardsAsk").style.display = show && cardsTurn() ? "flex" : "none";
  if (!show) return;
  const you = cardsYou(G),
    all = [...you.hole, ...G.board],
    h = you.hole.length ? cardsBest(all) : null,
    lit = G.won ? G.won.cards : h && h.cat ? cardsMade(all, h) : [],
    slots = [0, 1, 2, 3, 4].map(i => (G.board[i] ? cardPic(G.board[i], lit.includes(G.board[i])) : "<i></i>")).join(""),
    row = p => {
      const know = !p.you && !p.folded && p.mood && G.tells(p) ? `<em>${p.tell[p.mood === "strong" ? 0 : 1]}</em>` : "",
        shown = p.open && !p.you ? p.hole.map(c => cardPic(c, G.won && G.won.cards.includes(c))).join("") : "",
        won = G.won && G.won.who.includes(p.id) && G.won.got[p.id] > 0;
      return `<li class="${p.folded ? "gone" : ""} ${G.turn === p && G.phase === "bets" ? "turn" : ""} ${won ? "won" : ""}"><b>${p.n}</b><span>${
        won ? "wins " + G.won.got[p.id] : p.out ? "broke" : p.did
      }</span><s>${p.stack}</s>${shown}${know}</li>`;
    },
    ladder = CARDS.help
      ? `<ol id="cardsWhat">${CARD_HANDS.map(
          (n, i) => `<li class="${h && h.cat === i ? "on" : ""}"><b>${n}</b> ${CARD_HOW[i]}</li>`,
        )
          .reverse()
          .join("")}</ol>`
      : "",
    html = `<small>Hand ${G.hand} of ${G.hands}<u>Pot <b>${G.pot}</b></u></small>
<div class="cRow">${slots}</div><p>on the table, for everyone</p>
<div class="cRow mine ${you.folded ? "gone" : ""}">${you.hole.map(c => cardPic(c, lit.includes(c))).join("")}<strong>${
      you.folded ? "You folded" : h ? cardsSay(h) : ""
    }</strong></div>
<ul>${[...G.seats]
      .sort((a, b) => !!b.you - !!a.you)
      .map(row)
      .join("")}</ul>${ladder}<small>${PAD.on ? "Y" : "H"}: what beats what</small>`;
  if (html !== cardsHtml) $("cards").innerHTML = cardsHtml = html;
  if (G.opts)
    $("cardsAsk").innerHTML = G.opts
      .map((o, i) => `<button class="${i === G.sel ? "on" : ""}" data-i="${i}"><b>${i + 1}</b>${o[0]}</button>`)
      .join("");
}
$("cardsAsk").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (b) cardsPick(+b.dataset.i);
});
on("talk", () => cardsPanel());
on("talkend", () => cardsPanel());
// your own hands at the table (13s HANDS): two knocks, the cards pushed away, markers pushed out
{
  const low = [58, 46, -112],
    off = [-0.2, 0, 0];
  HANDS.knock = {
    dur: 0.9,
    touch: 0.4,
    R: [
      [0, "eye", low, off, "fist"],
      [0.3, "there", [0, 0, 14], off, "fist"],
      [0.4, "there", [0, 0, 5], off, "fist"],
      [0.5, "there", [0, 0, 13], off, "fist"],
      [0.6, "there", [0, 0, 5], off, "fist"],
      [1, "eye", low, off, "fist"],
    ],
  };
  HANDS.foldcards = {
    dur: 1,
    touch: 0.45,
    R: [
      [0, "eye", low, off, "open"],
      [0.38, "there", [-8, 0, 8], off, "open"],
      [0.45, "there", [-4, 0, 5], off, "open"],
      [0.62, "there", [14, 0, 6], off, "open"],
      [1, "eye", low, off, "open"],
    ],
  };
  HANDS.pushchips = { ...HANDS.foldcards };
}

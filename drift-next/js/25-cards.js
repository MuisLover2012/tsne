// ===== poker: the rules (first part, no drawing at all: tools/cards-test.js plays thousands of hands with it), then the table you sit at =====
// Everybody has two cards, five lie open for all, the best five of those seven win. Four suits, 1 to 12, 12 the highest. Each puts one cell
// in to be dealt in; Kesh deals; four rounds of betting (after the deal, after three open cards, the fourth, the fifth).

// ---------- the rules ----------
const CARD_HANDS = ["High card", "Pair", "Two pair", "Three of a kind", "Straight", "Flush", "Full house", "Four of a kind", "Straight flush"];
function cardsShuffled(rnd = Math.random) {
  const d = [];
  for (let s = 0; s < 4; s++) for (let r = 1; r <= 12; r++) d.push({ r, s });
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1)),
      c = d[i];
    d[i] = d[j];
    d[j] = c;
  }
  return d;
}
const HAND_N = new Int8Array(14),
  HAND_S = new Int8Array(4),
  HAND_TOP = new Int8Array(5);
// the highest card of five in a row among the bits of `has`, or 0
function cardsRun(has) {
  for (let r = 12; r >= 5; r--) if (((has >> (r - 4)) & 31) === 31) return r;
  return 0;
}
// what up to seven cards are worth: a number, the higher wins. Its kind is Math.floor(v / 13 ** 5) (into CARD_HANDS), then the five that count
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
  for (let r = 12; r >= 1; r--)
    if (n[r] > n[a]) ((b = a), (a = r));
    else if (n[r] > n[b]) b = r;
  const straight = cardsRun(has),
    sf = flush >= 0 ? cardsRun(ofSuit) : 0;
  if (sf) ((cat = 8), (top[k++] = sf));
  else if (n[a] === 4) ((cat = 7), (top[k++] = a));
  else if (n[a] === 3 && n[b] >= 2) ((cat = 6), (top[k++] = a), (top[k++] = b));
  else if (flush >= 0) for (let r = ((cat = 5), 12); r >= 1 && k < 5; r--) ofSuit & (1 << r) && (top[k++] = r);
  else if (straight) ((cat = 4), (top[k++] = straight));
  else if (n[a] === 3) ((cat = 3), (top[k++] = a));
  else if (n[a] === 2 && n[b] === 2) ((cat = 2), (top[k++] = a), (top[k++] = b));
  else if (n[a] === 2) ((cat = 1), (top[k++] = a));
  // the cards beside it, highest first, until there are five
  const beside = [4, 3, 1, 2, 0, 0, 0, 1, 0][cat],
    own = k;
  if (beside) for (let r = 12; r >= 1 && k < own + beside + (cat ? 0 : 1); r--) if (n[r] && !(cat && (r === top[0] || (cat === 2 && r === top[1])))) top[k++] = r;
  let v = cat;
  for (let i = 0; i < 5; i++) v = v * 13 + top[i];
  return v;
}
const cardsKind = v => Math.floor(v / 13 ** 5);
const cardsTop = (v, i) => Math.floor(v / 13 ** (4 - i)) % 13;
// that hand in words
function cardsWords(v) {
  const a = cardsTop(v, 0),
    b = cardsTop(v, 1);
  return [
    `${a} high`,
    `a pair of ${a}s`,
    `two pair, ${a}s and ${b}s`,
    `three ${a}s`,
    `a straight, up to ${a}`,
    `a flush, ${a} high`,
    `a full house, ${a}s and ${b}s`,
    `four ${a}s`,
    `a straight flush, up to ${a}`,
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
  const run = list.filter(c => c.r <= a && c.r > a - 5 && (cat === 4 || c.s === s));
  return run.filter((c, i) => run.findIndex(q => q.r === c.r) === i);
}
// a game: seats [{ id, stack, ... }] in the order they act, the dealer last. All that happens is told in G.events, in order:
// { k: "pay" (the cell to be in), "deal", "check", "call", "raise", "fold", "sweep" (bets to the middle), "board", "back" (what nobody matched), "show", "win", "over" }
function pokerGame(seats, ante = 1, rnd = Math.random) {
  return { seats: seats.map(s => ({ hole: [], bet: 0, put: 0, folded: true, out: false, ...s })), ante, rnd, board: [], deck: [], pot: 0, bet: 0, min: 0, raises: 0, need: [], turn: -1, open: false, over: true, stash: null, events: [] }; // prettier-ignore
}
const pokerLive = G => G.seats.filter(p => !p.folded);
function pokerPay(p, n) {
  n = Math.min(n, p.stack);
  p.stack -= n;
  p.bet += n;
  p.put += n;
  return n;
}
// a new hand: everyone who has cells pays one and is dealt two cards
function pokerDeal(G) {
  Object.assign(G, { board: [], deck: cardsShuffled(G.rnd), pot: 0, open: false, over: false, stash: null });
  for (const p of G.seats) Object.assign(p, { hole: [], bet: 0, put: 0, out: p.stack <= 0, folded: p.stack <= 0 });
  for (const p of pokerLive(G)) G.events.push({ k: "pay", who: p.id, n: pokerPay(p, G.ante) });
  pokerSweep(G);
  for (let i = 0; i < 2; i++) for (const p of pokerLive(G)) p.hole.push(G.deck.pop());
  G.events.push({ k: "deal" });
  pokerRound(G);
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
function pokerSweep(G) {
  let n = 0;
  for (const p of G.seats) ((n += p.bet), (p.bet = 0));
  G.pot += n;
  if (n) G.events.push({ k: "sweep", n });
}
// a round of betting begins: who has to say something
function pokerRound(G) {
  const able = G.seats.map((p, i) => i).filter(i => !G.seats[i].folded && G.seats[i].stack > 0);
  Object.assign(G, { bet: 0, min: G.ante * 2, raises: 0, need: able.length > 1 ? able : [] });
  pokerNext(G);
}
// the next to speak, or the next open cards, or the end
function pokerNext(G) {
  const live = pokerLive(G);
  if (live.length === 1) return (pokerSweep(G), pokerEnd(G));
  if (G.need.length) return void (G.turn = G.need.shift());
  G.turn = -1;
  pokerSweep(G);
  // nobody can bet any more: the cards go open before the rest of the board comes
  if (!G.open && (G.board.length === 5 || live.filter(p => p.stack > 0).length < 2)) {
    G.open = true;
    for (const p of live) G.events.push({ k: "show", who: p.id });
  }
  if (G.board.length === 5) return pokerEnd(G);
  const cards = G.deck.splice(0, G.board.length ? 1 : 3);
  G.board.push(...cards);
  G.events.push({ k: "board", cards });
  pokerRound(G);
}
// what the one whose turn it is may do: due (to stay in), the least and the most a raise can go to (0: none)
function pokerMay(G) {
  const p = G.seats[G.turn],
    due = Math.min(G.bet - p.bet, p.stack),
    most = p.bet + p.stack,
    least = Math.min(most, G.bet + G.min);
  return { due, least: most > G.bet ? least : 0, most: most > G.bet ? most : 0, all: due >= p.stack };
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
    // everybody after them has to answer it
    G.need = G.seats.map((_, i) => (G.turn + 1 + i) % G.seats.length).filter(i => i !== G.turn && !G.seats[i].folded && G.seats[i].stack > 0);
    G.events.push({ k: "raise", who: p.id, n, to, first, all: !p.stack });
  } else if (may.due) G.events.push({ k: "call", who: p.id, n: pokerPay(p, may.due), all: !p.stack });
  else G.events.push({ k: "check", who: p.id });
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
// the hand is over: what nobody matched goes back, the best hand of each pot takes it
function pokerEnd(G) {
  const by = [...G.seats].sort((a, b) => b.put - a.put),
    extra = by[0].put - by[1].put;
  if (extra && !by[0].folded) {
    by[0].stack += extra;
    by[0].put -= extra;
    G.pot -= extra;
    G.events.push({ k: "back", who: by[0].id, n: extra });
  }
  const shown = pokerLive(G).length > 1;
  for (const pot of pokerPots(G.seats)) {
    const val = p => (shown ? cardsValue([...p.hole, ...G.board]) : 1),
      best = Math.max(...pot.who.map(val)),
      won = pot.who.filter(p => val(p) === best);
    won.forEach((p, i) => {
      const n = Math.floor(pot.n / won.length) + (i < pot.n % won.length ? 1 : 0);
      p.stack += n;
      G.pot -= n;
      G.events.push({ k: "win", who: p.id, n, v: shown ? best : 0, split: won.length > 1 });
    });
  }
  Object.assign(G, { turn: -1, need: [], over: true });
  G.events.push({ k: "over" });
}
// how often these two cards win against `n` others with this board: `tries` more dealings added to o = { won, of }
function cardsOdds(o, hole, board, n, tries = 20, rnd = Math.random) {
  const used = c => [...hole, ...board].some(q => q.r === c.r && q.s === c.s);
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
// what one of them does, by how good their cards are (odds), what it costs, and who they are: tight 0..1 (what they need to stay in) and
// bluff 0..1. mood: "strong", "weak" (they bet with nothing) or null: what their body may give away
function pokerThink(G, p, odds, rnd = Math.random) {
  const live = pokerLive(G).length,
    good = odds * live, // 1: as good as anybody's
    may = pokerMay(G),
    pot = G.pot + G.seats.reduce((s, q) => s + q.bet, 0),
    price = may.due / (pot + may.due || 1),
    scare = may.due / (p.stack + 1),
    to = f => G.bet + Math.max(G.min, Math.round(pot * f));
  if (may.most && G.raises < 3 && good > 1.55 + p.tight * 0.3 && rnd() < 0.8) return { act: "raise", to: to(good > 2.2 && rnd() < 0.4 ? 1 : 0.5), mood: "strong" };
  if (may.most && G.raises < 2 && good < 0.95 && rnd() < p.bluff * (G.raises ? 0.35 : 1)) return { act: "raise", to: to(0.6), mood: "weak" };
  if (!may.due) return { act: "check", mood: null };
  if (odds > price * (0.75 + p.tight * 0.4) + scare * 0.18 * (0.5 + p.tight) || (may.due <= G.ante * 2 && good > 0.55)) return { act: "call", mood: good > 1.6 ? "strong" : null };
  return { act: "fold", mood: null };
}
// (end of the rules)

// ---------- the table: what happens, seen ----------
// The rules run ahead and tell what happened (G.events); here it is played one thing at a time, by hands: cells are carried, cards are dealt,
// held, laid open. A small lamp in the rim burns before whoever has to act. Beside each bet, and beside the pot, stands a counter.
// CARDS.on: the game you sit at, or null. The place says where: PLACE.cards { at: [x, top, z], you: the way from the middle to your chair, seats: [[person, way]...] }
// (in the order they act, the dealer in second place: he gives the cards and the first word is to the one after him).
// You play with chips, five to a cell of yours. CARD_HOST: what the people of the table do beside the game (content/bar-life.js fills it):
// bank(): { id: chips }, begin(on), trick(on), ask(on, G) -> more choices, rise(on) -> true when somebody has a word first, left(on)
const CARDS = { place: null, on: null, T: null, know: {}, per: 5, line: "", seen: "" };
const CARD_HOST = {};
const CARD = { w: 0.094, h: 0.132, t: 0.0022, gap: 0.101 },
  CARD_INK = [[0.62, 0.07, 0.05], [0.05, 0.05, 0.07], [0.04, 0.2, 0.42], [0.06, 0.3, 0.12]], // prettier-ignore
  CHIP = { r: 0.0165, h: 0.0072, high: 8, gap: 0.037 };
HOLDS.fan = { at: [0.052, 0.088, 0.018], y: [0, 0, 1], z: [-1, 0, 0], curl: 0.42, grip: "pinch" };
// a number in plain digits, middle at (0, v), h high (the kit's `digits`, but with an open nought, and as many boxes as it takes)
const CARD_DIGITS = ["ehhhhhe", "4c4444e", "eh1248v", "v2421he", "26aiv22", "vgu11he", "68guhhe", "v124888", "ehhehhe", "ehhf12c"];
function cardNumber(on, n, v, h, c) {
  const list = String(n).split(""),
    px = h / 7,
    x0 = -((list.length * 6 - 1) * px) / 2;
  list.forEach((d, i) => {
    for (let row = 0; row < 7; row++) {
      const bits = parseInt(CARD_DIGITS[d][row], 32);
      for (let a = 0; a < 5; a++) {
        if (!(bits & (16 >> a))) continue;
        let b = a;
        while (b < 4 && bits & (16 >> (b + 1))) b++;
        on(x0 + (i * 6 + a) * px, -(v + (7 - row) * px), x0 + (i * 6 + b + 1) * px, -(v + (6 - row) * px), c);
        a = b;
      }
    }
  });
}
// a card: a worn plate, zero in its middle, its face up (y), its foot towards you (z). One big number, one big pip; the back has a ring
function cardBuild(m, c) {
  const { w, h, t } = CARD,
    flat = { solid: false, rim: 0, kind: "rubber" },
    ink = CARD_INK[c.s],
    on = (x0, z0, x1, z1, col, o) => m.box(x0, t / 2, z0, x1, t / 2 + 0.0012, z1, col, { ...flat, ...o });
  m.box(-w / 2, -t / 2, -h / 2, w / 2, t / 2, h / 2, [0.8, 0.74, 0.6], flat);
  cardNumber(on, c.r, 0.004, 0.054, ink);
  const z = 0.034;
  if (c.s === 0) on(-0.0165, z - 0.0165, 0.0165, z + 0.0165, ink, { turn: [0, Math.PI / 4, 0] });
  else if (c.s === 1) (on(-0.008, z - 0.023, 0.008, z + 0.023, ink), on(-0.023, z - 0.008, -0.008, z + 0.008, ink), on(0.008, z - 0.008, 0.023, z + 0.008, ink)); // prettier-ignore
  else if (c.s === 2) (on(-0.022, z - 0.011, 0.022, z + 0.011, ink), on(-0.011, z - 0.022, 0.011, z - 0.011, ink), on(-0.011, z + 0.011, 0.011, z + 0.022, ink), on(-0.017, z - 0.017, 0.017, z + 0.017, ink)); // prettier-ignore
  else for (const q of [-0.02, 0.006]) on(-0.021, z + q, 0.021, z + q + 0.014, ink);
  const back = (x0, z0, x1, z1, y, col) => m.box(x0, -t / 2 - y, z0, x1, -t / 2, z1, col, flat);
  back(-w / 2, -h / 2, w / 2, h / 2, 0.0006, [0.24, 0.08, 0.06]);
  back(-w / 2 + 0.008, -h / 2 + 0.008, w / 2 - 0.008, h / 2 - 0.008, 0.0012, [0.42, 0.22, 0.1]);
  back(-w / 2 + 0.012, -h / 2 + 0.012, w / 2 - 0.012, h / 2 - 0.012, 0.0018, [0.2, 0.06, 0.05]);
  back(-0.017, -0.017, 0.017, 0.017, 0.0024, [0.5, 0.28, 0.12]);
}
// a point of the table: `out` from its middle towards the seat at way `a`, `side` to the right of who sits there
function cardSpot(a, out, side = 0, y = 0, o = [0, 0, 0]) {
  const c = Math.cos(a),
    s = Math.sin(a),
    at = PLACE.cards.at;
  o[0] = at[0] + c * out + s * side;
  o[1] = at[1] + y;
  o[2] = at[2] + s * out - c * side;
  return o;
}
// small things that lie on the table and turn with it: boxes round a zero, x to your right, y up, z towards you
function cardThing(name, at, fill) {
  const m = new Mover("cards:" + name, PLACE.room ? roomAt(at[0], 1, at[2]) : PLACE.rooms[0], at),
    a = PLACE.cards.you,
    F = newFrame();
  if (fill) fill(m);
  m.fx = true;
  m.mat = new Float32Array(16);
  vset(F.x, Math.sin(a), 0, -Math.cos(a));
  vset(F.z, Math.cos(a), 0, Math.sin(a));
  vcopy(F.p, at);
  PLACE.movers.push(m);
  const it = { m, F, n: -1 };
  thingAt(it, at);
  return it;
}
function thingAt(it, at) {
  vcopy(it.F.p, at);
  vcopy(it.m.at, at);
  frameMat(it.m, it.F);
}
// a pile of cells: orange ones for five, pale ones for one, in columns you can count
function pileSet(it, n) {
  if (it.n === n) return;
  it.n = n;
  const m = it.m,
    five = Math.floor(n / 5),
    cols = [];
  for (let i = five; i > 0; i -= CHIP.high) cols.push([Math.min(i, CHIP.high), [0.74, 0.32, 0.1]]);
  if (n % 5) cols.push([n % 5, [0.66, 0.66, 0.62]]);
  m.list.length = 0;
  it.h = 0;
  const per = Math.max(1, cols.length > 5 ? Math.ceil(cols.length / 2) : cols.length);
  cols.forEach(([k, c], i) => {
    const x = ((i % per) - (per - 1) / 2) * CHIP.gap,
      z = Math.floor(i / per) * -CHIP.gap,
      r = CHIP.r;
    for (let j = 0; j < k; j++) {
      const y = j * CHIP.h,
        q = c.map(v => v * (j & 1 ? 0.62 : 1)),
        off = (hash(i * 7 + j * 3.1 + n) - 0.5) * 0.003;
      m.box(x - r + off, y, z - r * 0.62, x + r + off, y + CHIP.h - 0.0008, z + r * 0.62, q, { solid: false, rim: 0, wear: 0.2 });
      m.box(x - r * 0.62 + off, y, z - r, x + r * 0.62 + off, y + CHIP.h - 0.0012, z + r, q, { solid: false, rim: 0, wear: 0.2 });
    }
    it.h = Math.max(it.h, k * CHIP.h);
  });
  m.hidden = !n;
  m.dirty = true;
}
// a counter: a small dark wedge with lit digits that lean towards you
function counterSet(it, n) {
  if (it.n === n) return;
  it.n = n;
  const m = it.m,
    lean = { turn: [0.7, 0, 0], pivot: [0, 0, 0], solid: false };
  m.list.length = 0;
  m.box(-0.056, -0.012, -0.03, 0.056, 0.008, 0.03, [0.1, 0.09, 0.1], { ...lean, wear: 0.8 });
  m.box(-0.051, 0.008, -0.0255, 0.051, 0.0092, 0.0255, [0.015, 0.012, 0.014], { ...lean, rim: 0, kind: "rubber" });
  if (n) cardNumber((x0, z0, x1, z1, c) => m.box(x0, 0.0092, z0, x1, 0.0102, z1, c, { ...lean, rim: 0, glow: 0.3, lampless: true }), n, n > 99 ? -0.017 : -0.02, n > 99 ? 0.034 : 0.04, [1, 0.6, 0.2]);
  m.dirty = true;
}
// the lamp in the table before somebody: a bar of glass in a dark frame, its light on the mat round it
function cardLampBuild(m, flat, on) {
  const bar = (l, w, y0, y1, c, o) => m.box(flat ? -w : -l, y0, flat ? -l : -w, flat ? w : l, y1, flat ? l : w, c, { solid: false, rim: 0, ...o });
  if (on) (bar(0.105, 0.03, 0, 0.0012, [0.5, 0.2, 0.04], { glow: 0.16, lampless: true }), bar(0.088, 0.017, 0, 0.003, [0.9, 0.42, 0.1], { glow: 0.3, lampless: true }));
  bar(0.076, 0.0125, 0, 0.007, [0.1, 0.08, 0.08]);
  bar(0.07, 0.008, 0.007, 0.011, on ? [1, 0.72, 0.3] : [0.16, 0.09, 0.05], on ? { glow: 1, lampless: true } : {});
}
// lay out the table of the place you are in
function cardsMake() {
  const D = PLACE.cards,
    T = (CARDS.T = { place: PLACE, seats: [], cards: {}, moving: [], turn: v3() });
  CARDS.place = PLACE;
  CARDS.on = null;
  for (const [id, a] of [["you", D.you], ...D.seats]) {
    const at = (out, side, y) => cardSpot(a, out, side, y),
      flat = Math.abs(Math.sin(a - D.you)) > 0.5, // (who sits at your sides)
      p = PEOPLE.find(q => q.id === id) || null,
      bet = id === "you" ? at(0.195, 0.05) : at(flat ? 0.36 : 0.3, 0),
      s = { id, a, p, name: p ? p.name : "You", fan: [], bet, stackAt: id === "you" ? at(0.31, 0.3) : at(0.46, 0.17), home: id === "you" ? at(0.44, 0.36, 0.001) : at(0.5, 0.32, 0.001), lay: at(id === "you" ? 0.36 : 0.43, -0.09), f: [-Math.cos(a), 0, -Math.sin(a)], eye: id === "you" ? at(0.7, 0, 0.5) : null }; // prettier-ignore
    s.stack = cardThing("stack:" + id, s.stackAt);
    s.put = cardThing("bet:" + id, bet);
    s.hand = cardThing("carry:" + id, s.stackAt);
    const you = [Math.cos(D.you), Math.sin(D.you)],
      right = [Math.sin(D.you), -Math.cos(D.you)],
      off = flat ? [-0.075 * you[0], -0.075 * you[1]] : [0.1 * right[0], 0.1 * right[1]];
    s.count = cardThing("count:" + id, [bet[0] + off[0], bet[1] + 0.022, bet[2] + off[1]]);
    counterSet(s.count, 0);
    for (const on of [0, 1]) s["lamp" + on] = cardThing("turn:" + id, id === "you" ? at(0.268, 0.03) : at(0.54, 0), m => cardLampBuild(m, flat, on));
    pileSet(s.stack, id === "you" ? 0 : ((CARD_HOST.bank && CARD_HOST.bank()) || {})[id] ?? 40);
    pileSet(s.put, 0);
    pileSet(s.hand, 0);
    T.seats.push(s);
  }
  const back = a => D.you + Math.PI + a;
  T.pot = cardThing("pot", cardSpot(back(0), 0.125, 0.05));
  T.potCount = cardThing("potcount", cardSpot(back(0), 0.13, -0.1, 0.022));
  T.ride = cardThing("ride", cardSpot(back(0), 0.125, 0.05));
  pileSet(T.pot, 0);
  pileSet(T.ride, 0);
  counterSet(T.potCount, 0);
  T.dealer = T.seats.find(s => s.id === D.seats[1][0]);
  T.deckAt = cardSpot(T.dealer.a, 0.42, -0.2);
  T.muckAt = cardSpot(T.dealer.a, 0.27, -0.27);
  T.deck = cardThing("deck", T.deckAt, m => {
    for (let i = 0; i < 9; i++) m.box(-CARD.w / 2 + (i % 2) * 0.001, i * 0.003, -CARD.h / 2, CARD.w / 2, i * 0.003 + 0.0026, CARD.h / 2, i % 2 ? [0.4, 0.36, 0.3] : [0.24, 0.08, 0.06], { solid: false, rim: 0, kind: "rubber" }); // prettier-ignore
    m.box(-0.017, 0.0266, -0.017, 0.017, 0.0275, 0.017, [0.5, 0.28, 0.12], { solid: false, rim: 0, kind: "rubber" });
  });
  // the light under the cards that win
  T.marks = Array.from({ length: 7 }, () => {
    const it = cardThing("mark", T.deckAt, m => m.box(-CARD.w / 2 - 0.007, -0.004, -CARD.h / 2 - 0.007, CARD.w / 2 + 0.007, -0.002, CARD.h / 2 + 0.007, [1, 0.6, 0.18], { glow: 0.45, solid: false, lampless: true, rim: 0 })); // prettier-ignore
    it.m.hidden = true;
    return it;
  });
  for (let s = 0; s < 4; s++)
    for (let r = 1; r <= 12; r++) {
      const it = cardThing("card", T.deckAt, m => cardBuild(m, { r, s }));
      Object.assign(it, { r, s, k: 1, dur: 1, face: -1, lift: 0, by: null, j: 0, from: newFrame(), to: newFrame(), p: v3() });
      it.m.hidden = true;
      T.cards[r + "." + s] = it;
    }
  PLACE.uses.push({
    at: cardSpot(D.you, 0.86, 0, 0.12),
    near: 2.1,
    say: () => (CARDS.on || BODY.pose ? "" : "Sit in"),
    go: () => (CARD_HOST.welcome ? CARD_HOST.welcome() : cardsSit()),
  });
  cardsEl();
}
const cardIt = c => CARDS.T.cards[c.r + "." + c.s];
// send a card somewhere: { p, face: 1 up, -1 down, by: who holds it, j: which of the two, dur, lift }
function cardGo(it, o) {
  frameCopy(it.from, it.F);
  Object.assign(it, { k: 0, dur: 0.3, lift: 0.03, by: null, arm: 0, raise: 0, ...o });
  if (o.p) it.p = [...o.p];
  if (!CARDS.T.moving.includes(it)) CARDS.T.moving.push(it);
  it.m.hidden = false;
  it.m.eye = false;
}
const CARD_UP = v3();
// where a card should be now, into it.to
function cardTarget(it) {
  const F = it.to,
    a = PLACE.cards.you;
  if (it.by && it.by.p) {
    itemInHand(F, it.by.p, it.arm || 0, "fan");
    if (!it.arm) cardFan(F, it.j, 0.027);
    return;
  }
  vset(F.x, Math.sin(a) * it.face, 0, -Math.cos(a) * it.face);
  vset(F.y, 0, it.face, 0);
  vset(F.z, Math.cos(a), 0, Math.sin(a));
  vcopy(F.p, it.p);
  F.p[1] += CARD.t / 2 + 0.003 + (it.raise || 0);
}
// one of the two cards in a hand: beside the other, leaning away from it
function cardFan(F, j, apart) {
  const s = j ? 1 : -1,
    t = 0.13 * s,
    c = Math.cos(t),
    q = Math.sin(t);
  for (let i = 0; i < 3; i++) {
    const x = F.x[i],
      z = F.z[i];
    F.p[i] += x * apart * s + F.y[i] * (j ? 0.003 : 0);
    F.x[i] = x * c + z * q;
    F.z[i] = z * c - x * q;
  }
}
// from one frame to another, turning the shortest way (or over its side)
function cardMix(o, a, b, k) {
  const d = clamp(vdot(a.y, b.y), -1, 1),
    ang = Math.acos(d);
  vmix(o.p, a.p, b.p, k);
  if (ang > 0.01) {
    if (d < -0.98) vcopy(CARD_T1, a.x);
    else vunit(vadd(CARD_T1, b.y, a.y, -d));
    const c = Math.cos(ang * k),
      s = Math.sin(ang * k);
    for (let i = 0; i < 3; i++) o.y[i] = a.y[i] * c + CARD_T1[i] * s;
  } else vcopy(o.y, b.y);
  vmix(o.z, a.z, b.z, k);
  vunit(vadd(o.z, o.z, o.y, -vdot(o.z, o.y)));
  vcross(o.x, o.y, o.z);
}
const CARD_T1 = v3();
function cardsMove(dt) {
  const L = CARDS.T.moving;
  for (let i = L.length; i--; ) {
    const it = L[i];
    if (it.wait > 0) {
      it.wait -= dt;
      continue;
    }
    it.k = Math.min(1, it.k + dt / it.dur);
    if (it.by && !it.by.p) continue; // (yours: cardsHeld)
    cardTarget(it);
    const k = smooth(it.k);
    if (k < 1) (cardMix(it.F, it.from, it.to, k), (it.F.p[1] += Math.sin(Math.PI * k) * it.lift));
    else frameCopy(it.F, it.to);
    vcopy(it.m.at, it.F.p);
    frameMat(it.m, it.F);
    if (it.k >= 1 && !it.by) (L.splice(i, 1), it.then && (it.then(), (it.then = null)));
  }
}
// your own two: they stand in your left hand, so they are placed after it is (and drawn with it)
function cardsHeld() {
  const T = CARDS.T;
  if (!T || T.place !== PLACE) return;
  for (const it of T.moving) {
    if (!it.by || it.by.p || it.wait > 0) continue;
    const f = HANDS.arms[-1].last.f,
      F = it.to,
      k = smooth(it.k);
    for (let i = 0; i < 3; i++) {
      F.y[i] = -f.y[i];
      F.p[i] = f.p[i] + f.x[i] * 0.088 - f.y[i] * 0.021;
      CARD_UP[i] = i === 1 ? -1 : 0;
    }
    vunit(vadd(F.z, CARD_UP, F.y, -vdot(CARD_UP, F.y)));
    vcross(F.x, F.y, F.z);
    vadd(F.p, F.p, F.z, -0.05);
    cardFan(F, it.j, 0.041);
    if (k < 1) cardMix(it.F, it.from, F, k);
    else frameCopy(it.F, F);
    it.m.eye = k > 0.5;
    if (it.m.eye) handEyeMat(it.F, EYE, it.m.mat);
    else frameMat(it.m, it.F);
    const small = 1 - 0.2 * k; // (a little smaller than on the table, so that they do not hide it)
    for (let i = 0; i < 12; i++) if ((i & 3) < 3) it.m.mat[i] *= small;
    vcopy(it.m.at, it.F.p);
  }
}
{
  const place = handsPlace;
  handsPlace = cam => (place(cam), cardsHeld());
}

// ---------- you ----------
// your left hand: up with the cards, its back to the others. Your right: a list of places to go to, one after another
const YOURS = { list: [], i: 0, t: 0, from: v3(), at: v3(), n: [0, 1, 0], left: { at: [0, 0, 0], n: [0, 0, 0], still: [0.1, 0.5, 0.86], form: "flat" } };
function yoursHold() {
  const g = YOURS.left,
    y = PLACE.cards.you;
  const tall = clamp(innerWidth / innerHeight / 1.4, 0, 1); // (a phone held upright sees little to the sides)
  cardSpot(y, 0.47 + 0.02 * (1 - tall), lerp(0.05, -0.27, tall), lerp(0.05, 0.1, tall), g.at);
  const e = cardSpot(y, 0.7, 0, 0.55);
  for (let i = 0; i < 3; i++) g.n[i] = g.at[i] - e[i];
  vunit(g.n);
  handTouch(-1, g, 0.5);
}
// the way your fingers point is seen from your eyes, and the hand stays where it is while you look round
function yoursTurn() {
  const off = PLACE.cards.you + Math.PI - BODY.yaw,
    c = Math.cos(off),
    s = Math.sin(off),
    S = YOURS.left.still;
  S[0] = 0.12 * c - 0.5 * s;
  S[1] = 0.12 * s + 0.5 * c;
}
// steps: [{ to: [x, y, z], dur, form, then, carry }], the hand rests on the table in the end
function yoursDo(steps) {
  YOURS.list = steps;
  YOURS.i = 0;
  YOURS.t = 0;
  yoursNext();
}
function yoursNext() {
  const s = YOURS.list[YOURS.i];
  if (!s) return;
  vcopy(YOURS.from, YOURS.at);
  YOURS.t = 0;
  if (!YOURS.i || s.form) {
    vcopy(YOURS.from, s.to);
    vcopy(YOURS.at, s.to);
    handTouch(1, { at: YOURS.at, n: YOURS.n, form: s.form || "take", along: YOURS.along }, s.dur);
  }
}
function yoursTick(dt) {
  const s = YOURS.list[YOURS.i];
  if (!s) return;
  YOURS.t += dt;
  const k = smooth(Math.min(1, YOURS.t / s.dur));
  vmix(YOURS.at, YOURS.from, s.to, k);
  if (s.lift) YOURS.at[1] += Math.sin(Math.PI * k) * s.lift;
  if (s.carry) {
    // what is under your hand goes along with it
    const it = s.carry;
    vset(CARD_UP, YOURS.at[0], YOURS.at[1] - (it.h || 0) - 0.002, YOURS.at[2]);
    thingAt(it, CARD_UP);
  }
  if (YOURS.t < s.dur) return;
  if (s.then) s.then();
  YOURS.i++;
  yoursNext();
}
// sit down at the empty chair: round its side, down, in
// `cells` of your own go into chips
function cardsSit(cells = Math.min(8, QUEST.cells)) {
  const y = PLACE.cards.you,
    face = y + Math.PI,
    top = PLACE.cards.at[1],
    turn = BODY.yaw + Math.atan2(Math.sin(face - BODY.yaw), Math.cos(face - BODY.yaw)),
    left = (BODY.x - PLACE.cards.at[0]) * Math.sin(y) - (BODY.z - PLACE.cards.at[2]) * Math.cos(y) < 0 ? -1 : 1, // the side you stand at
    a = cardSpot(y, 0.98, 0.5 * left),
    b = cardSpot(y, 0.84, 0),
    c = cardSpot(y, 0.73, 0),
    floor = BODY.y,
    e = bodyCam(1).eye,
    key = (t, p, h, yaw, pitch) => [t, p[0], h, p[2], yaw, pitch, 0],
    keys = [key(1.3, [e[0], 0, e[2]], e[1], BODY.yaw, BODY.pitch), key(2.2, a, floor + 1.6, turn, -0.3), key(3.1, b, floor + 1.34, turn, -0.45), key(3.7, c, floor + top + 0.57, turn, -0.52), key(1e6, c, floor + top + 0.57, turn, -0.52)], // prettier-ignore
    leg = (t, hip, h, foot) => [t, hip[0], floor + h, hip[2], foot[0], floor + SELF.ankle, foot[2], 0],
    in1 = cardSpot(y, 0.86, 0),
    ft = cardSpot(y, 0.44, 0.0);
  handFree(1);
  bodyPose(keys, null, false);
  BODY.pose.t = 1.3;
  BODY.pose.legs = [leg(1.3, [e[0], 0, e[2]], 0.93, [e[0], 0, e[2]]), leg(2.2, a, 0.92, a), leg(3.1, in1, 0.55, ft), leg(3.7, in1, 0.53, ft), leg(1e6, in1, 0.53, ft)]; // prettier-ignore
  sfx("cloth", null, 0.7);
  const T = CARDS.T;
  // the ones who act: you first after the dealer? no: the one after the dealer; the dealer last
  const order = [...PLACE.cards.seats.slice(2).map(q => q[0]), "you", PLACE.cards.seats[0][0], PLACE.cards.seats[1][0]];
  const bank = (CARD_HOST.bank && CARD_HOST.bank()) || {},
    mine = cells * CARDS.per + (MINDS.keep.odd || 0),
    G = pokerGame(order.map(id => ({ id, stack: id === "you" ? mine : (bank[id] ?? 40), ...(CARD_FOLK[id] || {}) })), 1); // prettier-ignore
  QUEST.cells -= cells;
  QUEST.showCells = 4;
  MINDS.keep.odd = 0;
  CARDS.on = { G, wait: 2.7, busy: 0, think: null, hand: 0, shown: 0, start: mine, next: null, lean: 0, low: [...c, floor + top + 0.57] };
  T.potN = 0;
  T.board = null;
  T.muck = 0;
  pileSet(T.pot, 0);
  counterSet(T.potCount, 0);
  for (const s of T.seats) (pileSet(s.stack, G.seats.find(p => p.id === s.id).stack), pileSet(s.put, 0), counterSet(s.count, 0), (s.acting = 0));
  if (CARD_HOST.begin) CARD_HOST.begin(CARDS.on);
  el("hud").classList.add("cards");
  for (const s of T.seats) if (s.p) (delete SCENES.actors[s.id], cardsHome(s, 0.8), personLook(s.p, cardsEyes("you")));
  cardsLine("", "");
}
// up again, and away from the table
function cardsLeave() {
  const y = PLACE.cards.you,
    b = cardSpot(y, 0.8, 0),
    out = cardSpot(y, 1.02, -0.62),
    e = bodyCam(1).eye,
    yaw = BODY.yaw,
    on = CARDS.on,
    you = on.G.seats.find(p => p.id === "you"),
    got = Math.floor(you.stack / CARDS.per);
  // your chips are cells again; what is left over waits for you at the table
  QUEST.cells += got;
  if (got) ((QUEST.showCells = 4), sfx("cell", e, 0.7));
  MINDS.keep.odd = you.stack % CARDS.per;
  pileSet(CARDS.T.seats[0].stack, 0);
  for (const s of CARDS.T.seats) (pileSet(s.put, 0), counterSet(s.count, 0));
  el("hud").classList.remove("cards");
  if (CARD_HOST.left) CARD_HOST.left(on);
  cardsClear();
  handFree(-1);
  handFree(1);
  YOURS.list = [];
  CARDS.on = null;
  for (const s of CARDS.T.seats) (cardsLamp(s, 0), s.p && (armLap(s.p, 0, 0.8), personLook(s.p, null), (s.p.leanWant = 0)));
  bodyPose([[1.3, e[0], e[1], e[2], yaw, BODY.pitch, 0], [2.0, b[0], BODY.y + 1.35, b[2], yaw, -0.25, 0], [2.8, out[0], BODY.y + WALK.eye, out[2], yaw, -0.05, 0]], saveNow); // prettier-ignore
  BODY.pose.t = 1.3;
  sfx("cloth", null, 0.7);
  cardsLine("", "");
}

// ---------- the others: what their hands do ----------
const CARD_DOWN = [0, -1, 0];
const seatOf = id => CARDS.T.seats.find(s => s.id === id);
const cardsEyes = id => (id === "you" ? seatOf("you").eye : seatOf(id).p.head_);
// have you nothing more to say in this hand (folded, or all in)?
const cardsOut = () => {
  const you = CARDS.on.G.seats.find(p => p.id === "you");
  return CARDS.on.hand > 0 && (you.folded || (!you.stack && !CARDS.on.G.over));
};
const cardsQuick = () => (CARDS.on && cardsOut() ? 0.36 : 0.85); // once you are out of the hand it goes quicker
// the right hand back to its place on the table's edge
function cardsHome(s, dur = 0.5) {
  armTouch(s.p, 1, s.home, CARD_DOWN, dur, 0.3, "palm", s.f);
}
// everybody's lamp but one goes out
function cardsLamp(s, on) {
  s.lamp1.m.hidden = !on;
  s.lamp0.m.hidden = !!on;
}
const pileTop = (at, h) => [at[0], at[1] + h + 0.012, at[2]];
// carry n cells from one's stack to a spot: `land` as they are there
function cardsCarry(s, n, to, land) {
  const q = cardsQuick(),
    take = () => {
      pileSet(s.hand, n);
      pileSet(s.stack, Math.max(0, s.stack.n - n));
      sfx("cell", s.stackAt, 0.35);
    },
    drop = () => {
      thingAt(s.hand, to);
      land();
      pileSet(s.hand, 0);
      sfx("cell", to, 0.6);
    };
  if (!s.p) {
    yoursDo([
      { to: pileTop(s.stackAt, s.stack.h), dur: 0.34, form: "take", then: take },
      { to: pileTop(to, 0.03), dur: 0.42, lift: 0.07, carry: s.hand, then: drop },
      { to: s.home, dur: 0.4, form: "flat" },
    ]);
    return null;
  }
  return [
    ["touch", 1, pileTop(s.stackAt, s.stack.h), CARD_DOWN, 0.34 * q, 0.55, "hold", s.f],
    ["call", () => (take(), (s.carrying = true))],
    ["touch", 1, pileTop(to, 0.03), CARD_DOWN, 0.38 * q, 0.55, "hold", s.f],
    ["call", () => ((s.carrying = false), drop())],
    CARD_ON,
    ["touch", 1, s.home, CARD_DOWN, 0.34, 0.3, "palm", s.f],
  ];
}
// play somebody's steps, and go on with the game when they are done
// (from the step CARD_ON on the game goes on already, while the hand still goes home)
const CARD_ON = ["wait", 0];
function cardsBeat(s, steps, extra = 0) {
  const on = CARDS.on,
    done = ["call", () => (on.busy--, s.acting--, (on.wait = Math.max(on.wait, extra)))],
    i = steps.indexOf(CARD_ON);
  on.busy++;
  s.acting = (s.acting || 0) + 1;
  actorRun(s.id, i < 0 ? [...steps, done] : [...steps.slice(0, i), done, ...steps.slice(i + 1)]);
}
// a sign: what a body gives away. It is played while they think, before the cells go in
function cardsTell(s, mood) {
  const p = s.p,
    k = s.id;
  if (k === "kesh" && mood === "strong") p.leanWant = 0.42;
  if (k === "kesh" && mood === "weak") {
    const rub = z => ["touch", 1, out => vset(out, lerp(p.arms[0].el[0], p.arms[0].wr[0], z), lerp(p.arms[0].el[1], p.arms[0].wr[1], z) + 0.045, lerp(p.arms[0].el[2], p.arms[0].wr[2], z)), CARD_DOWN, 0.28, 0.6, "palm"]; // prettier-ignore
    return [rub(0.85), rub(0.6), rub(0.88), rub(0.62), rub(0.85), ["touch", 1, s.home, CARD_DOWN, 0.4, 0.3, "palm", s.f]];
  }
  if (k === "vash" && mood === "strong") personLook(p, cardsEyes("you"));
  if (k === "vash" && mood === "weak") personLook(p, cardSpot(s.a, -1.2, 3.4, 0.9));
  if (k === "imre" && mood === "strong") p.leanWant = -0.2;
  if (k === "imre" && mood === "weak") {
    const up = [s.home[0], s.home[1] + 0.03, s.home[2]],
      tap = [["touch", 1, up, CARD_DOWN, 0.09, 0.45, "palm", s.f], ["touch", 1, s.home, CARD_DOWN, 0.07, 0.3, "palm", s.f], ["sfx", "knock", 0.12, s.home]]; // prettier-ignore
    return [...tap, ...tap, ...tap, ["wait", 0.2], ...tap, ...tap, ...tap];
  }
  return [["wait", 0.6]];
}

// ---------- the game goes on ----------
// every frame, from the place
function cardsTick(dt) {
  if (!PLACE.cards) return;
  if (CARDS.place !== PLACE) {
    if (SCENES.place !== PLACE || !PEOPLE.length) return;
    cardsMake();
  }
  const T = CARDS.T,
    on = CARDS.on;
  for (const s of T.seats)
    if (s.p) {
      s.p.head();
      if (s.carrying) {
        const h = s.p.arms[1].touch;
        vset(CARD_UP, h[0], h[1] - s.hand.h - 0.012, h[2]);
        thingAt(s.hand, CARD_UP);
      }
    }
  cardsMove(dt);
  cardsSlide(dt);
  if (!on) return;
  yoursTurn();
  yoursTick(dt);
  cardsLean(dt);
  const G = on.G,
    e = G.events[0];
  if (on.wait > 0) return void (on.wait -= dt);
  if (TALK.on) return;
  // once you are out, they do not wait for each other's hands
  if (cardsOut() && on.busy > 0 && !on.next && !YOURS.list[YOURS.i]) {
    if (e) return e.k in CARD_WORD && !seatOf(e.who).acting ? cardsPlay(G.events.shift()) : undefined;
    if (!G.over && !seatOf(G.seats[G.turn].id).acting) return cardsThink(G, G.seats[G.turn], seatOf(G.seats[G.turn].id), dt);
  }
  if (on.busy > 0 || YOURS.list[YOURS.i]) return;
  if (on.next) {
    const f = on.next;
    on.next = null;
    return f();
  }
  if (G.events.length) return cardsPlay(G.events.shift());
  if (G.over) return cardsBetween();
  const p = G.seats[G.turn],
    s = seatOf(p.id);
  for (const q of T.seats) cardsLamp(q, q === s);
  if (!s.p) return cardsAsk(G, p);
  cardsThink(G, p, s, dt);
}
const CARD_WORD = { check: 1, call: 1, raise: 1, fold: 1 };
// when cards are shown you lean in over the table, and back again after
function cardsLean(dt) {
  const on = CARDS.on,
    keys = BODY.pose && BODY.pose.keys,
    a = PLACE.cards.you;
  if (!keys || keys.length < 5) return;
  on.leaned = lerp(on.leaned || 0, on.lean, 1 - Math.exp(-3.5 * dt));
  const k = on.leaned;
  for (const q of keys.slice(3)) {
    q[1] = on.low[0] - Math.cos(a) * 0.2 * k;
    q[2] = on.low[3] + 0.05 * k;
    q[3] = on.low[2] - Math.sin(a) * 0.2 * k;
  }
}
// one of them thinks: a look at their cards, at you; the sums are done a few at a time; the sign, then the act
function cardsThink(G, p, s, dt) {
  const on = CARDS.on;
  let H = on.think;
  if (!H || H.p !== p) {
    H = on.think = { p, t: 0, odds: { won: 0, of: 0 }, long: cardsOut() ? 0.05 : 0.3 + Math.random() * 0.45, did: false };
    personLook(s.p, s.fan.length ? s.fan[0].F.p : null);
    for (const q of CARDS.T.seats) if (q.p && q !== s) personLook(q.p, cardsEyes(s.id));
  }
  H.t += dt;
  const many = cardsOut() ? 48 : 120;
  if (H.odds.of < many) cardsOdds(H.odds, p.hole, G.board, pokerLive(G).length - 1, 5);
  if (H.t > 0.4 && !H.up) ((H.up = true), personLook(s.p, CARDS.T.pot.F.p));
  if (H.t < H.long || H.odds.of < many) return;
  if (!H.act) {
    H.act = pokerThink(G, p, H.odds.won / H.odds.of);
    if (p.gives) H.act = { act: "fold" }; // (he has been told to)
    if (H.act.mood && !cardsOut() && Math.random() < 0.85) {
      const steps = cardsTell(s, H.act.mood),
        know = (CARDS.know[s.id] || {})[H.act.mood];
      p.told = H.act.mood;
      cardsLine(null, p.see[H.act.mood] + (know ? (H.act.mood === "weak" ? ". Last time: nothing" : ". Last time: good cards") : ""));
      return cardsBeat(s, steps, 0.15);
    }
  }
  on.think = null;
  pokerAct(G, H.act);
}
// your turn: what you can do, as choices
function cardsAsk(G, p) {
  const may = pokerMay(G),
    pot = G.pot + G.seats.reduce((s, q) => s + q.bet, 0),
    word = G.bet ? "Raise to " : "Bet ",
    opts = [],
    act = d => () => ((CARDS.on.think = null), pokerAct(G, d)),
    sum = f => Math.min(may.most, Math.max(may.least, G.bet + Math.round(pot * f)));
  for (const q of CARDS.T.seats) if (q.p) personLook(q.p, cardsEyes("you"));
  opts.push(may.due ? [may.all ? `Call with all you have (${may.due})` : `Call: put in ${may.due}`, null, act({ act: "call" })] : ["Check: put in nothing", null, act({ act: "check" })]); // prettier-ignore
  if (may.most) {
    const a = sum(0.5),
      b = sum(1);
    if (a < may.most) opts.push([word + a, null, act({ act: "raise", to: a })]);
    if (b < may.most && b > a) opts.push([word + b, null, act({ act: "raise", to: b })]);
    opts.push([`All in: ${p.stack}`, null, act({ act: "raise", to: may.most })]);
  }
  if (may.due) opts.push(["Fold: give up your cards", null, act({ act: "fold" })]);
  if (CARD_HOST.ask) opts.push(...CARD_HOST.ask(CARDS.on, G));
  if (CARD_HOST.trick) CARD_HOST.trick(CARDS.on, G);
  cardsLine(null, `Your turn. ${pot} in the middle, ${may.due ? may.due + " to stay in" : "nothing to pay"}`);
  cardsChoose(opts);
}
// the choices stand where those of a talk do, and are picked the same way (keys, mouse, pad, thumbs)
function cardsChoose(opts) {
  const id = "cards" + ++CARDS.on.shown;
  Object.assign(TALK, { on: { nodes: {} }, person: { name: "" }, node: { say: [], opts }, id, page: 0, done: null });
  hudShow(el("said"), false);
  hudShow(el("talk"), true);
  talkChoices(opts);
}
// between two hands
function cardsBetween() {
  const on = CARDS.on,
    G = on.G,
    you = G.seats.find(p => p.id === "you"),
    left = G.seats.filter(p => p.stack > 0).length,
    rise = () => (CARD_HOST.rise && CARD_HOST.rise(on)) || cardsLeave(),
    up = ["Get up from the table", null, () => (on.next = rise)],
    cells = you.stack >= CARDS.per ? `, worth ${Math.floor(you.stack / CARDS.per)} cells` : "";
  for (const s of CARDS.T.seats) cardsLamp(s, 0);
  if (!on.hand) return cardsNewHand();
  if (you.stack <= 0) return (cardsLine("You have no chips left", ""), cardsChoose([up]));
  if (left < 2) return (cardsLine(`You have every chip on the table: ${you.stack}${cells}`, ""), cardsChoose([up]));
  cardsLine(`You have ${you.stack} chips${cells}`, "");
  cardsChoose([["Deal me in (1 chip)", null, cardsNewHand], up]);
}
function cardsNewHand() {
  const on = CARDS.on;
  on.hand++;
  cardsClear();
  cardsFirst(on.G);
  if (CARD_HOST.deal) CARD_HOST.deal(on, on.G);
}
const cardsFirst = G => ((G.events.length = 0), pokerDeal(G));
// chips from one seat to another outside the game (a debt, a gift, a price)
function cardsGive(from, to, n) {
  const G = CARDS.on.G,
    a = G.seats.find(p => p.id === from),
    b = G.seats.find(p => p.id === to),
    A = seatOf(from),
    B = seatOf(to),
    T = CARDS.T;
  n = Math.min(n, a.stack);
  if (!n) return 0;
  a.stack -= n;
  b.stack += n;
  pileSet(A.stack, a.stack);
  pileSet(T.ride, n);
  thingAt(T.ride, A.stackAt);
  sfx("cell", A.stackAt, 0.6);
  CARDS.on.busy++;
  pileSlide(T.ride, B.stackAt, 0.8, () => (pileSet(T.ride, 0), pileSet(B.stack, b.stack), sfx("cell", B.stackAt, 0.7), CARDS.on && CARDS.on.busy--));
  return n;
}
// all the cards back to the deck
function cardsClear() {
  const T = CARDS.T;
  for (const m of T.marks) m.m.hidden = true;
  for (const k in T.cards) {
    const it = T.cards[k];
    if (it.m.hidden) continue;
    cardGo(it, { p: T.deckAt, face: -1, dur: 0.4, then: () => (it.m.hidden = true) });
  }
  for (const s of T.seats) {
    if (s.fan.length && s.p) armLap(s.p, 0, 0.6);
    s.fan = [];
  }
  handFree(-1);
}
// piles that slide by themselves over the table (to the middle, to who wins)
const CARD_SLIDES = [];
function pileSlide(it, to, dur, then) {
  CARD_SLIDES.push({ it, from: [...it.F.p], to: [...to], t: 0, dur, then });
}
function cardsSlide(dt) {
  for (let i = CARD_SLIDES.length; i--; ) {
    const s = CARD_SLIDES[i];
    s.t = Math.min(1, s.t + dt / s.dur);
    thingAt(s.it, vmix(CARD_UP, s.from, s.to, smooth(s.t)));
    if (s.t >= 1) (CARD_SLIDES.splice(i, 1), s.then && s.then());
  }
}
const cardsAll = s => (s.p ? personLook(s.p, null) : null);
// one thing that happened, played out
function cardsPlay(e) {
  const T = CARDS.T,
    on = CARDS.on,
    G = on.G,
    s = e.who && seatOf(e.who),
    q = cardsQuick(),
    you = seatOf("you"),
    who = s && (s.p ? s.name : "You"),
    verb = (a, b) => (s.p ? a : b),
    bet = n => () => (pileSet(s.put, Math.max(0, s.put.n) + n), counterSet(s.count, s.put.n));
  if (e.k === "pay") {
    // everybody's one cell at the same time
    const steps = cardsCarry(s, e.n, s.bet, bet(e.n));
    if (steps) cardsBeat(s, [["look", s.stackAt], ...steps]);
    if (G.events[0] && G.events[0].k === "pay") cardsPlay(G.events.shift());
    else cardsLine("", "One chip each to be dealt in");
  } else if (e.k === "sweep") {
    // the dealer pulls all bets to the middle
    const D = T.dealer,
      n = e.n;
    cardsBeat(D, [
      ["look", T.pot.F.p],
      ["set", "leanWant", 0.4],
      ["touch", 1, cardSpot(D.a, 0.24, 0.02, 0.05), CARD_DOWN, 0.45 * q, 0.4, "palm", D.f],
      ["call", () => ((D.p.leanWant = 0), sfx("cell", T.pot.F.p, 0.5), pileSet(T.pot, (T.potN += n)), counterSet(T.potCount, T.potN))],
      CARD_ON,
      ["touch", 1, D.home, CARD_DOWN, 0.45 * q, 0.3, "palm", D.f],
    ]);
    on.wait = 0.2;
    for (const p of T.seats) {
      if (p.put.n <= 0) continue;
      counterSet(p.count, 0);
      pileSlide(p.put, T.pot.F.p, 0.42 * q, () => (pileSet(p.put, 0), thingAt(p.put, p.bet)));
    }
  } else if (e.k === "deal") {
    const D = T.dealer,
      live = pokerLive(G).map(p => ({ p, s: seatOf(p.id) })),
      steps = [["look", T.deckAt], ["set", "leanWant", 0.2]];
    for (let j = 0; j < 2; j++)
      for (const { p, s } of live)
        steps.push(
          (s === D && j && G.sleeve
            ? ["touch", 1, out => vadd(out, D.p.arms[0].wr, CARD_DOWN, -0.05), CARD_DOWN, 0.42, 0.5, "hold"] // (out of his other sleeve)
            : ["touch", 1, pileTop(T.deckAt, 0.03), CARD_DOWN, 0.115, 0.4, "hold", D.f]),
          ["call", () => {
              const it = cardIt(p.hole[j]),
                at = cardSpot(s.a, s.id === "you" ? 0.36 : 0.43, -0.09 + (j - 0.5) * CARD.gap, j * 0.0005);
              thingAt(it, s === D && j && G.sleeve ? D.p.arms[0].wr : T.deckAt);
              vset(it.F.y, 0, -1, 0);
              vcross(it.F.x, it.F.y, it.F.z);
              it.F.p[1] += 0.03;
              cardGo(it, { p: at, face: -1, dur: 0.34, lift: 0.02 });
              it.j = j;
              s.fan[j] = it;
              sfx("cloth", s.lay, 0.5);
            }],
          ["touch", 1, vadd(v3(), pileTop(T.deckAt, 0.05), [Math.cos(s.a), 0, Math.sin(s.a)], 0.05), CARD_DOWN, 0.1, 0.35, "hold", D.f],
        ); // prettier-ignore
    steps.push(["set", "leanWant", 0], ["touch", 1, D.home, CARD_DOWN, 0.4, 0.3, "palm", D.f]);
    cardsBeat(D, live.some(q => q.s === D) ? [...steps, ...cardsPick(D)] : steps); // (out of cells, he still deals)
    for (const { s } of live) if (s.p && s !== D) cardsBeat(s, [["look", T.deckAt], ["when", () => s.fan.length === 2 && s.fan[1] && s.fan[1].k >= 1, 0.1], ...cardsPick(s)]);
    cardsLine("", `${T.dealer.name} deals. Two cards each`);
    if (!G.seats.find(p => p.id === "you").folded) {
      on.busy++;
      const mine = () => {
        if (!(you.fan[1] && you.fan[1].k >= 1)) return yoursLater(0.1, mine); // (not all there yet)
        // your left hand goes to them, and they come up with it
        handTouch(-1, { at: cardSpot(you.a, 0.38, -0.09, 0.006), n: [0, 1, 0], form: "take" }, 0.35);
        yoursLater(0.4, () => {
          for (const [j, it] of you.fan.entries()) cardGo(it, { by: you, j, dur: 0.5 });
          yoursHold();
          sfx("cloth", null, 0.4);
          yoursLater(0.6, () => (on.busy--, cardsHave()));
        });
      };
      yoursLater(0.6, mine);
    }
  } else if (e.k === "check") {
    const steps = [["touch", 1, pileUp(s, 0.03), CARD_DOWN, 0.22 * q, 0.95, "fist", s.f], ["touch", 1, pileUp(s, 0.002), CARD_DOWN, 0.08, 0.95, "fist", s.f], ["sfx", "knock", 0.5, s.home], ["touch", 1, pileUp(s, 0.03), CARD_DOWN, 0.09, 0.95, "fist", s.f], ["touch", 1, pileUp(s, 0.002), CARD_DOWN, 0.08, 0.95, "fist", s.f], ["sfx", "knock", 0.5, s.home], CARD_ON, ["touch", 1, s.home, CARD_DOWN, 0.35, 0.3, "palm", s.f]]; // prettier-ignore
    cardsLine(null, `${who} ${verb("knocks", "knock")}: ${verb("puts", "put")} in nothing`);
    if (s.p) cardsBeat(s, steps);
    else {
      const k = y => [s.home[0], s.home[1] + y, s.home[2]],
        rap = () => sfx("knock", s.home, 0.5);
      yoursDo([{ to: k(0.05), dur: 0.2, form: "loose" }, { to: k(0.004), dur: 0.08, then: rap }, { to: k(0.05), dur: 0.09 }, { to: k(0.004), dur: 0.08, then: rap }, { to: s.home, dur: 0.35, form: "flat" }]); // prettier-ignore
    }
  } else if (e.k === "call" || e.k === "raise") {
    const steps = cardsCarry(s, e.n, s.bet, bet(e.n));
    cardsLine(null, e.all ? `${who} ${verb("goes", "go")} all in with ${s.put.n > 0 ? s.put.n + e.n : e.n}` : e.k === "call" ? `${who} ${verb("calls", "call")} with ${e.n}` : e.first ? `${who} ${verb("bets", "bet")} ${e.to}` : `${who} ${verb("raises", "raise")} to ${e.to}`); // prettier-ignore
    if (steps) cardsBeat(s, [["look", s.stackAt], ["set", "leanWant", Math.max(s.p.leanWant, 0.16)], ...steps, ["set", "leanWant", 0]], 0.15);
  } else if (e.k === "fold") {
    cardsLine(null, `${who} ${verb("folds", "fold")}`);
    const away = () => {
      for (const [j, it] of s.fan.entries()) cardGo(it, { p: [T.muckAt[0] + j * 0.012, T.muckAt[1] + 0.002 + 0.0028 * (T.muck = (T.muck || 0) + 1), T.muckAt[2] + 0.01 * (T.muck % 3)], face: -1, dur: 0.45 }); // prettier-ignore
      s.fan = [];
      sfx("cloth", s.lay, 0.6);
    };
    if (s.p) cardsBeat(s, [["touch", 0, [s.lay[0], s.lay[1] + 0.05, s.lay[2]], CARD_DOWN, 0.4 * q, 0.35, "palm", s.f], ["call", away], CARD_ON, ["set", "leanWant", -0.08], ["lap", 0, 0.6]], 0.1); // prettier-ignore
    else (handTouch(-1, { at: cardSpot(s.a, 0.33, -0.12, 0.05), n: [0, 1, 0], form: "take" }, 0.35), yoursLater(0.35, () => (away(), handFree(-1), cardsHave())), (on.wait = 0.7)); // prettier-ignore
  } else if (e.k === "board") {
    const D = T.dealer,
      n0 = T.board ? T.board.length : 0,
      steps = [["look", T.deckAt], ["set", "leanWant", 0.72]];
    e.cards.forEach((c, i) => {
      const at = cardSpot(PLACE.cards.you, 0.022, (n0 + i - 2) * CARD.gap);
      steps.push(
        ["touch", 1, pileTop(T.deckAt, 0.03), CARD_DOWN, 0.24 * q, 0.4, "hold", D.f],
        ["call", () => {
            const it = cardIt(c);
            thingAt(it, T.deckAt);
            vset(it.F.y, 0, -1, 0);
            vcross(it.F.x, it.F.y, it.F.z);
            it.F.p[1] += 0.03;
            cardGo(it, { p: at, face: 1, dur: 0.45, lift: 0.07 });
            sfx("cloth", at, 0.6);
          }],
        ["touch", 1, vadd(v3(), at, [Math.cos(D.a), 0, Math.sin(D.a)], 0.32), CARD_DOWN, 0.3 * q, 0.4, "palm", D.f],
      );
    }); // prettier-ignore
    steps.push(["set", "leanWant", 0], ["touch", 1, D.home, CARD_DOWN, 0.45, 0.3, "palm", D.f]);
    T.board = [...(T.board || []), ...e.cards];
    for (const p of T.seats) if (p.p && p !== D) (personLook(p.p, T.pot.F.p), (p.p.leanWant = 0));
    cardsBeat(D, [...steps.slice(0, -2), ["call", cardsHave], ["wait", 0.35 * q], CARD_ON, ...steps.slice(-2)]);
    cardsLine(null, ["", "", "", "Three open cards, for everybody", "The fourth open card", "The fifth and last open card"][T.board.length]);
  } else if (e.k === "show") {
    cardsPotAside(true);
    on.lean = 1;
    const lay = () => {
      for (const [j, it] of s.fan.entries()) cardGo(it, { p: cardSpot(s.a, s.p ? (s === T.dealer ? 0.18 : 0.4) : 0.33, 0, 0).map((v, i) => v + (cardSpot(PLACE.cards.you, 0, (j - 0.5) * CARD.gap)[i] - PLACE.cards.at[i])), face: 1, dur: 0.35 }); // prettier-ignore
      sfx("cloth", s.lay, 0.7);
      const p = G.seats.find(x => x.id === s.id);
      if (p.told) ((CARDS.know[s.id] = { ...CARDS.know[s.id], [p.told]: true }), (p.told = null)); // (now you have seen what the sign meant)
    };
    const h = G.seats.find(x => x.id === s.id).hole,
      b = T.board || [];
    cardsLine(null, `${who} ${verb("shows", "show")} ${h[0].r} and ${h[1].r}: ${cardsWords(cardsValue([...h, ...b]))}`);
    if (s.p) cardsBeat(s, [["look", s.lay], ["touch", 0, [s.lay[0], s.lay[1] + 0.05, s.lay[2]], CARD_DOWN, 0.4 * q, 0.35, "palm", s.f], ["call", lay], ["wait", 0.35 * q], CARD_ON, ["lap", 0, 0.5]], 0.15); // prettier-ignore
    else (handTouch(-1, { at: cardSpot(s.a, 0.36, -0.08, 0.05), n: [0, 1, 0], form: "take" }, 0.35), yoursLater(0.36, () => (lay(), handFree(-1))), (on.wait = 0.8)); // prettier-ignore
  } else if (e.k === "back") {
    cardsLine(null, `${e.n} ${verb("go back to " + s.name, "come back to you")}: nobody matched ${e.n === 1 ? "it" : "them"}`);
    cardsPay(s, e.n);
  } else if (e.k === "win") {
    const p = G.seats.find(x => x.id === s.id);
    if (e.v) {
      const all = [...p.hole, ...G.board],
        made = cardsMaking(all, e.v).map(cardIt);
      T.marks.forEach((m, i) => {
        const it = made[i];
        m.m.hidden = !it;
        if (!it) return;
        it.raise = 0.012;
        vset(CARD_UP, it.p[0], it.p[1] + 0.012, it.p[2]);
        thingAt(m, CARD_UP);
        if (!T.moving.includes(it)) (frameCopy(it.from, it.F), (it.k = 0), (it.dur = 0.25), T.moving.push(it));
      });
      cardsLine(`${who} ${verb("wins", "win")} ${e.n} with ${cardsWords(e.v)}`, e.split ? "The pot is shared" : "");
    } else cardsLine(`${who} ${verb("wins", "win")} ${e.n}`, "Everybody else folded");
    for (const o of T.seats) if (o.p) (personLook(o.p, o === s ? T.pot.F.p : cardsEyes(s.id)), (o.p.leanWant = o === s ? 0.25 : -0.06), o === s && (o.p.nod = 1)); // prettier-ignore
    on.busy++;
    yoursLater(e.v ? (cardsOut() ? 1.1 : 2.1) : 0.35, () => (on.busy--, cardsPay(s, e.n)));
  } else if (e.k === "over") {
    for (const o of T.seats) if (o.p) ((o.p.leanWant = 0), cardsAll(o));
    T.board = null;
    T.muck = 0;
    on.lean = 0;
    cardsPotAside(false);
    on.wait = 0.2;
  }
}
// the pot goes to the side, so that the dealer's cards can lie open right behind the board; and back
function cardsPotAside(on) {
  const T = CARDS.T,
    way = PLACE.cards.you + Math.PI;
  if (!!T.aside === on) return;
  T.aside = on;
  const to = cardSpot(way, on ? 0.15 : 0.125, on ? 0.24 : 0.05),
    n = cardSpot(way, on ? 0.24 : 0.13, on ? 0.24 : -0.1, 0.022);
  pileSlide(T.pot, to, 0.35);
  pileSlide(T.potCount, n, 0.35);
}
const pileUp = (s, y) => [s.home[0], s.home[1] + y, s.home[2]];
// their left hand takes the two cards up
const cardsPick = s => [
  ["touch", 0, [s.lay[0], s.lay[1] + 0.012, s.lay[2]], CARD_DOWN, 0.4, 0.4, "palm", s.f],
  ["call", () => s.fan.forEach((it, j) => cardGo(it, { by: s, j, dur: 0.4 }))],
  ["hold", 0, [0.06, 0.2, 0.3], [-0.75, 0.62, 0.15], [0.05, 0.25, -1], 0.55, 0.42],
  ["look", () => (s.fan[0] ? s.fan[0].F.p : null)],
  ["wait", 0.5],
];
// n cells from the pot to somebody, pulled in with the hand
function cardsPay(s, n) {
  const T = CARDS.T,
    on = CARDS.on,
    from = [...T.pot.F.p],
    start = () => {
      T.potN = Math.max(0, T.potN - n);
      pileSet(T.pot, T.potN);
      counterSet(T.potCount, T.potN);
      pileSet(T.ride, n);
      thingAt(T.ride, from);
      sfx("cell", from, 0.7);
      pileSlide(T.ride, s.stackAt, 0.6, () => (pileSet(T.ride, 0), pileSet(s.stack, Math.max(0, s.stack.n) + n), sfx("cell", s.stackAt, 0.7)));
    };
  if (!s.p) return yoursDo([{ to: [from[0], from[1] + 0.05, from[2]], dur: 0.45, form: "take", then: start }, { to: pileTop(s.stackAt, 0.05), dur: 0.6 }, { to: s.home, dur: 0.4, form: "flat" }]); // prettier-ignore
  cardsBeat(s, [
    ["set", "leanWant", 0.75],
    ["touch", 1, [from[0], from[1] + 0.05, from[2]], CARD_DOWN, 0.45, 0.5, "hold", s.f],
    ["call", start],
    ["touch", 1, pileTop(s.stackAt, 0.05), CARD_DOWN, 0.6, 0.5, "hold", s.f],
    CARD_ON,
    ["set", "leanWant", 0],
    ["touch", 1, s.home, CARD_DOWN, 0.4, 0.3, "palm", s.f],
  ]);
  on.wait = 0.3;
}
// in so many seconds of the game
const CARD_LATER = [];
const yoursLater = (t, f) => CARD_LATER.push({ t, f, on: CARDS.on });
{
  const tick = cardsTick;
  cardsTick = dt => {
    for (let i = CARD_LATER.length; i--; ) {
      const l = CARD_LATER[i];
      if ((l.t -= dt) > 0) continue;
      CARD_LATER.splice(i, 1);
      if (l.on === CARDS.on) l.f();
    }
    tick(dt);
  };
}

// ---------- the quiet line: what you hold, and what just happened ----------
function cardsEl() {
  if (ELS.cardline) return;
  const e = document.createElement("div");
  e.id = "cardline";
  e.style.cssText = "left:50%;top:14px;transform:translateX(-50%);text-align:center;width:max-content;max-width:min(92vw, 100vw - 116px)";
  // on a phone the choices keep off your cards
  const c = document.createElement("style");
  c.textContent = `#hud.cards #tlow { display: none }
    @media (max-height: 460px) { #hud.cards #low { left: auto; right: 10px; bottom: 8px; align-items: flex-end } #hud.cards #opts { flex-direction: column; max-width: 36vw } #hud.cards #opts button { text-align: left } }`;
  document.head.appendChild(c);
  el("hud").appendChild(e);
  ELS.cardline = e;
}
// a: what you have (null: as it was), b: what just happened
function cardsLine(a, b) {
  if (a !== null) CARDS.line = a;
  CARDS.seen = b;
  hudShow(el("cardline"), !!(CARDS.line || b));
  hudText(el("cardline"), `<div style="font-size:1.12em">${CARDS.line || "&nbsp;"}</div><div style="color:rgb(var(--ink)/.72)">${b || "&nbsp;"}</div>`);
}
// what you hold with the open cards, in words
function cardsHave() {
  const on = CARDS.on;
  if (!on) return;
  const p = on.G.seats.find(q => q.id === "you"),
    board = CARDS.T.board || [];
  if (!CARDS.T.seats[0].fan.length) return cardsLine("You are out of this hand", CARDS.seen);
  const v = cardsValue([...p.hole, ...board]),
    all = cardsKind(v) > 0 && cardsMaking([...board, ...p.hole], v).every(c => board.includes(c)); // (what lies open is everybody's)
  cardsLine("You have " + cardsWords(v) + (all ? ", but so has everybody" : ""), CARDS.seen);
}

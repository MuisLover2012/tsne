// The poker rules (js/25-cards.js, first part), without a browser: what beats what, side pots, and no cell made or lost over many hands.
// node drift-next/tools/cards-test.js [HANDS]
const fs = require("fs"),
  path = require("path"),
  src = fs.readFileSync(path.join(__dirname, "../js/25-cards.js"), "utf8").split("// (end of the rules)")[0],
  R = new Function(src + "\nreturn { CARD_HANDS, cardsShuffled, cardsValue, cardsKind, cardsWords, cardsMaking, cardsOdds, pokerGame, pokerDeal, pokerAct, pokerMay, pokerPots, pokerThink, pokerStash, pokerSwap };")();
let bad = 0,
  n = 0;
const ok = (what, yes, more = "") => (n++, yes || (bad++, console.log("WRONG  " + what + " " + more)));
// a repeatable die
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0), seed / 2 ** 32);
const H = s => s.split(" ").map(c => ({ r: parseInt(c), s: "abcd".indexOf(c.slice(-1)) }));
// ---- hands, worst to best; each has to beat the one before it
const order = ["1a 3b 5c 7d 9a 10b 12c", "1a 1b 4c 6d 8a 10b 12c", "2a 2b 4c 6d 8a 9b 11c", "2a 2b 4c 6d 8a 9b 12c", "2a 2b 3c 3d 8a 9b 11c", "9a 9b 3c 3d 8a 8b 11c", "9a 9b 3c 3d 8a 8b 12c", "5a 5b 5c 2d 8a 10b 12c",
  "1a 2b 3c 4d 5a 9b 9c", "8a 9b 10c 11d 12a 12b 12c", "2a 4a 6a 8a 9a 10b 11c", "2a 4a 6a 8a 12a 12b 12c", "2a 2b 2c 3d 3a 9b 12c", "7a 7b 7c 3d 3a 12b 12c", "7a 7b 7c 9d 9a 9b 12c", "4a 4b 4c 4d 12a 12b 12c", "1a 2a 3a 4a 5a 12b 12c", "8d 9d 10d 11d 12d 1d 2d"]; // prettier-ignore
const kinds = [0, 1, 1, 1, 2, 2, 2, 3, 4, 4, 5, 5, 6, 6, 6, 7, 8, 8];
order.forEach((h, i) => {
  const v = R.cardsValue(H(h));
  ok("kind of " + h, R.cardsKind(v) === kinds[i], R.CARD_HANDS[R.cardsKind(v)]);
  if (i) ok(h + " beats " + order[i - 1], v > R.cardsValue(H(order[i - 1])));
  ok("the cards of " + h, R.cardsMaking(H(h), v).length === [1, 2, 4, 3, 5, 5, 5, 4, 5][kinds[i]]);
});
ok("same hands are equal", R.cardsValue(H("5a 5b 9c 10d 12a 2b 1c")) === R.cardsValue(H("5c 5d 9a 10b 12c 3b 1d")));
// the quick value against a slow one: the best of all 21 fives
const slow5 = c => {
  const r = c.map(q => q.r).sort((a, b) => b - a),
    g = Object.entries(r.reduce((o, q) => ((o[q] = (o[q] || 0) + 1), o), {})).map(([q, k]) => [k, +q]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), // prettier-ignore
    fl = c.every(q => q.s === c[0].s),
    st = g.length === 5 && r[0] - r[4] === 4,
    k = g.map(q => q[0]).join(""),
    cat = fl && st ? 8 : k === "41" ? 7 : k === "32" ? 6 : fl ? 5 : st ? 4 : k === "311" ? 3 : k === "221" ? 2 : k === "2111" ? 1 : 0;
  return [cat, ...(st ? [r[0]] : g.map(q => q[1])), 0, 0, 0, 0, 0].slice(0, 6).reduce((v, q) => v * 13 + q, 0);
};
let same = 0;
for (let i = 0; i < 4000; i++) {
  const c = R.cardsShuffled(rnd).slice(0, 7);
  let best = 0;
  for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) best = Math.max(best, slow5(c.filter((_, j) => j !== a && j !== b))); // prettier-ignore
  same += best === R.cardsValue(c);
}
ok("4000 hands of seven, against all their fives", same === 4000, same);
// ---- side pots: a is all in for 5, b for 20, c and d 50; d has folded
const S = (id, put, folded) => ({ id, put, folded }),
  pots = R.pokerPots([S("a", 5), S("b", 20), S("c", 50), S("d", 50, true)]);
ok("side pots", JSON.stringify(pots.map(p => [p.n, p.who.map(q => q.id).join("")])) === '[[20,"abc"],[45,"bc"],[60,"c"]]', JSON.stringify(pots.map(p => [p.n, p.who.map(q => q.id).join("")]))); // prettier-ignore
// ---- a card kept out of the deck and swapped in (a cheat): still 48 cards, none of them twice, and never a worse hand
let clean = 0;
for (let i = 0; i < 3000; i++) {
  const G = R.pokerGame(["you", "vash", "kesh", "imre"].map(id => ({ id, stack: 40, tight: 0.4, bluff: 0.3 })), 1, rnd);
  R.pokerDeal(G);
  R.pokerStash(G);
  let swapped = false;
  while (!G.over) {
    const k = G.seats[2];
    if (!swapped && G.board.length === 3 && !k.folded) {
      const was = R.cardsValue([...k.hole, ...G.board]);
      R.pokerSwap(G, k);
      swapped = true;
      if (R.cardsValue([...k.hole, ...G.board]) < was) clean -= 9;
    }
    R.pokerAct(G, rnd() < 0.1 ? { act: "fold" } : { act: "call" });
  }
  const all = [...G.seats.flatMap(p => p.hole), ...G.board, ...G.deck, G.stash].map(c => c.r + "." + c.s);
  clean += all.length === 48 && new Set(all).size === 48;
}
ok("3000 hands with a card kept back", clean === 3000, clean);
// ---- many hands, with wild and with thinking players
const HANDS = +(process.argv[2] || 20000),
  t0 = Date.now(),
  seen = {},
  kind = new Array(9).fill(0);
let games = 0,
  hands = 0,
  acts = 0,
  allin = 0,
  side = 0;
while (hands < HANDS) {
  const wild = games++ % 10 !== 0,
    G = R.pokerGame(["you", "vash", "kesh", "imre"].map((id, i) => ({ id, stack: wild ? 1 + Math.floor(rnd() * 60) : 40, tight: 0.15 + i * 0.2, bluff: 0.25 })), 1, rnd), // prettier-ignore
    all = G.seats.reduce((s, p) => s + p.stack, 0);
  for (let h = 0; h < 40 && G.seats.filter(p => p.stack > 0).length > 1; h++, hands++) {
    G.events.length = 0;
    R.pokerDeal(G);
    for (let i = 0; G.turn >= 0; i++) {
      if (i > 200) { ok("a hand that ends", false); break; } // prettier-ignore
      const p = G.seats[G.turn],
        may = R.pokerMay(G);
      if (p.folded || p.stack <= 0) ok("only those who can act are asked", false, p.id);
      const x = rnd(),
        d = wild ? (x < 0.15 ? { act: "fold" } : x < 0.6 ? { act: "call" } : { act: "raise", to: x > 0.93 ? may.most : may.least + rnd() * 12 }) : R.pokerThink(G, p, R.cardsOdds({ won: 0, of: 0 }, p.hole, G.board, 2, 8, rnd), rnd); // prettier-ignore
      R.pokerAct(G, d);
      acts++;
      const sum = G.seats.reduce((s, q) => s + q.stack + q.bet, 0) + G.pot;
      if (sum !== all || G.pot < 0 || G.seats.some(q => q.stack < 0)) ok("no cells made or lost", false, `${sum} of ${all}`);
    }
    for (const e of G.events) ((seen[e.k] = (seen[e.k] || 0) + 1), e.all && allin++, e.k === "win" && e.v && kind[R.cardsKind(e.v)]++);
    if (G.events.filter(e => e.k === "win" && !e.split).length > 1) side++;
    if (G.pot !== 0) ok("the whole pot is paid out", false, G.pot);
    if (G.events.some(e => e.k === "show") && G.board.length !== 5) ok("five open cards when hands are shown", false);
  }
}
ok("all kinds of things happen", ["pay", "deal", "check", "call", "raise", "fold", "sweep", "board", "back", "show", "win", "over"].every(k => seen[k]));
console.log(`${n} checks, ${bad} wrong. ${hands} hands, ${acts} acts, ${allin} all in, ${side} with a side pot won, in ${Date.now() - t0} ms`);
console.log("won with: " + R.CARD_HANDS.map((k, i) => k + " " + kind[i]).join(", "));
process.exit(bad ? 1 : 0);

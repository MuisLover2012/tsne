// The rules of the card table (js/25-cards.js), without a browser: a deck of 52, what beats what, blinds, raises, side pots, and no chip made or lost over
// many hands. How it looks and what hands do: tools/cards-table.js
// node drift-next/tools/cards-test.js [HANDS]
const fs = require("fs"),
  path = require("path"),
  src = fs.readFileSync(path.join(__dirname, "../js/25-cards.js"), "utf8").split("// (end of the rules)")[0],
  R = new Function(src + "\nreturn { CARD_HANDS, cardsShuffled, cardsValue, cardsKind, cardsWords, cardsMaking, cardsOdds, pokerGame, pokerDeal, pokerAct, pokerMay, pokerPots, pokerThink, pokerStash, pokerSwap, pokerHint, cardFace };")();
let bad = 0,
  n = 0;
const ok = (what, yes, more = "") => (n++, yes || (bad++, console.log("WRONG  " + what + " " + more)));
// a repeatable die
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0), seed / 2 ** 32);
const FACE = { A: 14, K: 13, Q: 12, J: 11, T: 10 },
  H = s => s.split(" ").map(c => ({ r: FACE[c[0]] || +c[0], s: "shdc".indexOf(c[1]) }));
{
  const d = R.cardsShuffled(rnd);
  ok("a deck of 52, all different", d.length === 52 && new Set(d.map(c => c.r + "." + c.s)).size === 52);
  ok("2 to 10, J, Q, K, A in four suits", [...new Set(d.map(c => R.cardFace(c.r)))].sort().join(" ") === "10 2 3 4 5 6 7 8 9 A J K Q" && new Set(d.map(c => c.s)).size === 4);
}
// ---- hands, worst to best: each has to beat the one before it. [cards, kind, how many make it, in words]
const order = [
  ["2s 3h 5d 7c 9s Th Qd", 0, 1, "queen high"], ["2s 3h 5d 7c 9s Th Ad", 0, 1, "ace high"], ["2s 2h 4d 6c 8s 9h Kd", 1, 2, "a pair of 2s"], ["2s 2h 4d 6c 8s 9h Ad", 1, 2, "a pair of 2s"], ["Ts Th 4d 6c 8s 9h 2d", 1, 2, "a pair of 10s"],
  ["As Ah 4d 6c 8s 9h 2d", 1, 2, "a pair of aces"], ["2s 2h 3d 3c 8s 9h Jd", 2, 4, "two pair, 3s and 2s"], ["Js Jh 3d 3c 8s 8h Kd", 2, 4, "two pair, jacks and 8s"], ["Js Jh 3d 3c 8s 8h Ad", 2, 4, "two pair, jacks and 8s"], ["5s 5h 5d 2c 8s Th Qd", 3, 3, "three 5s"],
  ["As 2h 3d 4c 5s Kh Kd", 4, 5, "a straight, up to the 5"], ["2s 3h 4d 5c 6s Ah Ad", 4, 5, "a straight, up to the 6"], ["Ts Jh Qd Kc As 2h 3d", 4, 5, "a straight, up to the ace"], ["2s 4s 6s 8s 9s Ah Kd", 5, 5, "a flush, 9 high"], ["2s 4s 6s 8s As 9h Kd", 5, 5, "a flush, ace high"],
  ["2s 2h 2d 3c 3s 9h Qd", 6, 5, "a full house, 2s and 3s"], ["7s 7h 7d 3c 3s 9h 9d", 6, 5, "a full house, 7s and 9s"], ["Ks Kh Kd Ac As Ah 2d", 6, 5, "a full house, aces and kings"], ["4s 4h 4d 4c Qs Qh Qd", 7, 4, "four 4s"], ["As 2s 3s 4s 5s Kh Kd", 8, 5, "a straight flush, up to the 5"],
  ["9h Th Jh Qh Kh Ad As", 8, 5, "a straight flush, up to the king"], ["Td Jd Qd Kd Ad 2s 2h", 8, 5, "a royal flush"],
]; // prettier-ignore
order.forEach(([h, kind, n, words], i) => {
  const v = R.cardsValue(H(h));
  ok("kind of " + h, R.cardsKind(v) === kind, R.CARD_HANDS[R.cardsKind(v)]);
  ok("words of " + h, R.cardsWords(v) === words, R.cardsWords(v));
  if (i) ok(h + " beats " + order[i - 1][0], v > R.cardsValue(H(order[i - 1][0])));
  ok("the cards of " + h, R.cardsMaking(H(h), v).length === n, R.cardsMaking(H(h), v).length);
});
const same2 = (a, b, what) => ok(what, R.cardsValue(H(a)) === R.cardsValue(H(b)));
same2("5s 5h 9d Tc Qs 2h 3d", "5d 5c 9s Th Qd 3h 2s", "the sixth and seventh card count for nothing");
same2("Ks Qs Jd 9d 7h 3c 2d", "Kh Qh Jc 9c 7s 4c 2h", "suits have no rank");
same2("As Ah Kd Kc Qs Jh Jd", "Ad Ac Ks Kh Qd 2c 3c", "two pair with a third pair below the fifth card");
ok("no straight round the corner", R.cardsKind(R.cardsValue(H("Qs Kh Ad 2c 3s 8h 9d"))) === 0);
// the quick value against a slow one: the best of all 21 fives
const slow5 = c => {
  const r = c.map(q => q.r).sort((a, b) => b - a),
    g = Object.entries(r.reduce((o, q) => ((o[q] = (o[q] || 0) + 1), o), {})).map(([q, k]) => [k, +q]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), // prettier-ignore
    fl = c.every(q => q.s === c[0].s),
    low = r.join() === "14,5,4,3,2",
    st = g.length === 5 && (r[0] - r[4] === 4 || low),
    k = g.map(q => q[0]).join(""),
    cat = fl && st ? 8 : k === "41" ? 7 : k === "32" ? 6 : fl ? 5 : st ? 4 : k === "311" ? 3 : k === "221" ? 2 : k === "2111" ? 1 : 0;
  return [cat, ...(st ? [low ? 5 : r[0]] : g.map(q => q[1])), 0, 0, 0, 0, 0].slice(0, 6).reduce((v, q) => v * 15 + q, 0);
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
// ---- blinds, order, raises. A table where everybody does as told
const table = (stacks, sb = 1, bb = 2) => ((G => ((G.button = stacks.length - 1), R.pokerDeal(G), G))(R.pokerGame(stacks.map((n, i) => ({ id: "abcdef"[i], stack: n })), sb, bb, rnd))),
  turn = G => (G.turn < 0 ? "-" : G.seats[G.turn].id),
  play = (G, ...acts) => acts.map(a => (R.pokerAct(G, typeof a === "number" ? { act: "raise", to: a } : { act: a }), turn(G))).join("");
{
  let G = table([50, 50, 50, 50]); // a has the button
  ok("the two after the button pay blind", G.seats.map(p => p.put).join() === "0,1,2,0", G.seats.map(p => p.put).join());
  ok("the one after the big blind speaks first, the big blind last", turn(G) + play(G, "call", "call", "call") === "dabc" && R.pokerMay(G).due === 0 && R.pokerMay(G).least === 4, turn(G));
  ok("after the flop the first after the button begins", play(G, "check") === "b" && G.board.length === 3 && G.burnt.length === 1);
  ok("a raise is at least as big as the one before", play(G, 6) === "c" && R.pokerMay(G).least === 12 && play(G, 16) === "d" && R.pokerMay(G).least === 26);
  ok("all fold: the last one takes it, what nobody matched comes back", play(G, "fold", "fold", "fold") === "ab-" && G.seats[2].stack === 50 + 6 + 6, G.seats.map(p => p.stack).join());
  G = table([50, 50]);
  ok("two players: the button pays the small blind and speaks first", G.seats[0].put === 1 && turn(G) === "a" && play(G, "call", "check") === "bb", G.seats.map(p => p.put).join());
  // a bets 10, b goes all in for 13 (too small to be a raise), c calls: a may call or fold, not raise again; c still may
  G = table([100, 13, 100, 100]);
  play(G, "fold", 10, 13);
  ok("who has not spoken yet may raise a short all in", turn(G) === "c" && R.pokerMay(G).most === 100);
  play(G, "call");
  ok("a short all in does not open the raising again", turn(G) === "a" && R.pokerMay(G).due === 3 && R.pokerMay(G).most === 0, JSON.stringify(R.pokerMay(G)));
  G = table([100, 40, 100, 100]);
  play(G, "fold", 10, 40, "call");
  ok("a full raise does", turn(G) === "a" && R.pokerMay(G).least === 70, JSON.stringify(R.pokerMay(G)));
  G = table([1, 1, 100, 100]);
  while (G.turn >= 0) R.pokerAct(G, { act: "call" });
  ok("all in for less than a blind still plays", G.over && G.board.length === 5 && G.seats.reduce((s, p) => s + p.stack, 0) === 202);
  // known cards: three all in for 10, 30, 60; the best cards belong to the poorest, then the next
  G = table([10, 30, 60]);
  const hole = { a: "As Ah", b: "Ks Kh", c: "Qs Qh" };
  for (const p of G.seats) p.hole = H(hole[p.id]);
  G.deck = H("Jc 4h 3c 9d 2h 7c 8h 2d"); // taken from the end: 2d burnt; 8h 7c 2h; 9d burnt; 3c; 4h burnt; Jc
  while (G.turn >= 0) R.pokerAct(G, { act: "raise", to: 999 });
  ok("side pots go where they belong: 30 to the aces, 40 to the kings, 30 back", G.seats.map(p => p.stack).join() === "30,40,30", G.seats.map(p => p.stack).join());
}
// an odd chip goes to the first after the button
{
  const G = table([5, 5, 5]);
  for (const [i, h] of ["2s 3h", "2h 3s", "2d 3d"].entries()) G.seats[i].hole = H(h);
  G.deck = H("Kc 4h Qc 9d Ad 9c Kh 5s");
  R.pokerAct(G, { act: "raise", to: 5 });
  R.pokerAct(G, { act: "fold" });
  R.pokerAct(G, { act: "call" });
  ok("a shared pot, the odd chip to the first after the button", G.seats.reduce((s, p) => s + p.stack, 0) === 15 && G.pot === 0, G.seats.map(p => p.stack).join());
}
// ---- a card kept out of the deck and swapped in (a cheat): still 52 cards, none of them twice, and never a worse hand
let clean = 0;
for (let i = 0; i < 3000; i++) {
  const G = R.pokerGame(["you", "vash", "kesh", "imre"].map(id => ({ id, stack: 40, tight: 0.4, bluff: 0.3 })), 1, 2, rnd);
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
  const all = [...G.seats.flatMap(p => p.hole), ...G.board, ...G.burnt, ...G.deck, G.stash].map(c => c.r + "." + c.s);
  clean += all.length === 52 && new Set(all).size === 52;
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
    G = R.pokerGame(["you", "vash", "kesh", "imre"].map((id, i) => ({ id, stack: wild ? 1 + Math.floor(rnd() * 60) : 40, tight: 0.15 + i * 0.2, bluff: 0.25 })), 1, 2, rnd), // prettier-ignore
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
ok("all kinds of things happen", ["blind", "deal", "check", "call", "raise", "fold", "sweep", "board", "back", "show", "win", "over"].every(k => seen[k]));
console.log(`${n} checks, ${bad} wrong. ${hands} hands, ${acts} acts, ${allin} all in, ${side} with a side pot won, in ${Date.now() - t0} ms`);
console.log("won with: " + R.CARD_HANDS.map((k, i) => k + " " + kind[i]).join(", "));
process.exit(bad ? 1 : 0);

// ===== what the card table says on the screen. `cardsState()` is all there is to know, as plain values; `cardsDraw` is the only thing that knows the page =====
// The looks are in css/cards.css. The choices themselves are the talk's (#opts), so that keys, mouse, pad and thumbs work as everywhere.
const CARD_HELP = [
  ["Two cards are yours", "Nobody else sees them. Five more come open on the table, for everybody."],
  ["Best five of seven win", "Your two and the five open ones: the best five count, by themselves."],
  ["Four times you may bet", "After your two cards, after three open ones, after the fourth, after the fifth."],
  [
    "Call, raise, fold",
    "Call: pay as much as the others. Raise: ask for more. Fold: give up, and pay no more. Check: nothing to pay, go on.",
  ],
  ["Two pay blind", "The two after the button put in a few chips before the cards, so that there is something to win."],
  ["Watch them", "They give things away: when they bet with nothing, and when they have it. See who shows what."],
];
// what beats what, best first, with an example: [name, cards]
const CARD_BEATS = [
  ["Straight flush", "9h 10h 11h 12h 13h"], ["Four of a kind", "8s 8h 8d 8c 2s"], ["Full house", "13s 13h 13d 4c 4s"], ["Flush", "2d 6d 9d 11d 14d"], ["Straight", "5s 6h 7d 8c 9s"],
  ["Three of a kind", "12s 12h 12d 5c 9h"], ["Two pair", "11s 11d 4c 4h 14s"], ["Pair", "10s 10h 3d 7c 14h"], ["High card", "14s 11h 8d 5c 3h"],
]; // prettier-ignore
// all that can be shown: { have, said, pot, chips, turn (a seat), hint, seats: [{ id, name, did, stack, bet, turn, out, at }], help }
function cardsState() {
  const on = CARDS.on,
    G = on && on.G;
  return {
    have: CARDS.line || "",
    said: CARDS.seen || "",
    hint: (on && CARDS.hints() && on.hint) || "",
    help: !!(on && on.help),
    pot: on ? CARDS.T.potN + CARDS.T.seats.reduce((n, s) => n + Math.max(0, s.put.n), 0) : 0,
    seats: on ? CARDS.T.seats.filter(s => s.p).map(s => ({ id: s.id, name: s.name, did: s.did, stack: Math.max(0, s.stack.n), turn: G.turn >= 0 && !G.events.length && G.seats[G.turn].id === s.id, out: s.did === "Folded", at: s.p.head_ })) : [], // prettier-ignore
  };
}
// a: what you have (null: as it was), b: what just happened
function cardsLine(a, b) {
  if (a !== null) CARDS.line = a;
  CARDS.seen = b;
  cardsDraw();
}
// what you hold with the open cards, in words
function cardsHave() {
  const on = CARDS.on;
  if (!on) return;
  const p = on.G.seats[0],
    board = CARDS.T.board || [];
  if (p.folded || !seatOf("you").fan.length) return cardsLine("You are out of this hand", CARDS.seen);
  const v = cardsValue([...p.hole, ...board]),
    all = board.length === 5 && cardsValue(board) === v; // (what lies open is everybody's)
  cardsLine("You have " + cardsWords(v) + (all ? ", but so has everybody" : ""), CARDS.seen);
}
// a hint, worked out a few dealings a frame while you think
function cardsViewTick() {
  const on = CARDS.on,
    S = on.sums;
  if (S && TALK.on && !on.aside && on.G.turn === 0) {
    if (S.o.of < 240) cardsOdds(S.o, S.hole, S.board, S.n, 4);
    if (S.o.of >= 120 && !on.hint) ((on.hint = pokerHint(S.o.won / S.o.of, S.n, S.due, S.pot)), cardsDraw());
  } else if (on.hint) ((on.hint = ""), (on.sums = null), cardsDraw());
  cardsTags();
}
// the help page, open or shut (H at the table)
function cardsHelp(open = !(CARDS.on && CARDS.on.help)) {
  if (!CARDS.on) return;
  CARDS.on.help = open;
  cardsDraw();
}
addEventListener("keydown", e => {
  if (!CARDS.on || HUD.menu || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === "KeyH") return cardsHelp();
  if (!CARDS.on.help) return;
  if (!/^F\d/.test(e.code)) (e.stopImmediatePropagation(), e.preventDefault(), cardsHelp(false));
}, true); // prettier-ignore

// ---------- the page ----------
function cardsEl() {
  if (ELS.cardline) return;
  const e = document.createElement("div");
  e.id = "cardline";
  e.innerHTML = `<div class="ct"><b class="have"></b><span class="said"></span><span class="hint"></span></div><button class="chelp" aria-label="How it is played">?</button><div class="ctags"></div><div class="cpage" hidden></div>`;
  el("hud").appendChild(e);
  ELS.cardline = e;
  const q = s => e.querySelector(s);
  ELS.cardparts = { have: q(".have"), said: q(".said"), hint: q(".hint"), tags: q(".ctags"), page: q(".cpage") };
  const small = r => (r < 11 ? r : "JQKA"[r - 11]),
    card = c =>
      `<i class="s${"shdc".indexOf(c.slice(-1))}">${small(parseInt(c))}<u>${"♠♥♦♣"["shdc".indexOf(c.slice(-1))] + "\ufe0e"}</u></i>`;
  ELS.cardparts.page.innerHTML = `<div class="cin"><h2>How it is played</h2><div class="ccols"><dl>${CARD_HELP.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl><ol>${CARD_BEATS.map(([a, b]) => `<li><span>${a}</span><em>${b.split(" ").map(card).join("")}</em></li>`).join("")}</ol></div><button class="cshut">Back to the table</button></div>`;
  const tap = (s, f) => q(s).addEventListener("pointerdown", ev => (ev.stopPropagation(), ev.preventDefault(), f()));
  tap(".chelp", () => cardsHelp());
  tap(".cshut", () => cardsHelp(false));
}
function cardsDraw() {
  if (!ELS.cardline) return;
  const S = cardsState(),
    P = ELS.cardparts;
  hudShow(ELS.cardline, !!CARDS.on || !!(S.have || S.said));
  hudText(P.have, S.have);
  hudText(P.said, S.said);
  hudText(P.hint, S.hint);
  P.page.hidden = !S.help;
}
// beside each head: who it is and what they just did
function cardsTags() {
  const cam = bodyCam(1),
    S = cardsState(),
    key = S.seats.map(s => s.did + s.stack + s.turn).join("|"),
    box = ELS.cardparts.tags;
  if (box.key !== key) {
    box.key = key;
    box.innerHTML = S.seats
      .map(
        s =>
          `<div class="ctag${s.turn ? " turn" : ""}${s.out ? " out" : ""}"><b>${s.name}</b><span>${s.did || (s.turn ? "Thinks" : "&nbsp;")}</span></div>`,
      )
      .join("");
  }
  const a = innerHeight / 2 / Math.tan(cam.fov / 2),
    c = Math.cos(cam.yaw),
    q = Math.sin(cam.yaw),
    cp = Math.cos(cam.pitch),
    sp = Math.sin(cam.pitch);
  // (in a low window the choices stand high: a name stays left of them)
  S.seats.forEach((s, i) => {
    const d = box.children[i],
      x = s.at[0] - cam.eye[0],
      y = s.at[1] - 0.24 - cam.eye[1],
      z = s.at[2] - cam.eye[2],
      f = x * c + z * q,
      deep = Math.max(0.05, f * cp + y * sp),
      X = innerWidth / 2 + ((z * c - x * q) / deep) * a,
      Y = innerHeight / 2 - ((y * cp - f * sp) / deep) * a;
    d.style.transform = `translate(${Math.round(clamp(X, 74, innerWidth - (innerHeight < 500 ? 240 : 74)))}px, ${Math.round(clamp(Y, 70, innerHeight - 60))}px) translate(-50%, 0)`;
  });
}

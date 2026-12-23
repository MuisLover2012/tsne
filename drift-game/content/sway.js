// ===== Favours you can push people for, and the words that teach you a rival's price (played by js/18we-sway.js) =====
// swayChat(chat id, { id, want, give(p), ways, when(p), ask, lines, bribe }) gives a person's talk "(Ask) I need you to WANT.":
//   ways   which approaches: "bribe", "persuade", "intimidate", "blackmail" (all four if left out); a hold over them always works
//   bribe  the sums you may offer (cells); lines { ok: { way: line }, no: { way: line } } their own words for a push that lands or not
// swayGossip(chat id, answer, reply, keeper, { good: price }, thought) adds an answer that tells you what a keeper sells a thing for.
// A price board teaches the same with `learn` on its read (content/levels/shop-store.js).
(() => {
  // the docks gate's door (content/levels/well.js holds it shut)
  const gateDoor = () => DOORS[25 * MW + WELL_GEO.dock.gate[0]];
  // the Dock warden at the gate: greedy, not very loyal. A few cells, or the right words, and the gate sticks open for you
  swayChat("well-dockg", {
    id: "dockgate",
    want: "let me through to the docks",
    bribe: [3, 6],
    ask: "{wary} ...Through? Crew and cargo, I said. Go on. Convince me.",
    lines: {
      ok: {
        bribe: "{nod} The gate sticks. Sometimes it sticks open. ...Go on.",
        persuade: "{sigh} Quick, then. I never saw you.",
        intimidate: "{wary} Easy. Easy. Go on through.",
      },
      no: { bribe: "{shake} That's not a price. That's an insult.", intimidate: "{laugh} I've a gun too, runner." },
    },
    give: () => (gateDoor().hold = 1),
  });
  on("reset", () => LEVEL && LEVEL.id === "well" && SWAY.done.dockgate && gateDoor() && (gateDoor().hold = 1));
  // Kord, once you have a hold over him (his second ledger: content/minds.js), takes your name out of Ysa's book
  swayChat("debtIn-kord", {
    id: "kordBook",
    want: "take my name out of your book",
    ways: [],
    when: p => tradeDebt() > 0 && !!swayHold(p),
    lines: { ok: { hold: "{cross} ...There. Crossed out. Ysa will ask me about it, not you." } },
    give: () => (TRADE.debt = null),
  });
  // the patient at the clinic knows where a rattle tin is cheap (Kord), and Hesk's board says what hers cost
  swayGossip(
    "clinicPatient-pt",
    "Where's a rattle tin cheap?",
    "Kord lets them go for two. If you can stand the smell of him.",
    "Kord",
    { rattle: 2 },
    "Kord sells rattle tins for 2. Hesk won't like hearing it.",
  );
})();

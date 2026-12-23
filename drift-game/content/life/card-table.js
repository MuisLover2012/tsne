// ===== Kesh's poker table, acted out: one short scene for each thing somebody does at it (the game itself is js/18wh-cards.js) =====
// Scenes ct_WHO_ACT, WHO ks (Kesh), im (Imre), vs (Vash): all three sit as in `backidle` (cards-back.js), one of them does it,
// the other two watch. Each says `emit cardhit` as the hand touches: the game moves the cards and markers then. Every act is
// a row or two of the tables below, written in seat coordinates (`out` from the table's middle, `side` to their right), so one
// row serves all three seats. Cards in the rail lie 0.205 out, the markers 0.2 out and 0.125 to the right, the pot 0.1 toward you.
(() => {
  const { BK, seatAt, MIDDLE, AWAY, reach, restHand, stance, people } = LIFE_CARDS.tbl,
    at = (id, out, side, z) => seatAt(id, out, side, z),
    own = id => at(id, 0.205, 0, 0.38),
    pot = [BACKT[0] + 0.1, BACKT[1]],
    // the pot as each sees it: [out, side]; Kesh, across the table from you, gets as near as a sitting man can
    potOf = id => (id === "ks" ? [0.0, 0] : [0.015, id === "im" ? -0.095 : 0.095]),
    // how quick each is: Kesh precise, Imre easy, Vash slow and heavy
    PACE = { ks: 0.9, im: 1, vs: 1.12 };

  // steps: [time, what, ...]. "hand" L|R [out, side, z] over shape; "rest" L|R|both over; "lean" way k over; "look" at over;
  // "hit" (the cards or markers move); "do" any line for the actor
  const hand = (t, h, place, over, shape) => [t, "hand", h, place, over, shape],
    rest = (t, h, over) => [t, "rest", h, over],
    lean = (t, way, k, over) => [t, "lean", way, k, over],
    look = (t, to, over = 0.35) => [t, "look", to, over],
    hit = t => [t, "hit"],
    cue = (t, line) => [t, "do", line];
  const both = (t, f, over, shape) => [hand(t, "L", f(-1), over, shape), hand(t, "R", f(1), over, shape)];

  // act: length (before each one's pace) and the steps; id: who acts
  const ACTS = {
    // two knocks of the knuckles
    check: {
      d: 1.15,
      own: () => [
        hand(0, "R", [0.232, 0.07, 0.43], 0.28, "fist"),
        hand(0.28, "R", [0.222, 0.07, 0.346], 0.12, "fist low"),
        hit(0.42),
        hand(0.45, "R", [0.228, 0.07, 0.405], 0.1, "fist low"),
        hand(0.56, "R", [0.222, 0.07, 0.346], 0.11, "fist low"),
        cue(0.56, "sfx knock vol .25"),
        look(0.6, "you", 0.3),
        rest(0.75, "R", 0.35),
      ],
    },
    // fingers on the markers, pushed out toward the middle
    bet: {
      d: 1.2,
      own: () => [
        look(0, "stack", 0.25),
        hand(0, "R", [0.228, 0.118, 0.37], 0.38, "flat"),
        hit(0.4),
        lean(0.3, "in", 0.5, 0.35),
        hand(0.42, "R", [0.14, 0.085, 0.352], 0.35, "flat low"),
        look(0.6, "you", 0.3),
        rest(0.8, "R", 0.38),
        lean(0.82, "straight", 1, 0.35),
      ],
    },
    // both hands behind everything, the body after them
    allin: {
      d: 1.45,
      own: () => [
        look(0, "stack", 0.25),
        ...both(0, s => [0.232, 0.11 + s * 0.042, 0.372], 0.42, "flat"),
        lean(0.1, "in", 1, 0.55),
        hit(0.46),
        ...both(0.48, s => [0.115, 0.06 + s * 0.04, 0.352], 0.5, "flat low"),
        look(0.6, "you", 0.35),
        rest(1.05, "both", 0.45),
        lean(1.1, "straight", 1, 0.42),
      ],
    },
    // two cards pushed away with the fingertips, and back in the chair
    fold: {
      d: 1.25,
      own: () => [
        look(0, "own", 0.25),
        ...both(0, s => [0.243, s * 0.036, 0.37], 0.38, "flat"),
        hit(0.4),
        ...both(0.42, s => [0.155, s * 0.045, 0.352], 0.3, "flat low"),
        rest(0.75, "both", 0.4),
        lean(0.7, "back", 0.8, 0.3),
        look(0.75, "away", 0.3),
        lean(0.98, "straight", 1, 0.27),
      ],
    },
    // the two cards tipped over, face up
    show: {
      d: 1.2,
      own: () => [
        look(0, "own", 0.25),
        ...both(0, s => [0.214, s * 0.038, 0.402], 0.38, "flat"),
        hit(0.4),
        ...both(0.42, s => [0.172, s * 0.04, 0.358], 0.26, "flat low"),
        look(0.55, "you", 0.3),
        rest(0.76, "both", 0.4),
      ],
    },
    // both hands out round the pot, and drawn home
    rake: {
      d: 1.4,
      own: id => {
        const [o, s] = potOf(id);
        return [
          look(0, "pot", 0.25),
          lean(0, "in", 1.1, 0.4),
          ...both(0, k => [o, s + k * 0.052, 0.37], 0.46, "cup"),
          hit(0.47),
          ...both(0.55, k => [0.19, 0.11 + k * 0.048, 0.368], 0.5, "cup"),
          lean(0.62, "straight", 1, 0.5),
          cue(0.7, `${id} feel pleased 1 over .3`),
          look(0.8, "you", 0.3),
          cue(0.85, `${id} react nod for .55`),
          rest(1.08, "both", 0.38),
        ];
      },
    },
  };
  // only the dealer (Kesh): the deck lies by their right hand, the open cards in a row through the middle
  const DECK = [0.15, 0.12, 0.386];
  const DEALER = {
    // the deck under the right hand, a card flicked to each in turn
    deal: {
      d: 2.2,
      own: () => [
        look(0, "deck", 0.3),
        lean(0, "in", 0.5, 0.4),
        hand(0, "R", DECK, 0.36, "cup"),
        ...[
          [0.09, -0.02], // Imre
          [0.07, 0.07], // you
          [0.1, 0.17], // Vash
          [0.2, 0.03], // their own
        ].flatMap((to, i) => [
          hand(0.42 + i * 0.34, "R", [...to, 0.4], 0.17, "flat"),
          hand(0.59 + i * 0.34, "R", DECK, 0.17, "cup"),
          cue(0.46 + i * 0.34, "sfx rustle vol .2"),
        ]),
        hit(0.9),
        look(1.0, "you", 0.4),
        rest(1.8, "R", 0.38),
        lean(1.75, "straight", 1, 0.4),
      ],
    },
    // from the deck to the row, the cards laid along it
    board: {
      d: 0.95,
      own: () => [
        look(0, "row", 0.2),
        hand(0, "R", DECK, 0.22, "cup"),
        lean(0, "in", 0.8, 0.35),
        hand(0.22, "R", [0.04, 0.09, 0.37], 0.2, "flat"),
        hit(0.42),
        hand(0.43, "R", [0.035, -0.05, 0.362], 0.17, "flat low"),
        rest(0.6, "R", 0.3),
        lean(0.6, "straight", 1, 0.32),
      ],
    },
  };

  // the looks a step may name
  const LOOK = {
    you: () => "you",
    own,
    stack: id => at(id, 0.2, 0.12, 0.38),
    pot: () => `${pot.join(" ")} 0.36`,
    row: () => MIDDLE,
    deck: id => at(id, DECK[0], DECK[1], 0.37),
    mid: () => MIDDLE,
    away: id => (id === "im" ? "14.6 4.6 0.5" : AWAY[id]),
  };
  const R = v => +v.toFixed(2);
  // the script of one act: everyone as in backidle, the steps at their pace, the others' eyes on them, all of it put back
  function beat(id, name, A, others) {
    const p = PACE[id],
      d = R(A.d * p),
      line = (t, s) => `${R(t * p).toFixed(2)}  ${s}`,
      over = v => R(v * p),
      lines = A.own(id).flatMap(([t, what, a, b, c, e]) => {
        if (what === "hand") return [line(t, reach(id, a, b, over(c), e))];
        if (what === "rest") return (a === "both" ? ["L", "R"] : [a]).map(h => line(t, restHand(id, h, over(b))));
        if (what === "lean") return [line(t, `${id} lean ${a}${a === "straight" ? "" : " " + b} over ${over(c)}`)];
        if (what === "look") return [line(t, `${id} look at ${LOOK[a](id)} over ${over(b)}`)];
        if (what === "hit") return [`${R(t * p).toFixed(2)}  emit cardhit`];
        return [line(t, a)];
      }),
      watch = BK.filter(q => q !== id).flatMap((q, i) =>
        others && others[q]
          ? others[q](d)
          : [`${R(0.12 + i * 0.14)}  ${q} look at ${id} over .4`, `${R(d - 0.42 + i * 0.03)}  ${q} look at ${MIDDLE} over .38`],
      );
    addLifeScene(`
scene ct_${id}_${name} "${name}"
${people()}
${A.cast || ""}
${stance()}
${lines.join("\n")}
${watch.join("\n")}
${R(d - 0.4)}  ${id} look at ${MIDDLE} over .36
${d}  end
`);
    LIFE_CARDS.beats.push(`ct_${id}_${name}`);
  }

  LIFE_CARDS.beats = [];
  for (const id of BK) for (const name in ACTS) beat(id, name, ACTS[name]);
  for (const name in DEALER) beat("ks", name, DEALER[name]);

  // held, acted: like the other story scenes (cards-back.js)
  addLife(
    "dry-cell",
    LIFE_CARDS.beats.map(id => ({ scene: id, event: id, story: true, acted: true, held: true })),
  );
})();

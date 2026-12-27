// ===== the card table you sit at: what the rules (25-cards.js) say happens, done by hands. Its words and buttons: 25c-cardview.js =====
// The rules run ahead and tell what happened (G.events); here it is played one thing at a time. Kesh holds the deck in his left hand all evening
// and leaves his own cards on the table; every other card is moved by a hand that holds it or has just let it go, every chip is pushed.
// CARDS.on: the game you sit at, or null. The place says where: PLACE.cards { at: [x, top, z], you: the way from the middle to your chair,
// seats: [[person, way] x3] } (clockwise after you; the dealer is in second place).
// You play with chips, five to a cell of yours. CARD_HOST: what the people of the table do beside the game (content/bar-life.js fills it):
// bank(): { id: chips }, begin(on), trick(on), ask(on, G) -> more choices, rise(on) -> true when somebody has a word first, left(on)
const CARDS = { place: null, on: null, T: null, know: {}, per: 5, blinds: [2, 4] };
const CARD_HOST = {};
const CARD = { w: 0.094, h: 0.132, t: 0.0014, gap: 0.101 },
  CARD_INK = [[0.045, 0.05, 0.075], [0.66, 0.05, 0.035], [0.66, 0.05, 0.035], [0.045, 0.05, 0.075]], // prettier-ignore
  CHIP = { r: 0.0165, h: 0.0072, high: 8, gap: 0.037 };
// how the others hold their two: fingers behind them, the faces to themselves; and the deck on an open palm
Object.assign(HOLDS, {
  fan: { at: [0.012, 0.112, 0.0185], y: [0, 0, 1], z: [0, -1, 0], curl: 0.1, grip: "palm" },
  deck: { at: [0.004, 0.076, 0.0165], y: [0, 0, 1], z: [0, -1, 0], curl: 0.42, grip: "palm" },
});

// ---------- what lies on the table ----------
// the signs of the suits and the letters, as pixels: a row is a number, its highest bit on the left
const CARD_PIPS = [[8, 28, 62, 127, 107, 8, 28], [54, 127, 127, 127, 62, 28, 8], [8, 28, 62, 127, 62, 28, 8], [28, 28, 107, 127, 107, 8, 28]], // prettier-ignore
  CARD_SIGNS = {
    2: [14, 17, 1, 6, 8, 16, 31], 3: [31, 2, 4, 14, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14],
    6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
    10: [78, 209, 81, 81, 81, 81, 238], 11: [7, 2, 2, 2, 18, 18, 12], 12: [14, 17, 17, 17, 21, 18, 13], 13: [17, 18, 20, 24, 20, 18, 17], 14: [4, 10, 17, 17, 31, 17, 17],
  }; // prettier-ignore
// draw rows of pixels (wide: how many bits), their middle at (u, v), one pixel px by py; runs become one box
function cardPixels(on, rows, wide, u, v, px, py = px) {
  const x0 = u - (wide * px) / 2,
    z0 = v - (rows.length * py) / 2;
  rows.forEach((bits, row) => {
    for (let a = 0; a < wide; a++) {
      if (!((bits >> (wide - 1 - a)) & 1)) continue;
      let b = a;
      while (b < wide - 1 && (bits >> (wide - 2 - b)) & 1) b++;
      on(x0 + a * px, z0 + row * py, x0 + (b + 1) * px, z0 + (row + 1) * py);
      a = b;
    }
  });
}
// a card: a worn plate, zero in its middle, its face up (y), its foot towards you (z). What it is stands large above, its suit below
function cardBuild(m, c) {
  const { w, h, t } = CARD,
    flat = { solid: false, rim: 0, kind: "rubber" },
    ink = CARD_INK[c.s],
    on = (x0, z0, x1, z1) => m.box(x0, t / 2, z0, x1, t / 2 + 0.0014, z1, ink, flat);
  m.box(-w / 2, -t / 2, -h / 2, w / 2, t / 2, h / 2, [0.4, 0.36, 0.28], flat);
  m.box(-w / 2 + 0.0022, t / 2, -h / 2 + 0.0022, w / 2 - 0.0022, t / 2 + 0.0006, h / 2 - 0.0022, [0.6, 0.555, 0.46], flat); // (its edge is darker, so that two beside each other are two)
  cardPixels(on, CARD_SIGNS[c.r], c.r === 10 ? 8 : 5, 0, -0.03, c.r === 10 ? 0.0092 : 0.0098, 0.0086);
  cardPixels(on, CARD_PIPS[c.s], 7, 0, 0.034, 0.0072);
  const back = (x0, z0, x1, z1, y, col) => m.box(x0, -t / 2 - y, z0, x1, -t / 2, z1, col, flat);
  back(-w / 2, -h / 2, w / 2, h / 2, 0.0006, [0.52, 0.42, 0.3]);
  back(-w / 2 + 0.007, -h / 2 + 0.007, w / 2 - 0.007, h / 2 - 0.007, 0.0014, [0.3, 0.085, 0.06]);
  for (const q of [-0.036, 0, 0.036]) back(-0.009, q - 0.009, 0.009, q + 0.009, 0.0022, [0.52, 0.29, 0.13]);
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
// a place in the row of open cards (0 to 4), as you see it from left to right
const cardSlot = (i, back = 0) => cardSpot(PLACE.cards.you, 0.005 - back, (i - 2) * CARD.gap);
// small things that lie on the table and turn with it: boxes round a zero, x to your right, y up, z towards you
function cardThing(name, at, fill) {
  const m = new Mover("cards:" + name, PLACE.room ? roomAt(at[0], 1, at[2]) : PLACE.rooms[0], at),
    F = newFrame();
  if (fill) fill(m);
  m.fx = true;
  m.mat = new Float32Array(16);
  cardFlat(F, PLACE.cards.you, 1);
  vcopy(F.p, at);
  PLACE.movers.push(m);
  const it = { m, F, n: -1 };
  thingAt(it, at);
  return it;
}
// the frame of something flat whose foot points the way `a`, face up (1) or down (-1)
function cardFlat(F, a, face) {
  vset(F.x, Math.sin(a) * face, 0, -Math.cos(a) * face);
  vset(F.y, 0, face, 0);
  vset(F.z, Math.cos(a), 0, Math.sin(a));
}
function thingAt(it, at) {
  vcopy(it.F.p, at);
  vcopy(it.m.at, at);
  frameMat(it.m, it.F);
}
// a pile of chips: teal ones for 25, orange for five, pale ones for one, in columns you can count
function pileSet(it, n) {
  if (it.n === n) return;
  it.n = n;
  const m = it.m,
    cols = [];
  for (const [v, c] of [
    [25, [0.1, 0.42, 0.42]],
    [5, [0.74, 0.32, 0.1]],
    [1, [0.7, 0.68, 0.6]],
  ]) {
    // prettier-ignore
    let k = v === 25 ? Math.max(0, Math.floor((n - 20) / 25)) : Math.floor(n / v); // (some fives are always kept)
    n -= k * v;
    for (; k > 0; k -= CHIP.high) cols.push([Math.min(k, CHIP.high), c]);
  }
  m.list.length = 0;
  it.h = 0;
  const per = Math.max(1, cols.length > 4 ? Math.ceil(cols.length / 2) : cols.length);
  cols.forEach(([k, c], i) => {
    const x = ((i % per) - (per - 1) / 2) * CHIP.gap,
      z = Math.floor(i / per) * -CHIP.gap,
      r = CHIP.r;
    for (let j = 0; j < k; j++) {
      const y = j * CHIP.h,
        q = c.map(v => v * (j & 1 ? 0.62 : 1)),
        off = (hash(i * 7 + j * 3.1) - 0.5) * 0.003;
      m.box(x - r + off, y, z - r * 0.62, x + r + off, y + CHIP.h - 0.0008, z + r * 0.62, q, { solid: false, rim: 0, wear: 0.2 });
      m.box(x - r * 0.62 + off, y, z - r, x + r * 0.62 + off, y + CHIP.h - 0.0012, z + r, q, { solid: false, rim: 0, wear: 0.2 });
    }
    it.h = Math.max(it.h, k * CHIP.h);
  });
  m.hidden = !cols.length;
  m.dirty = true;
}
// the lamp in the table before somebody: a bar of glass in a dark frame, its light on the mat round it
function cardLampBuild(m, flat, on) {
  const bar = (l, w, y0, y1, c, o) =>
    m.box(flat ? -w : -l, y0, flat ? -l : -w, flat ? w : l, y1, flat ? l : w, c, { solid: false, rim: 0, ...o });
  if (on)
    (bar(0.105, 0.03, 0, 0.0012, [0.5, 0.2, 0.04], { glow: 0.16, lampless: true }),
      bar(0.088, 0.017, 0, 0.003, [0.9, 0.42, 0.1], { glow: 0.3, lampless: true }));
  bar(0.076, 0.0125, 0, 0.007, [0.1, 0.08, 0.08]);
  bar(0.07, 0.008, 0.007, 0.011, on ? [1, 0.72, 0.3] : [0.16, 0.09, 0.05], on ? { glow: 1, lampless: true } : {});
}
// a part of the deck, `n` cards of it, zero at its underside
function deckSet(it, n) {
  const k = Math.max(1, Math.round(n / 5));
  if (it.n === k) return;
  it.n = k;
  it.h = k * 0.003;
  it.m.list.length = 0;
  const o = { solid: false, rim: 0, kind: "rubber" },
    { w, h } = CARD;
  for (let i = 0; i < k; i++) {
    const q = (hash(i * 5.7) - 0.5) * 0.0016;
    it.m.box(
      -w / 2 + q,
      i * 0.003,
      -h / 2 - q,
      w / 2 + q,
      i * 0.003 + 0.0027,
      h / 2 - q,
      i % 2 ? [0.62, 0.57, 0.47] : [0.44, 0.39, 0.31],
      o,
    );
  }
  const y = it.h - 0.0003;
  it.m.box(-w / 2, y, -h / 2, w / 2, y + 0.0004, h / 2, [0.52, 0.42, 0.3], o);
  it.m.box(-w / 2 + 0.007, y, -h / 2 + 0.007, w / 2 - 0.007, y + 0.0008, h / 2 - 0.007, [0.3, 0.085, 0.06], o);
  for (const q of [-0.036, 0, 0.036]) it.m.box(-0.009, y, q - 0.009, 0.009, y + 0.0012, q + 0.009, [0.52, 0.29, 0.13], o);
  it.m.dirty = true;
}
// lay out the table of the place you are in (cardsSteps: a little at a time, while that place is made)
const cardsMake = () => runAll(cardsSteps());
function* cardsSteps() {
  const D = PLACE.cards,
    T = (CARDS.T = { place: PLACE, seats: [], cards: {}, moving: [], held: false, potN: 0 });
  CARDS.place = PLACE;
  CARDS.on = null;
  for (const [id, a] of [["you", D.you], ...D.seats]) {
    const you = id === "you",
      at = (out, side, y) => cardSpot(a, out, side, y),
      flat = Math.abs(Math.sin(a - D.you)) > 0.5, // (who sits at your sides)
      p = PEOPLE.find(q => q.id === id) || null,
      s = { id, a, p, name: p ? p.name : "You", fan: [], did: "", bet: you ? at(0.18, 0.05) : at(flat ? 0.31 : 0.275, flat ? 0.02 : -0.02), stackAt: you ? at(0.31, 0.3) : at(0.46, 0.2), home: you ? at(0.46, 0.36, 0.001) : at(0.5, 0.33, 0.001), lay: you ? at(0.36, -0.05) : at(0.43, 0), f: [-Math.cos(a), 0, -Math.sin(a)], eye: you ? at(0.7, 0, 0.5) : null }; // prettier-ignore
    s.stack = cardThing("stack:" + id, s.stackAt);
    s.put = cardThing("bet:" + id, s.bet);
    s.hand = cardThing("push:" + id, s.stackAt);
    for (const on of [0, 1])
      s["lamp" + on] = cardThing("turn:" + id, you ? at(0.268, 0.03) : at(0.545, 0), m => cardLampBuild(m, flat, on));
    pileSet(s.stack, you ? 0 : (((CARD_HOST.bank && CARD_HOST.bank()) || {})[id] ?? 40));
    pileSet(s.put, 0);
    pileSet(s.hand, 0);
    T.seats.push(s);
    yield;
  }
  const back = D.you + Math.PI;
  T.pot = cardThing("pot", cardSpot(back, 0.125, 0));
  pileSet(T.pot, 0);
  T.dealer = T.seats.find(s => s.id === D.seats[1][0]);
  const K = T.dealer.a;
  T.deckAt = cardSpot(K, 0.44, -0.05, 0.0005);
  T.muckAt = cardSpot(K, 0.3, -0.24);
  T.deck = cardThing("deck", T.deckAt);
  T.deck2 = cardThing("deck2", T.deckAt); // (the other half, while he shuffles)
  for (const q of [T.deck, T.deck2]) (cardFlat(q.F, K, 1), thingAt(q, T.deckAt));
  deckSet(T.deck, 52);
  deckSet(T.deck2, 26);
  T.deck2.m.hidden = true;
  // the button: a pale disc before the one who is the dealer by the rules
  T.button = cardThing("button", T.deckAt, m => {
    const c = [0.86, 0.8, 0.64],
      o = { solid: false, rim: 0, kind: "rubber" };
    for (const [x, z] of [[0.021, 0.013], [0.013, 0.021], [0.018, 0.018]]) m.box(-x, 0, -z, x, 0.007, z, c, o); // prettier-ignore
    cardPixels(
      (x0, z0, x1, z1) => m.box(x0, 0.007, z0, x1, 0.0076, z1, [0.3, 0.1, 0.05], o),
      [30, 17, 17, 17, 17, 17, 30],
      5,
      0,
      0,
      0.0036,
    );
  });
  T.button.m.hidden = true;
  yield;
  // the light under the cards that win
  T.marks = Array.from({ length: 7 }, () => {
    const it = cardThing("mark", T.deckAt, m => m.box(-CARD.w / 2 - 0.007, -0.006, -CARD.h / 2 - 0.007, CARD.w / 2 + 0.007, -0.004, CARD.h / 2 + 0.007, [1, 0.6, 0.18], { glow: 0.45, solid: false, lampless: true, rim: 0 })); // prettier-ignore
    it.m.hidden = true;
    return it;
  });
  for (let s = 0; s < 4; s++)
    for (let r = 2; r <= 14; r++) {
      if (r % 3 === 0) yield;
      const it = cardThing("card", T.deckAt, m => cardBuild(m, { r, s }));
      Object.assign(it, {
        r,
        s,
        mode: "",
        k: 1,
        dur: 1,
        by: null,
        arm: 0,
        j: 0,
        raise: 0,
        tilt: 0,
        face: -1,
        way: 0,
        from: newFrame(),
        to: newFrame(),
        rel: newFrame(),
        p: v3(),
      });
      it.m.hidden = true;
      T.cards[r + "." + s] = it;
    }
  yield;
  T.mine = [0, 1].map(i => {
    const m = new Mover("cardsheld:" + i, PLACE.rooms[0], T.deckAt);
    cardBuild(m, { r: 14, s: i });
    PLACE.movers.push(m);
    return Object.assign(m, { eye: true, hidden: true, mat: matMove(0, -9, 0) });
  });
  PLACE.uses.push({
    at: cardSpot(D.you, 0.86, 0, 0.12),
    near: 2.1,
    say: () => (CARDS.on || BODY.pose ? "" : "Sit in"),
    go: () => (CARD_HOST.welcome ? CARD_HOST.welcome() : cardsSit()),
  });
  cardsEl();
}
const cardIt = c => CARDS.T.cards[c.r + "." + c.s];
const seatOf = id => CARDS.T.seats.find(s => s.id === id);

// ---------- how a card moves: it lies ("", at p), slides over the felt ("slide"), turns over ("turn"), or is in a hand ("hand") ----------
const CARD_T1 = v3(),
  CARD_UP = v3(),
  CARD_MID = newFrame();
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
  if (vdot(o.z, o.z) < 1e-4) vcopy(o.z, a.x);
  vunit(vadd(o.z, o.z, o.y, -vdot(o.z, o.y)));
  vcross(o.x, o.y, o.z);
}
// send a card somewhere. o: { p, face: 1 up or -1 down, way: where its foot points (your side), dur, raise, lift, then } lies there in the end, turning
// over on the way if it has to; slide: it is let go and slides over the felt; { by: who, arm }: it goes along with that hand
function cardGo(it, o) {
  frameCopy(it.from, it.F);
  const mode = o.by ? "hand" : o.slide ? "slide" : "turn";
  if (mode === "slide") {
    // (a back looks the same either way round: it turns the short way)
    const z = it.from.z;
    it.a0 = Math.atan2(z[2], z[0]);
    const to = o.way ?? PLACE.cards.you;
    let d = Math.atan2(Math.sin(to - it.a0), Math.cos(to - it.a0));
    if ((o.face ?? it.face) < 0 && Math.abs(d) > Math.PI / 2 + 0.1) ((it.a0 += Math.PI), (d -= Math.sign(d) * Math.PI));
    it.turn = d;
  }
  Object.assign(it, {
    mode,
    k: 0,
    dur: 0.3,
    lift: 0.05,
    by: null,
    arm: 0,
    raise: 0,
    tilt: 0,
    way: PLACE.cards.you,
    wait: 0,
    then: null,
    ...o,
  });
  if (o.p) it.p = [...o.p];
  if (it.by && it.by.p) {
    // where it is in that hand now; from there it settles into the grip
    const H = it.by.p.arms[it.arm].frame,
      R = it.rel;
    vadd(CARD_T1, it.F.p, H.p, -1);
    seenBy(R.p, H, CARD_T1);
    seenBy(R.y, H, it.F.y);
    seenBy(R.z, H, it.F.z);
  }
  if (!CARDS.T.moving.includes(it)) CARDS.T.moving.push(it);
  it.m.hidden = false;
}
// where a lying card should be, into it.to
function cardTarget(it) {
  const F = it.to;
  cardFlat(F, it.way, it.face);
  vcopy(F.p, it.p);
  F.p[1] += CARD.t / 2 + 0.0024 + it.raise;
  if (it.tilt) {
    // its near edge lifted, its far one on the table
    const c = Math.cos(it.tilt),
      s = Math.sin(it.tilt),
      z = vcopy(CARD_T1, F.z);
    vset(F.z, z[0] * c, s, z[2] * c);
    vset(F.y, -z[0] * s * it.face, it.face * c, -z[2] * s * it.face);
    vcross(F.x, F.y, F.z);
    for (let i = 0; i < 3; i++) F.p[i] += (F.z[i] - z[i]) * (CARD.h / 2);
  }
}
// one of the two cards in a hand: beside the other, leaning away from it
function cardFan(F, j, apart, lean = 0.1) {
  const s = j ? 1 : -1,
    t = lean * s,
    c = Math.cos(t),
    q = Math.sin(t);
  for (let i = 0; i < 3; i++) {
    const x = F.x[i],
      z = F.z[i];
    F.p[i] += x * apart * s + F.y[i] * (j ? 0.0021 : 0) + z * 0.005;
    F.x[i] = x * c + z * q;
    F.z[i] = z * c - x * q;
  }
}
// a card in somebody else's hand never shows you its face, however that hand turns: at most you see it from its edge
function cardGuard(F) {
  const e = USE_CAM.eye, y = F.y; // prettier-ignore
  vunit(vset(CARD_T1, e[0] - F.p[0], e[1] - F.p[1], e[2] - F.p[2]));
  const d = vdot(y, CARD_T1) + 0.03;
  if (d <= 0) return;
  vunit(vadd(y, y, CARD_T1, -d));
  vunit(vadd(F.z, F.z, y, -vdot(F.z, y)));
  vcross(F.x, y, F.z);
}
function cardsMove(dt) {
  const L = CARDS.T.moving;
  for (let i = L.length; i--; ) {
    const it = L[i];
    if (it.by === "yours") continue; // (cardsHeld)
    if (it.mode === "hand" && !it.by) {
      L.splice(i, 1); // (it went up a sleeve)
      continue;
    }
    if (it.wait > 0) {
      it.wait -= dt;
      continue;
    }
    it.k = Math.min(1, it.k + dt / it.dur);
    const k = smooth(it.k),
      F = it.F;
    if (it.mode === "hand") {
      const H = it.by.p.arms[it.arm].frame,
        R = it.rel;
      itemInHand(it.to, it.by.p, it.arm, "fan");
      if (it.arm)
        (it.off && vadd(it.to.p, vadd(it.to.p, it.to.p, it.to.x, it.off[0]), it.to.y, it.off[1])); // prettier-ignore
      else cardFan(it.to, it.j, 0.034, 0.16);
      if (it.k < 1) {
        dirWorld(CARD_MID.p, H, R.p[0], R.p[1], R.p[2]);
        vadd(CARD_MID.p, CARD_MID.p, H.p);
        dirWorld(CARD_MID.y, H, R.y[0], R.y[1], R.y[2]);
        dirWorld(CARD_MID.z, H, R.z[0], R.z[1], R.z[2]);
        vcross(CARD_MID.x, CARD_MID.y, CARD_MID.z);
        cardMix(F, CARD_MID, it.to, k);
      } else frameCopy(F, it.to);
      cardGuard(F);
    } else if (it.mode === "slide") {
      // let go low over the felt: fast at first, turning a little, down on it at the end
      const e = 1 - Math.pow(1 - it.k, 2.4),
        low = CARD.t / 2 + 0.0024 + it.raise;
      cardFlat(F, it.a0 + it.turn * (1 - Math.pow(1 - it.k, 1.7)), it.face);
      for (const j of [0, 2]) F.p[j] = lerp(it.from.p[j], it.p[j], e);
      F.p[1] = Math.max(
        it.p[1] + low,
        lerp(it.from.p[1], it.p[1] + low, smooth(Math.min(1, it.k * 2.6))),
        it.p[1] + low + (it.skim ?? 0.016) * (1 - it.k) * Math.min(1, it.k * 9),
      );
    } else {
      cardTarget(it);
      if (k < 1) (cardMix(F, it.from, it.to, k), (F.p[1] += Math.sin(Math.PI * k) * it.lift));
      else frameCopy(F, it.to);
    }
    vcopy(it.m.at, F.p);
    frameMat(it.m, F);
    if (it.k >= 1 && !it.by) (L.splice(i, 1), it.then && it.then());
  }
}

// ---------- your two cards: they stand in your left hand, low in your view: the fingers behind them, the thumb along their edge ----------
// MINE.k: 0 flat on the table under your palm, 1 held up before you. The hand is placed from the cards, so nothing of it is ever before a face
const MINE = {
  k: 0,
  want: 0,
  t: 0,
  on: false,
  lay: 0,
  F: newFrame(),
  at: v3(),
  pose: poseKept(),
  n: [0, 1, 0],
  c: { flat: newFrame(), up: newFrame() },
};
Object.assign(MINE.pose, { at: MINE.at, n: MINE.n, curl: FORMS.flat.curl, thumb: FORMS.flat.thumb });
const MINE_HOLD = {
  ahead: 0.46,
  side: -0.2,
  down: 0.176,
  apart: 0.0462,
  lean: 0.05,
  turn: 0.42,
  along: 0.112,
  off: 0.0255,
  room: 0.0905,
};
// the left hand behind two cards, in the palm's own axes (08b carves it): four fingers up their backs, the ball of the thumb below, its end up along the edge
CARVED.cards = [0, s => {
  const Z = [0.0305, 0.0105, -0.0098, -0.0295].map(z => -z * s), w = [-0.018, -0.001, 0], T = p => [p[0], p[1], -p[2] * s]; // prettier-ignore
  return [
    carvedBack(w, Z.map(z => [0.088, -0.002, z]), 0.018, [[T([0, -0.002, 0.016]), T([0.03, -0.004, 0.022]), 0.0155, 0.0155], [T([0, -0.002, -0.014]), T([0.05, -0.005, -0.026]), 0.0165, 0.0145]]),
    ...Z.map((z, i) => carvedFinger([[0.088, -0.003, z], [0.122, -0.0045, z * 1.06], [0.146 - (i === 3 ? 0.012 : 0), -0.007, z * 1.08], [0.163 - [0.006, 0, 0.004, 0.018][i], -0.0095, z * 1.08]])),
    carvedFinger([[0.004, -0.007, 0.028], [0.01, -0.013, 0.058], [0.034, -0.019, 0.078], [0.062, -0.0215, 0.091]].map(T), 0.0135, 0.0095),
  ];
}]; // prettier-ignore
// where they are this frame, and the hand from them (before the hands are placed)
function mineFrame(cam) {
  const T = CARDS.T;
  if (!T || T.place !== PLACE || !CARDS.on || !MINE.on) return;
  const y = PLACE.cards.you,
    s = seatOf("you"),
    k = smooth(MINE.k),
    H = MINE_HOLD,
    { flat, up } = MINE.c,
    F = MINE.F,
    e = cam.eye,
    cp = Math.cos(-0.52),
    sp = Math.sin(-0.52),
    fx = -Math.cos(y),
    fz = -Math.sin(y),
    tall = clamp(innerWidth / innerHeight / 1.4, 0.32, 1), // (a phone held upright sees little to the sides)
    side = H.side * tall;
  cardFlat(flat, y, 1);
  vcopy(flat.p, s.lay);
  flat.p[1] += CARD.t / 2 + 0.0024;
  // held: before you, square to your eyes as you sit, whichever way you look
  vset(up.p, e[0] + (fx * cp) * H.ahead - fx * -sp * H.down + Math.sin(y) * side, e[1] + sp * H.ahead - cp * H.down, e[2] + (fz * cp) * H.ahead - fz * -sp * H.down - Math.cos(y) * side); // prettier-ignore
  vunit(vadd(up.y, e, up.p, -1));
  vset(CARD_UP, fx * sp, -cp, fz * sp); // (straight up and down in your view, not in the room)
  vunit(vadd(up.z, CARD_UP, up.y, -vdot(CARD_UP, up.y)));
  vcross(up.x, up.y, up.z);
  cardMix(F, flat, up, k);
  // from face down to face up: the thumb's side comes up first, as a wrist turns; laid open at the end of a hand it stays face up
  const turn = MINE.open ? 0 : Math.PI * (1 - k),
    c = Math.cos(turn),
    q = Math.sin(turn);
  if (MINE.open) F.p[1] += 0.085 * (1 - k);
  F.p[1] += Math.abs(q) * 0.094;
  for (let i = 0; i < 3; i++) {
    const X = F.x[i],
      Y = F.y[i];
    F.x[i] = X * c - Y * q;
    F.y[i] = Y * c + X * q;
  }
  // the hand
  const P = MINE.pose.f,
    a = Math.cos(H.turn),
    b = Math.sin(H.turn);
  for (let i = 0; i < 3; i++) {
    P.x[i] = F.x[i] * b - F.z[i] * a;
    P.y[i] = -F.y[i];
    P.p[i] = F.p[i] - P.x[i] * H.along + P.y[i] * H.off;
    MINE.at[i] = P.p[i];
  }
  vcross(P.z, P.x, P.y);
}
// the cards themselves, after the hand has been placed. Hands are drawn over the room (06-draw), so what they hold has to be drawn with them:
// two things of their own (T.mine) take the faces of the two cards for as long as you hold them
function cardsHeld() {
  const T = CARDS.T;
  if (!T || T.place !== PLACE) return;
  for (const m of T.mine) m.hidden = true; // (only what you hold right now is shown below)
  if (!MINE.on) return;
  const g = smooth(clamp(MINE.k * 1.8, 0, 1));
  for (const it of T.moving) {
    if (it.by !== "yours" || !it.grab) continue;
    const F = it.F,
      R = it.rel,
      j = it.right ? 1 : 0;
    frameCopy(F, MINE.F);
    cardFan(F, j, lerp(CARD.gap / 2, MINE_HOLD.apart, g), MINE_HOLD.lean * g);
    if (MINE.k < 0.5 && !MINE.open) vadd(F.p, F.p, F.y, j ? -0.002 * (1 - g) : 0);
    vcopy(it.m.at, F.p);
    it.m.hidden = true;
    T.mine[j].hidden = false;
    handEyeMat(F, EYE, T.mine[j].mat);
  }
}
{
  const place = handsPlace;
  handsPlace = cam => (mineFrame(cam), place(cam), cardsHeld());
}
// your left hand goes to them, lifts their edge, and they come up with it
function minePick() {
  const s = seatOf("you"),
    on = CARDS.on;
  on.busy++;
  Object.assign(MINE, { on: true, k: 0, open: false, path: null, form: "flat" });
  handTouch(-1, { pose: MINE.pose, n: MINE.n, carved: "cards" }, 0.36);
  yoursLater(0.4, () => {
    for (const [j, it] of s.fan.entries()) {
      cardGo(it, { by: "yours", j });
      it.grab = true;
      it.right = !j; // (they turn over: the left one comes to the right)
      const m = CARDS.T.mine[it.right ? 1 : 0];
      m.list.length = 0;
      cardBuild(m, it);
      m.dirty = true;
    }
    sfx("cloth", null, 0.4);
    MINE.path = { t: 0, keys: [[0, 0], [0.16, 0.2], [0.34, 0.24], [0.95, 1]], then: () => (on.busy--, (on.mine = true), cardsHave()) }; // prettier-ignore
  });
}
// down again: `open` face up (they drop the last bit onto the felt), or face down; then(cards) when your hand lets go
function mineLay(open, then) {
  const on = CARDS.on;
  on.busy++;
  on.mine = false;
  MINE.open = open;
  MINE.path = { t: 0, keys: [[0, 1], [open ? 0.5 : 0.46, 0]], then: () => {
      // (what the hand holds, not s.fan: that may be empty by now, when the pot was won without showing)
      const fan = CARDS.T.moving.filter(it => it.by === "yours").map(it => ((it.by = null), (it.grab = false), (it.m.hidden = false), it));
      for (const m of CARDS.T.mine) m.hidden = true;
      then(fan.slice().sort((a, b) => (open ? 1 : -1) * ((a.right ? 1 : 0) - (b.right ? 1 : 0))));
      const h = HANDS.arms[-1];
      if (h) h.goal = { ...h.goal, carved: "flat" };
      handFree(-1, 0.45);
      yoursLater(0.05, () => on.busy--);
      yoursLater(0.45, () => !MINE.path && (MINE.on = false));
    } }; // prettier-ignore
}
function mineTick(dt) {
  const P = MINE.path;
  if (!P) return;
  P.t += dt;
  const K = P.keys;
  let i = 0;
  while (i < K.length - 2 && P.t > K[i + 1][0]) i++;
  const [t0, a] = K[i],
    [t1, b] = K[i + 1];
  MINE.k = lerp(a, b, clamp((P.t - t0) / (t1 - t0), 0, 1));
  if (P.t >= K[K.length - 1][0]) ((MINE.path = null), P.then());
}

// ---------- your right hand: a list of places to go to, one after another ----------
const YOURS = { list: [], i: 0, t: 0, from: v3(), at: v3(), n: [0, 1, 0] };
// steps: [{ to: [x, y, z], dur, form, then, push: a pile that slides along under it }]
function yoursDo(steps) {
  Object.assign(YOURS, { list: steps, i: 0, t: 0 });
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
    handTouch(1, { at: YOURS.at, n: YOURS.n, form: s.form || "loose" }, s.dur);
  }
}
function yoursTick(dt) {
  const s = YOURS.list[YOURS.i];
  if (!s) return;
  YOURS.t += dt;
  const k = smooth(Math.min(1, YOURS.t / s.dur));
  vmix(YOURS.at, YOURS.from, s.to, k);
  if (s.lift) YOURS.at[1] += Math.sin(Math.PI * k) * s.lift;
  if (s.push) thingAt(s.push, vset(CARD_UP, YOURS.at[0], PLACE.cards.at[1], YOURS.at[2]));
  if (YOURS.t < s.dur) return;
  if (s.then) s.then();
  YOURS.i++;
  yoursNext();
}
const yoursBusy = () => !!YOURS.list[YOURS.i];

// ---------- sitting down and getting up ----------
// sit down at the empty chair: round its side, down, in. `cells` of your own go into chips, and `lent` more that Kesh gives you
function cardsSit(cells = Math.min(8, QUEST.cells), lent = 0) {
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
  const T = CARDS.T,
    order = ["you", ...PLACE.cards.seats.map(q => q[0])],
    bank = (CARD_HOST.bank && CARD_HOST.bank()) || {},
    mine = (cells + lent) * CARDS.per + (MINDS.keep.odd || 0),
    G = pokerGame(order.map(id => ({ id, stack: id === "you" ? mine : (bank[id] ?? 40), ...(CARD_FOLK[id] || {}) })), ...CARDS.blinds); // prettier-ignore
  G.button = Math.floor(Math.random() * 4);
  QUEST.cells -= cells;
  QUEST.showCells = 4;
  MINDS.keep.odd = 0;
  CARDS.on = {
    G,
    wait: 2.7,
    busy: 0,
    think: null,
    hand: 0,
    shown: 0,
    start: mine,
    next: null,
    lean: 0,
    low: [...c, floor + top + 0.57],
    ready: false,
  };
  T.potN = 0;
  T.board = null;
  MINE.on = false;
  pileSet(T.pot, 0);
  for (const s of T.seats)
    (pileSet(s.stack, G.seats.find(p => p.id === s.id).stack),
      pileSet(s.put, 0),
      Object.assign(s, { acting: 0, did: "", pushing: null }));
  if (CARD_HOST.begin) CARD_HOST.begin(CARDS.on);
  el("hud").classList.add("cards");
  for (const s of T.seats)
    if (s.p) (delete SCENES.actors[s.id], s !== T.dealer && cardsHome(s, 0.8), personLook(s.p, cardsEyes("you")));
  yoursLater(2.4, () => yoursDo([{ to: seatOf("you").home, dur: 0.5, form: "flat" }]));
  cardsLine("", "");
  keshShuffle(1);
}
// up again, and away from the table
function cardsLeave() {
  const y = PLACE.cards.you,
    b = cardSpot(y, 0.8, 0),
    out = cardSpot(y, 1.02, -0.62),
    e = bodyCam(1).eye,
    yaw = BODY.yaw,
    on = CARDS.on,
    T = CARDS.T,
    you = on.G.seats.find(p => p.id === "you"),
    got = Math.floor(you.stack / CARDS.per);
  // your chips are cells again; what is left over waits for you at the table
  QUEST.cells += got;
  if (got) ((QUEST.showCells = 4), sfx("cell", e, 0.7));
  MINDS.keep.odd = you.stack % CARDS.per;
  pileSet(seatOf("you").stack, 0);
  for (const s of T.seats) (pileSet(s.put, 0), pileSet(s.hand, 0), (s.did = ""), (s.pushing = null));
  el("hud").classList.remove("cards");
  if (CARD_HOST.left) CARD_HOST.left(on);
  cardsAway();
  pileSet(T.pot, 0);
  T.button.m.hidden = true;
  handFree(-1);
  handFree(1);
  YOURS.list = [];
  CARDS.on = null;
  deckDown();
  for (const s of T.seats) (cardsLamp(s, 0), s.p && (armLap(s.p, 0, 0.8), personLook(s.p, null), (s.p.leanWant = 0)));
  bodyPose([[1.3, e[0], e[1], e[2], yaw, BODY.pitch, 0], [2.0, b[0], BODY.y + 1.35, b[2], yaw, -0.25, 0], [2.8, out[0], BODY.y + WALK.eye, out[2], yaw, -0.05, 0]], saveNow); // prettier-ignore
  BODY.pose.t = 1.3;
  sfx("cloth", null, 0.7);
  cardsLine("", "");
}
// every card out of sight, the deck whole again (when the evening is over, or a hand is broken off)
function cardsAway() {
  const T = CARDS.T;
  for (const m of T.marks) m.m.hidden = true;
  for (const k in T.cards) Object.assign(T.cards[k], { by: null, grab: false, then: null, k: 1 }).m.hidden = true;
  T.moving.length = 0;
  for (const s of T.seats) s.fan = [];
  for (const m of T.mine) m.hidden = true;
  Object.assign(MINE, { on: false, path: null });
  Object.assign(T, { board: null, muck: 0, pushed: null });
  deckSet(T.deck, 52);
}

// ---------- the others: what their hands do ----------
const CARD_DOWN = [0, -1, 0],
  CARD_PALM = [0, 1, 0];
const cardsEyes = id => (id === "you" ? seatOf("you").eye : seatOf(id).p.head_);
// have you nothing more to say in this hand (folded, or all in)?
const cardsOut = () => {
  const you = CARDS.on.G.seats.find(p => p.id === "you");
  return CARDS.on.hand > 0 && !!(you.folded || (!you.stack && !CARDS.on.G.over));
};
const cardsQuick = () => (CARDS.on && cardsOut() ? 0.6 : 0.9); // once you are out of the hand it goes quicker
// the right hand back to its place on the table's edge
function cardsHome(s, dur = 0.5) {
  armTouch(s.p, 1, s.home, CARD_DOWN, dur, 0.3, "palm", s.f);
}
// everybody's lamp but one goes out
function cardsLamp(s, on) {
  s.lamp1.m.hidden = !on;
  s.lamp0.m.hidden = !!on;
}
const onTop = (at, h) => [at[0], PLACE.cards.at[1] + h + 0.001, at[2]];
// push n chips over the felt from pile `from` (its thing) to a spot, fingertips on top of them: `land` as they are there
function cardsPush(s, from, n, to, land, back = true) {
  const q = cardsQuick(),
    A = [...from.F.p],
    T = CARDS.T,
    d = len2(to[0] - A[0], to[2] - A[2]) || 1,
    start = [A[0] + ((to[0] - A[0]) / d) * 0.03, A[1], A[2] + ((to[2] - A[2]) / d) * 0.03],
    all = from.n <= n,
    split = () => {
      pileSet(s.hand, n);
      thingAt(s.hand, all ? A : start);
      if (from === T.pot) T.potN = Math.max(0, T.potN - n);
      pileSet(from, Math.max(0, from.n - n));
      sfx("cell", A, 0.35);
    },
    drop = () => {
      s.pushing = null;
      pileSet(s.hand, 0);
      land();
      sfx("cell", to, 0.55);
    };
  // (how high that many chips stand, before they are there)
  pileSet(s.hand, n);
  const h = s.hand.h;
  pileSet(s.hand, 0);
  const p0 = onTop(all ? A : start, h),
    p1 = onTop(to, h),
    slow = clamp(d * 1.15, 0.32, 0.62) * q;
  if (!s.p)
    return void yoursDo([
      { to: p0, dur: 0.36, form: "loose", then: split },
      { to: p1, dur: Math.max(0.4, slow), push: s.hand, then: drop },
      { to: s.home, dur: 0.42, form: "flat" },
    ]);
  const steps = [
    ["touch", 1, onTop(all ? A : start, Math.max(h, from.h)), CARD_DOWN, 0.3 * q, 0.3, "pinch", s.f],
    ["touch", 1, p0, CARD_DOWN, 0.06, 0.3, "pinch", s.f],
    ["call", () => (split(), (s.pushing = s.hand))],
    ["touch", 1, p1, CARD_DOWN, slow, 0.3, "pinch", s.f],
    ["call", drop],
  ];
  return back ? [...steps, CARD_ON, ["touch", 1, s.home, CARD_DOWN, 0.36, 0.3, "palm", s.f]] : steps;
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
// a sign: what a body gives away. It is played while they think, before the chips go in
function cardsTell(s, mood) {
  const p = s.p,
    k = s.id;
  if (k === "kesh" && mood === "strong") p.leanWant = 0.42;
  if (k === "kesh" && mood === "weak") {
    const rub = z => ["touch", 1, out => vset(out, lerp(p.arms[0].el[0], p.arms[0].wr[0], z), lerp(p.arms[0].el[1], p.arms[0].wr[1], z) + 0.045, lerp(p.arms[0].el[2], p.arms[0].wr[2], z)), CARD_DOWN, 0.28, 0.6, "palm"]; // prettier-ignore
    return [rub(0.8), rub(0.55), rub(0.82), rub(0.55), rub(0.8), ["touch", 1, s.home, CARD_DOWN, 0.4, 0.3, "palm", s.f]];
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

// ---------- Kesh deals ----------
// where his left hand holds the deck, over the table's edge before him
const deckHand = () => cardSpot(CARDS.T.dealer.a, 0.5, -0.12, 0.075);
const DECK_WAY = () => {
  const a = CARDS.T.dealer.a;
  return [-Math.cos(a) * 0.92 + Math.sin(a) * 0.38, 0, -Math.sin(a) * 0.92 - Math.cos(a) * 0.38];
};
// the deck up into his left hand (0.35 s), or down on the table
const deckUp = () => {
  const D = CARDS.T.dealer,
    T = CARDS.T;
  return [
    ["all", ["touch", 0, onTop(T.deckAt, T.deck.h * 0.5), CARD_DOWN, 0.34, 0.45, "hold", D.f], ["touch", 1, onTop(cardSpot(D.a, 0.44, 0.02), T.deck.h * 0.6), CARD_DOWN, 0.34, 0.45, "pinch", D.f]],
    ["call", () => (T.held = true, (T.heldK = 0), frameCopy((T.heldFrom ||= newFrame()), T.deck.F))],
    ["touch", 0, deckHand(), CARD_PALM, 0.34, 0.42, "palm", DECK_WAY()],
  ]; // prettier-ignore
};
function deckDown() {
  const T = CARDS.T;
  T.held = false;
  cardFlat(T.deck.F, T.dealer.a, 1);
  thingAt(T.deck, T.deckAt);
}
// the deck goes along with his hand
function deckTick(dt) {
  const T = CARDS.T;
  if (!T.held) return;
  const D = T.dealer.p,
    F = T.deck.F;
  T.heldK = Math.min(1, T.heldK + dt / 0.34);
  itemInHand(CARD_MID, D, 0, "deck");
  // (it stays level while the hand turns under it)
  if (T.heldK < 1)
    (vset(CARD_MID.y, 0, 1, 0),
      vset(CARD_MID.z, CARD_MID.z[0], 0, CARD_MID.z[2]),
      vunit(CARD_MID.z),
      vcross(CARD_MID.x, CARD_MID.y, CARD_MID.z),
      cardMix(F, T.heldFrom, CARD_MID, smooth(T.heldK)),
      (F.p[1] += Math.sin(Math.PI * T.heldK) * 0.03));
  else frameCopy(F, CARD_MID);
  vcopy(T.deck.m.at, F.p);
  frameMat(T.deck.m, F);
  // the card his thumb has pushed out lies on it still
  const P = T.pushed;
  if (!P) return;
  P.k = Math.min(1, P.k + dt / 0.07);
  for (const [i, it] of P.list.entries()) {
    const o = smooth(P.k) * (0.03 - i * 0.007);
    for (const v of "xyz") vcopy(it.F[v], F[v]);
    vset(it.F.x, -F.x[0], -F.x[1], -F.x[2]);
    vset(it.F.y, -F.y[0], -F.y[1], -F.y[2]);
    vadd(it.F.p, F.p, F.y, T.deck.h + 0.0015 + (P.list.length - 1 - i) * 0.0021);
    vadd(it.F.p, it.F.p, F.x, o * 1.1);
    vadd(it.F.p, it.F.p, F.z, -o * 0.4);
    vcopy(it.m.at, it.F.p);
    frameMat(it.m, it.F);
    it.m.hidden = false;
  }
}
// his thumb pushes the top card (or three) out over the deck's side
function deckPush(cards) {
  const T = CARDS.T;
  T.pushed = { k: 0, list: cards.map(c => Object.assign(cardIt(c), { by: null, face: -1, mode: "" })) };
  T.deckN = Math.max(1, (T.deckN || 52) - cards.length);
  deckSet(T.deck, T.deckN);
  sfx("cloth", T.deck.F.p, 0.25);
}
const deckEdge = o => {
  const F = CARDS.T.deck.F;
  vadd(o, F.p, F.y, CARDS.T.deck.h + 0.007);
  vadd(o, o, F.x, CARD.w / 2 + 0.012);
  return vadd(o, o, F.z, -0.03);
};
// his other hand takes what was pushed out
function deckTake() {
  const T = CARDS.T,
    D = T.dealer;
  for (const [i, it] of T.pushed.list.entries()) cardGo(it, { by: D, arm: 1, dur: 0.12, off: [0, i * 0.0021] });
  const list = T.pushed.list;
  T.pushed = null;
  return list;
}
// one card to somebody: push, take, flick. `next`: the one his thumb pushes out meanwhile
function cardDealt(c, to, way, next, then) {
  const T = CARDS.T,
    D = T.dealer,
    toward = () => {
      const o = v3(),
        d = vadd(v3(), to, T.deck.F.p, -1),
        l = len2(d[0], d[2]) || 1,
        r = cardSpot(D.a, 0.41, 0.03, 0.05, [0, 0, 0]);
      return vset(o, r[0] + (d[0] / l) * 0.075, r[1], r[2] + (d[2] / l) * 0.075);
    },
    at = toward(),
    f = [to[0] - at[0], 0, to[2] - at[2]],
    turn = [D.f[0] + (f[0] / (len2(f[0], f[2]) || 1)) * 0.8, 0, D.f[2] + (f[2] / (len2(f[0], f[2]) || 1)) * 0.8];
  return [
    ["touch", 1, deckEdge, CARD_DOWN, 0.1, 0.4, "pinch", D.f],
    ["call", () => deckTake()],
    ["touch", 1, at, CARD_DOWN, 0.085, 0.25, "pinch", turn],
    ["call", () => {
        const it = cardIt(c);
        cardGo(it, { slide: true, p: to, face: -1, way: way + (hash(c.r * 3.3 + c.s * 7.1) - 0.5) * 0.09, dur: 0.24 + len2(f[0], f[2]) * 0.2, then });
        if (next) deckPush(next);
        sfx("cloth", at, 0.5);
      }],
  ]; // prettier-ignore
}
// the shuffle: two halves, riffled into each other `times` times, squared, and cut
function keshShuffle(times = 2) {
  const T = CARDS.T,
    on = CARDS.on,
    D = T.dealer,
    a = D.a,
    L = cardSpot(a, 0.44, -0.1),
    R = cardSpot(a, 0.44, 0.03),
    M = [...T.deckAt],
    go = (it, to, dur, lift = 0) => (it.slide = { from: [...it.F.p], to: [...to], t: 0, dur, lift }),
    hands = (l, r, y, dur, curl = 0.4) => [
      "all",
      ["touch", 0, onTop(l, y), CARD_DOWN, dur, curl, "hold", D.f],
      ["touch", 1, onTop(r, y), CARD_DOWN, dur, curl, "hold", D.f],
    ],
    steps = [
      ["look", M],
      ["set", "leanWant", 0.12],
    ];
  deckDown();
  Object.assign(T, { deckN: 52, ready: false, pushed: null });
  deckSet(T.deck, 52);
  for (let n = 0; n < times; n++) {
    steps.push(
      hands(L, [M[0], M[1], M[2]], 0.034, n ? 0.16 : 0.34),
      // the upper half off to the side
      ["call", () => (deckSet(T.deck, 26), (T.deck2.m.hidden = false), thingAt(T.deck2, [M[0], M[1] + 0.0155, M[2]]), go(T.deck2, R, 0.2, 0.012), go(T.deck, L, 0.2), sfx("cloth", M, 0.4))],
      hands(cardSpot(a, 0.44, -0.115), cardSpot(a, 0.44, 0.045), 0.02, 0.2),
      // the corners lifted, and they fall into each other
      ["call", () => ((T.riffle = { t: 0, dur: 0.42 }), sfx("rattle", M, 0.16))],
      hands(cardSpot(a, 0.44, -0.112), cardSpot(a, 0.44, 0.042), 0.034, 0.18),
      hands(cardSpot(a, 0.44, -0.112), cardSpot(a, 0.44, 0.042), 0.02, 0.2),
      ["call", () => (go(T.deck, M, 0.18), go(T.deck2, [M[0], M[1] + 0.0155, M[2]], 0.18))],
      hands(cardSpot(a, 0.44, -0.095), cardSpot(a, 0.44, 0.0), 0.024, 0.18),
      ["call", () => ((T.deck2.m.hidden = true), deckSet(T.deck, 52), sfx("cloth", M, 0.4))],
    ); // prettier-ignore
  }
  // the cut: the upper half forward, the lower one on top of it
  const N = cardSpot(a, 0.3, 0.02);
  steps.push(
    ["all", ["lap", 0, 0.4], ["touch", 1, onTop(M, 0.032), CARD_DOWN, 0.14, 0.45, "hold", D.f]],
    [
      "call",
      () => (deckSet(T.deck, 26), (T.deck2.m.hidden = false), thingAt(T.deck2, [M[0], M[1] + 0.0155, M[2]]), (T.cut = T.deck2)),
    ],
    ["touch", 1, onTop(N, 0.016), CARD_DOWN, 0.24, 0.45, "hold", D.f],
    ["call", () => (thingAt(T.deck2, N), (T.cut = null), sfx("cloth", N, 0.4))],
    ["touch", 1, onTop(M, 0.016), CARD_DOWN, 0.2, 0.45, "hold", D.f],
    ["call", () => (T.cut = T.deck)],
    ["touch", 1, onTop(N, 0.032), CARD_DOWN, 0.24, 0.45, "hold", D.f],
    [
      "call",
      () => (
        (T.cut = null),
        (T.deck2.m.hidden = true),
        deckSet(T.deck, 52),
        thingAt(T.deck, N),
        sfx("cloth", N, 0.4),
        (T.cut = T.deck)
      ),
    ],
    ["touch", 1, onTop(M, 0.032), CARD_DOWN, 0.24, 0.45, "hold", D.f],
    ["call", () => ((T.cut = null), thingAt(T.deck, M), CARDS.on === on && (T.ready = true))],
    ["set", "leanWant", 0],
    ["touch", 1, D.home, CARD_DOWN, 0.36, 0.3, "palm", D.f],
  );
  actorRun(D.id, steps);
}
// the halves of the deck while he shuffles
function shuffleTick(dt) {
  const T = CARDS.T;
  for (const it of [T.deck, T.deck2]) {
    const g = it.slide;
    if (!g) continue;
    g.t = Math.min(1, g.t + dt / g.dur);
    const k = smooth(g.t);
    vmix(CARD_UP, g.from, g.to, k);
    CARD_UP[1] += Math.sin(Math.PI * k) * g.lift;
    thingAt(it, CARD_UP);
    if (g.t >= 1) it.slide = null;
  }
  if (T.cut) {
    const h = T.dealer.p.arms[1].touch;
    thingAt(T.cut, vset(CARD_UP, h[0], Math.max(PLACE.cards.at[1] + 0.0005, h[1] - T.cut.h - 0.001), h[2]));
  }
  if (T.riffle) {
    // the inner edges up, and down again as the cards fall
    const R = T.riffle,
      a = T.dealer.a;
    R.t = Math.min(1, R.t + dt / R.dur);
    const t = Math.sin(Math.PI * Math.min(1, R.t * 1.15)) * 0.2;
    for (const [it, s] of [
      [T.deck, -1],
      [T.deck2, 1],
    ]) {
      // prettier-ignore
      const F = it.F;
      cardFlat(F, a, 1);
      const c = Math.cos(t),
        q = Math.sin(t) * -s,
        X = vcopy(CARD_T1, F.x);
      vset(F.x, X[0] * c, q, X[2] * c);
      vset(F.y, -X[0] * q, c, -X[2] * q);
      const side = cardSpot(a, 0.44, s < 0 ? -0.1 : 0.03, 0.0005, CARD_UP);
      side[1] += (Math.sin(t) * CARD.w) / 2;
      vcopy(F.p, side);
      frameMat(it.m, F);
    }
    if (R.t >= 1) {
      T.riffle = null;
      for (const it of [T.deck, T.deck2])
        (cardFlat(it.F, a, 1), thingAt(it, it === T.deck ? cardSpot(a, 0.44, -0.1, 0.0005) : cardSpot(a, 0.44, 0.03, 0.0005)));
    }
  }
}

// ---------- the game goes on ----------
// every frame, from the place
// Kesh was called away with the deck half shuffled (somebody spoke up, a hand went under the table): he takes it up again
function cardsReshuffle(on, dt) {
  const T = CARDS.T,
    a = SCENES.actors[T.dealer.id];
  T.idle = !T.ready && (T.tidy || !on.hand) && !on.busy && (!a || a.i >= a.steps.length) ? (T.idle || 0) + dt : 0;
  if (T.idle < 0.5) return;
  T.idle = 0;
  for (const it of Object.values(T.cards)) if (!it.by) it.m.hidden = true;
  T.cut = null;
  T.deck2.m.hidden = true;
  keshShuffle(1);
}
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
      if (s.pushing) thingAt(s.pushing, vset(CARD_UP, s.p.arms[1].touch[0], PLACE.cards.at[1], s.p.arms[1].touch[2]));
    }
  deckTick(dt);
  shuffleTick(dt);
  cardsMove(dt);
  cardsSlide(dt);
  if (!on) return;
  cardsLater(dt);
  if (CARDS.on !== on) return;
  mineTick(dt);
  yoursTick(dt);
  cardsLean(dt);
  cardsViewTick(dt);
  cardsReshuffle(on, dt);
  const G = on.G,
    e = G.events[0];
  if (on.help) return;
  if (on.wait > 0) return void (on.wait -= dt);
  if (TALK.on && !on.aside) return;
  // once you are out, they do not wait for each other's hands
  if (cardsOut() && on.busy > 0 && !on.next && !yoursBusy()) {
    if (e) return e.k in CARD_WORD && !seatOf(e.who).acting ? cardsPlay(G.events.shift()) : undefined;
    if (!G.over && !seatOf(G.seats[G.turn].id).acting) return cardsThink(G, G.seats[G.turn], seatOf(G.seats[G.turn].id), dt);
  }
  if (on.busy > 0 || yoursBusy()) return;
  if (on.next && T.tidy && !T.ready) return; // (first he shuffles, then you get what you asked)
  if (on.next) {
    const f = on.next;
    on.next = null;
    cardsAside(false);
    return f();
  }
  // out of the hand, with something still to come: you may skip to its end
  cardsAside(on.hand > 0 && G.seats[0].folded && !G.seats[0].out && !G.over);
  if (G.events.length) return cardsPlay(G.events.shift());
  if (G.over) return cardsBetween();
  const p = G.seats[G.turn],
    s = seatOf(p.id);
  for (const q of T.seats) cardsLamp(q, q === s);
  if (!s.p) return cardsAsk(G, p);
  cardsThink(G, p, s, dt);
}
const CARD_WORD = { check: 1, call: 1, raise: 1, fold: 1 };
// a choice that stands there while the game goes on: to skip the rest of a hand you gave up
function cardsAside(want) {
  const on = CARDS.on;
  if (!!on.aside === !!want) return;
  if (want) {
    cardsChoose([["Skip to the end of this hand", null, () => (on.next = cardsSkip)]]);
    on.aside = true;
  } else {
    on.aside = false;
    if (TALK.on && TALK.id === "cards" + on.shown) talkShut();
  }
}
// the rest of the hand at once: they play it out, the cards go away, the pot goes to who won
function cardsSkip() {
  const on = CARDS.on,
    G = on.G,
    T = CARDS.T,
    o = { won: 0, of: 0 };
  for (let n = 0; G.turn >= 0 && n < 200; n++) {
    const p = G.seats[G.turn];
    Object.assign(o, { won: 0, of: 0 });
    pokerAct(G, p.gives ? { act: "fold" } : pokerThink(G, p, cardsOdds(o, p.hole, G.board, pokerLive(G).length - 1, 24)));
  }
  const wins = G.events.filter(e => e.k === "win"),
    best = wins.sort((a, b) => b.n - a.n)[0];
  G.events.length = 0;
  on.think = null;
  let sum = 0;
  for (const s of T.seats) {
    pileSet(s.put, 0);
    s.did = "";
    if (s.p && !wins.some(w => w.who === s.id)) pileSet(s.stack, G.seats.find(p => p.id === s.id).stack);
  }
  for (const w of wins) sum += w.n;
  T.potN = sum;
  pileSet(T.pot, sum);
  for (const s of T.seats)
    for (const it of s.fan) cardGo(it, { slide: true, p: [T.muckAt[0], T.muckAt[1] + 0.0022 * (T.muck = (T.muck || 0) + 1), T.muckAt[2]], face: -1, way: T.dealer.a, dur: 0.5 }); // prettier-ignore
  for (const s of T.seats) (s.fan.length && s.p && s !== T.dealer && armLap(s.p, 0, 0.6), (s.fan = []));
  if (best) {
    const s = seatOf(best.who);
    G.events.push({ ...best, n: sum, quick: true }, { k: "over" });
    cardsLine(null, `${s.name} wins ${sum}${best.v ? " with " + cardsWords(best.v) : ""}`);
  } else G.events.push({ k: "over" });
  on.skipped = true;
}
// when cards are shown, and when you reach for the pot, you lean in over the table, and back again after
function cardsLean(dt) {
  const on = CARDS.on,
    keys = BODY.pose && BODY.pose.keys,
    a = PLACE.cards.you;
  if (!keys || keys.length < 5) return;
  on.leaned = lerp(on.leaned || 0, on.lean, 1 - Math.exp(-3.5 * dt));
  const k = on.leaned;
  for (const q of keys.slice(3)) {
    q[1] = on.low[0] - Math.cos(a) * 0.15 * k;
    q[2] = on.low[3] + 0.06 * k;
    q[3] = on.low[2] - Math.sin(a) * 0.15 * k;
    q[5] = -0.52 - 0.07 * k;
  }
}
// one of them thinks: a look at their cards, at the pot; the sums are done a few at a time; the sign, then the act
function cardsThink(G, p, s, dt) {
  const on = CARDS.on;
  let H = on.think;
  if (!H || H.p !== p) {
    H = on.think = { p, t: 0, odds: { won: 0, of: 0 }, long: cardsOut() ? 0.05 : 0.35 + Math.random() * 0.5, did: false };
    personLook(s.p, s.fan.length ? s.fan[0].F.p : null);
    for (const q of CARDS.T.seats) if (q.p && q !== s) personLook(q.p, cardsEyes(s.id));
  }
  H.t += dt;
  const many = cardsOut() ? 48 : 120;
  if (H.odds.of < many) cardsOdds(H.odds, p.hole, G.board, pokerLive(G).length - 1, 4);
  if (H.t > 0.3 && !H.up) ((H.up = true), personLook(s.p, CARDS.T.pot.F.p));
  if (H.t < H.long || H.odds.of < many) return;
  if (!H.act) {
    H.act = pokerThink(G, p, H.odds.won / H.odds.of);
    if (p.gives) H.act = { act: "fold" }; // (he has been told to)
    if (H.act.mood && !cardsOut() && Math.random() < 0.85) {
      const steps = cardsTell(s, H.act.mood),
        know = (CARDS.know[s.id] || {})[H.act.mood];
      p.told = H.act.mood;
      cardsLine(
        null,
        p.see[H.act.mood] + (know ? (H.act.mood === "weak" ? ". Last time: nothing" : ". Last time: good cards") : ""),
      );
      return cardsBeat(s, steps, 0.15);
    }
  }
  on.think = null;
  pokerAct(G, H.act);
}
// your turn: what you can do, as choices
function cardsAsk(G, p) {
  const on = CARDS.on,
    may = pokerMay(G),
    pot = G.pot + G.seats.reduce((s, q) => s + q.bet, 0),
    word = G.bet ? "Raise to " : "Bet ",
    opts = [],
    act = d => () => ((on.think = null), (on.hint = ""), pokerAct(G, d)),
    sum = f => Math.min(may.most, Math.max(may.least, G.bet + Math.round((pot + may.due) * f)));
  for (const q of CARDS.T.seats) if (q.p) personLook(q.p, cardsEyes("you"));
  opts.push(may.due ? [may.all ? `Call, all in: ${may.due}` : `Call ${may.due}`, null, act({ act: "call" })] : ["Check", null, act({ act: "check" })]); // prettier-ignore
  if (may.most) {
    const a = sum(0.5),
      b = sum(1);
    if (a < may.most) opts.push([word + a, null, act({ act: "raise", to: a })]);
    if (b < may.most && b > a) opts.push([word + b, null, act({ act: "raise", to: b })]);
    opts.push([`All in: ${p.stack}`, null, act({ act: "raise", to: may.most })]);
  }
  if (may.due) opts.push(["Fold", null, act({ act: "fold" })]);
  if (CARD_HOST.ask) opts.push(...CARD_HOST.ask(on, G));
  if (CARD_HOST.trick) CARD_HOST.trick(on, G);
  on.sums = { o: { won: 0, of: 0 }, hole: p.hole, board: [...G.board], n: pokerLive(G).length - 1, due: may.due, pot }; // (the hint is worked out while you look)
  cardsLine(null, `Your turn. ${pot} in the pot, ${may.due ? may.due + " to call" : "nothing to pay"}`);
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
    you = G.seats[0],
    left = G.seats.filter(p => p.stack > 0).length,
    rise = () => (CARD_HOST.rise && CARD_HOST.rise(on)) || cardsLeave(),
    up = ["Get up from the table", null, () => (on.next = rise)],
    cells = you.stack >= CARDS.per ? `, worth ${Math.floor(you.stack / CARDS.per)} cells` : "",
    more = CARD_HOST.more ? CARD_HOST.more(on) : [],
    help = ["How it is played", null, () => (cardsHelp(true), (on.next = () => 0))];
  for (const s of CARDS.T.seats) cardsLamp(s, 0);
  if (!on.hand) return void (CARDS.T.ready && cardsNewHand());
  if (!CARDS.T.tidy) cardsGather(); // (the hand was broken off)
  if (!on.skipped) CARDS.seen = on.won || ""; // (who won and with what stays to be read)
  on.won = "";
  if (you.stack <= 0) return (cardsLine("You have no chips left", CARDS.seen), cardsChoose([...more, up]));
  if (left < 2) return (cardsLine(`You have every chip on the table: ${you.stack}${cells}`, ""), cardsChoose([up]));
  cardsLine(`You have ${you.stack} chips${cells}`, CARDS.seen);
  cardsChoose([
    ["Deal me in", null, () => (on.next = cardsNewHand)],
    ...more,
    help,
    [CARDS.hints() ? "Hints off" : "Hints on", null, () => ((MINDS.keep.noHints = CARDS.hints()), (on.next = () => 0))],
    up,
  ]);
}
CARDS.hints = () => !MINDS.keep.noHints;
function cardsNewHand() {
  const on = CARDS.on,
    T = CARDS.T;
  if (!T.ready) return void (on.next = cardsNewHand); // (he is still shuffling)
  on.hand++;
  on.skipped = false;
  T.ready = T.tidy = false;
  T.pushed = null;
  for (const s of T.seats) s.did = "";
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
    on = CARDS.on;
  n = Math.min(n, a.stack);
  if (!n) return 0;
  a.stack -= n;
  b.stack += n;
  // pushed to the middle by the one, taken from there by the other
  const mid = cardSpot((B.p ? B : A).a, 0.12, 0.06), // (a hand's width nearer to them: their arm is the shorter one)
    // (bent over the table for as long as the arm is out)
    bent = st => [["set", "leanWant", 0.62], ["wait", 0.4], ...st.slice(0, -2), ["set", "leanWant", 0], ...st.slice(-2)],
    ride = (CARDS.T.ride ||= cardThing("ride", mid)),
    take = () => {
      const st = cardsPush(B, ride, n, B.stackAt, () => pileSet(B.stack, b.stack));
      if (st) cardsBeat(B, bent(st));
      on.busy--;
    };
  pileSet(ride, 0);
  on.busy++;
  const st = cardsPush(A, A.stack, n, mid, () => (thingAt(ride, mid), pileSet(ride, n), yoursLater(0.15, take)));
  if (st) cardsBeat(A, bent(st));
  return n;
}
// piles that slide by themselves over the table (only the button does)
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
// where somebody's two cards lie open, so that you can read them
function showSpot(s, j) {
  const y = PLACE.cards.you,
    c = s.p
      ? cardSpot(s.a, s === CARDS.T.dealer ? 0.27 : 0.405, s === CARDS.T.dealer ? 0 : (Math.sin(s.a - y) > 0 ? -1 : 1) * 0.03)
      : cardSpot(y, 0.178, -0.04),
    q = cardSpot(y, 0, (j - 0.5) * CARD.gap),
    at = PLACE.cards.at;
  return [c[0] + q[0] - at[0], at[1], c[2] + q[2] - at[2]];
}
// the pile of cards nobody plays any more
const muckNext = () => {
  const T = CARDS.T,
    n = (T.muck = (T.muck || 0) + 1);
  return [T.muckAt[0] + (hash(n * 3.1) - 0.5) * 0.02, T.muckAt[1] + 0.0024 * (n - 1), T.muckAt[2] + (hash(n * 5.3) - 0.5) * 0.02];
};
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
    bet = n => () => (thingAt(s.put, s.bet), pileSet(s.put, Math.max(0, s.put.n) + n));
  if (e.k === "blind") {
    // the button goes to its new place; the two after it put in their chips, both at once
    const b = G.seats[G.button],
      at = seatOf(b.id);
    if (!e.big) {
      const to = at.p ? cardSpot(at.a, 0.33, 0.2) : cardSpot(at.a, 0.2, 0.2);
      if (T.button.m.hidden) ((T.button.m.hidden = false), thingAt(T.button, to));
      else pileSlide(T.button, to, 0.5);
      cardsLine("", `${at.p ? at.name + " has" : "You have"} the button. The next two put in blinds: ${G.sb} and ${G.bb}`);
    }
    const steps = cardsPush(s, s.stack, e.n, s.bet, bet(e.n));
    s.did = `${e.big ? "Big" : "Small"} blind ${e.n}`;
    if (steps) cardsBeat(s, [["look", s.stackAt], ...steps]);
    if (!e.big && G.events[0] && G.events[0].k === "blind" && G.events[0].who !== e.who) cardsPlay(G.events.shift());
  } else if (e.k === "sweep") {
    // everybody pushes their own bet to the middle
    for (const p of T.seats) {
      if (p.put.n <= 0) continue;
      const n = p.put.n,
        steps = cardsPush(p, p.put, n, T.pot.F.p, () => pileSet(T.pot, (T.potN += n)));
      if (p.p)
        (steps.unshift(["set", "leanWant", p === T.dealer ? 0.3 : 0.62]),
          steps.splice(steps.indexOf(CARD_ON), 0, ["set", "leanWant", 0]),
          cardsBeat(p, steps));
      else ((on.lean = 1), yoursLater(0.95, () => G.events[0]?.k !== "show" && (on.lean = 0)));
    }
    for (const p of T.seats) if (p.did !== "Folded") p.did = /^All in/.test(p.did) ? "All in" : "";
  } else if (e.k === "deal") {
    const D = T.dealer,
      order = e.order.map(id => ({ p: G.seats.find(x => x.id === id), s: seatOf(id) })),
      list = [],
      steps = [["look", T.deckAt], ["set", "leanWant", 0.12], ...deckUp()];
    T.deckN = 52;
    for (let j = 0; j < 2; j++) for (const { p, s } of order) list.push({ c: p.hole[j], s, j });
    steps.push(["call", () => deckPush([list[0].c])]);
    list.forEach(({ c, s, j }, i) => {
      const to = cardSpot(s.a, s.id === "you" ? 0.36 : 0.43, (s.id === "you" ? -0.05 : 0) + (j - 0.5) * CARD.gap, j * 0.0028),
        it = cardIt(c);
      steps.push(["look", i % 2 ? T.deck.F.p : s.p && s !== D ? s.p.head_ : to]);
      if (s === D && j && G.sleeve) {
        // (his own second one, out of his sleeve: his hand goes by the wrist of the other, and there is a card in it)
        steps.push(["touch", 1, o => vadd(o, D.p.arms[0].wr, [0, 0.05, 0]), CARD_DOWN, 0.24, 0.45, "palm"], ["call", () => (frameCopy(it.F, T.deck.F), vset(it.F.y, 0, -1, 0), vcross(it.F.x, it.F.y, it.F.z), vcopy(it.F.p, D.p.arms[1].touch), cardGo(it, { by: D, arm: 1, dur: 0.05 }), (T.pushed = null))], ["touch", 1, onTop(to, 0.03), CARD_DOWN, 0.2, 0.25, "pinch", D.f], ["call", () => (cardGo(it, { slide: true, p: to, face: -1, way: D.a, dur: 0.2 }), list[i + 1] && deckPush([list[i + 1].c]))]); // prettier-ignore
      } else steps.push(...cardDealt(c, to, s.a, list[i + 1] && [list[i + 1].c], null));
      steps.push(["call", () => ((it.j = j), (s.fan[j] = it), s.p || (on.got = (on.got || 0) + 1))]);
    });
    steps.push(["set", "leanWant", 0]);
    if (!G.seats.find(p => p.id === D.id).folded) steps.push(...keshPeek());
    steps.push(CARD_ON, ["touch", 1, D.home, CARD_DOWN, 0.4, 0.3, "palm", D.f]);
    cardsBeat(D, steps);
    for (const { s } of order)
      if (s.p && s !== D)
        cardsBeat(s, [["look", T.deckAt], ["when", () => s.fan.length === 2 && s.fan[1].k >= 1, 0.05], ...cardsPick(s)]);
    cardsLine("", `${D.name} deals: two cards each`);
    if (!G.seats[0].folded) {
      on.busy++;
      const wait = () => (you.fan[1] && you.fan[1].k >= 1 ? (on.busy--, minePick()) : yoursLater(0.05, wait));
      yoursLater(0.5, wait);
    }
  } else if (e.k === "check") {
    s.did = "Checks";
    cardsLine(null, `${who} ${verb("checks", "check")}`);
    const rap = () => sfx("knock", s.home, 0.5);
    if (s.p) cardsBeat(s, [["touch", 1, pileUp(s, 0.035), CARD_DOWN, 0.2 * q, 0.95, "fist", s.f], ["touch", 1, pileUp(s, 0.002), CARD_DOWN, 0.07, 0.95, "fist", s.f], ["call", rap], ["touch", 1, pileUp(s, 0.03), CARD_DOWN, 0.08, 0.95, "fist", s.f], ["touch", 1, pileUp(s, 0.002), CARD_DOWN, 0.07, 0.95, "fist", s.f], ["call", rap], CARD_ON, ["touch", 1, s.home, CARD_DOWN, 0.35, 0.3, "palm", s.f]]); // prettier-ignore
    else yoursDo([{ to: pileUp(s, 0.05), dur: 0.2, form: "loose" }, { to: pileUp(s, 0.002), dur: 0.08, then: rap }, { to: pileUp(s, 0.045), dur: 0.09 }, { to: pileUp(s, 0.002), dur: 0.08, then: rap }, { to: s.home, dur: 0.35, form: "flat" }]); // prettier-ignore
  } else if (e.k === "call" || e.k === "raise") {
    const steps = cardsPush(s, s.stack, e.n, s.bet, bet(e.n)),
      total = Math.max(0, s.put.n) + e.n;
    s.did = e.all ? `All in: ${total}` : e.k === "call" ? `Calls ${e.n}` : e.first ? `Bets ${e.to}` : `Raises to ${e.to}`;
    cardsLine(null, e.all ? `${who} ${verb("goes", "go")} all in with ${total}` : e.k === "call" ? `${who} ${verb("calls", "call")} with ${e.n}` : e.first ? `${who} ${verb("bets", "bet")} ${e.to}` : `${who} ${verb("raises", "raise")} to ${e.to}`); // prettier-ignore
    if (steps)
      cardsBeat(
        s,
        [["look", s.stackAt], ["set", "leanWant", Math.max(s.p.leanWant, 0.16)], ...steps, ["set", "leanWant", 0]],
        0.1,
      );
  } else if (e.k === "fold") {
    s.did = "Folded";
    cardsLine(null, `${who} ${verb("folds", "fold")}`);
    const away = fan => {
      for (const it of fan)
        cardGo(it, {
          slide: true,
          p: muckNext(),
          face: -1,
          way: T.dealer.a + (hash(it.r + it.s * 9) - 0.5) * 0.5,
          dur: 0.42,
          skim: 0.03,
        });
      s.fan = [];
      sfx("cloth", s.lay, 0.6);
      if (!s.p) cardsHave();
    };
    if (!s.p) mineLay(false, away);
    else if (s === T.dealer) cardsBeat(s, [["touch", 1, onTop(s.lay, 0.004), CARD_DOWN, 0.26 * q, 0.2, "palm", s.f], ["call", () => away(s.fan)], CARD_ON, ["set", "leanWant", -0.08], ["touch", 1, s.home, CARD_DOWN, 0.36, 0.3, "palm", s.f]]); // prettier-ignore
    else cardsBeat(s, [["touch", 0, onTop(s.lay, 0.004), CARD_DOWN, 0.42 * q, 0.1, "palm", s.f], ["call", () => away(s.fan)], CARD_ON, ["set", "leanWant", -0.08], ["lap", 0, 0.6]]); // prettier-ignore
  } else if (e.k === "board") cardsBoard(e, q);
  else if (e.k === "show") {
    on.lean = 1;
    const h = G.seats.find(x => x.id === s.id).hole,
      p = G.seats.find(x => x.id === s.id),
      lay = () => {
        // under the hand they lay face down: now they turn over, forward, out from under it
        for (const [j, it] of s.fan.entries()) cardGo(it, { p: showSpot(s, j), face: 1, dur: 0.36, lift: 0.06 });
        sfx("cloth", s.lay, 0.7);
        if (p.told) ((CARDS.know[s.id] = { ...CARDS.know[s.id], [p.told]: true }), (p.told = null)); // (now you have seen what the sign meant)
      };
    s.did = T.board && T.board.length ? cardsWords(cardsValue([...h, ...T.board])).replace(/^./, c => c.toUpperCase()) : "Shows";
    cardsLine(
      null,
      `${who} ${verb("shows", "show")} ${cardWord(h[0].r)} and ${cardWord(h[1].r)}: ${cardsWords(cardsValue([...h, ...(T.board || [])]))}`,
    );
    if (!s.p)
      mineLay(true, fan => fan.forEach((it, j) => cardGo(it, { slide: true, skim: 0, p: showSpot(s, j), face: 1, dur: 0.3 }))); // prettier-ignore
    else {
      const arm = s === T.dealer ? 1 : 0,
        back = v3();
      vadd(back, [s.lay[0], s.lay[1] + 0.085, s.lay[2]], s.f, -0.1);
      cardsBeat(s, [["look", s.lay], ["touch", arm, onTop(s.lay, 0.004), CARD_DOWN, 0.36 * q, 0.1, "palm", s.f], ["touch", arm, back, CARD_DOWN, 0.13, 0.2, "palm", s.f], ["call", lay], ["wait", 0.4 * q], CARD_ON, arm ? ["touch", 1, s.home, CARD_DOWN, 0.4, 0.3, "palm", s.f] : ["lap", 0, 0.5]], 0.15); // prettier-ignore
    }
  } else if (e.k === "back") {
    // nobody matched these: they go back where they came from
    if (pokerLive(G).length > 1 || G.board.length)
      cardsLine(null, `Nobody matched the last ${e.n}: ${e.n === 1 ? "it goes" : "they go"} back to ${s.p ? s.name : "you"}`);
    const steps = cardsPush(s, s.put, e.n, s.stackAt, () => pileSet(s.stack, Math.max(0, s.stack.n) + e.n));
    if (steps) cardsBeat(s, steps);
  } else if (e.k === "win") {
    const p = G.seats.find(x => x.id === s.id);
    s.did = `Wins ${e.n}`;
    if (e.v && !e.quick) {
      const made = cardsMaking([...p.hole, ...G.board], e.v).map(cardIt);
      for (const it of Object.values(T.cards))
        if (it.raise && !made.includes(it) && !it.by && !it.m.hidden) cardGo(it, { p: it.p, face: 1, dur: 0.2, lift: 0 });
      T.marks.forEach((m, i) => {
        const it = made[i];
        if (!it) return;
        yoursLater(0.27, () => (m.m.hidden = false));
        if (!it.raise) cardGo(it, { p: it.p, face: 1, dur: 0.25, raise: 0.012, lift: 0 });
        thingAt(m, vset(CARD_UP, it.p[0], it.p[1] + 0.012, it.p[2]));
      });
      const won = `${who} ${verb("wins", "win")} ${e.n} with ${cardsWords(e.v)}`;
      on.won = `${on.won ? on.won + ". " : ""}${won}`;
      cardsLine(
        won,
        e.split ? "The pot is shared" : e.side ? "A pot on the side" : "",
      );
    } else if (!e.quick) {
      on.won = `${who} ${verb("wins", "win")} ${e.n}: everybody else folded`;
      cardsLine(`${who} ${verb("wins", "win")} ${e.n}`, "Everybody else folded");
    }
    for (const o of T.seats) if (o.p) (personLook(o.p, o === s ? T.pot.F.p : cardsEyes(s.id)), (o.p.leanWant = o === s ? 0.25 : -0.06), o === s && (o.p.nod = 1)); // prettier-ignore
    on.busy++;
    yoursLater(e.v && !e.quick ? (cardsOut() && G.seats[0].folded ? 1.2 : 2.1) : 0.35, () => {
      on.busy--;
      if (!s.p) on.lean = 1;
      const steps = cardsPush(s, T.pot, e.n, s.stackAt, () => pileSet(s.stack, p.stack));
      if (steps)
        cardsBeat(s, [
          ["set", "leanWant", s === T.dealer ? 0.3 : 0.62],
          ["wait", 0.16],
          ...steps.slice(0, -2),
          CARD_ON,
          ["set", "leanWant", 0],
          ...steps.slice(-1),
        ]);
    });
  } else if (e.k === "over") {
    for (const o of T.seats) if (o.p) ((o.p.leanWant = 0), personLook(o.p, null));
    on.lean = 0;
    cardsGather();
  }
}
// burn one, then the open cards: three taken together, laid down, turned over and spread; the fourth and the fifth one by one
function cardsBoard(e, q) {
  const T = CARDS.T,
    on = CARDS.on,
    D = T.dealer,
    n0 = T.board ? T.board.length : 0,
    three = e.cards.length === 3,
    // (as far as his arm goes; the last bit they slide)
    hand = i => {
      const c = cardSlot(i),
        a = cardSpot(D.a, 0.1, i > 2 ? -0.05 : 0.0);
      return [
        three ? lerp(a[0], c[0], 0.8) : lerp(a[0], c[0], i > 2 ? 0.5 : 0.8),
        PLACE.cards.at[1],
        lerp(a[2], c[2], i > 2 ? 0.5 : 0.8),
      ];
    },
    steps = [["look", T.deck.F.p]],
    at = hand(three ? 0 : n0),
    burnt = on.G.burnt[Math.max(0, n0 ? n0 - 2 : 0)];
  if (!T.held) steps.push(...deckUp());
  steps.push(["call", () => deckPush([burnt])], ["wait", 0.06], ...cardDealt(burnt, muckNext(), D.a, e.cards, null));
  steps.push(
    ["set", "leanWant", 0.72],
    ["touch", 1, deckEdge, CARD_DOWN, 0.16, 0.4, "pinch", D.f],
    ["call", () => deckTake()],
    ["look", cardSlot(three ? 1 : n0)],
    ["touch", 1, onTop(at, 0.045), CARD_DOWN, 0.36 * q, 0.25, "pinch", D.f],
    ["call", () => {
        // down on the felt, turning over
        e.cards.forEach((c, i) => cardGo(cardIt(c), { p: cardSlot(three ? 0 : n0).map((v, a) => v + (a === 1 ? i * 0.0022 : 0)), face: 1, dur: 0.3, lift: 0.045 }));
        sfx("cloth", at, 0.6);
      }],
    ["touch", 1, vadd(v3(), onTop(at, 0.075), D.f, -0.09), CARD_DOWN, 0.13, 0.2, "palm", D.f],
  ); // prettier-ignore
  if (three) {
    const top = i => onTop(hand(i), 0.0085);
    steps.push(
      ["wait", 0.14],
      ["touch", 1, top(0), CARD_DOWN, 0.13, 0.1, "pinch", D.f],
      // the fingers spread them, sideways over the felt
      ["call", () => {
          for (const i of [1, 2]) {
            const it = cardIt(e.cards[i]);
            cardGo(it, { p: cardSlot(i), face: 1, dur: 0.36, lift: 0 });
          }
          sfx("cloth", at, 0.5);
        }],
      ["touch", 1, top(2), CARD_DOWN, 0.36, 0.1, "pinch", D.f],
    ); // prettier-ignore
  } else steps.push(["wait", 0.16]);
  steps.push(
    ["call", () => ((T.board = [...(T.board || []), ...e.cards]), cardsHave())],
    ["set", "leanWant", 0],
    ["wait", 0.2 * q],
    CARD_ON,
    ["touch", 1, D.home, CARD_DOWN, 0.45, 0.3, "palm", D.f],
  );
  for (const p of T.seats) if (p.p && p !== D) (personLook(p.p, T.pot.F.p), (p.p.leanWant = 0));
  cardsBeat(D, steps);
  cardsLine(
    null,
    three
      ? "The flop: three open cards, for everybody"
      : n0 === 3
        ? "The turn: the fourth open card"
        : "The river: the fifth and last",
  );
}
// the hand is over: who has cards out pushes them to Kesh, he pulls in the open ones, squares and shuffles. You may already choose meanwhile
function cardsGather() {
  const T = CARDS.T,
    on = CARDS.on,
    D = T.dealer,
    out = T.seats.filter(s => s.fan.length),
    board = (T.board || []).map(cardIt);
  T.tidy = true;
  T.potN = 0;
  pileSet(T.pot, 0);
  for (const o of T.seats) (pileSet(o.put, 0), pileSet(o.stack, on.G.seats.find(p => p.id === o.id).stack));
  for (const m of T.marks) m.m.hidden = true;
  for (const s of out) {
    const fan = s.fan,
      push = () => fan.forEach(it => cardGo(it, { slide: true, p: muckNext(), face: it.face, way: D.a, dur: 0.45, skim: 0.02 }));
    s.fan = [];
    if (s === D) board.push(...fan);
    else if (s.p) {
      const at = fan[0].by ? s.lay : showSpot(s, 0.5);
      if (fan[0].by) cardsBeat(s, [["touch", 0, onTop(s.lay, 0.004), CARD_DOWN, 0.36, 0.1, "palm", s.f], ["call", push], CARD_ON, ["lap", 0, 0.6]]); // prettier-ignore
      else cardsBeat(s, [["touch", 1, onTop(at, 0.004), CARD_DOWN, 0.3, 0.1, "palm", s.f], ["call", push], CARD_ON, ["touch", 1, s.home, CARD_DOWN, 0.4, 0.3, "palm", s.f]]); // prettier-ignore
    } else if (MINE.on) mineLay(false, f => f.forEach(it => cardGo(it, { slide: true, p: muckNext(), face: -1, way: D.a, dur: 0.45, skim: 0.03 }))); // prettier-ignore
    else yoursDo([{ to: onTop(showSpot(s, 0.5), 0.004), dur: 0.34, form: "flat", then: push }, { to: s.home, dur: 0.42, form: "flat" }]); // prettier-ignore
  }
  T.board = null;
  const near = cardSpot(D.a, 0.1, -0.02),
    home = cardSpot(D.a, 0.36, 0.0),
    pull = () => {
      // under his palm they come together
      board.forEach((it, i) => cardGo(it, { p: [near[0], near[1] + i * 0.0022, near[2]], face: it.face, dur: 0.26, lift: 0 }));
      sfx("cloth", near, 0.6);
    };
  actorRun(D.id, [
    ["look", near],
    ["set", "leanWant", 0.6],
    ["all", ["touch", 1, onTop(near, 0.02), CARD_DOWN, 0.42, 0.1, "palm", D.f], ...(T.held ? [["touch", 0, [T.deckAt[0], T.deckAt[1] + 0.03, T.deckAt[2]], CARD_PALM, 0.42, 0.42, "palm", D.f]] : [])],
    ["call", () => (T.held && deckDown(), pull())],
    ["wait", 0.27],
    ["call", () => board.forEach((it, i) => cardGo(it, { p: [home[0], home[1] + i * 0.0022, home[2]], face: it.face, dur: 0.3, lift: 0 }))],
    ["set", "leanWant", 0.1],
    ["touch", 1, onTop(home, 0.02), CARD_DOWN, 0.3, 0.1, "palm", D.f],
    // the ones by his left hand come in as well, and all go under the deck
    ["touch", 0, onTop(T.muckAt, 0.03), CARD_DOWN, 0.26, 0.1, "palm", D.f],
    ["call", () => {
        for (const it of Object.values(T.cards)) if (!it.m.hidden && !it.by) cardGo(it, { p: [T.deckAt[0], T.deckAt[1] + 0.002, T.deckAt[2]], face: it.face, way: D.a, dur: 0.24, lift: 0, then: () => (it.m.hidden = true) });
        sfx("cloth", home, 0.6);
      }],
    ["all", ["touch", 0, onTop(cardSpot(D.a, 0.44, -0.1), 0.03), CARD_DOWN, 0.24, 0.3, "palm", D.f], ["touch", 1, onTop(cardSpot(D.a, 0.44, 0.0), 0.03), CARD_DOWN, 0.24, 0.3, "palm", D.f]],
    ["wait", 0.05],
    ["call", () => CARDS.on === on && keshShuffle(on.hand % 3 ? 1 : 2)],
  ]); // prettier-ignore
}
const pileUp = (s, y) => [s.home[0], s.home[1] + y, s.home[2]];
// their left hand takes the two cards up: a palm on them, a lift, and they stand before their eyes
const cardsPick = s => [
  ["touch", 0, onTop(s.lay, 0.004), CARD_DOWN, 0.34, 0.1, "palm", s.f],
  ["call", () => s.fan.forEach((it, j) => cardGo(it, { by: s, j, dur: 0.5 }))],
  // (held over one spot of the table, so that they stay there when their owner leans)
  [
    "touch",
    0,
    cardSpot(s.a, 0.5, -0.09, 0.15),
    [Math.cos(s.a), 0.08, Math.sin(s.a)],
    0.55,
    0.1,
    "palm",
    [Math.sin(s.a) * 0.3 - Math.cos(s.a) * 0.12, 1, -Math.cos(s.a) * 0.3 - Math.sin(s.a) * 0.12],
  ],
  ["look", () => (s.fan[0] ? s.fan[0].F.p : null)],
  ["wait", 0.45],
];
// Kesh never picks his up: the deck is in that hand. He lifts their near edge, looks, and lets them lie
const keshPeek = () => {
  const D = CARDS.T.dealer,
    edge = y => vadd(v3(), [D.lay[0], D.lay[1] + y, D.lay[2]], D.f, -CARD.h / 2 + 0.012),
    tilt = v => () =>
      D.fan.forEach((it, j) =>
        cardGo(it, { p: cardSpot(D.a, 0.43, (j ? 1 : -1) * 0.049, j * 0.0028), way: D.a, face: -1, tilt: v, dur: 0.2, lift: 0 }),
      );
  return [
    ["when", () => D.fan[1] && D.fan[1].k >= 1, 0.02],
    ["touch", 1, edge(0.004), CARD_DOWN, 0.24, 0.3, "pinch", D.f],
    ["look", edge(0)],
    ["call", tilt(0.5)],
    ["touch", 1, edge(0.066), CARD_DOWN, 0.2, 0.3, "pinch", D.f],
    ["wait", 0.35],
    ["call", tilt(0)],
    ["touch", 1, edge(0.004), CARD_DOWN, 0.2, 0.3, "pinch", D.f],
  ];
};
// in so many seconds of the game
const CARD_LATER = [];
const yoursLater = (t, f) => CARD_LATER.push({ t, f, on: CARDS.on });
function cardsLater(dt) {
  for (let i = CARD_LATER.length; i--; ) {
    const l = CARD_LATER[i];
    if ((l.t -= dt) > 0) continue;
    CARD_LATER.splice(i, 1);
    if (l.on === CARDS.on) l.f();
  }
}

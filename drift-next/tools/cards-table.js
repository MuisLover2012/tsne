// The card table in the browser (js/25b-table.js, 25c-cardview.js): an evening played by a player who picks at random, and what is measured on the way:
// no hand before your cards, every touch where it should be, hands not in the table, chips in the right stacks, how long a hand lasts, skipping, the debt.
// NODE_PATH=$(npm root -g) node drift-next/tools/cards-table.js [HANDS] [SEED] (a minute or two)
const { chromium } = require("playwright"),
  path = require("path");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 640, height: 360 } }),
    errors = [];
  p.on("pageerror", e => errors.push(e.message));
  p.on("console", m => m.type() === "error" && errors.push(m.text().slice(0, 300)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  errors.length = 0; // (what other files say while they load is for smoke.js)
  const r = await p.evaluate(([MANY, SEED]) => {
    let seed = SEED;
    const own = () => ((seed = (seed * 1664525 + 1013904223) >>> 0), seed / 2 ** 32),
      out = { bad: {}, hands: [], maxTouch: 0, maxShort: 0, low: 9, checked: 0 };
    const note = (k, v) => ((out.bad[k] ||= []).length < 4 && out.bad[k].push(v), (out.bad[k].n = (out.bad[k].n || 0) + 1));
    PLAYING = true;
    HUD.menu = null;
    placeStart("bar");
    PLAYTEST.step(0.2);
    QUEST.cells = 16;
    cardsSit(16);
    // is a part of your left hand before one of your two cards, as your eye sees it? Every corner of its boxes, against the plane of the card
    const before = () => {
      const T = CARDS.T,
        w = CARD.w / 2 - 0.004,
        h = CARD.h / 2 - 0.004;
      let worst = 0;
      out.which = "";
      const at = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
      for (const c of T.mine) {
        if (c.hidden) continue;
        const M = c.mat,
          n = [M[4], M[5], M[6]],
          o = [M[12], M[13], M[14]],
          seen = -(n[0] * o[0] + n[1] * o[1] + n[2] * o[2]); // (over 0: its face is to you)
        if (seen < 0.7 * Math.hypot(...o)) continue; // (while it still turns there is nothing to read)
        for (const side of [-1, 1]) for (const m of HANDS.arms[side].list) {
          if (m.hidden) continue;
          for (const b of m.list) for (let i = 0; i < 8; i++) {
            const q = at(m.mat, i & 1 ? b.a[0] : b.b[0], i & 2 ? b.a[1] : b.b[1], i & 4 ? b.a[2] : b.b[2]),
              up = (q[0] - o[0]) * n[0] + (q[1] - o[1]) * n[1] + (q[2] - o[2]) * n[2];
            if (up < 0.002 || q[2] > -0.05) continue;
            const k = // (along the look from the point on to the card)
                (n[0] * o[0] + n[1] * o[1] + n[2] * o[2]) / (n[0] * q[0] + n[1] * q[1] + n[2] * q[2]),
              d = [q[0] * k - o[0], q[1] * k - o[1], q[2] * k - o[2]],
              u = d[0] * M[0] + d[1] * M[1] + d[2] * M[2],
              v = d[0] * M[8] + d[1] * M[9] + d[2] * M[10];
            const deep = Math.min(w - Math.abs(u), h - Math.abs(v));
            if (deep > worst) ((worst = deep), (out.which = side < 0 ? "left" : "right"));
          }
        }
      }
      return worst;
    };
    let t = 0,
      began = 0,
      mine = 0,
      was = 0,
      lag = 0;
    const top = PLACE.cards.at[1];
    for (; t < MANY * 75 && CARDS.on; t += 1 / 30) {
      PLAYTEST.step(1 / 30, 30);
      const on = CARDS.on,
        T = CARDS.T;
      if (!on) break;
      if (on.hand !== was) ((was = on.hand), (began = t), (mine = 0));
      // a card in somebody else's hand never shows you its face
      for (const s of on.G.over ? [] : on.G.seats) if (s.id !== "you" && s.hole) for (const c of s.hole) {
        const it = cardIt(c), F = it.F, e = USE_CAM.eye; // prettier-ignore
        if (!it.m.hidden && it.mode === "hand" && F.y[0] * (e[0] - F.p[0]) + F.y[1] * (e[1] - F.p[1]) + F.y[2] * (e[2] - F.p[2]) > 0.02) note("another's face shows", `${s.id}, ${CARDS.seen}`);
      }
      if (Math.round(t * 30) % 3 === 0) {
        out.checked++;
        for (const s of T.seats) {
          if (!s.p) continue;
          for (const [i, a] of s.p.arms.entries()) {
            if (a.kind === "world" && a.t >= 1 && a.err > out.maxTouch) ((out.maxTouch = a.err), (out.touchBy = `${s.id} ${i} ${CARDS.seen}`));
            if (a.kind === "world" && a.t >= 1 && a.err > 0.04) note("touch over 4 cm", `${s.id} arm ${i}, ${(a.err * 100) | 0} cm: ${CARDS.seen} (step ${SCENES.actors[s.id].i} of ${SCENES.actors[s.id].steps.length}, ${JSON.stringify(SCENES.actors[s.id].steps[SCENES.actors[s.id].i] || "").slice(0, 70)})`);
          }
        }
        for (const s of [-1, 1]) out.maxShort = Math.max(out.maxShort, HANDS.arms[s].goal && HANDS.arms[s].k >= 1 ? HANDS.arms[s].short : 0);
        if (!MINE.on && T.moving.some(it => it.by === "yours")) note("a card you never let go", `hand ${on.hand}, ${CARDS.seen}`);
        const w = before();
        if (w > 0.004) note("a hand before your cards", `${(w * 1000) | 0} mm in: ${out.which} hand, cards ${MINE.open ? "laid open" : "held"} ${MINE.k.toFixed(2)}, hand ${on.hand}, ${CARDS.seen}`);
        for (const it of Object.values(T.cards)) if (!it.m.hidden && !it.by && it.F.p[1] < top - 0.001) note("a card in the table", CARDS.seen);
      }
      if (on.G.over && T.tidy && began >= 0 && on.hand) {
        out.hands.push([+(t - began - mine).toFixed(1), on.skipped ? "skipped" : ""]);
        began = -1;
        const sum = on.G.seats.reduce((n, q) => n + q.stack, 0);
        for (const s of T.seats) if (s.stack.n > 0 && s.stack.n !== on.G.seats.find(q => q.id === s.id).stack) note("a stack that is wrong", s.id);
        out.sum ||= sum;
        if (sum !== out.sum) note("chips made or lost", sum + " of " + out.sum);
        if (out.hands.length >= MANY) break;
      }
      if (TALK.on && TALK.ready) {
        if (!on.aside) mine += 1 / 30;
        if ((lag += 1 / 30) < 0.5) continue;
        lag = 0;
        const O = TALK.opts,
          words = O.map(o => o[0]);
        if (on.aside) { if (own() < 0.03) talkPick(0); continue; } // prettier-ignore
        const deal = words.indexOf("Deal me in");
        if (deal >= 0) talkPick(deal);
        else if (words.some(w => /^Borrow/.test(w))) talkPick(0);
        else if (/^Get up/.test(words[0])) {
          // (all gone, one way or the other: chips anew for everybody, and on)
          for (const q of on.G.seats) ((q.stack = 80), pileSet(T.seats.find(s => s.id === q.id).stack, 80));
          out.sum = 320;
          talkShut();
          on.next = cardsNewHand;
        }
        else if (words[0] === "Done") ((out.sum = 0), talkPick(0)); // (new chips from Kesh's own pocket)
        else {
          const x = own(),
            n = words.filter(w => !/Kesh/.test(w)).length;
          talkPick(/all in/.test(words[0]) && x < 0.8 ? words.findIndex(w => w === "Fold") : x < 0.6 ? 0 : Math.floor(own() * n));
        }
      }
    }
    out.debt = fact("card.debt") || 0;
    out.loans = fact("card.loans") || 0;
    for (const k in out.bad) out.bad[k] = out.bad[k].n + " times: " + out.bad[k].join(" | ");
    return out;
  }, [+(process.argv[2] || 12), +(process.argv[3] || 5)]);
  const full = r.hands.filter(h => !h[1]).map(h => h[0]);
  console.log(`${r.hands.length} hands, without your own thinking ${r.hands.map(h => h[0] + (h[1] ? "s" : "")).join(" ")} s; mean ${(full.reduce((a, b) => a + b, 0) / (full.length || 1)).toFixed(1)} s (s: skipped)`);
  console.log(`${r.checked} moments looked at; the worst touch is ${(r.maxTouch * 100).toFixed(1)} cm off (${r.touchBy}), yours ${(r.maxShort * 100).toFixed(1)} cm; loans ${r.loans}, debt ${r.debt}`);
  for (const k in r.bad) console.log("WRONG  " + k + ": " + r.bad[k]);
  for (const e of errors.slice(0, 5)) console.log("ERROR  " + e);
  await b.close();
  process.exit(Object.keys(r.bad).length || errors.length || !r.hands.length ? 1 : 0);
})();

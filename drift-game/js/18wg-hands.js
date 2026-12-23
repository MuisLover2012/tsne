// ===== hands: pickpocketing, locks and panels (design: SOCIAL.md; minds in js/18wd-mind.js) =====
// No dice here either: the same try in the same spot always ends the same way, and the world keeps running while you work.
//   pockets  Crouched behind someone with a mind, hold E (pad: hold A). Their ATTENTION is what they are doing (walking 40, talking 25,
//            busy 15, alert 80) plus half how watchful they are; it climbs while your hand is in (deeper things climb
//            faster) and jumps if they turn to you. Past 60 + 3 x Reflex they notice: "caught" in their mind, a shout, a crime.
//            What they carry is `pockets` on their mind (content/minds.js), shallowest first; anyone else has a few cells.
//            The hold takes depth x 1.2 s / (1 + Reflex/10). At Focus 3 a small meter shows how close they are to noticing.
//   locks    A level's `locks` (on a shut door or an exit) and a chest's `lock`: tier 1..5. A key or keycard you carry, or a
//            code you have read, opens it at once. Else you need picks, and the tier must be within Reflex/2 + the picks'
//            grade. The lock face has one ring per tier; each ring's sweet spot is fixed for that lock. Turn (A/D, mouse,
//            stick or d-pad); in the spot you feel a click; set it (E, A). A miss is a scrape guards may hear (stealthNoise),
//            a crime if someone with a mind sees you, and drops you back a ring; the third miss snaps the pick.
//   panels   A level's `panels`: a node grid fixed per panel, from the left node to the right. Each step costs the node's
//            number; Focus gives the budget (and at 2 x tier - 1 shows every cost, else only the ones next to you). Needs a
//            jack, tier within Focus/2 + 2. Running out trips a silent alarm (a crime, "panelalarm") and locks you out.
const HAND_ITEMS = {
  // grade: picks; cr: what a keeper asks (content/trade.js sells); proof: the secret it proves (gainEvidence)
  pick1: { n: "Bent picks", d: "A rake and a hook bent out of strapping. Grade 1: plain locks.", grade: 1, cr: 7, c: 13 },
  pick2: { n: "Steel picks", d: "A proper set in a roll. Grade 2: most doors on the station.", grade: 2, cr: 18, c: 14 },
  pick3: {
    n: "Tension set",
    d: "Fine steel and a torque wrench. Grade 3: the locks people pay for.",
    grade: 3,
    cr: 40,
    c: 16 + 11,
  },
  jack: { n: "Panel jack", d: "A slate with a spliced lead. Opens the routing grid behind a wall panel.", cr: 16, c: 9 },
  dryKey: { n: "Toilets key", d: "On a loop of wire: the Dry Cell's toilets." },
  ysaCard: { n: "Ysa's keycard", d: "Green, worn at the corner. It opens the loan office safe." },
  kordLedger: {
    n: "Kord's second ledger",
    d: "The book Kord keeps closed: what he collected, and what he passed on to Ysa. The sums don't match.",
    proof: "kordLedger",
    thought: "Two columns, and the second one is always smaller. Kord skims.",
  },
};
const POCKET_ATT = { walk: 40, talk: 25, busy: 15, alert: 80 }; // what someone's attention starts at, by what they are doing
const HANDS_N = {
  reach: 1.3, // cells: how close behind someone a hand reaches
  behind: -0.2, // their facing toward you (cosine) must be below this: their back to you
  turned: 0.3, // above this they are looking at you: attention jumps
  rise: 4, // attention a second per depth while the hand is in
  hold: 1.2, // seconds per depth
  leave: 1.7, // cells: walking further from the lock or panel stops the work
  misses: 3, // misses on one lock before the pick snaps
};
const THIEF = { inv: {}, took: {}, open: {}, fried: {}, codes: [], cand: null, pp: null, ui: null, keys: {}, mdx: 0, last: null };
const BUSY_POSE = /sit|work|drink|write|count|eat|read|mend|cross/; // what a scene's actor is doing that keeps their eyes down

// ---- what you carry ----
// a small model for each hand item: thin bars for picks, a slate for the jack, a card, a key, a book
function handItemModel(k) {
  const it = HAND_ITEMS[k];
  return () =>
    voxModel(16, 8, 6, ({ box }) => {
      if (it.grade) for (let i = 0; i < it.grade + 1; i++) box(1, 14, 1 + i * 2, 1 + i * 2, 1, 1, it.c);
      else if (k === "jack") (box(2, 13, 1, 6, 0, 2, it.c), box(4, 11, 2, 5, 3, 3, 16 + 5), box(13, 15, 3, 4, 1, 1, 13));
      else if (k === "ysaCard") box(3, 12, 1, 6, 0, 0, 16 + 5);
      else if (k === "dryKey") (box(1, 4, 2, 5, 0, 1, 13), box(5, 14, 3, 4, 0, 1, 13), box(12, 13, 5, 6, 0, 1, 13));
      else box(2, 13, 0, 7, 0, 3, 15);
    });
}
// you get (or put away, n < 0) one of the hand items; proof that comes into your hands is evidence at once
function handsGive(k, n = 1) {
  THIEF.inv[k] = Math.max(0, (THIEF.inv[k] || 0) + n);
  const it = HAND_ITEMS[k];
  if (n > 0 && it.proof) gainEvidence(it.proof, 2, it.thought);
}
// the hand items are things in chests and on bodies (18e LOOT_KINDS), and goods a keeper can sell (18wc GOODS)
for (const k in HAND_ITEMS) {
  const it = HAND_ITEMS[k],
    has = () => THIEF.inv[k] || 0;
  ITEM_MODELS[k] = handItemModel(k);
  LOOT_KINDS[k] = { n: it.n, d: it.d, model: ITEM_MODELS[k], take: n => handsGive(k, n), has };
  if (it.cr)
    addGoods({ [k]: { n: it.n, d: it.d, cr: it.cr, model: k, has, give: () => handsGive(k, 1), take: () => handsGive(k, -1) } });
}
// the best picks you carry: [item id, grade], or [null, 0]
function bestPick() {
  let best = [null, 0];
  for (const k in HAND_ITEMS) if (HAND_ITEMS[k].grade > best[1] && THIEF.inv[k] > 0) best = [k, HAND_ITEMS[k].grade];
  return best;
}
// someone with a mind who can see you now (in range, a clear line, looking your way), other than `not`
function handsWitness(not) {
  for (const o of mindsAbout()) {
    if (o.p === not || (not && mindKey(o.p) === mindKey(not))) continue;
    const dx = P.x - o.x,
      dy = P.y - o.y,
      d = Math.hypot(dx, dy);
    if (d < MIND.see && d > 0.05 && Math.cos(angDiff(o.fa, Math.atan2(dy, dx))) > HANDS_N.turned && los(o.x, o.y, P.x, P.y))
      return o;
  }
  return null;
}
// a small box of the game's UI on the screen (made the first time): the lock face, the panel, the attention meter
function handsEl(id) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("div");
    el.id = id;
    el.className = "ui handsBox";
    document.body.appendChild(el);
  }
  return el;
}

// ---- pockets ----
// what someone carries, shallowest first: their mind's `pockets`, else a few cells
function pocketsOf(p) {
  const M = mindOf(p),
    list = M.d.pockets || [{ k: "cells", n: 2 + (mindHash(M.key) % 5), depth: 1 }];
  return [...list].sort((a, b) => a.depth - b.depth);
}
// the next thing in their pockets your hand would find (or null: nothing left)
const pocketNext = p => pocketsOf(p)[THIEF.took[mindKey(p)] || 0] || null;
// where someone stands and faces now: a level person, or a scene's actor at the scene's clock
function handsWhere(o) {
  if (!o.L) return { x: o.p.x, y: o.p.y, fa: o.p.fa || 0 };
  const w = actorAtBase(o.L.sc, o.id, o.L.t || 0);
  return { x: w.x, y: w.y, fa: w.fa || 0, pose: w.pose, hands: w.hands };
}
// the person in reach (you crouched) with their back to you and something left in their pockets (THIEF.cand), or null
function pocketFind() {
  THIEF.cand = null;
  if (TALK.p || HOSTILE || CUT.on || INTRO.ride || P.drag || MODE !== "walk" || P.cr < 0.5) return null; // crouched: else E is a door, a talk
  let bd = HANDS_N.reach;
  for (const o of MINDS.seen) {
    if (Math.hypot(o.x - P.x, o.y - P.y) > HANDS_N.reach + 0.6) continue;
    const w = handsWhere(o),
      d = Math.hypot(w.x - P.x, w.y - P.y);
    if (d >= bd || (o.p.state && o.p.state !== "calm") || !pocketNext(o.p)) continue;
    if (Math.cos(angDiff(w.fa, Math.atan2(P.y - w.y, P.x - w.x))) > HANDS_N.behind) continue;
    bd = d;
    THIEF.cand = { ...o, ...w };
  }
  return THIEF.cand;
}
// how much attention they pay before your hand is in: what they are doing, and half how watchful they are
function pocketBase(o, w, dt) {
  const M = mindOf(o.p),
    key = M.key,
    L = THIEF.last,
    moving = L && L.key === key && dt > 0 && Math.hypot(w.x - L.x, w.y - L.y) / dt > 0.3;
  THIEF.last = { key, x: w.x, y: w.y };
  let base;
  if (o.L) base = moving ? POCKET_ATT.walk : BUSY_POSE.test(w.pose || "") || w.hands ? POCKET_ATT.busy : POCKET_ATT.talk;
  else if (o.p.state && o.p.state !== "calm") base = POCKET_ATT.alert;
  else base = o.p.act === "walk" ? POCKET_ATT.walk : o.p.act === "idle" ? POCKET_ATT.talk : POCKET_ATT.busy;
  return base + Math.max(M.T.wary, M.s.wary) / 2;
}
// how much attention they can pay before they notice your hand
const pocketLimit = () => stat("pocketCalm", 60 + 3 * rankOf("ref"));
// the words for what is in reach: what it is at Focus 3, else only how deep it sits
function pocketWords(it) {
  const deep = ["", "loose", "tucked in", "deep in a coat"][it.depth] || "deep";
  if (readLevel() < 3) return "something " + deep;
  return (it.n > 1 ? it.n + " " : "") + (LOOT_KINDS[it.k] ? LOOT_KINDS[it.k].n.toLowerCase() : it.k) + ", " + deep;
}
// E (A) on the person in reach: your hand goes in; holding it is pocketStep's
function pocketStart() {
  const o = THIEF.cand;
  if (!o || THIEF.pp) return;
  const it = pocketNext(o.p);
  THIEF.last = null;
  THIEF.pp = { o, it, t: 0, att: 0, need: (it.depth * HANDS_N.hold) / (1 + rankOf("ref") / 10) };
}
// one step of the lift: let go and it stops; their attention past the limit catches you; the full hold takes it.
// Returns "caught", "took", "stop" or null (still at it)
function pocketStep(dt, held) {
  const q = THIEF.pp;
  if (!q) return null;
  const w = handsWhere(q.o);
  if (!held || Math.hypot(w.x - P.x, w.y - P.y) > HANDS_N.reach + 0.4) return (void (THIEF.pp = null), "stop");
  q.t += dt;
  const turned = Math.cos(angDiff(w.fa, Math.atan2(P.y - w.y, P.x - w.x))) > HANDS_N.turned;
  q.att = pocketBase(q.o, w, dt) + HANDS_N.rise * q.it.depth * q.t + (turned ? 60 : 0);
  if (q.att > pocketLimit()) return (pocketCaught(q), "caught");
  if (q.t >= q.need) return (pocketTake(q), "took");
  return null;
}
// the hand comes out with it: it's yours, and if someone else saw, that's a crime
function pocketTake(q) {
  const p = q.o.p,
    key = mindKey(p);
  THIEF.pp = null;
  THIEF.took[key] = (THIEF.took[key] || 0) + 1;
  if (LOOT_KINDS[q.it.k]) LOOT_KINDS[q.it.k].take(q.it.n || 1);
  toast("<small>You lift</small> " + pocketWords({ ...q.it, depth: 0 }).replace(/, $/, ""), 1.8);
  sfx("rustle", 0.3);
  const w = handsWitness(p);
  if (w) emit("crime", { kind: "pickpocket", sev: 1, x: P.x, y: P.y, victim: p, by: w.p });
}
// they feel your hand: caught in their mind, a shout, a crime against them (and maybe they snap: 18wd mindSnap)
function pocketCaught(q) {
  const p = q.o.p,
    line = mindOf(p).d.lines && mindOf(p).d.lines.caught;
  THIEF.pp = null;
  mindRemember(p, "caught", 1);
  mindProvoke(p, "caught");
  const shout = (line && line[0]) || ["Hey! Hands off!", "Thief!", "Get your hand out of my coat!"][mindHash(mindKey(p)) % 3];
  if (PEOPLE.includes(p)) bark(p, shout, 1);
  else say(p.name || "Someone", shout, { now: true });
  emit("crime", { kind: "pickpocket", sev: 1, x: P.x, y: P.y, victim: p });
  mindThought(`${p.name || "They"} felt it. Too slow, or they were watching.`);
}
// the use-thing for the person in reach (one for every level): "Lift from Ketch · something loose"
const POCKET_THING = {
  get x() {
    return THIEF.cand ? THIEF.cand.x : -99;
  },
  get y() {
    return THIEF.cand ? THIEF.cand.y : -99;
  },
  get n() {
    return THIEF.cand ? "Lift from " + (THIEF.cand.p.name || "them") : "";
  },
  a: () =>
    THIEF.pp
      ? "lifting… " + Math.round((THIEF.pp.t / THIEF.pp.need) * 100) + "%"
      : "hold · " + pocketWords(pocketNext(THIEF.cand.p)),
  f: pocketStart,
  off: () => !THIEF.cand,
};

// ---- locks ----
// a lock's own key in the saved list of opened ones
const lockId = L => LEVEL.id + ":" + L.x + "," + L.y;
const lockOpen = L => !!THIEF.open[lockId(L)];
// the key, keycard or code you hold for a lock ("key", "code" or null)
const lockHave = L => (L.key && THIEF.inv[L.key] > 0 ? "key" : L.code && THIEF.codes.includes(L.code) ? "code" : null);
// why you can't try a lock with picks (or null: you can)
function lockCant(L) {
  const [, grade] = bestPick();
  if (!grade) return "You'd need picks for this one.";
  if (L.tier > Math.floor(stat("pickReach", rankOf("ref") / 2)) + grade)
    return `This lock is past your hands (tier ${L.tier}). Better picks, or steadier fingers.`;
  return null;
}
// what E says on a shut lock
function lockVerb(L) {
  const h = lockHave(L);
  if (h === "key") return "use the " + HAND_ITEMS[L.key].n.replace(/^.*'s /, "").toLowerCase();
  if (h === "code") return "key in the code";
  return "pick the lock · tier " + L.tier;
}
// a lock's sweet spot on ring i: 0..1 round the face, the same every time for this lock
const lockSpot = (L, i) => mindRand(lockId(L), "ring" + i);
// how wide the sweet spot is (half of it, as a share of the face): Reflex and better picks widen it
const lockWidth = () => stat("pickSpot", 0.025 + 0.01 * rankOf("ref") + 0.008 * bestPick()[1]);
// E on a shut lock: a key or code opens it; else the picks come out, if this lock is within your hands
function lockUse(L, then, ux, uy) {
  if (THIEF.ui) return handsSet();
  if (lockHave(L)) return lockDone(L, then, lockHave(L) === "key" ? "The key turns." : "The code takes.");
  const why = lockCant(L);
  if (why) return (mindThought(why), sfx("knock", 0.3, { pos: [ux, uy] }));
  THIEF.ui = { k: "lock", L, then, ux, uy, ring: 0, at: 0.5, inSpot: false, pulse: 0, miss: 0, a0: P.a };
  sfx("tink", 0.3);
}
// a lock comes open: saved, and whatever it held shut goes on (the door slides, the chest opens)
function lockDone(L, then, words) {
  THIEF.open[lockId(L)] = 1;
  handsClose();
  if (words) toast(words, 1.2);
  sfx("clank", 0.5);
  if (then) then();
}
// one frame at the lock: turn the pick, feel the click where the ring's spot is
function lockTick(dt) {
  const u = THIEF.ui,
    K = THIEF.keys,
    pad = (PAD.b && (PAD.b[15] ? 1 : 0) - (PAD.b[14] ? 1 : 0)) || PAD.rx || 0,
    turn = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + pad;
  u.at = (((u.at + turn * 0.32 * dt + THIEF.mdx * 0.0012) % 1) + 1) % 1;
  THIEF.mdx = 0;
  const off = Math.abs(u.at - lockSpot(u.L, u.ring)),
    inSpot = Math.min(off, 1 - off) < lockWidth();
  if (inSpot && !u.inSpot) (sfx("tink", 0.55, { pos: [u.ux, u.uy] }), rumble(60, 0, 0.5), (u.pulse = 0.3));
  u.inSpot = inSpot;
  u.pulse = Math.max(0, u.pulse - dt);
}
// set the ring (E, A): in the spot it holds and the next ring turns; a miss scrapes, drops a ring and bends the pick
function lockSet() {
  const u = THIEF.ui,
    L = u.L;
  if (u.inSpot) {
    u.ring++;
    u.inSpot = false;
    sfx("tink", 0.8, { pos: [u.ux, u.uy] });
    if (u.ring >= L.tier) lockDone(L, u.then, "Open.");
    return;
  }
  u.miss++;
  u.ring = Math.max(0, u.ring - 1);
  sfx("scrape", 0.5, { pos: [u.ux, u.uy] });
  rumble(120, 0.5, 0.2);
  stealthNoise(u.ux, u.uy, 3 + L.tier * 0.5, true);
  const w = handsWitness();
  if (w) emit("crime", { kind: "lockpick", sev: 2, x: u.ux, y: u.uy, victim: null, by: w.p });
  if (u.miss >= HANDS_N.misses) {
    handsGive(bestPick()[0], -1);
    handsClose();
    mindThought("The pick snaps in the lock.");
  }
}
// a lock on a usable thing: shut, E says what opens it; open, the thing does what it always did
function lockWrap(t, L, ux, uy) {
  const a0 = t.a,
    f0 = t.f;
  t.a = () => (lockOpen(L) ? a0() : THIEF.ui && THIEF.ui.L === L ? "set the pin" : lockVerb(L));
  t.f = () => (lockOpen(L) ? f0() : lockUse(L, f0, ux, uy));
  if (L.n) t.n = L.n;
  return t;
}
// a locked door of the level (a shut `holds` door): E opens it once unlocked, and it shuts when you walk off (18v)
function lockDoor(L) {
  const k = L.y * MW + L.x,
    D = () => DOORS[k];
  return lockWrap(
    {
      get x() {
        return (D() && D().open > 0.05) || (LEVEL.intro && INTRO.on && INTRO.lock) ? -99 : L.x + 0.5;
      },
      y: L.y + 0.5,
      n: "Door",
      a: () => "open it",
      f: () => D() && ((D().hold = 1), (D().user = true)),
    },
    L,
    L.x + 0.5,
    L.y + 0.5,
  );
}

// ---- panels ----
const panelId = pn => LEVEL.id + ":panel:" + pn.x + "," + pn.y;
// the cheapest way through a grid from a to b (costs to step onto each node, 0 is shut): { cost, route } or null
function panelPath(n, cost, a, b) {
  const dist = new Array(n * n).fill(Infinity),
    prev = new Array(n * n).fill(-1),
    done = new Array(n * n).fill(false);
  dist[a] = 0;
  for (;;) {
    let i = -1;
    for (let j = 0; j < n * n; j++) if (!done[j] && dist[j] < Infinity && (i < 0 || dist[j] < dist[i])) i = j;
    if (i < 0) return null;
    if (i === b) break;
    done[i] = true;
    const x = i % n,
      y = (i / n) | 0;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx,
        ny = y + dy,
        j = ny * n + nx;
      if (nx < 0 || ny < 0 || nx >= n || ny >= n || !cost[j] || dist[i] + cost[j] >= dist[j]) continue;
      dist[j] = dist[i] + cost[j];
      prev[j] = i;
    }
  }
  const route = [];
  for (let i = b; i >= 0; i = prev[i]) route.unshift(i);
  return { cost: dist[b], route };
}
// a panel's grid, the same every time: size from its tier, a cost 1..3 on every node, shut nodes from tier 2, a way through
function panelGrid(pn) {
  const seed = panelId(pn),
    n = 3 + Math.ceil(pn.tier / 2),
    start = (mindHash(seed + "/s") % n) * n,
    goal = (mindHash(seed + "/g") % n) * n + n - 1;
  let cost = [];
  for (let i = 0; i < n * n; i++) {
    const r = mindHash(seed + "/" + i);
    cost.push(pn.tier >= 2 && r % 6 === 0 ? 0 : 1 + ((r >> 4) % 3));
  }
  cost[start] = cost[goal] = 1;
  let best = panelPath(n, cost, start, goal);
  if (!best) ((cost = cost.map(c => c || 2)), (best = panelPath(n, cost, start, goal)));
  return { n, cost, start, goal, best: best.cost, route: best.route };
}
// why you can't get into a panel (or null)
function panelCant(pn) {
  if (THIEF.fried[panelId(pn)]) return "It has locked you out.";
  if (!(THIEF.inv.jack > 0)) return "You'd need a jack to get into this panel.";
  if (pn.tier > Math.floor(stat("jackReach", rankOf("foc") / 2)) + 2)
    return `The routing behind this is past you (tier ${pn.tier}).`;
  return null;
}
// E on a panel: the grid opens, with a move budget from Focus
function panelUse(pn) {
  if (THIEF.ui) return;
  if (THIEF.open[panelId(pn)]) return toast("Already done.", 1);
  const why = panelCant(pn);
  if (why) return (mindThought(why), sfx("blip", 0.3));
  const g = panelGrid(pn),
    foc = rankOf("foc");
  THIEF.ui = {
    k: "panel",
    pn,
    g,
    ux: pn.x,
    uy: pn.y,
    at: g.start,
    path: [g.start],
    used: 0,
    budget: g.best + Math.max(0, Math.floor(foc / 2) + 3 - pn.tier),
    all: foc >= 2 * pn.tier - 1,
    a0: P.a,
  };
  sfx("blip", 0.5);
}
// a step on the grid: pay the node's cost; the right node does the panel's job, an empty budget trips the alarm
function panelMove(dx, dy) {
  const u = THIEF.ui,
    g = u.g,
    x = (u.at % g.n) + dx,
    y = ((u.at / g.n) | 0) + dy,
    j = y * g.n + x;
  if (x < 0 || y < 0 || x >= g.n || y >= g.n || !g.cost[j]) return sfx("tink", 0.2);
  u.at = j;
  u.used += g.cost[j];
  u.path.push(j);
  sfx("blip", 0.4);
  if (j === g.goal && u.used <= u.budget) return panelDone(u.pn);
  const left = u.budget - u.used,
    cheapest = Math.min(
      ...[
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].map(([a, b]) => {
        const nx = x + a,
          ny = y + b;
        return nx < 0 || ny < 0 || nx >= g.n || ny >= g.n || !g.cost[ny * g.n + nx] ? 99 : g.cost[ny * g.n + nx];
      }),
    );
  if (left < cheapest) panelFail(u.pn);
}
// through: the panel does its job ("door x y", "lights", "records <faction>")
function panelDone(pn) {
  THIEF.open[panelId(pn)] = 1;
  handsClose();
  sfx("clank", 0.5);
  const [verb, a, b] = String(pn.does || "").split(" ");
  if (verb === "door") {
    const x = +a,
      y = +b,
      D = DOORS[y * MW + x];
    THIEF.open[LEVEL.id + ":" + x + "," + y] = 1;
    if (D) ((D.hold = 1), (D.user = false));
    toast((pn.n || "Panel") + ": the door unlocks.", 1.6);
  } else if (verb === "lights") {
    lightsOut(pn.x, pn.y, 7);
    toast("The lights die.", 1.4);
  } else if (verb === "records") {
    if (typeof wipeRecord === "function") wipeRecord(a);
    toast("Records wiped.", 1.4);
  }
  emit("hack", { pn, does: pn.does });
}
// out of budget: a silent alarm, a crime, and the panel shuts you out
function panelFail(pn) {
  THIEF.fried[panelId(pn)] = 1;
  handsClose();
  sfx("alert", 0.35, { pos: [pn.x, pn.y] });
  mindThought("The grid locks. Somewhere, a light just went red.");
  emit("crime", { kind: "hack", sev: 1, x: pn.x, y: pn.y, victim: null });
  emit("panelalarm", { x: pn.x, y: pn.y });
}
// a panel of the level as a usable thing
function panelThing(pn) {
  return {
    x: pn.x,
    y: pn.y,
    n: pn.n || "Panel",
    a: () => (THIEF.open[panelId(pn)] ? "done" : THIEF.fried[panelId(pn)] ? "locked out" : "jack in · tier " + pn.tier),
    f: () => panelUse(pn),
  };
}

// ---- the work in front of you: input, drawing, leaving ----
// stop working the lock or panel
function handsClose() {
  THIEF.ui = null;
  THIEF.keys = {};
  handsEl("handsUi").style.display = "none";
}
// E, A on the open lock sets the ring (the panel takes steps instead)
function handsSet() {
  if (THIEF.ui && THIEF.ui.k === "lock") lockSet();
}
// a key while you work: the lock turns and sets, the panel steps, Escape leaves. True: the key was the work's
function handsKey(code, down) {
  const u = THIEF.ui;
  if (["KeyA", "KeyD", "ArrowLeft", "ArrowRight"].includes(code)) THIEF.keys[code] = down;
  if (!down) return false;
  if (code === "Escape") return (handsClose(), true);
  if (u.k === "lock") {
    if (["KeyE", "Space", "Enter"].includes(code)) return (lockSet(), true);
    return ["KeyA", "KeyD", "ArrowLeft", "ArrowRight"].includes(code);
  }
  const step = {
    ArrowLeft: [-1, 0],
    KeyA: [-1, 0],
    ArrowRight: [1, 0],
    KeyD: [1, 0],
    ArrowUp: [0, -1],
    KeyW: [0, -1],
    ArrowDown: [0, 1],
    KeyS: [0, 1],
  }[code];
  if (step) panelMove(...step);
  return !!step || code === "KeyE";
}
addEventListener(
  "keydown",
  e => THIEF.ui && !e.repeat && handsKey(e.code, true) && (e.preventDefault(), e.stopImmediatePropagation()),
  true,
);
addEventListener("keyup", e => THIEF.ui && handsKey(e.code, false));
addEventListener(
  "mousemove",
  e => THIEF.ui && THIEF.ui.k === "lock" && ((THIEF.mdx += clamp(e.movementX, -60, 60)), e.stopImmediatePropagation()),
  true,
);
// the colours of the UI (css variables), as rgb() strings for the canvas
function handsInk(a) {
  const ink = (getComputedStyle(document.body).getPropertyValue("--ink") || "236 232 222").trim() || "236 232 222";
  return `rgb(${ink} / ${a})`;
}
// the canvas inside the work box, at the screen's pixel density
function handsCanvas(title, foot) {
  const el = handsEl("handsUi");
  if (!el.firstChild) el.innerHTML = '<b class="hT"></b><canvas width="440" height="440"></canvas><small class="hF"></small>';
  el.style.display = "block";
  el.querySelector(".hT").textContent = title;
  el.querySelector(".hF").textContent = foot;
  const c = el.querySelector("canvas").getContext("2d");
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.clearRect(0, 0, 220, 220);
  return c;
}
// the lock face: one ring per tier, set rings filled, the pick on the ring you work, a pulse when it clicks
function lockDraw(u) {
  const pad = padOn(),
    c = handsCanvas(
      (u.L.n || "Lock") + " · tier " + u.L.tier,
      `ring ${Math.min(u.ring + 1, u.L.tier)} / ${u.L.tier} · misses ${u.miss} / ${HANDS_N.misses} · ` +
        (pad ? "stick turn · A set · B leave" : "A/D or mouse turn · E set · Esc leave"),
    );
  c.lineCap = "round";
  for (let i = 0; i < u.L.tier; i++) {
    const r = 96 - i * (70 / Math.max(1, u.L.tier));
    c.beginPath();
    c.arc(110, 110, r, 0, Math.PI * 2);
    c.lineWidth = i === u.ring ? 6 : 4;
    c.strokeStyle = i < u.ring ? "rgb(110 200 140 / 0.8)" : i === u.ring ? handsInk(0.35 + u.pulse * 2) : handsInk(0.12);
    c.stroke();
    if (i !== u.ring) continue;
    const a = u.at * Math.PI * 2 - Math.PI / 2;
    c.beginPath();
    c.moveTo(110 + Math.cos(a) * (r - 10), 110 + Math.sin(a) * (r - 10));
    c.lineTo(110 + Math.cos(a) * (r + 10), 110 + Math.sin(a) * (r + 10));
    c.lineWidth = 3;
    c.strokeStyle = u.inSpot ? "rgb(230 170 70 / 1)" : handsInk(0.9);
    c.stroke();
  }
  c.beginPath();
  c.arc(110, 110, 10, 0, Math.PI * 2);
  c.fillStyle = handsInk(0.5);
  c.fill();
  c.fillStyle = handsInk(0.1);
  c.fillRect(107, 110, 6, 18); // the keyway
}
// the panel's grid: nodes with their cost where you can read it, shut ones dark, your route lit, start and end marked
function panelDraw(u) {
  const g = u.g,
    pad = padOn(),
    c = handsCanvas(
      (u.pn.n || "Panel") + " · tier " + u.pn.tier,
      `budget ${u.used} / ${u.budget} · ` + (pad ? "d-pad step · B leave" : "arrows or WASD step · Esc leave"),
    ),
    s = 190 / g.n,
    at = i => [15 + (i % g.n) * s + s / 2, 15 + ((i / g.n) | 0) * s + s / 2],
    near = i => Math.abs((i % g.n) - (u.at % g.n)) + Math.abs(((i / g.n) | 0) - ((u.at / g.n) | 0)) <= 1;
  c.lineWidth = 3;
  c.strokeStyle = "rgb(110 200 140 / 0.8)";
  c.beginPath();
  u.path.forEach((i, k) => c[k ? "lineTo" : "moveTo"](...at(i)));
  c.stroke();
  c.font = "600 13px monospace";
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let i = 0; i < g.n * g.n; i++) {
    const [x, y] = at(i),
      shut = !g.cost[i];
    c.beginPath();
    c.arc(x, y, s * 0.3, 0, Math.PI * 2);
    c.fillStyle =
      i === u.at ? "rgb(230 170 70 / 0.9)" : shut ? handsInk(0.05) : handsInk(i === g.goal || i === g.start ? 0.35 : 0.14);
    c.fill();
    if (shut) continue;
    c.fillStyle = i === u.at ? "rgb(20 20 20 / 0.9)" : handsInk(0.9);
    c.fillText(u.all || near(i) || u.path.includes(i) ? String(g.cost[i]) : "?", x, y + 1);
  }
}
// the attention meter over the person you are behind (Focus 3), filling toward the moment they notice
function pocketMeter() {
  const el = handsEl("handsMeter"),
    q = THIEF.pp,
    o = THIEF.cand;
  if (!o || readLevel() < 3) return void (el.style.display = "none");
  const att = q ? q.att : pocketBase(o, o, 0),
    k = clamp(att / pocketLimit(), 0, 1);
  el.style.display = "block";
  el.innerHTML = `<i class="hm ${k > 0.85 ? "hot" : ""}" style="width:${(k * 100).toFixed(0)}%"></i>`;
}
// every frame: the work in front of you goes on (and stops if you walk off), the lift goes on while E is held
function handsTick(dt) {
  const u = THIEF.ui;
  if (u) {
    if (MODE !== "walk" || HOSTILE || CUT.on || Math.hypot(P.x - u.ux, P.y - u.uy) > HANDS_N.leave || (PAD.b && pressed(1)))
      return handsClose();
    P.a = u.a0; // your eyes stay on the work
    if (u.k === "lock") (lockTick(dt), lockDraw(u));
    else {
      for (const [b, dx, dy] of [
        [12, 0, -1],
        [13, 0, 1],
        [14, -1, 0],
        [15, 1, 0],
      ])
        if (PAD.b && pressed(b) && THIEF.ui) panelMove(dx, dy);
      if (THIEF.ui) panelDraw(u);
    }
  }
  if (THIEF.pp) pocketStep(dt, !!(keys.KeyE || (PAD.b && PAD.b[0])));
  else pocketFind();
  pocketMeter();
}
on("tick", d => d && P && handsTick(d.dt));
// a level's locks, locked chests and panels, and the pocket of whoever you stand behind, as things to use
on("built", () => {
  handsClose();
  THIEF.pp = THIEF.cand = null;
  for (const L of LEVEL.locks || []) {
    if ((LEVEL.holds || []).some(h => h[0] === L.x && h[1] === L.y)) CUR.things.push(lockDoor(L));
    else {
      const t = CUR.things.find(t => t.x === L.x && t.y === L.y); // an exit's door
      if (t) lockWrap(t, L, L.x, L.y);
    }
  }
  for (const ch of LEVEL.chests || []) {
    const t = ch.lock && CUR.things.find(t => t.x === ch.x && t.y === ch.y);
    if (t) lockWrap(t, { n: ch.n, ...ch.lock, x: ch.x, y: ch.y }, ch.x, ch.y);
  }
  for (const pn of LEVEL.panels || []) CUR.things.push(panelThing(pn));
  CUR.things.push(POCKET_THING);
});
// a read that carries a code (a level's `reads`: { code }): reading it teaches you the code
on("prompt", A => {
  const r = A.cb && readTarget(),
    cb = A.cb;
  if (r && r.code && A.t === r.ask) A.cb = () => (cb(), THIEF.codes.includes(r.code) || THIEF.codes.push(r.code));
});
on("newgame", () => Object.assign(THIEF, { inv: {}, took: {}, open: {}, fried: {}, codes: [] }));
saveable(
  "hands",
  () => ({ inv: THIEF.inv, took: THIEF.took, open: THIEF.open, fried: THIEF.fried, codes: THIEF.codes }),
  d => Object.assign(THIEF, { inv: {}, took: {}, open: {}, fried: {}, codes: [], ...(d || {}) }),
);

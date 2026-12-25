// ===== 55-tail-run: a run through the Scrap Tail, from the chart table to the shelf: Bett, three hulls, going out, rigs, falling, coming home, and what comes of it =====
// What stays between runs is tailKept() (50); a run under way is TAIL.run, kept as tailKept().now, so a save in the middle comes back right.
// Where you are: "home" (choose), "sail" (under way), "there" (she lies beside the hull), "out" (you are in it), "back" (you came home)
const TAILR = {
  t: 0,
  place: null,
  stage: "home",
  talked: 0,
  charts: [],
  sel: -1,
  haul: 0,
  pad: {},
  keep: 0,
  hear: [],
  bettAt: "",
};
const TAIL_SECS = { sail: 24, again: 6 };
const TAIL_REACH = ["Near", "Middle", "Far"];
const tailWho = id => PEOPLE.find(p => p.id === id && p.feet);
const tailRuns = () => tailKept().runs + (TAIL.run && TAIL.run.deck !== undefined && TAILR.stage === "out" ? 1 : 0); // (the one you are coming home from counts already)
const tailDoneTales = () => Object.values(tailKept().tales).filter(t => t.end).length;
const tailReachNow = () => (tailDoneTales() >= 4 ? 2 : tailDoneTales() >= 2 ? 1 : 0);
const tailHas = up => (tailKept().marrow || []).includes(up);

// ---------- kept: the Tail played apart from the story has a small save of its own, so nothing is written over your story ----------
const TAIL_KEY = "drift-next:tail";
function tailSaveNow() {
  const K = tailKept();
  K.now = tailNowOf();
  if (QUEST.on) return void (PLAYING && saveNow());
  saveWrite(TAIL_KEY, {
    tail: K,
    gear: LEDGER.facts.gear,
    cells: QUEST.cells,
    from: fact("you.from"),
    facts: Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => k.startsWith("tail.") || k.startsWith("adrift."))),
  });
}
const tailNowOf = () => (TAIL.run ? { run: TAIL.run, stage: TAILR.stage } : null);
function tailLoadApart() {
  const s = saveRead(TAIL_KEY);
  if (!s || !s.tail) return;
  Object.assign(LEDGER.facts, s.facts, { tail: s.tail, gear: s.gear || LEDGER.facts.gear });
  if (!fact("you.from") && s.from) LEDGER.facts["you.from"] = s.from;
  QUEST.cells = s.cells ?? QUEST.cells;
}
// a run in the save is the run you are in (asked before any place of it is made)
function tailRunBack() {
  const now = tailKept().now;
  TAIL.run = (now && now.run) || null;
  TAILR.stage = TAIL.run ? now.stage || "out" : "home";
  TAILT.of = null;
  return TAIL.run;
}

// ---------- the chart table: three hulls the dish has found ----------
// a name for a plain wreck: none that lay on the table lately, and none that belongs to a tale
function tailShipName(H, r) {
  const late = tailKept().names || [], own = Object.values(TAIL.tales).map(t => t.ship), L = (H.names || ["No name"]).filter(n => !own.includes(n)), left = L.filter(n => !late.includes(n)); // prettier-ignore
  return left.length ? r.pick(left) : L.sort((a, b) => late.lastIndexOf(a) - late.lastIndexOf(b))[0] || "No name";
}
// the three on the table now, always the same until you have been out. At most one is a tale that waits for you to finish it
function tailChart() {
  const K = tailKept();
  if (K.chart && K.chart.run === K.runs) return K.chart.rows;
  const r = tailRnd((K.seed ^ (K.runs * 7919)) >>> 0).fork("chart"),
    reach = tailReachNow(),
    rows = [],
    used = [],
    open = Object.keys(K.tales).filter(id => K.tales[id].open && TAIL.tales[id]),
    hullOf = t => t.hull || (K.past && K.past.hull) || "hauler", // (a tale without a hull of its own happens in a wreck you know)
    fresh = Object.values(TAIL.tales).filter(t => !K.tales[t.id] && (!t.may || t.may(K)));
  const add = (hull, tale, o = {}) => {
    if (used.includes(hull)) return;
    used.push(hull);
    const T = TAIL.tales[tale], H = TAIL.hulls[hull] || {}, own = T && !T.hull && K.past, far = tale ? 0 : r.int(0, reach), seed = r.int(1, 2147483647); // prettier-ignore
    const ids = r.mix(Object.keys(TAIL.troubles).filter(id => { const q = TAIL.troubles[id]; return !q.never && (!q.hulls || q.hulls.includes(hull)) && !(T && T.want && (T.want.not || []).includes(id)) && !(K.lastTroubles || []).includes(id); })); // prettier-ignore
    const face = !tale && !rows.some(q => q.face) && !!tailFaceDue(K); // (one of the plain ones has somebody in it you have met before)
    const good = T && T.want && T.want.troubles ? ids.filter(i => T.want.troubles.includes(i)) : [];
    rows.push({
      seed,
      hull,
      tale: tale || null,
      ship: (T && T.ship) || (own && K.past.ship) || tailShipName(H, r),
      ...(T && T.truthOf && { truth: T.truthOf(K) }),
      troubles: [...new Set([good[0] || ids[0]])].filter(Boolean),
      reach: Math.max(far, (T && T.reach) || 0),
      ...(face && { face }),
      ...o,
    });
    // every other plain wreck has a tie in it (content/tail/knots.js), unless those who live there are the story
    const c = rows[rows.length - 1];
    c.size = tailSizeOf(seed, { tale, reach: c.reach }); // (small, middle or big: 51-tail-plan.js)
    if (c.face && c.size === "small") c.size = "middle"; // (in a small one there may be no room left for them)
    if (!tale && !c.face && tailCompanyOf(c) !== "holdouts") c.knot = tailKnotPick(hull, r.fork("knot" + hull), rows.map(q => q.knot).filter(Boolean)); // prettier-ignore
  };
  // the first time she has one hull she wants something from herself
  if (!K.runs && !K.tales.quiet && TAIL.tales.quiet) add("hauler", "quiet");
  if (open.length) { const id = r.pick(open); add(hullOf(TAIL.tales[id]), id, { again: true }); } // prettier-ignore
  // (the ones that wait for something you did come first: they were waiting for you)
  for (const t of r.mix(fresh).sort((a, b) => !!b.may - !!a.may))
    if (rows.filter(q => q.tale && !q.again).length < (K.runs < 4 || t.may ? 2 : 1) && (t.may || hullOf(t) !== K.lastHull) && (t.reach || 0) <= reach)
      add(hullOf(t), t.id);
  for (const h of r.mix(Object.keys(TAIL.hulls))) if (rows.length < 3 && h !== K.lastHull) add(h, null);
  for (const h of r.mix(Object.keys(TAIL.hulls))) if (rows.length < 3) add(h, null);
  K.chart = { run: K.runs, rows: r.mix(rows) };
  K.names = [...(K.names || []), ...rows.map(c => c.ship)].slice(-24);
  return K.chart.rows;
}
// the last thing her radio said: a tale has its own; the others have what most ships say
const TAIL_RADIO = ["A long hiss, and somebody breathing in, as if to say something.", "\"Is this on? ... Leave it. Leave it on.\"", "A kettle. Somebody left the key down, next to a kettle.", "\"We are fine. We are fine. Tell them we're fine.\"", "Numbers, read out by a child, up to forty.", "\"No, you hang up.\" Then two people laughing.", "A door, twice.", "\"The tea is getting cold, so whoever is coming, come.\"", "Somebody whistles half a tune, and stops at the hard bit.", "\"Say again? ... Say again?\""]; // prettier-ignore
function tailRadioOf(c) {
  const T = TAIL.tales[c.tale || "knot:" + c.knot],
    row = T && tailKept().tales[c.tale];
  if (T && row && row.back && T.radioBack) return T.radioBack;
  return T && T.radio ? T.radio : TAIL_RADIO[c.seed % TAIL_RADIO.length];
}
// what kind of trip she is, as Bett puts it, by her size
const TAIL_TRIP = {
  small: ["In and out. I'll leave the kettle on.", "She's a cupboard. You'll be back before I've missed you.", "One deck, and not much of that. Don't take a lunch.", "Half a dozen rooms. I've had bigger coats."],
  middle: ["A fair day's work, that one.", "Eat something first.", "You'll be a while. I've got my mending.", "She's an ordinary size. That's all I can say for her."],
  big: ["Three decks. Take a lunch, and then take another.", "She's a big one. I'll sleep, and you wake me.", "She goes down and down. Leave something at each ladder, so you know it again.", "That's a long one. Say something nice before you go."],
}; // prettier-ignore
const tailTripSay = c => ` Bett: "${(L => L[c.seed % L.length])(TAIL_TRIP[c.size] || TAIL_TRIP.middle)}"`;
// a hull as it is drawn on the chart: its shape in brass on a dark card
const TAIL_SHAPE_DRAW = {
  hauler: b => (
    b(-0.17, -0.012, 0.19, 0.012),
    [-0.13, -0.05, 0.03, 0.11].forEach(x => (b(x, -0.07, x + 0.055, -0.018), b(x, 0.018, x + 0.055, 0.07))),
    b(0.19, -0.026, 0.225, 0.026),
    b(-0.21, -0.04, -0.17, 0.04)
  ),
  crank: b => { for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; b(Math.cos(a) * 0.105 - 0.02, Math.sin(a) * 0.105 - 0.02, Math.cos(a) * 0.105 + 0.02, Math.sin(a) * 0.105 + 0.02); } b(-0.045, -0.045, 0.045, 0.045); b(0.12, -0.02, 0.2, 0.02); }, // prettier-ignore
  choir: b =>
    [0, 1, 2].forEach(
      i => (
        b(-0.2 + i * 0.14, -0.035, -0.075 + i * 0.14, 0.035),
        [0, 1, 2, 3].forEach(
          k => (
            b(-0.195 + i * 0.14 + k * 0.031, -0.07, -0.173 + i * 0.14 + k * 0.031, -0.045),
            b(-0.195 + i * 0.14 + k * 0.031, 0.045, -0.173 + i * 0.14 + k * 0.031, 0.07)
          ),
        )
      ),
    ),
  green: b =>
    [
      [-0.2, -0.02, 0.06],
      [-0.13, 0.03, 0.05],
      [-0.07, -0.045, 0.07],
      [0.01, 0.01, 0.08],
      [0.09, -0.06, 0.05],
      [0.1, 0.03, 0.045],
      [0.16, -0.01, 0.06],
    ].forEach(([x, z, s]) => b(x, z - s / 2, x + s, z + s / 2)),
  lockup: b => (
    b(-0.2, -0.014, 0.2, 0.014),
    [-1, 1].forEach(s =>
      [0, 1, 2, 3, 4].forEach(k => b(-0.17 + k * 0.07, s * 0.045 - 0.022, -0.125 + k * 0.07, s * 0.045 + 0.022)),
    ),
    b(0.17, -0.05, 0.21, 0.05)
  ),
  cistern: b => { for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; b(Math.cos(a) * 0.085 - 0.014, Math.sin(a) * 0.085 - 0.014, Math.cos(a) * 0.085 + 0.014, Math.sin(a) * 0.085 + 0.014); } for (let i = 0; i < 3; i++) b(-0.05, -0.034 + i * 0.03, 0.05, -0.026 + i * 0.03); for (const s of [-1, 1]) (b(s * 0.155 - 0.05, -0.07, s * 0.155 + 0.05, -0.012), b(s * 0.155 - 0.05, 0.012, s * 0.155 + 0.05, 0.07)); }, // prettier-ignore
  lamp: b => { b(-0.04, -0.04, 0.04, 0.04); for (let i = 0; i < 4; i++) { const c = [1, 0, -1, 0][i], s = [0, 1, 0, -1][i]; b(Math.min(c * 0.05, c * 0.17) - Math.abs(s) * 0.012, Math.min(s * 0.05, s * 0.1) - Math.abs(c) * 0.012, Math.max(c * 0.05, c * 0.17) + Math.abs(s) * 0.012, Math.max(s * 0.05, s * 0.1) + Math.abs(c) * 0.012); } for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; b(Math.cos(a) * 0.15 - 0.014, Math.sin(a) * 0.09 - 0.012, Math.cos(a) * 0.15 + 0.014, Math.sin(a) * 0.09 + 0.012); } }, // prettier-ignore
};
// the cards on the table: { m, u } each; made again when the chart changes
function tailCards(kit) {
  const room = PLACE.rooms.find(r => r.name === "cabin") || PLACE.rooms[0],
    rows = tailChart();
  for (const c of TAILR.charts)
    (PLACE.movers.includes(c.m) && PLACE.movers.splice(PLACE.movers.indexOf(c.m), 1),
      PLACE.uses.includes(c.u) && PLACE.uses.splice(PLACE.uses.indexOf(c.u), 1));
  TAILR.sel = -1;
  TAILR.charts = rows.map((c, i) => {
    const at = [...TAIL_TUG.chart.slots[i]],
      m = new Mover("chart" + i, room, at),
      ink = [0.95, 0.66, 0.3];
    m.box(-0.26, 0, -0.3, 0.26, 0.006, 0.3, [0.13, 0.16, 0.2], { kind: "cloth", solid: false });
    for (const s of [-1, 1])
      (m.box(-0.26, 0, s * 0.3 - 0.008, 0.26, 0.01, s * 0.3 + 0.008, [0.42, 0.32, 0.2], TAIL_PLAIN),
        m.box(s * 0.26 - 0.008, 0, -0.3, s * 0.26 + 0.008, 0.01, 0.3, [0.42, 0.32, 0.2], TAIL_PLAIN));
    const k = { small: 0.6, big: 1.12 }[c.size] || 0.88; // (a small one is drawn small)
    (TAIL_SHAPE_DRAW[c.hull] || TAIL_SHAPE_DRAW.hauler)((x0, z0, x1, z1) =>
      m.box(x0 * k, 0.006, z0 * k - 0.08, x1 * k, 0.017, z1 * k - 0.08, ink, { solid: false, glow: 0.06, lampless: true }),
    );
    // how far out: one, two or three pins; something open: a red thread round it
    for (let k = 0; k <= c.reach; k++)
      m.box(-0.2 + k * 0.05, 0.006, 0.16, -0.17 + k * 0.05, 0.04, 0.19, [0.62, 0.46, 0.3], TAIL_PLAIN);
    if (quotaWants(c)) (m.box(0.19, 0.006, -0.27, 0.235, 0.02, -0.225, [0.95, 0.55, 0.18], { solid: false, glow: 0.12 }), m.box(0.1, 0.006, -0.252, 0.18, 0.012, -0.242, [0.7, 0.66, 0.56], TAIL_SOFT)); // (Toll wants something out of her: 80)
    if (c.tale) m.box(0.12, 0.006, 0.15, 0.2, 0.014, 0.21, c.again ? [0.75, 0.2, 0.12] : [0.68, 0.62, 0.48], TAIL_SOFT);
    PLACE.movers.push(m);
    const u = {
      at: [at[0], at[1] + 0.03, at[2] + 0.05], near: 2.3, chart: i,
      say: () => (TALK.on || TAILR.stage !== "home" || quotaWeighs() ? "" : TAILR.sel === i ? "Go to her" : "Look at the " + c.ship),
      go: () => (TAILR.sel === i ? tailPick(i) : tailRead(i)),
      say2: () => (TALK.on || TAILR.stage !== "home" || quotaWeighs() || TAILR.sel !== i ? "" : "Hear her radio"),
      go2: () => tailHearRadio(c),
    }; // prettier-ignore
    PLACE.uses.push(u);
    return { m, u, c, y: at[1] };
  });
}
function tailHearRadio(c) {
  tailPlay(
    "radio",
    [TAIL_TUG.chart.at[0], 1.2, -0.6],
    [["Radio", c.tale ? "far" : "mid", tailRadioOf(c)]],
    null,
    "the last thing she said",
  );
}
// read a card: what kind of ship, what is wrong with her, how far
function tailRead(i) {
  const c = TAILR.charts[i].c,
    H = TAIL.hulls[c.hull] || {},
    tr = c.troubles.map(id => (TAIL.troubles[id] || {}).say).filter(Boolean);
  TAILR.sel = i;
  sfx("cloth", null, 0.4);
  hudTell(
    `${c.ship}. ${H.say || ""} ${tr.join(" ")} ${TAIL_REACH[c.reach]} out.${c.again ? " You have been in her before." : ""}${tailHas("dish") ? " " + tailWhoSay(c) : ""}${tailTripSay(c)}${quotaCardSay(c)}`,
    10,
  );
  tailHearRadio(c);
}
// (with the better dish: is somebody aboard?)
function tailWhoSay(c) {
  const co = tailCompanyOf(c);
  if (c.face) return "Nothing moves in her. No. One. One of something.";
  if (c.knot) return TAIL_KNOTS.folk[c.knot.split("+")[0]].dish + (co === "strippers" ? " And cutting light, farther in." : co === "rival" ? " And another tug's line on her far side." : ""); // prettier-ignore
  return (
    {
      nobody: "Nothing moves in her.",
      holdouts: "Somebody has a lamp on, in one spot.",
      rival: "Another tug lies on her far side.",
    }[co] || "Cutting light, on and off. She is being worked."
  );
}
// who will be aboard, drawn before the plan is, so the dish can tell the truth
function tailCompanyOf(c) {
  if (c.face) return "nobody"; // (somebody you know waits there, alone)
  const T = TAIL.tales[c.tale], want = T && T.want && T.want.company, r = tailRnd(c.seed).fork("who"); // prettier-ignore
  const L = Object.values(TAIL.company).filter(
    q =>
      (want ? want.includes(q.id) : true) &&
      (q.reach || 0) <= c.reach &&
      (L1 => L1 || Object.keys(TAIL.company).length < 2)(q.id !== tailKept().lastCompany || (want && want.length < 2)),
  );
  return L.length ? r.weigh(L.map(q => [q.id, q.weight || 1])) : want ? want[0] : "nobody";
}

// ---------- going out ----------
// the plan of a run, with all its tale needs in it: when a beat found no room, another ship of the same kind is drawn
function tailRunFor(seed, wish) {
  const T = TAIL.tales[wish.tale];
  if (T && T.make) return T.make(seed, wish);
  const go = tailRunSeek(seed, wish);
  for (;;) { const q = go.next(); if (q.done) return q.value; } // prettier-ignore
}
// the same, one try at a time
function* tailRunSeek(seed, wish) {
  const T = TAIL.tales[wish.tale];
  let run = null;
  for (let k = 0; k < 12; k++) {
    const now = yield* tailRunSteps((seed + k * 104729) >>> 0, wish),
      miss = T
        ? T.beats.filter(
            b => !b.spare && !now.decks.some(d => d.rooms.some(q => (q.put || []).some(p => p.what === "beat" && p.id === b.id))),
          ).length
        : 0;
    if (!run || miss < run.miss) ((run = now), (run.miss = miss));
    if (!miss) break;
    yield;
  }
  return run;
}
// what a card of the chart asks for
const tailWishOf = c => ({
  hull: c.hull,
  tale: c.tale || (c.knot ? "knot:" + c.knot : null),
  ship: c.ship,
  troubles: c.troubles,
  reach: c.reach,
  size: c.size,
  company: tailCompanyOf(c),
  truth: c.truth,
});
// while you stand on the tug the three ships are drawn ahead, one try every half second, so that your finger on the table costs nothing
const TAIL_AHEAD = { chart: null, t: 0, i: 0, go: null, got: [] };
function tailChartAhead(dt) {
  const A = TAIL_AHEAD, K = tailKept(), C = TAILR.charts; // prettier-ignore
  if (A.chart !== K.chart) Object.assign(A, { chart: K.chart, t: 1.5, i: 0, go: null, got: [] });
  if ((A.t -= dt) > 0 || A.i >= C.length) return;
  const c = C[A.i].c;
  if ((TAIL.tales[c.tale] || {}).make) return void A.i++;
  A.go ||= tailRunSeek(c.seed, tailWishOf(c));
  // (two milliseconds a frame)
  const t0 = performance.now();
  let q;
  do q = A.go.next();
  while (!q.done && performance.now() - t0 < 2);
  if (q.done) ((A.got[A.i++] = q.value), (A.go = null));
}
// take the card: the run is made, she pushes off, and the hull is built while you stand on the deck
function tailPick(i) {
  if (TAILR.stage !== "home" || TALK.on || quotaWeighs()) return;
  const c = TAILR.charts[i].c;
  let run;
  try {
    const A = TAIL_AHEAD;
    run = tailFill((A.chart === tailKept().chart && A.got[i]) || tailRunFor(c.seed, tailWishOf(c)));
  } catch (e) {
    console.error("no run: " + e.message);
    return hudTell("The dish loses her again. Try another.");
  }
  tailSail(quotaFill(run));
}
function tailSail(run) {
  const K = tailKept();
  TAIL.run = run;
  if (tailHas("roll")) for (const id of ["bandage", "fuse"]) gearHas(id) || gearGive(id, 1, { quiet: true });
  tailTank();
  run.deck = 0;
  run.got = { parts: 0, cells: 0, things: [] };
  run.rigs = [...(K.kept || []).slice(-1)];
  TAILT.of = null;
  tailTelling(run);
  TAILR.stage = "sail";
  TAILR.t = 0;
  Object.assign(K, { lastHull: run.hull, lastTroubles: [...run.troubles], lastCompany: run.company, chart: K.chart });
  sfx("lift", null, 0.7);
  tailBettSay(
    run.back
      ? "Her again. All right. Hold on to something."
      : [
          "Hold on to something. Not that.",
          "Cast off. Mind the cups.",
          "Here we go. Quietly, if you can.",
          "Pushing off. If it rattles, it's me.",
        ][K.runs % 4],
  );
  tailSaveNow();
}
// the doors of the lock, in the tug and in a hull: the same lock stands in both, so nothing moves when you go over
function tailLockDoors(P, here) {
  const D = P.doors,
    out = D.tail,
    back = D.ship,
    row = d => P.uses.find(u => u.door === d),
    inside = () => BODY.x > -3 && BODY.x < 0 && Math.abs(BODY.z) < 1.5;
  for (const d of [out, back]) if (d && !row(d)) doorUse(d);
  const away = here === "tug" ? out : back,
    keep = here === "tug" ? back : out,
    u = row(away);
  if (!u) return;
  away.leads = true;
  const quay = () => here === "tug" && TAILR.stage === "home" && quotaMoored(); // (she lies at the Gather: 80)
  u.say = () =>
    TAILR.over || TALK.on ? "" : quay() ? "Go out on the quay" : here === "tug" ? (TAILR.stage === "there" ? "Go aboard the " + TAIL.run.ship : "") : "Go home";
  u.say2 = null;
  u.go = () => {
    if (!inside() || TAILR.over) return;
    if (here !== "tug" && FOES.list.some(f => !f.dead && f.awake && len2(f.p.x - BODY.x, f.p.z - BODY.z) < 9)) return hudTell("Not with somebody right behind you.");
    TAILR.over = true;
    if (quay()) return ((TAILR.over = false), quotaQuay(keep));
    if (here !== "tug") tailGoing();
    doorSet(keep, false);
    const id = here === "tug" ? tailNear(TAIL.run, 0, true) : "tug";
    if (id === "tug") worldNear("tug", true);
    worldWhen(() => keep.open === 0 && worldReady(id), () => {
      worldJoin(id, { move: [0, 0, 0], then: () => { TAILR.over = false; const d = PLACE.doors[here === "tug" ? "tail" : "ship"]; doorSet(d, true); if (here !== "tug") tailHome(); else tailArrive(); } }); // prettier-ignore
    });
  }; // prettier-ignore
}
// the first step into her
function tailArrive() {
  TAILR.stage = "out";
  TAILR.t = 0;
  const run = TAIL.run;
  if (!run.been) {
    run.been = true;
    hudLine("The " + run.ship);
    const T = TAIL.tales[run.tale];
    if (T && T.job && !run.back) worldAfter(1.2, () => hudTell(T.job, 5));
  }
  tailRigsOn();
  tailSaveNow();
}

// ---------- in a hull ----------
// a deck stands (called by 52)
function tailBuilt(W) {
  TAILR.W = W;
  tailTellBuilt(W);
  const C = TAIL.run && TAIL.company[TAIL.run.company];
  if (C && C.ready) callSafe("company", () => C.ready(W));
}
// you stand in it: its lock leads home
tailOn("deck", ({ n }) => {
  TAILR.stage = "out";
  if (n === 0 && PLACE.doors && PLACE.doors.ship) tailLockDoors(PLACE, "hull");
  tailRigsOn();
});
// (a lock you broke is remembered: somebody may find the bits)
tailOn(
  "unlock",
  ({ how }) => how === "force" && TAIL.run && (TAIL.run.done ||= {}) && (TAIL.run.done.forced = (TAIL.run.done.forced || 0) + 1),
);
// every frame in a hull (called by 52)
function tailTick(dt, W) {
  TAILR.t += dt;
  // (the net of who walks here is ready: open ways belong in it, and doors are laid again, or nobody leaves their room)
  if (W.navOk && W.laid !== W.nav)
    for (const D of ((W.laid = W.nav), Object.values(W.doors)))
      D.stop ? (D.navOld = null) : D.kind !== "crawl" && tailNavDoor(W, D, true);
  tailTellTick(dt, W);
  tailRigsTick(dt);
  const C = TAIL.run && TAIL.company[TAIL.run.company];
  if (C && C.tick) C.tick(dt, W);
  tailGunRest(dt);
  if ((TAILR.keep += dt) > 8 && !FIGHT.down && !TALK.on) ((TAILR.keep = 0), tailSaveNow());
}
// a dead ship is walked with empty hands: the gun hangs low until you want it (a press brings it up, the next one shoots) or somebody is after you
const TAIL_REST = { t: 0, low: 1 };
function tailGunRest(dt) {
  const R = TAIL_REST, want = GUN.firing || GUN.held || GUN.asked > 0 || GUN.state !== "ready" || !!GRAB.f || FOES.list.some(f => f.awake && !f.dead && !f.off); // prettier-ignore
  R.t = want ? 7 : Math.max(0, R.t - dt);
  if (want && R.low > 0.3) ((GUN.asked = 0), (R.low = Math.min(R.low, 0.99)));
  R.low = clamp(R.low + (R.t > 0 ? -dt / 0.25 : dt / 0.7), 0, 1);
  if (R.low > 0) GUN.up = Math.min(GUN.up, 1 - R.low);
}
// parts and such in the corner of a room
function tailLootBuild(L, put) {
  const key = "loot:" + put.id, d = put.data || {}; // prettier-ignore
  if (d.thing) {
    if (tailDone(key)) return;
    const m = L.mover(key, 0, 0, 0.34, b => THINGS[d.thing] && THINGS[d.thing].make({ box: (...a) => b(...a) }));
    L.use(
      0,
      0.12,
      0.34,
      () => (tailDone(key) ? "" : "Take the " + THINGS[d.thing].name.toLowerCase()),
      () => (tailDone(key, true), (m.hidden = true), tailGet({ thing: d.thing })),
      { near: 2.1 },
    );
    return;
  }
  const n = d.parts || d.cells, c = d.cells ? [0.32, 0.24, 0.17] : [0.27, 0.29, 0.31]; // prettier-ignore
  L.chest(0, 0.34, 0.62, 0.42, 0.34, true, c);
  const m = L.mover(key, 0, 0.04, 0.34, b => {
    if (d.cells)
      for (let i = 0; i < 4; i++)
        (b(-0.2 + i * 0.1, 0, -0.1 + 0.05 * (i % 2), -0.13 + i * 0.1, 0.05, 0.06, [0.3, 0.34, 0.42]),
          b(-0.18 + i * 0.1, 0.002, -0.04, -0.15 + i * 0.1, 0.054, 0, PAL[11], { glow: 0.07, lampless: true }));
    else
      (b(-0.22, 0, -0.12, -0.02, 0.09, 0.08, [0.5, 0.4, 0.24]),
        b(0.02, 0, -0.1, 0.2, 0.06, 0.12, [0.38, 0.4, 0.42]),
        b(-0.12, 0.09, -0.05, 0.1, 0.14, 0.03, [0.55, 0.32, 0.18]),
        b(0.08, 0.06, -0.02, 0.16, 0.16, 0.05, [0.3, 0.42, 0.4]));
  });
  m.hidden = !!tailDone(key);
  L.use(
    0,
    0.2,
    0.34,
    () => (tailDone(key) ? "" : d.cells ? "Take the cells" : "Take the parts"),
    () => (tailDone(key, true), (m.hidden = true), tailGet(d.cells ? { cells: n } : { parts: n })),
  );
}
// something found: it is yours once you are home with it
function tailGet(d, quiet) {
  const G = (TAIL.run.got ||= { parts: 0, cells: 0, things: [] });
  if (d.parts) G.parts += d.parts;
  if (d.cells) G.cells += d.cells;
  if (d.thing) (gearGive(d.thing, 1, { quiet: true }), G.things.push(d.thing));
  sfx("pickup", null, 0.8);
  if (!quiet)
    hudTell(
      d.thing
        ? THINGS[d.thing].name + ". " + (THINGS[d.thing].say || "")
        : d.parts
          ? `${d.parts} parts. ${G.parts} in the bag.`
          : `${d.cells === 1 ? "One cell" : d.cells + " cells"} in the bag.`,
      3.2,
    );
  tailEmit("got", d);
}

// ---------- the air, on your wrist: a glass tube along the edge of the slab, ten marks of light in it, each a tenth of the tank ----------
const TAIL_TUBE = [];
// what the tank holds: half as much again with the second bottle
function tailTank() {
  if (!TAIL.air) return;
  TAIL.air.most = Math.round(TAIL_AIR.most * (tailHas("tank") ? 1.5 : 1));
  tailAirFull();
}
{
  const build = wristBuild;
  wristBuild = room => {
    const list = build(room), W = WRIST, arm = HANDS.arms[-1]; // prettier-ignore
    TAIL_TUBE.length = 0;
    if (!list.length) return list;
    const add = name => { const m = new Mover("wrist:" + name, room, [0, 0, 0]); Object.assign(m, { eye: true, hidden: true, mat: matMove(0, -9, 0), frame: arm.frames.fore, wear: "" }); arm.list.push(m); list === W.list || list.push(m); TAIL_TUBE.push(m); return m; }; // prettier-ignore
    const x0 = W.at - W.w / 2, z = W.h / 2 + 0.012, t = W.top, o = { solid: false, wear: 0.9 }, tube = add("tube"); // prettier-ignore
    // (its own strap: in the other looks there is no slab under it)
    for (const u of [x0 + 0.006, x0 + W.w - 0.018])
      (tube.box(u, 0.046, -0.046, u + 0.012, 0.05, z + 0.004, [0.2, 0.15, 0.11], { solid: false, kind: "cloth" }),
        tube.box(u, -0.03, z - 0.002, u + 0.012, 0.05, z + 0.003, [0.2, 0.15, 0.11], { solid: false, kind: "cloth" }));
    tube.box(x0 + 0.004, t - 0.016, z, x0 + W.w - 0.004, t - 0.003, z + 0.013, [0.06, 0.07, 0.08], { ...o, wear: 0 });
    for (const x of [x0 + 0.001, W.at - 0.002, x0 + W.w - 0.007])
      tube.box(x, t - 0.018, z - 0.001, x + 0.005, t, z + 0.0145, [0.55, 0.42, 0.24], o);
    tube.air = -1;
    for (let i = 0; i < 10; i++) {
      const m = add("air" + i), x = x0 + 0.0085 + i * 0.0077; // prettier-ignore
      m.box(x, t - 0.0035, z + 0.0025, x + 0.0058, t - 0.0018, z + 0.0105, i < 2 ? [1, 0.22, 0.08] : [0.25, 0.95, 0.78], {
        solid: false,
        glow: 0.7,
      });
      m.air = i;
    }
    return list;
  };
  const place = wristPlace;
  wristPlace = cam => {
    place(cam);
    const A = TAIL.air, on = !!PLACE.tailW && !WRIST.k; // prettier-ignore
    if (!A) return;
    A.shown = on && !A.low && !A.use; // (as long as it runs down there is a bar in the corner too: a hand on a gun turns your wrist away)
    // (it fills from the elbow; the last one blinks while the tank runs, all of them when it is nearly gone)
    const n = (A.left / A.most) * 10, blink = Math.sin(TAILR.t * (A.low ? 9 : 4)) > -0.2; // prettier-ignore
    for (const m of TAIL_TUBE) { m.hidden = !on; m.wear = on && (m.air < 0 || (m.air < n && (A.low ? blink : m.air + 1 < n || !A.use || blink))) ? "" : "off"; } // prettier-ignore
  };
}

// ---------- rigs: a dead salvager's kit, one of two or three. Each is something new to do ----------
function tailKitBuild(L, put) {
  const key = "kit:" + put.id, taken = () => tailDone(key), d = put.data; // prettier-ignore
  L.dead(put.id, -0.42, 0.22, d.pose, Math.PI / 2, d.look);
  L.box(-0.02, 0, 0.32, 0.72, 0.05, 0.78, [0.3, 0.2, 0.12], { kind: "cloth", solid: false }); // his roll of tools, opened
  L.box(-0.05, 0, 0.3, 0.0, 0.08, 0.8, [0.36, 0.25, 0.15], { kind: "cloth", solid: false });
  L.handlamp(0.62, 0, 0.18, { power: 1.1, reach: 2.6 });
  d.rigs.forEach((id, i) => {
    const R = TAIL.rigs[id], n = d.rigs.length, x = 0.34 + (i - (n - 1) / 2) * 0.24; // prettier-ignore
    const m = L.mover("rig:" + id, x, 0.05, 0.55, b => R.make(b));
    m.hidden = !!taken();
    L.use(x, 0.12, 0.55, () => (taken() ? "" : "Take the " + R.name.toLowerCase()), () => {
      tailDone(key, id);
      for (const q of PLACE.movers) if (q.name === "tail:rig:" + id) q.hidden = true;
      tailRigTake(id);
      worldAfter(0.8, () => { for (const q of PLACE.movers) if (d.rigs.some(k => q.name === "tail:rig:" + k)) q.hidden = true; }); // prettier-ignore
    }, { near: 2, say2: () => (taken() ? "" : "What is it?"), go2: () => hudTell(R.name + ". " + R.say + (n > 1 ? " You can carry one of these." : ""), 5) }); // prettier-ignore
  });
}
// the key each of yours is under: the first X, the second Z
const TAIL_RIGKEYS = ["KeyX", "KeyZ"];
function tailRigTake(id) {
  const run = TAIL.run, R = TAIL.rigs[id]; // prettier-ignore
  run.rigs ||= [];
  if (run.rigs.includes(id)) return;
  // (two at most: the one you kept at home stays, the last one found goes)
  if (run.rigs.length >= 2) { const old = run.rigs.pop(); TAIL.rigs[old].off && TAIL.rigs[old].off(); } // prettier-ignore
  run.rigs.push(id);
  (run.charge ||= {})[id] = R.uses ?? -1;
  sfx("pickup", null, 0.9);
  if (R.on) R.on();
  const i = run.rigs.indexOf(id);
  hudTell(`${R.name}. ${R.say}${R.go ? ` ${tailKeyName(i)} to use it.` : ""}`, 7);
  tailRigButtons();
}
const tailKeyName = i =>
  PLAYWITH.now === "touch"
    ? "Its button"
    : PLAYWITH.now === "pad"
      ? ["D-pad left", "D-pad right"][i]
      : ["X", "Z"][i];
const tailRigHas = id => !!(TAIL.run && (TAIL.run.rigs || []).includes(id));
function tailRigsOn() {
  const run = TAIL.run;
  if (!run) return;
  run.charge ||= {};
  for (const id of run.rigs || [])
    if (TAIL.rigs[id]) ((run.charge[id] ??= TAIL.rigs[id].uses ?? -1), TAIL.rigs[id].on && TAIL.rigs[id].on());
  tailRigButtons();
}
function tailRigsOff() {
  for (const id of (TAIL.run && TAIL.run.rigs) || []) if (TAIL.rigs[id] && TAIL.rigs[id].off) callSafe("rig", TAIL.rigs[id].off);
  tailRigButtons(true);
}
// use the nth of yours
function tailRigUse(i) {
  const run = TAIL.run, id = run && (run.rigs || [])[i], R = TAIL.rigs[id]; // prettier-ignore
  if (!R || !R.go || !PLAYING || FIGHT.down || TALK.on || TAILR.stage !== "out" || BODY.pose) return false;
  if (run.charge[id] === 0) return (sfx("noBreath", null, 0.6), hudTell(R.empty || "It is spent."), true);
  const did = R.go();
  if (did === false) sfx("noBreath", null, 0.5);
  else if (run.charge[id] > 0) (run.charge[id]--, tailRigButtons());
  return true;
}
function tailRigsTick(dt) {
  for (const id of (TAIL.run && TAIL.run.rigs) || []) { const R = TAIL.rigs[id]; if (R && R.tick) callSafe("rig:" + id, R.tick, dt); } // prettier-ignore
}
addEventListener("keydown", e => {
  if (e.repeat || !PLAYING || HUD.menu || e.ctrlKey || e.metaKey) return;
  const i = TAIL_RIGKEYS.indexOf(e.code);
  if (i >= 0) tailRigUse(i);
});
// what you have on you, small, in the corner; on a phone these are buttons
function tailRigButtons(off) {
  let e = document.getElementById("tailrigs");
  if (!e) {
    e = document.createElement("div");
    e.id = "tailrigs";
    e.style.cssText =
      "position:absolute;right:max(18px,env(safe-area-inset-right));bottom:calc(3.2vmin + 20px);display:flex;flex-direction:column;gap:6px;align-items:flex-end;pointer-events:none;font-size:calc(13px*var(--size,1));z-index:3";
    (document.getElementById("hud") || document.body).appendChild(e);
    e.addEventListener("click", q => { const b = q.target.closest("button"); if (b) tailRigUse(+b.dataset.i); }); // prettier-ignore
  }
  const run = TAIL.run, L = off || !run ? [] : run.rigs || []; // prettier-ignore
  e.innerHTML = L.map((id, i) => { const R = TAIL.rigs[id], n = run.charge && run.charge[id]; return R ? `<button data-i="${i}" style="all:unset;pointer-events:auto;color:#e8b878;background:rgba(18,14,18,.55);padding:5px 9px;border-left:2px solid #b5743a">${R.go && PLAYWITH.now === "keys" ? `<b style="color:#fff0d8;margin-right:7px">${["X", "Z"][i]}</b>` : ""}${R.name}${n >= 0 ? ` <span style="opacity:.7">${n}</span>` : ""}</button>` : ""; }).join(""); // prettier-ignore
  e.hidden = !L.length;
}

// ---------- coming home, or being wound in ----------
// you shut the lock behind you: what you came for is counted while she takes you in
function tailGoing() {
  TAILR.from = TAIL.run;
  if (TAIL.run && TAIL.air) TAIL.run.air = TAIL.air.left / TAIL.air.most;
  tailRigsOff();
}
// aboard: the bag is emptied, the tale told as far as it is told, and the hull is let go
function tailHome(fell) {
  const K = tailKept(), run = TAIL.run, G = (run && run.got) || { parts: 0, cells: 0, things: [] }; // prettier-ignore
  if (!run) return void (TAILR.stage = "home");
  const T = tailTelling(run);
  if (T && !run.end && T.D.leave && Object.keys(run.know || {}).length) T.D.leave(T, fell); // (some tales end by your going)
  tailKnotKeep(run);
  tailLeaveOpen();
  quotaHome(run, fell); // (under the ring Hadek weighs it first: 80)
  const C = TAIL.company[run.company];
  if (C && C.home) callSafe("company", () => C.home(run, fell));
  const sum = {
    ship: run.ship,
    hull: run.hull,
    tale: run.tale,
    end: run.end || "",
    fell: fell || "",
    parts: 0,
    cells: 0,
    cut: !!(run.done || {}).cut,
    rigs: [...(run.rigs || [])],
    left: !run.end && !!K.tales[run.tale],
    did: tailPastSum(run),
    air: run.air ?? 1,
    killed: Object.keys(run.done || {}).filter(k => k.startsWith("foe:")).length,
    company: run.company,
  };
  const all = (K.deeds ||= { killed: 0, kits: 0, forced: 0 }); // (over all runs)
  ((all.killed += sum.killed), (all.kits += sum.did.kit ? 1 : 0), (all.forced += sum.did.forced));
  K.log = ((K.log || "") + (fell ? "f" : "h")).slice(-120);
  K.runs++;
  if (fell) {
    // what you had found drifts off with her
    K.falls++;
    for (const id of G.things) if (gearHas(id)) gearTake(id, 1);
    if (tailHas("line")) ((sum.parts = Math.floor(G.parts / 2)), (K.parts += sum.parts));
  } else {
    sum.parts = G.parts;
    sum.cells = G.cells;
    K.parts += G.parts;
    if (G.cells) ((QUEST.cells = (QUEST.cells || 0) + G.cells), (QUEST.showCells = 4));
    // a thing with a story goes on the shelf
    for (const r of [...gearData().have])
      if (THINGS[r.id] && THINGS[r.id].kind === "find" && !["pump", "oldpump"].includes(r.id) && gearTake(r.id, 1))
        tailBring(r.id);
  }
  sum.can = fell ? [] : sum.rigs.filter(id => !(K.kept || []).includes(id)); // (which may be kept for good)
  if (!fell) callSafe("past", tailPastKeep, run);
  K.last = sum;
  TAIL.run = null;
  TAILT.of = null;
  TAILT.T = null;
  TAILR.stage = "home";
  TAILR.talked = 0;
  hudLine("");
  tailRigButtons(true);
  tailDeliver();
  tailTugOpen();
  tailSaveNow();
}
// down, or out of air: the line goes tight. why: "fight" | "air" | anything of yours
function tailFell(why) {
  if (TAILR.haul) return;
  TAILR.haul = 0.001;
  if (!TAIL.run) return void (TAILR.haul = 0);
  sfx("adhook", null, 0.9);
  tailHush();
  tailRigsOff();
  tailEmit("fell", { why });
  // (the place changes while your eyes are shut)
  const veil = tailVeil(1);
  setTimeout(
    () => {
      try {
        if (TALK.on) ((TALK.done = null), talkShut());
        Object.assign(FIGHT, { down: 0, hp: FIGHT.max });
        placeStart("tug");
        const [x, z] = TAIL_TUG.bunk.stand;
        bodyPlace(x, z, Math.PI / 2);
        BODY.pitch = -0.1;
        if (typeof tailAirFull === "function") tailAirFull();
        tailHome(why || "fight");
        TAILR.haul = 0;
        sfx("liftStop", null, 0.8);
        const K = tailKept();
        worldAfter(2.2, () =>
          tailBettSay(
            [
              why === "air"
                ? "Breathe. That's it. You stopped answering, so I wound you in."
                : "There you are. I felt you go heavy on the line.",
              "What you had on you is still in there. The line only holds one of you.",
              "Again. My arms are older than this winch.",
            ][Math.min(2, K.falls > 3 ? 2 : (K.falls - 1) % 2)],
          ),
        );
      } finally {
        TAILR.haul = 0;
        veil.style.opacity = 0;
      }
    },
    PLAYTEST.now ? 0 : 900,
  );
}
function tailVeil(k) {
  let e = document.getElementById("tailveil");
  if (!e) { e = document.createElement("div"); e.id = "tailveil"; e.style.cssText = "position:fixed;inset:0;background:#07070c;opacity:0;pointer-events:none;transition:opacity .8s;z-index:2"; document.body.appendChild(e); } // prettier-ignore
  void e.offsetWidth;
  e.style.opacity = k;
  return e;
}

// ---------- what comes of it: rows of `after` in each tale, some runs later ----------
// all rows that are so now: [{ tale, row, e }]
function tailAfter(runs = tailKept().runs) {
  const out = [];
  for (const [id, e] of Object.entries(tailKept().tales)) {
    const T = TAIL.tales[id];
    if (!T || !e.end) continue;
    const n = runs - e.run - 1; // (0: you come home from it now)
    for (const row of T.after || [])
      if (n >= (row.runs || 0) && (row.until === undefined || n < row.until) && (!row.when || row.when(e)))
        out.push({ tale: id, row, e, key: id + "." + row.id });
  }
  for (const q of tailKnotAfter()) if (runs - q.e.run - 1 >= q.row.runs && (q.row.until === undefined || runs - q.e.run - 1 < q.row.until)) out.push(q); // prettier-ignore
  return out;
}
const tailVal = (v, e) => (typeof v === "function" ? v(e) : v);
// once for each: gifts, facts, letters
function tailDeliver() {
  const K = tailKept();
  for (const { row, e, key } of tailAfter()) {
    e.had ||= {};
    if (e.had[row.id]) continue;
    e.had[row.id] = true;
    if (row.fact) factSet(...row.fact);
    if (row.gift)
      (row.gift.parts && (K.parts = Math.max(0, K.parts + row.gift.parts)),
        row.gift.cells && ((QUEST.cells = (QUEST.cells || 0) + row.gift.cells), (QUEST.showCells = 4)),
        row.gift.thing && gearGive(row.gift.thing, 1, { quiet: true }));
    if (row.letter)
      (K.post ||= []).push({ key, from: tailVal(row.letter[0], e), lines: tailVal(row.letter[1], e), gift: row.gift || null });
    if (row.bett) (K.words ||= []).push(...[].concat(tailVal(row.bett, e)));
    if (row.radio) (K.air ||= []).push(tailVal(row.radio, e));
  }
}
// who lives on the tug now: at most two, the last to come first
function tailGuests() {
  const out = [];
  for (const { row, e, key } of tailAfter(tailRuns()).reverse())
    if (row.guest) for (const g of [].concat(row.guest)) { const who = tailVal(g.who, e); if (out.length < 2 && !out.some(q => q.who === who)) out.push({ ...g, who, lines: tailVal(g.lines, e), key, e }); } // prettier-ignore
  return out;
}

// ---------- the tug: Bett, who lives there, the post, the bench ----------
addLife("tug", () => {
  const G = TAIL_TUG, folk = tailGuests(), at = G.chart.at; // prettier-ignore
  tailKept().guests = [folk[0] ? folk[0].key : null, folk[1] ? folk[1].key : null];
  return {
    people: [
      { id: "bett", ...FOLK.bett, look: { ...FOLK.bett.look, ...(quotaBettRing() && { scarf: undefined }) }, ring: quotaBettRing() && { no: 2 }, x: at[0], z: at[2] - 1.0, yaw: Math.PI / 2 },
      ...(quotaOn() ? [quotaHadekRow()] : []),
      ...folk.map((g, i) => ({ id: "guest" + i, ...FOLK[g.who], look: { ...FOLK[g.who].look }, name: g.name || FOLK[g.who].name, lines: g.lines, x: G.guests[i].stand[0], z: G.guests[i].stand[1], yaw: G.guests[i].stand[2] })),
    ],
    items: [], furniture: [], scenes: {},
  }; // prettier-ignore
});
// Bett goes between the table and the helm
const BETT_AT = {
  table: [[-7.2, -1.0]],
  helm: [
    [-8.7, -1.05],
    [-10.6, -0.6],
    [-11.6, 0],
    [-12.55, 0],
  ],
};
function tailBettTo(where) {
  const p = tailWho("bett");
  if (!p || TAILR.bettAt === where) return;
  TAILR.bettAt = where;
  delete SCENES.actors.bett;
  personWalk(
    p,
    where === "helm" ? BETT_AT.helm : [...BETT_AT.helm.slice(0, -1).reverse(), ...BETT_AT.table],
    0.9,
    where === "helm" ? Math.PI : Math.PI / 2,
  );
}
const tailBettSay = (words, secs) => { const p = tailWho("bett"); if (p) say(p, words, secs); }; // prettier-ignore
// the tug has just been opened, or you have just come home
function tailTugOpen() {
  if (PLACE.id !== "tug") return;
  TAILR.place = PLACE;
  TAILR.bettAt = "table";
  tailLockDoors(PLACE, "tug");
  tailCards();
  tailPostShow();
  tailPagesShow();
  tailMarksShow();
  const p = tailWho("bett");
  if (p && !PLACE.uses.some(u => u.who === "bett")) {
    const face = [0, 0, 0];
    PLACE.uses.push({
      who: "bett",
      near: 2.4,
      at: () => vset(face, p.neck.p[0], p.neck.p[1] + 0.08, p.neck.p[2]),
      say: () => (TALK.on || quotaWeighs() ? "" : TAILR.stage === "sail" && TAILR.t < 5 ? "" : "Talk to Bett"),
      go: () => tailBettTalk(),
    });
  }
  Object.assign(TAIL_TUG, {
    benchSay: () => (tailBenchCan().length ? "Work at the bench" : ""), benchGo: tailBench,
    bunkSay: () => (TAILR.stage === "home" ? "Sleep a while" : ""), bunkGo: tailSleep,
    helmSay: () => "", chartSay: () => "",
  }); // prettier-ignore
  if (fact("break.end") && !tailKept().after) worldAfter(1.6, () => PLACE.id === "tug" && !TALK.on && !tailKept().after && tailBettTalk());
  else if (!tailKept().began) worldAfter(1.4, () => PLACE.id === "tug" && !TALK.on && !tailKept().began && tailBettTalk());
}
function tailTugTick(dt, kit) {
  TAILR.kit = kit;
  if (TAILR.place !== PLACE) {
    if (!QUEST.on && !TAILR.apart) ((TAILR.apart = true), TAIL.run || (tailLoadApart(), tailRunBack()));
    if (TAIL.run && TAILR.stage === "out" && !TAILR.over) TAILR.stage = "there";
    tailTugOpen();
  }
  TAILR.t += dt;
  if (TAILT.plays.length) tailPlaysTick(dt);
  if (TAILR.stage === "sail") {
    if (TAILR.t > 1.5) tailBettTo("helm");
    if (TAILR.t > 2 && !WORLD.next && !TAILR.asked) ((TAILR.asked = true), callSafe("go", () => tailNear(TAIL.run, 0)));
    const k = clamp(TAILR.t / TAIL_SECS.sail, 0, 1);
    if (typeof tailNearer === "function") callSafe("nearer", tailNearer, k);
    if (TAILR.t > TAIL_SECS.sail) {
      TAILR.stage = "there";
      TAILR.asked = false;
      (sfx("liftStop", null, 1), sfx("adhook", null, 0.7));
      hudLine("The lock is open");
      const c = TAIL.tales[TAIL.run.tale];
      tailBettSay(
        TAIL.run.tale === "quiet" && !TAIL.run.back
          ? "There she is. A coolant pump, about so big. And be home before your air is."
          : TAIL.run.back
            ? "There she is. She's not where we left her. She's not how we left her, either."
            : c
              ? "That's her. I've got the line on you. Go and look."
              : [
                  "Fast alongside. In you go.",
                  "There. She's cold, that one. Mind your fingers.",
                  "She's yours. Shout if you can't shout.",
                ][tailKept().runs % 3],
      );
      tailSaveNow();
    }
  } else if (TAILR.stage === "home") (tailBettTo("table"), callSafe("ahead", tailChartAhead, dt));
}
// put away the night: only so that time passes for those who live here
function tailSleep() {
  hudTell(
    [
      "You sleep. Somebody turns the stove down, and up again.",
      "You sleep. The hull ticks as it cools.",
      "You sleep, and dream about a door.",
    ][tailKept().runs % 3],
    4,
  );
  FIGHT.hp = FIGHT.max;
  tailVeil(0.9);
  setTimeout(() => (tailVeil(0), callSafe("save", tailSaveNow)), 1300);
}
// ---- the bench: keep a rig for good, or change which of yours you wear ----
const TAIL_KEEP = 12; // parts
const tailBenchCan = () => (TAILR.stage !== "home" ? [] : [...((tailKept().last || {}).can || []), ...(tailKept().kept || [])]);
function tailBench() {
  const K = tailKept(), can = (K.last || {}).can || [], own = K.kept || []; // prettier-ignore
  const opts = [
    ...can.map(id => [`Make the ${TAIL.rigs[id].name.toLowerCase()} fast to the suit. ${TAIL_KEEP} parts.`, "ok", () => { if (K.parts < TAIL_KEEP) return (TAILR.no = true); K.parts -= TAIL_KEEP; K.last.can = can.filter(q => q !== id); (K.kept ||= []).push(id); sfx("adtear", null, 0.6); tailSaveNow(); }]), // prettier-ignore
    ...own
      .slice(0, -1)
      .map(id => [
        `Take the ${TAIL.rigs[id].name.toLowerCase()} with me next time.`,
        "worn",
        () => ((K.kept = [...own.filter(q => q !== id), id]), tailSaveNow()),
      ]),
    ["Leave it.", null],
  ];
  TAILR.no = false;
  talkOpen({ name: "The bench", at: [...TAIL_TUG.bench.at], voice: "none", id: "bench" }, { start: "a", nodes: {
    a: { say: [`${K.parts} parts in the bin.${own.length ? ` On the suit: ${TAIL.rigs[own[own.length - 1]].name.toLowerCase()}.` : ""}`], opts },
    ok: { get say() { return [TAILR.no ? "Not enough parts for that." : "It sits. From now on it goes where you go."]; }, next: null },
    worn: { say: ["Changed over."], next: null },
  } }); // prettier-ignore
}
// ---- the post: letters lie at the end of the table they eat at ----
function tailPostShow() {
  const K = tailKept(), at = TAIL_TUG.post || [TAIL_TUG.chart.at[0] + 0.78, TAIL_TUG.chart.slots[0][1] + 0.002, 0.42]; // prettier-ignore
  if (!TAILR.post || TAILR.post.place !== PLACE) {
    const m = new Mover("post", PLACE.rooms.find(r => r.name === "cabin") || PLACE.rooms[0], at);
    m.box(-0.09, 0, -0.06, 0.09, 0.008, 0.06, [0.7, 0.64, 0.5], { ...TAIL_SOFT, turn: [0, 0.3, 0] });
    m.box(-0.02, 0.008, -0.018, 0.02, 0.013, 0.02, [0.55, 0.16, 0.1], { ...TAIL_SOFT, turn: [0, 0.3, 0] });
    PLACE.movers.push(m);
    PLACE.uses.push({
      at: [at[0], at[1] + 0.03, at[2]],
      near: 2.2,
      say: () => (m.hidden || TALK.on ? "" : "Open the letter"),
      go: tailPostRead,
    });
    TAILR.post = { m, place: PLACE };
  }
  TAILR.post.m.hidden = !(K.post || []).length;
}
function tailPostRead() {
  const K = tailKept(), q = (K.post || []).shift(); // prettier-ignore
  if (!q) return;
  sfx("cloth", null, 0.6);
  const g = q.gift;
  talkOpen({ name: q.from, at: [...USE_CAM.eye], voice: "none", id: "letter" }, { start: "a", nodes: { a: { say: [...q.lines, ...(g ? [g.parts ? `(${g.parts} parts, in a sack.)` : g.cells ? `(${g.cells} cells, wrapped in paper.)` : `(And something wrapped in cloth: ${THINGS[g.thing].name.toLowerCase()}.)`] : [])], opts: [["Put it away.", null]] } } }, () => (tailPostShow(), tailSaveNow())); // prettier-ignore
}

// ---------- the Count: one page for each finished tale, pinned over the table. Plain figures; what they add up to, nobody aboard can say ----------
// (the words, what is moved each day, the figure at the top of the sheet)
const TAIL_PAGES = {
  quiet: ["Marro Tan. 6 mouths. 38 a day. Then a line, and 0. In another hand, next to it: 38, moved.", 38],
  sixhundred: [
    "Dray. 12 mouths. 41 a day. They made 60 themselves, by hand. That was not written down as theirs. 41, moved. 60, moved.",
    101,
  ],
  sleep: ["Low Voice. 40 mouths. 52 a day. Struck on the same day as the others. 52, moved.", 52],
  ration: ["Oma Reth. 90 mouths, it says, and somebody has put a small mark next to the 90. They knew. 77, moved.", 77],
  prisoner: [
    "Straight Edge. 12 of the lane's own, and 14 who are not counted. 33 a day. 33, moved. So they struck their own as well.",
    33,
  ],
  lampnine: ["Lamp Nine. No mouths. A market has no mouths. 120 a day, for lamps. 120, moved.", 120],
  longbreath: [
    "Long Breath. 31 mouths. 29 a day. Struck, and moved. Under it, a year later, in the other hand: 31? And the question mark has been gone over twice.",
    29,
  ],
  evenhand: ["Evenhand. 2 mouths. 3 a day. The smallest there is. 3, moved. Somebody went out there with a saw, for three.", 3],
  hindmost: [
    "Hindmost. 9 mouths. 22 a day. 22, moved. On the back is a list of tugs that work the Tail. The Marrow is the third one down.",
    22,
  ],
  again: [
    "A ship without a name: they left the line open for it. 14 a day, or 19, a thumb has been on it. Moved. And then, in pencil: look again.",
    14,
  ],
  ninth: ["Old Measure. 140 mouths at the hatch. 47 a day, for pumps. 47, moved. Next to it is the number of cups that were given out, and it's one in nine too low. Somebody has seen that, and put a tick.", 47],
  bottom: ["Deep Enough. 160 mouths. 64 a day, to turn the water over. 64, moved. The water was written down as well, to the last bucket, under \"left behind\".", 64], // prettier-ignore
};
function tailPagesShow() {
  const K = tailKept(), room = PLACE.rooms.find(r => r.name === "cabin") || PLACE.rooms[0], ids = Object.keys(TAIL_PAGES); // prettier-ignore
  if (TAILR.pinned !== PLACE) {
    TAILR.pinned = PLACE;
    TAILR.sheets = [];
    // (over the basin, where the light of the table falls)
    const W = TAIL_TUG.pages || ids.map((_, i) => [-7.86 + (i % 6) * 0.3, 1.94 - Math.floor(i / 6) * 0.4, -2.44]);
    ids.forEach((id, i) => {
      const m = new Mover("page" + i, room, W[i]), c = [0.68, 0.62, 0.48]; // prettier-ignore
      m.box(
        -0.13,
        -0.18,
        0.0,
        0.13,
        0.18,
        0.006,
        c.map(v => v * (0.86 + 0.06 * (i % 3))),
        { ...TAIL_SOFT, turn: [0, 0, (hash(i * 3) - 0.5) * 0.1] },
      );
      digits(
        (a, b, d, e, f, g, q, o) => m.box(a, b, d, e, f, g, q, o),
        TAIL_PAGES[id][1],
        0,
        0.04,
        0.008,
        0.07,
        [0.24, 0.17, 0.12],
        1,
      );
      for (let k = 0; k < 4; k++)
        m.box(-0.1, -0.03 - k * 0.032, 0.007, -0.02 + 0.1 * hash(k + i), -0.025 - k * 0.032, 0.009, [0.4, 0.33, 0.26], TAIL_SOFT);
      m.box(-0.012, 0.15, 0.006, 0.012, 0.174, 0.02, [0.7, 0.2, 0.14], TAIL_SOFT);
      PLACE.movers.push(m);
      TAILR.sheets.push(m);
    });
    const [x, y, z] = W[2];
    PLACE.uses.push({ at: [x, y - 0.2, z + 0.05], near: 2.2, say: () => (tailKept().pages.length && !TALK.on ? (tailKept().pages.length > 1 ? "Read the pages" : "Read the page") : ""), go: () => {
      const L = tailKept().pages.filter(id => TAIL_PAGES[id]);
      talkOpen({ name: "The Count", at: [x, y, z], voice: "none", id: "count" }, { start: "a", nodes: { a: { say: [...L.slice().reverse().map(id => TAIL_PAGES[id][0]), L.length < 2 ? "All of it in one neat hand, but for one word." : `Added up: ${L.reduce((n, id) => n + TAIL_PAGES[id][1], 0)} a day, moved. It doesn't say where to.`], opts: [["Leave them hanging.", null]] } } });
    } }); // prettier-ignore
  }
  TAILR.sheets.forEach((m, i) => (m.hidden = !K.pages.includes(ids[i])));
}

// ---------- Bett ----------
// what the parts are good for: things of the tug, each of them something you can do that you couldn't
const TAIL_MARROW = {
  dish: {
    name: "the dish",
    cost: 14,
    ask: "Mend the dish.",
    say: "Then I can tell you who's aboard before you put your foot in. The chart will say.",
  },
  tank: {
    name: "a second bottle",
    cost: 18,
    ask: "Hang a second bottle on the suit.",
    say: "Half as long again out there. Don't use it to be brave.",
  },
  line: {
    name: "the long line",
    cost: 16,
    ask: "Splice the line.",
    say: "If I have to wind you in, half of what's in your bag comes too.",
  },
  roll: {
    name: "a place on the belt",
    cost: 22,
    ask: "Sew another loop on the belt.",
    say: "Then you start with a bandage and a spark on it, each time. I'll see to that.",
  },
};
// how you got here: it depends on what you did when you were adrift, and after it
function tailFirstTalk() {
  if (quotaRinged()) return quotaFirstTalk(); // (you both wear a ring: 80)
  const big = fact("big.man"), choice = fact("fall.choice") || fact("adrift.next"), after = choice === "after", died = big === "dead", with_ = big === "with", stays = big === "stays", box = fact("big.package") === "you"; // prettier-ignore
  const none = !big && !choice && !fact("fall.taken");
  const him = died ? ["There was a man.", "hedied"] : with_ ? ["There was a man with me.", "hewent"] : stays ? ["There was a man. He stayed behind.", "hestayed"] : fact("fall.taken") ? ["They took somebody off my ship.", "hetaken"] : ["Was there anybody else?", "alone"]; // prettier-ignore
  const ask = [["Who are you?", "who"], ["Where is this?", "where"], ["Is that my ship?", "ship"], ...(none ? [] : [him]), ...(box ? [["Where is the case?", "case"]] : []), ["What do I owe you?", "owe"]]; // prettier-ignore
  return { start: "a", nodes: {
    a: { say: ["Huh. First scrap that ever talked back.", "Lie still. No? No. They never do."], opts: ask },
    who: { say: ["Bett. This is the Marrow. I pull dead ships apart, and I put the bits in live ones.", "Yours was on the list for Tuesday."], opts: ask },
    where: { say: ["Behind. Everything that dies keeps going as fast as the rest of us, so it all just comes along. The Scrap Tail.", "Thousands of them. It's quiet. You'll like it or you won't."], opts: ask },
    ship: { say: [after ? "What's left of her. You went after somebody very big with something very small." : "What's left of her. You nearly had her home, too. You patched that drive with your own hands, I saw.", "She's tied on outside. She wants parts. So do I."], opts: ask },
    hedied: { say: ["I found him. I've put him with the others. There's a place for it.", "I didn't look in his pockets. Well. I looked. There was a comb."], opts: ask },
    hewent: { say: ["He woke before you. He sat there a whole day, looking at you, and then he asked me to take him to a relay.", "He left a cell on your blanket. He said you'd be angry, and that it was all right."], run: () => { if (!tailKept().comb) ((tailKept().comb = true), (QUEST.cells = (QUEST.cells || 0) + 1), (QUEST.showCells = 4)); }, opts: ask }, // prettier-ignore
    hetaken: { say: ["Then they've still got him, and you've got a sore head. In that order you can do something about one of them.", "Nobody goes after a ship like that in a ship like yours. Get parts. Then get stupid."], opts: ask },
    hestayed: { say: ["By himself? On purpose?", "Then he had a reason, and you've got a sore head. Reasons keep. Eat something."], opts: ask },
    case: { say: ["Under your bunk. It hums. I put a blanket on it.", "I don't ask what's in things. That's how I got old."], opts: ask },
    alone: { say: ["Only you. I looked twice. You learn to look twice."], opts: ask },
    owe: { say: ["You've two good arms, and I've one good shoulder. Go in, bring out what's worth having. I hold the line.", "Three hulls on the table. The dish found them. Pick one.", "The hauler, if you ask me. The Marro Tan. She has a coolant pump, and mine is eating itself."], run: () => { tailKept().began = true; factSet("tail.began"); tailSaveNow(); }, opts: [["And if I fall over in there?", "fall"], ["I'll look at the table.", null]] }, // prettier-ignore
    fall: { say: ["Then I wind you in. You come home, your bag doesn't.", "Watch the air. And when you don't know a sound, stand still until you do."], next: null },
  } }; // prettier-ignore
}
// the first thing out of their mouth when you come home
function tailGreeting() {
  const K = tailKept(), L = K.last || {}; // prettier-ignore
  if (L.fell)
    return [
      "Sit. Drink. In that order.",
      L.left
        ? `The ${L.ship} has drifted off. She'll come round again. They do, when you've left something open.`
        : `The ${L.ship} is gone. There are others. There are always others.`,
    ];
  if (L.end)
    return [
      ["So that was the " + L.ship + ". Take your boots off."],
      ["You've got that look. Kettle's on."],
      ["Done, then? You're quiet. That's all right, so am I."],
    ][K.runs % 3];
  if (L.left) return [`You left something open in the ${L.ship}. She'll come round again. She won't have waited, mind.`];
  if (L.parts > 8) return ["Look at that bag. You'll ruin your back, and I'll have to be nice to you."];
  if (!L.parts && K.runs) return ["Nothing? That's all right. Some days it's only a walk."];
  return ["Still in one piece. Good. Tea."];
}
// a pool of small talk; none comes back until all have been said
const TAIL_SMALL = [
  ["My mother flew this tug. She's buried in the wall behind the stove. It's the warm wall."],
  ["Forty years I've done this. You know what most people leave on the table? The salt. They take the bread."],
  ["I was married once. It was fine. He liked to be where people were."],
  ["If you find spoons, bring spoons. I don't know where they go."],
  ["You walk heavier when you're coming than when you're going. I hear it through the line."],
  ["Never trust a clean ship. Somebody cleaned it."],
  ["The stove was a pressure hatch. The kettle was a helmet. I was a dancer. Ha. No."],
  ["When I can't sleep I count hulls. It doesn't help, but you get a good count."],
  ["A strip crew offered me a price for this boat last year. I said make it a price for me and we'll talk."],
  ["You can tell how a ship went by the beds. Made beds, they knew. I don't like made beds."],
  ["My shoulder says we'll have company. My shoulder has been wrong before. Not often."],
  ["They say the front of the fleet can't see us back here. I think they can. I think they don't turn round."],
]; // prettier-ignore
// from the pages, one careful step every other run. What the power is for, and who had it cut, nobody here can say, and nobody may: that is for later in the story
// [id, pages, cuts, your words, what Bett says, the page it is about]
const TAIL_COUNT_TALK = [
  [
    "cut",
    0,
    1,
    "The feed was cut. Not torn, cut.",
    [
      "Cut? Not torn? Show me with your hands. ... That's a lane yard's tool. Or it was made by somebody who'd worked in one.",
      "I don't know. Don't look at me like that. I don't know.",
    ],
  ],
  [
    "one",
    1,
    0,
    "Look at these pages with me.",
    [
      "That's a page out of somebody's book. A count. So many mouths, so much a day.",
      "I've not seen one before. Pin it up. Paper is worth keeping, it doesn't need air.",
    ],
  ],
  [
    "three",
    3,
    0,
    "Look at these pages with me.",
    [
      "Three of those, and all on one day. That's not bad luck. Bad luck is untidy.",
      "It's power, what's on there. Take it from here, put it there. It says how much. It doesn't say where.",
    ],
  ],
  [
    "hands",
    4,
    0,
    "There are two hands on these.",
    [
      "Let me see. ... Yes. One writes down what there was. That one's neat, that one has a ruler. And then somebody else comes and writes 'moved'.",
      "The ink's a different black. So they didn't sit at the same table. I wonder if they ever met.",
    ],
  ],
  [
    "towed",
    5,
    0,
    "Look at these pages with me.",
    [
      "Sit down a minute. ... I towed some of these.",
      "Years ago. A man paid me twelve cells a hull to pull them back here, out of the lane. Dead already, he said. Nobody aboard, he said.",
      "I never looked. I always look now. You'll have wondered about that.",
    ],
  ],
  [
    "side",
    5,
    3,
    "They were all sawn from the same side.",
    [
      "From below, and from the left. ... You'd have to lie on your back for that. In a suit. For an hour, with a saw.",
      "That's no way to do it, unless you don't want to be seen from the windows. So there was somebody at the windows.",
    ],
  ],
  [
    "day",
    6,
    0,
    "They can't all have been cut in one day.",
    [
      "No. With one saw? You'd get two done, three. And here they've all got the one date.",
      "So there were a lot of saws, or there were a lot of days, and one of them was put down for all of them. I'd like it to be the second. I don't know why.",
    ],
  ],
  [
    "book",
    7,
    0,
    "Did you keep a book, when you towed?",
    [
      "I did. I got it out last night. Eleven hulls. I've put a cross by the ones on this wall. There are two.",
      "So nine of mine haven't got a page. Or they've got one, and we haven't been there yet.",
    ],
  ],
  [
    "tool",
    7,
    5,
    "Who would have a tool like that?",
    [
      "I asked at the low quay, sideways. Every yard in the lane had three. When the yards shut, they went for a cell apiece, off a blanket.",
      "I bought one. It's in the drawer. ... I looked at it for a long time, and it's just a saw.",
    ],
  ],
  [
    "sum",
    8,
    0,
    "What takes that much, in one place?",
    [
      "I've asked that myself. I asked a woman who does pipes. She said: a ward. A market. One big hungry thing that doesn't work yet. Or two hundred people who each take a bit more than their share.",
      "I said, which? She said, from the pipe you can't tell.",
    ],
  ],
  [
    "third",
    9,
    0,
    "The Marrow is on that list.",
    [
      "Third. I saw. Behind the Lark, and ahead of a boat that's been gone for years.",
      "It might only be who to ring when something wants towing. That's what I've been telling myself. I've put a second bolt... no. I took it off again.",
    ],
    "hindmost",
  ],
  [
    "again",
    10,
    0,
    "One of them says: look again.",
    [
      "Then somebody went back. Somebody wrote it all down, and moved it, and couldn't sleep, and went back with a pencil.",
      "It doesn't make it any better. But I'd have a cup of tea with that one, before the others.",
    ],
    "again",
  ],
  ["buckets", 5, 0, "They wrote down the water, too.", ["To the last bucket. \"Left behind.\" Then they knew that there was somebody there to drink it.", "No. ... No, they'd have counted it anyway. I've met people like that. They're very tidy, and they never look up."], "bottom"], // prettier-ignore
];
function tailCountTalk() {
  const K = tailKept(), n = K.pages.length, c = fact("tail.cuts") || 0, heard = (K.heard ||= []); // prettier-ignore
  if (K.told5 && !heard.includes("towed")) heard.push("towed");
  if (K.runs - (K.countAt ?? -9) < 2) return null;
  return TAIL_COUNT_TALK.find(q => !heard.includes(q[0]) && n >= q[1] && c >= q[2] && (!q[5] || K.pages.includes(q[5]))) || null;
}
function tailBettTalk() {
  const K = tailKept(), p = tailWho("bett"); // prettier-ignore
  if (!p || TALK.on) return;
  const open = (tree, done) => (personLook(p, "you"), talkOpen(p, tree, () => (personLook(p, null), done && done())));
  if (fact("break.end") && !K.after) return ((K.after = K.began = true), open(quotaAfterTalk(), tailSaveNow));
  if (!K.began) return open(tailFirstTalk());
  if (typeof quotaBettWants === "function" && quotaBettWants()) return quotaBettAfter();
  if (TAILR.stage === "sail")
    return tailBettSay(
      ["Not now. I'm being careful.", "Ask me when we've stopped.", "Look out of the lock if you want to see her."][
        Math.floor(TAILR.t) % 3
      ],
    );
  const words = K.words || [], cnt = tailCountTalk(), first = !TAILR.talked++; // prettier-ignore
  const pump = gearHas("pump") ? "pump" : gearHas("oldpump") ? "oldpump" : "";
  let small = null;
  const row = first && TAILR.stage === "home" && K.runs && words.length < 2 && !(K.last || {}).told ? tailBettNew() : null; // prettier-ignore
  const news = first ? words.splice(0, words.length) : [];
  const again = [
    ...(pump ? [["Here's your pump.", "pump"]] : []),
    ...(cnt ? [[cnt[3], "count", () => (K.heard.push(cnt[0]), (K.countAt = K.runs))]] : []),
    ...((K.air || []).length ? [["Did the dish hear anything?", "air"]] : []),
    ["What does the Marrow need?", "need"],
    ["Tell me something.", "small"],
    ...(TAILR.stage === "home" ? [["Where can we go?", "go"]] : []),
    ["Later.", null],
  ];
  const buy = Object.entries(TAIL_MARROW)
    .filter(([id]) => !tailHas(id))
    .map(([id, m]) => [`${m.ask} ${m.cost} parts.`, "up_" + id, null, { need: () => K.parts >= m.cost }]);
  const nodes = {
    a: {
      say: [...(first ? tailGreeting() : ["Hm?"]), ...news, ...(row ? row.say : [])],
      opts:
        row && row.asks.length ? row.asks.map(([w, key]) => [w, "said_" + key, () => ((K.said ||= {})[row.id] = key)]) : again,
    },
    b: { say: ["What else?"], opts: again },
    pump: { say: pump === "pump" ? ["Give here. ... That's a good one. That's been looked after.", "There. Hear that? You don't hear anything. That's how it should sound."] : ["That's a sad little pump. ... It'll do. I've been held together by worse."], run: () => { gearTake(pump, 1); const n = pump === "pump" ? 12 : 5; K.parts += n; factSet("tail.pump", pump); tailSaveNow(); }, opts: again }, // prettier-ignore
    count: {
      say: cnt ? cnt[4] : ["Hm."],
      run: () => cnt && cnt[0] === "towed" && ((K.told5 = true), factSet("tail.towed", true)),
      opts:
        cnt && cnt[0] === "towed"
          ? [
              ["You didn't know.", "tow1", () => factSet("tail.bett", "kind")],
              ["You didn't ask.", "tow2", () => factSet("tail.bett", "hard")],
              ["Who was the man?", "tow3"],
            ]
          : again,
    },
    tow1: { say: ["No. That's what I say too, at night."], opts: again },
    tow2: { say: ["No. I didn't.", "Thank you. Nobody's said it to me before."], opts: again },
    tow3: {
      say: ["Clean hands. A coat like everybody's. He counted out the cells twice. I remember that he counted twice."],
      opts: [
        ["You didn't know.", "tow1", () => factSet("tail.bett", "kind")],
        ["You didn't ask.", "tow2", () => factSet("tail.bett", "hard")],
      ],
    },
    air: { say: (K.air || []).slice(0, 3), run: () => (K.air = []), opts: again },
    need: {
      say: [
        buy.length || Object.keys(TAIL_MARROW).some(id => !tailHas(id))
          ? `We've ${K.parts} parts. ` +
            (Object.entries(TAIL_MARROW)
              .filter(([id]) => !tailHas(id))
              .map(([, m]) => `${m.name[0].toUpperCase() + m.name.slice(1)} is ${m.cost}`)
              .join(". ") +
              ".")
          : "Nothing. Look at her. She's never been so well. It makes me nervous.",
      ],
      opts: [...buy, ["Not now.", "b"]],
    },
    small: {
      get say() {
        return (small ||= tailSmall());
      },
      opts: again,
    },
    go: {
      say: [
        tailReachNow()
          ? "Farther than before. I know the way back now, and so do you."
          : "Near ones, for now. I don't take somebody far out until I've seen them come home a few times.",
        "The three on the table. Look at them, listen to them. Then put your finger on one.",
      ],
      opts: again,
    },
  };
  if (row)
    (K.seen.bett.push(row.id),
      (K.last.told = true),
      row.asks.forEach(([, key, say]) => (nodes["said_" + key] = { say, opts: again })));
  for (const id in TAIL_MARROW)
    nodes["up_" + id] = {
      say: [TAIL_MARROW[id].say],
      run: () => ((K.parts -= TAIL_MARROW[id].cost), (K.marrow ||= []).push(id), sfx("adtear", null, 0.5), tailSaveNow()),
      opts: again,
    };
  open({ start: "a", nodes });
}
function tailSmall() {
  const ring = quotaBettRing() ? (tailKept().smallRing ||= 0) : 99; // (there is iron round both your necks: that comes first)
  if (QUOTA_SMALL[ring]) return (tailKept().smallRing++, QUOTA_SMALL[ring]);
  const i = tailDeal(
    "small",
    TAIL_SMALL.map((_, k) => String(k)),
    () => true,
    tailRnd(tailKept().seed + (tailKept().seen.small || []).length),
  );
  return TAIL_SMALL[+i] || ["Hm."];
}

// ---------- how it begins ----------
// after the opening Bett has hauled in what is left of your ship. Called from the last card of the story (below), or by anybody who ends the story elsewhere
function tailBegin() {
  HUD.end = false;
  if (TALK.on) ((TALK.done = null), talkShut());
  QUEST.on = true;
  QUEST.dressed = true;
  Object.assign(QUEST, { step: "tail", t: 0, beats: [], seated: false, busy: false });
  HELM.on = false;
  tailRunBack();
  if (TAILR.stage === "out") TAILR.stage = "there";
  TAILR.place = null;
  placeStart("tug");
  const [x, z] = TAIL_TUG.bunk.stand;
  bodyPlace(x, z, Math.PI / 2);
  hudLine("");
  playGo();
  tailSaveNow();
}
STORY.push({ id: "tail", line: "", begin: () => {} });
PARTS.push([
  "The Scrap Tail",
  "tug",
  "WASD walk · mouse look · E use, talk · X, Z what you found · C crouch · Q dodge · mouse shoot",
]);
// apart from the story: a small past of your own, unless you have one
for (const fn of ["playPart"]) {
  const was = window[fn];
  window[fn] = id => {
    if (id === "tug" || /^tail[AB]$/.test(id)) {
      Object.assign(TAILR, { apart: false, place: null });
      TAIL.run = null;
      if (saveRead(TAIL_KEY)) ((LEDGER.facts.tail = undefined), tailLoadApart(), tailRunBack());
      if (TAIL.run && TAILR.stage === "out") TAILR.stage = "there";
      TAILR.apart = true;
      return was("tug");
    }
    return was(id);
  };
}
addEventListener("DOMContentLoaded", () => {
  // the last card of the story opens on the Tail
  const end = MENUS.end;
  MENUS.end = () => { const m = end(), rows = Array.isArray(m[1]) ? m[1] : []; rows.unshift(["Drift on", () => tailBegin()]); return m; }; // prettier-ignore
});
{
  // a save in the middle of a run: the run is there before its place is made
  const load = saveLoad;
  saveLoad = () => {
    const s = saveRead(SAVE_KEY), t = s && s.ledger && s.ledger.tail; // prettier-ignore
    if (t)
      ((TAIL.run = (t.now && t.now.run) || null),
        (TAILR.stage = TAIL.run ? t.now.stage || "out" : "home"),
        (TAILT.of = null),
        (TAILR.place = null),
        (TAIL.asked.tailA = TAIL.asked.tailB = undefined));
    const ok = load();
    if (ok && t && t.now && !TAIL.run) TAIL.run = tailKept().now.run;
    if (ok && TAIL.run && /^tail[AB]$/.test(PLACE.id)) tailRigsOn();
    return ok;
  };
  const save = saveNow;
  saveNow = () => {
    if (LEDGER.facts.tail) LEDGER.facts.tail.now = tailNowOf();
    save();
  };
  // what you know of the ship you are in stands with your tasks
  const lines = typeof JOURNAL !== "undefined" ? JOURNAL : null;
  void lines;
}
addEventListener("DOMContentLoaded", () => {
  if (typeof JOURNAL === "undefined") return;
  const was = JOURNAL.lines;
  JOURNAL.lines = () => {
    const run = TAIL.run, K = LEDGER.facts.tail, out = []; // prettier-ignore
    if (run)
      out.push({
        id: "tail",
        name: "The " + run.ship,
        done: false,
        text: tailNotes().length ? tailNotes() : ["Go in, look round, come home."],
      });
    else if (K && K.began)
      out.push({
        id: "tail",
        name: "The Scrap Tail",
        done: false,
        text: [`Bett holds the line. ${K.parts} parts in the bin.`, "Three hulls lie on the table. Pick one."],
      });
    for (const [id, e] of Object.entries((K && K.tales) || {}))
      if (e.end && TAIL.tales[id])
        out.push({ id: "tail." + id, name: TAIL.tales[id].name, done: true, text: [TAIL.tales[id].ends[e.end].say] });
    return [...out.filter(q => !q.done), ...was(), ...out.filter(q => q.done)];
  };
});

// ===== quota: Orsa Toll's list, and how it hangs on the runs of the Scrap Tail (Collar) =====
// The runs, the tug and the tales are the Tail's own (50 to 59). Round them, while the step `quota` is on: what she wants out of each hull, the ring's rule in a wreck,
// Hadek who comes aboard with a hand scale and weighs you out, what you keep back, and Bett's wall. State that must outlast a save is one fact: quota.now.
// quota.now: { stage: "free" | "knock" | "weigh" | "wall" | "over", bag: { parts, cells, piece, ship, who, fell } }
const QUOTA = { place: null, t: 0, at: "", hadek: null, scale: null, bag: null, wall: null, lid: null, pull: 0, swing: 0, count: null, want: "", n: 0 };
const quotaNow = () => (LEDGER.facts["quota.now"] ||= { stage: "free", bag: null });
const quotaOn = () => QUEST.on && QUEST.step === "quota" && !fact("quota.done");
const quotaRuns = () => fact("quota.runs") || 0;
// is this the story in which Bett wears a ring? (the part "The Scrap Tail" by itself knows nothing of it)
const quotaRinged = () => QUEST.on && !!fact("grand.taken");
const quotaBettRing = () => quotaRinged() && !(fact("break.end") && (typeof breakFree !== "function" || breakFree("bett")));
// the tug lies at the quay of the Gather: her lock opens on it
const quotaMoored = () => QUEST.on && !!PLACES.gather && !!fact("grand.taken") && !fact("break.end") && TAILR.stage === "home" && !quotaWeighs();
const quotaWeighs = () => quotaOn() && ["knock", "weigh", "wall"].includes(quotaNow().stage);

// ---------- what she wants: one piece out of each kind of hull. kg: what it pulls on the hook. toll: in your ear as you take it ----------
const QUOTA_WANT = {
  hauler: { id: "qwheel", name: "Rail wheel", kg: 14, say: "Off the cargo rail. It still turns by itself if you breathe on it.", list: "a wheel off her cargo rail, one that still runs true", toll: ["That's the wheel. Listen to it. Nine hundred crates have gone over that, and it never once complained.", "It's going under the long table, so that forty people can push it together."] },
  crank: { id: "qpinion", name: "Crank pinion", kg: 12, say: "A small gear, worn to the shape of the one it turned against.", list: "the small gear from her wheel, the one next to the hands", toll: ["They wore that smooth from the other side. Hands, and hands, and hands.", "I'll put it in the kitchen door. Then somebody turns it every day again."] },
  choir: { id: "qreed", name: "Pipe reed", kg: 6, say: "A tongue of bronze out of an air pipe. It sounds if you walk too fast.", list: "the reed out of her lowest pipe", toll: ["Hold it up. ... Yes. That's a low A. That is what I have been short of.", "She'll breathe through that when she's done. You'll hear it in your bunk."] },
  green: { id: "qpane", name: "Dew pane", kg: 9, say: "Thick bent glass. Something green has grown into its frame and won't let go.", list: "one pane of her growing glass, frame and all", toll: ["Leave the green on it. Don't let Hadek scrape it.", "That one goes over a bed. Everybody should wake up under something that's trying."] },
  lockup: { id: "qhinge", name: "Cell hinge", kg: 16, say: "A cell door's hinge. Whoever made it did not want to be let down by it.", list: "a hinge off one of her cells", toll: ["The best hinges in the fleet are on cells. Isn't that a thing to know.", "It's for the big door. The one that will only ever open."] },
  lamp: { id: "qcrown", name: "Lamp crown", kg: 8, say: "The brass crown of a station lamp. The burn marks go all the way round.", list: "the crown off her station lamp", toll: ["People steered by that. Somebody saw that and thought, nearly home.", "It goes over the table. Of course it goes over the table."] },
  cistern: { id: "qvalve", name: "Sluice ring", kg: 13, say: "A bronze ring as thick as your wrist. It has been wet for longer than anybody has been dry.", list: "the bronze ring from one of her sluices", toll: ["Bronze. It won't rust before I do.", "That one's for the bath. Yes, there's going to be a bath. Don't laugh, I can hear you."] },
}; // prettier-ignore
// a tale has a word of its own on the list
const QUOTA_TALE = {
  quiet: "There were six aboard her once. If one of them is still about, be polite.",
  sixhundred: "I hear that wheel sometimes, on the dish. I've never known who to thank for it.",
  sleep: "Go softly in that one. I had a grandmother in the Choir.",
  ration: "She fed four hundred on ninety. I'd have liked to know her cook.",
  prisoner: "Don't take anybody's word for who they are, in there.",
  lampnine: "I sat at that table, once, as a girl. I was allowed the end of the bread.",
  longbreath: "If they are asleep, let them. And then tell me.",
  evenhand: "Two people and one pot. Watch your fingers.",
  ninth: "They'll want you to stand in line. Do it. It costs nothing.",
  bottom: "She's wet right through. You'll be hard to hear.",
};
for (const [hull, w] of Object.entries(QUOTA_WANT)) {
  const brass = [0.6, 0.42, 0.18], dark = [0.26, 0.24, 0.25], bronze = [0.48, 0.32, 0.16], o = { wear: 1 }; // prettier-ignore
  const round = (m, r, y0, y1, c, k = r * 0.8, n = 8) => { for (let i = 0; i < n; i++) m.box(k, y0, -r * 0.42, r, y1, r * 0.42, c, { ...o, turn: [0, (i / n) * 6.2832, 0], pivot: [0, 0, 0] }); }; // prettier-ignore
  const make = {
    hauler: m => (round(m, 0.13, 0, 0.07, dark), round(m, 0.15, 0, 0.018, [0.4, 0.36, 0.33], 0.12), round(m, 0.05, 0.01, 0.09, brass, 0.02, 6)),
    crank: m => { round(m, 0.1, 0, 0.08, dark, 0.03); for (let i = 0; i < 12; i++) m.box(0.095, 0.005, -0.012, 0.125, 0.075, 0.012, [0.5, 0.46, 0.42], { ...o, turn: [0, (i / 12) * 6.2832, 0], pivot: [0, 0, 0] }); }, // prettier-ignore
    choir: m => (m.box(-0.2, 0, -0.035, 0.12, 0.05, 0.035, bronze, o), m.box(-0.18, 0.05, -0.022, 0.2, 0.058, 0.022, brass, o), m.box(-0.2, 0.05, -0.03, -0.14, 0.075, 0.03, dark, o)),
    green: m => (m.box(-0.19, 0, -0.02, 0.19, 0.035, 0.02, dark, o), m.box(-0.19, 0.3, -0.02, 0.19, 0.335, 0.02, dark, o), m.box(-0.19, 0, -0.02, -0.16, 0.335, 0.02, dark, o), m.box(0.16, 0, -0.02, 0.19, 0.335, 0.02, dark, o), m.box(-0.16, 0.035, -0.006, 0.16, 0.3, 0.006, [0.34, 0.5, 0.45], { kind: "glass", solid: false }), [0, 1, 2, 3, 4].forEach(i => m.box(-0.18 + i * 0.05, 0.02 + i * 0.022, 0.012, -0.12 + i * 0.05, 0.06 + i * 0.03, 0.034, [0.18, 0.34, 0.16], { kind: "cloth" }))),
    lockup: m => (m.box(-0.18, 0, -0.06, 0.0, 0.035, 0.06, dark, o), m.box(0.02, 0, -0.06, 0.18, 0.035, 0.06, dark, o), m.box(-0.02, 0, -0.08, 0.04, 0.06, 0.08, [0.45, 0.42, 0.42], o)),
    lamp: m => (round(m, 0.12, 0, 0.025, brass), [0, 1, 2, 3, 4, 5].forEach(i => m.box(0.085, 0.02, -0.014, 0.115, 0.13, 0.014, brass, { ...o, turn: [0, (i / 6) * 6.2832, 0], pivot: [0, 0, 0] })), round(m, 0.07, 0.12, 0.145, bronze, 0.03)),
    cistern: m => (round(m, 0.14, 0, 0.075, bronze, 0.095, 12), round(m, 0.147, 0.025, 0.05, brass, 0.1, 12)),
  }[hull]; // prettier-ignore
  addThing(w.id, { name: w.name, say: w.say, kind: "want", worth: 6, grip: ["rod", 0.03, 0], make });
}
addThing("startcoil", { name: "Start coil", say: "Copper, wound by hand. With this in her a tug starts cold, and asks nobody.", kind: "want", worth: 20, grip: ["rod", 0.04, 0], make: m => { m.box(-0.13, 0, -0.045, 0.13, 0.09, 0.045, [0.2, 0.17, 0.16]); for (let i = 0; i < 9; i++) m.box(-0.112 + i * 0.0245, -0.006, -0.055, -0.096 + i * 0.0245, 0.098, 0.055, [0.72, 0.36, 0.16], { wear: 1 }); m.box(-0.16, 0.03, -0.012, 0.16, 0.054, 0.012, [0.62, 0.5, 0.3], { wear: 1 }); } }); // prettier-ignore

// ---------- on the chart: a tag of hers on each card, and what it says ----------
const quotaWants = c => (quotaOn() ? QUOTA_WANT[c.hull] : null);
const quotaCardSay = c => {
  const w = quotaWants(c);
  return w ? ` Toll wants ${w.list}.${QUOTA_TALE[c.tale] ? ` She has written under it: "${QUOTA_TALE[c.tale]}"` : ""}` : "";
};
// put her piece in the ship: where something lay already that nobody has to find (a dead end of the last deck), so the plan has seen that you can get there
function quotaFill(run) {
  const w = quotaOn() && QUOTA_WANT[run.hull];
  if (!w || run.quota) return run;
  const rows = run.decks.flatMap((D, n) => D.rooms.flatMap(R => (R.put || []).filter(p => p.what === "loot" && p.id !== "prize").map(p => ({ p, R, n })))); // prettier-ignore
  const far = rows.sort((a, b) => b.n - a.n || b.R.dist - a.R.dist)[0];
  if (!far) return run;
  far.p.data = { thing: w.id };
  run.quota = { id: w.id, room: far.R.id, deck: far.n };
  return run;
}

// ---------- the ring in a wreck: time by the size of the ship, reach by the line ----------
const QUOTA_SECS = { small: 600, middle: 900, big: 1260 };
const QUOTA_IN = ["You have your time from me, and your air from Bett. Mine is the longer one.", "Up to the end of the line, and back. I'll be listening. I won't talk unless it helps."]; // prettier-ignore
function quotaRule(n) {
  const run = TAIL.run, D = run.decks[n]; // prettier-ignore
  if (!run || !D) return;
  // the line reaches everything this ship needs you for, and a bit; not every last corner
  let far = 0;
  const need = R => R.id === D.goal || R.role === "goal" || (R.put || []).some(p => ["beat", "key", "kit"].includes(p.what) || (run.quota && run.quota.deck === n && p.what === "loot" && p.data && p.data.thing === run.quota.id)); // prettier-ignore
  for (const R of D.rooms) if (need(R) || R.id === D.exit) for (const x of [R.x0, R.x1]) for (const z of [R.z0, R.z1]) far = Math.max(far, len2(x + 1.5, z)); // prettier-ignore
  const old = RING.rule && RING.rule.id === "quota" ? RING.rule : null, secs = QUOTA_SECS[run.size] || QUOTA_SECS.middle; // prettier-ignore
  const r = ringRule({ id: "quota", secs, at: n ? null : [-1.5, 0], home: n ? null : [-1.5, 0], far: n ? 0 : Math.max(22, far + 6), line: "She wants you back. Go to the lock", lineFar: "That's the end of the line. Go back", free: () => TAILR.over || !!TAILR.haul || !PLACE.tailW }); // prettier-ignore
  if (old) Object.assign(r, { left: old.left, s1: old.s1, s2: old.s2, s3: old.s3 });
  else if (run.ringLeft) r.left = run.ringLeft;
  RING.safe && (RING.safe.left = r.left);
}
tailOn("deck", ({ n }) => {
  if (!quotaOn() || !ringOn() || !TAIL.run) return;
  PLACE.ringDeaf = quotaDeaf;
  quotaRule(n);
  const run = TAIL.run;
  if (!run.ringIn) {
    run.ringIn = true;
    worldAfter(3, () => typeof tollSay === "function" ? tollSay("quota.in") || tollSay("in") : quotaRuns() ? 0 : ringSay(QUOTA_IN)); // prettier-ignore
  }
});
// where she can't hear you in a dead ship: in the crawlways and among close metal, in water to the collar, in hot steam
const QUOTA_METAL = /crawl|chain|cage|cable|tank|boiler|duct|vault|engine|cells?$/i;
function quotaDeaf() {
  const W = PLACE.tailW, x = BODY.x, z = BODY.z; // prettier-ignore
  if (!W || x < 0.3) return "";
  if (typeof TAILWET === "object" && W.water && TAILWET.deep > (BODY.low > 0.5 ? 0.32 : 1)) return "water";
  for (const d of W.plan.doors) if (d.kind === "crawl" && Math.abs((d.ax ? x : z) - d.line) < 0.9 && Math.abs((d.ax ? z : x) - d.at) < 0.8 && BODY.low > 0.4) return "metal"; // prettier-ignore
  const R = TAIL.at;
  if (R && QUOTA_METAL.test(R.kind) && (R.x1 - R.x0) * (R.z1 - R.z0) < 40) return "metal";
  for (const s of STEAM.all) if (s.thick > 0.6 && len2(s.at[0] - x, s.at[2] - z) < s.r * 0.8) return "steam";
  return "";
}
// each new room you come into in peace is where you would wake again
tailOn("enter", ({ first }) => {
  if (!quotaOn() || !ringOn() || !RING.rule) return;
  if (!FOES.list.some(f => f.awake && !f.dead && !f.off)) worldAfter(0.8, () => !RING.bang && !RING.state && ringSafe());
  TAIL.run.ringLeft = RING.rule.left;
  if (first && !TAIL.run.ringTwo && quotaAlive()) { TAIL.run.rooms = (TAIL.run.rooms || 0) + 1; if (TAIL.run.rooms === 4) ((TAIL.run.ringTwo = true), ringSay("Are you talking to somebody? I thought I heard two of you breathing.")); } // prettier-ignore
});
tailOn("got", d => {
  if (!quotaOn() || !TAIL.run || !TAIL.run.quota || d.thing !== TAIL.run.quota.id) return;
  const w = QUOTA_WANT[TAIL.run.hull];
  TAIL.run.quota.had = true;
  ringTime(120);
  worldAfter(0.9, () => (ringTone(0.5), ringSay(w.toll), ringSay("Two minutes more, because you were careful with it.")));
});
// somebody who lives in this ship, by name; "" if it is only you
function quotaAlive(run = TAIL.run) {
  const T = run && TAIL.tales[run.tale];
  if (!T || T.knot || !T.people) return "";
  for (const p of T.people) { const who = typeof p.who === "string" ? FOLK[p.who] : null; if (who && who.name && p.talk && !p.shut) return who.name; } // prettier-ignore
  return "";
}

// ---------- home with it ----------
// tailHome (55) counts the bag as ever; before it does, what is in it goes into Hadek's hands (called by 55, false when nobody weighs)
function quotaHome(run, fell) {
  ringCalm();
  if (!quotaOn()) return false;
  const G = run.got || { parts: 0, cells: 0, things: [] }, w = QUOTA_WANT[run.hull], had = !fell && gearHas(w.id); // prettier-ignore
  const met = run.done && Object.keys(run.know || {}).length ? quotaAlive(run) : ""; // (you have found out something in there: then you have met who lives there)
  Object.assign(quotaNow(), { stage: "knock", bag: { hull: run.hull, ship: run.ship, parts: fell ? 0 : G.parts, cells: fell ? 0 : G.cells, piece: had ? w.id : "", kg: had ? w.kg : 0, who: met, fell: fell || "" } }); // prettier-ignore
  G.parts = G.cells = 0; // (yours is what he leaves you)
  QUOTA.t = 0;
  QUOTA.at = "";
  return true;
}
const quotaPull = b => b.kg + b.parts + b.cells;
// a few he lets go, and calls it rust. Who has carried freight for nine years knows how a load hangs
const quotaRust = b => Math.max(2, Math.round(quotaPull(b) / (isFrom("hauler") ? 5 : 8)));

// ---------- in the tug: the hook, the hand scale, the bag; Bett's wall ----------
const QUOTA_AT = { hook: [-4.6, 2.24, -1.15], hadek: [-5.12, -1.6, 0.35], you: [-4.05, -0.6], lock: [-1.9, 0.2], wall: [-10.98, 0.84, -1.28], byWall: [-10.2, -0.62, -2.5], talk: [-6.0, 1.15] };
// all of it stands in the tug always (built with her, still), and shows when it is wanted
{
  const make = PLACES.tug.steps;
  const dress = P => {
    const cabin = P.rooms.find(r => r.name === "cabin"), iron = [0.3, 0.27, 0.26], brass = [0.62, 0.45, 0.2], soft = { solid: false, wear: 1 }; // prettier-ignore
    const mover = (name, at) => { const m = new Mover(name, cabin, at); P.movers.push(m); return m; }; // prettier-ignore
    const [hx, hy, hz] = QUOTA_AT.hook;
    // a hook that has always been in the beam
    cabin.box(hx - 0.03, hy, hz - 0.02, hx + 0.03, hy + 0.12, hz + 0.02, iron, soft), cabin.box(hx - 0.008, hy - 0.05, hz - 0.008, hx + 0.008, hy, hz + 0.008, iron, soft); // prettier-ignore
    const s = mover("qscale", [hx, hy, hz]);
    s.box(-0.012, -0.34, -0.012, 0.012, 0, 0.012, iron, soft);
    // the round face looks east, to who stands before it
    for (let i = 0; i < 6; i++) s.box(-0.03, -0.62 - 0.118, -0.032, 0.03, -0.62 + 0.118, 0.032, brass, { ...soft, turn: [(i / 6) * Math.PI, 0, 0], pivot: [0, -0.62, 0] });
    for (let i = 0; i < 6; i++) s.box(0.024, -0.62 - 0.102, -0.0275, 0.034, -0.62 + 0.102, 0.0275, [0.78, 0.72, 0.56], { glow: 0.05, wear: 0, solid: false, turn: [(i / 6) * Math.PI, 0, 0], pivot: [0, -0.62, 0] });
    for (let i = 0; i <= 10; i++) s.box(0.034, -0.62 + 0.074, -0.003, 0.0385, -0.62 + 0.095, 0.003, [0.2, 0.14, 0.1], { solid: false, turn: [((i / 10) * 1.5 - 0.75) * Math.PI, 0, 0], pivot: [0, -0.62, 0] });
    s.box(-0.01, -0.86, -0.01, 0.01, -0.735, 0.01, iron, soft), s.box(-0.01, -0.875, -0.01, 0.01, -0.855, 0.045, iron, soft); // prettier-ignore
    const n = mover("qneedle", [hx + 0.041, hy - 0.62, hz]);
    n.box(0, -0.025, -0.005, 0.005, 0.088, 0.005, [0.62, 0.12, 0.06], soft);
    n.mat = matMove(...n.at);
    const g = mover("qbag", [hx, hy - 0.86, hz]);
    for (const q of [-1, 1]) g.box(-0.012, -0.26, q * 0.05 - 0.01, 0.012, 0, q * 0.05 + 0.01, [0.28, 0.2, 0.13], { kind: "cloth", solid: false, turn: [q * -0.18, 0, 0], pivot: [0, 0, 0] });
    g.box(-0.17, -0.62, -0.2, 0.17, -0.3, 0.2, [0.34, 0.29, 0.2], { kind: "cloth", solid: false }), g.box(-0.13, -0.3, -0.16, 0.13, -0.22, 0.16, [0.3, 0.25, 0.17], { kind: "cloth", solid: false }), g.box(-0.15, -0.67, -0.17, 0.15, -0.62, 0.17, [0.24, 0.2, 0.14], { kind: "cloth", solid: false }); // prettier-ignore
    g.box(0.17, -0.55, -0.08, 0.19, -0.4, 0.09, [0.42, 0.22, 0.13], { kind: "cloth", solid: false });
    g.mat = matMove(...g.at);
    // the warm wall: a shallow cupboard between the stove and the helm, with a plate over it that has not been off for forty years, and what is behind the plate
    const [wx, wy, wz] = QUOTA_AT.wall, wood = [0.38, 0.26, 0.17]; // prettier-ignore
    for (const [a, b, c, d] of [[wy - 0.5, wz - 0.33, wy + 0.5, wz - 0.29], [wy - 0.5, wz + 0.29, wy + 0.5, wz + 0.33], [wy + 0.46, wz - 0.29, wy + 0.5, wz + 0.29], [wy - 0.5, wz - 0.29, wy - 0.46, wz + 0.29]]) cabin.box(wx, a, b, wx + 0.17, c, d, wood, { wear: 0.8 }); // prettier-ignore
    cabin.box(wx, wy - 0.46, wz - 0.29, wx + 0.02, wy + 0.46, wz + 0.29, [0.1, 0.075, 0.065], { solid: false }), cabin.box(wx, wy + 0.02, wz - 0.29, wx + 0.15, wy + 0.045, wz + 0.29, wood, soft); // prettier-ignore
    // on the board: a small tin box, soldered shut, a comb and a cup. Under it hang the tags, in rows
    cabin.box(wx + 0.03, wy + 0.045, wz - 0.2, wx + 0.13, wy + 0.2, wz + 0.02, [0.45, 0.41, 0.36], soft), cabin.box(wx + 0.127, wy + 0.1, wz - 0.12, wx + 0.133, wy + 0.13, wz - 0.06, [0.62, 0.45, 0.2], soft), cabin.box(wx + 0.05, wy + 0.045, wz + 0.09, wx + 0.12, wy + 0.13, wz + 0.16, [0.5, 0.2, 0.13], soft); // prettier-ignore
    for (let i = 0; i < 31; i++) { const r = Math.floor(i / 8), u = wz - 0.25 + (i % 8) * 0.07 + (r % 2) * 0.012, y = wy - 0.02 - r * 0.108; cabin.box(wx + 0.03 + 0.012 * hash(i), y - 0.085, u - 0.022, wx + 0.036 + 0.012 * hash(i), y - 0.012, u + 0.022, [[0.62, 0.55, 0.42], [0.52, 0.42, 0.28], [0.44, 0.45, 0.48]][i % 3], soft); } // prettier-ignore
    const c = mover("qcoil", [wx + 0.085, wy - 0.45, wz]);
    THINGS.startcoil.make({ box: (x0, y0, z0, x1, y1, z1, k, o) => c.box(z0, y0, x0, z1, y1, x1, k, { solid: false, ...o }) });
    const lid = mover("qlid", [wx + 0.17, wy, wz - 0.31]); // (its hinge: the edge by the stove)
    lid.box(0, -0.49, 0, 0.025, 0.49, 0.62, [0.42, 0.31, 0.17], { wear: 1, solid: false }), lid.box(0.025, -0.43, 0.06, 0.032, 0.43, 0.56, [0.36, 0.26, 0.15], soft); // prettier-ignore
    for (const y of [-0.45, 0.45]) for (const z of [0.05, 0.57]) lid.box(0.025, y - 0.018, z - 0.018, 0.042, y + 0.018, z + 0.018, brass, soft); // prettier-ignore
    lid.box(0.032, 0.1, 0.24, 0.05, 0.19, 0.38, [0.62, 0.55, 0.42], { kind: "cloth", solid: false });
    lid.mat = matMove(...lid.at);
    // her list: a slate on the wall by the lock, three rows with an amber mark
    const L = mover("qlist", [-3.56, 1.5, 1.12]);
    L.box(-0.02, -0.24, -0.17, 0, 0.24, 0.17, [0.2, 0.21, 0.23], soft), L.box(-0.028, 0.24, -0.18, 0.004, 0.27, 0.18, wood, soft), L.box(-0.05, 0.2, -0.04, -0.02, 0.26, 0.04, brass, soft); // prettier-ignore
    for (let i = 0; i < 3; i++) (L.box(-0.024, 0.11 - i * 0.13, 0.09, -0.02, 0.15 - i * 0.13, 0.13, [0.95, 0.55, 0.18], { solid: false, glow: 0.12 }), L.box(-0.023, 0.12 - i * 0.13, -0.13 + 0.05 * hash(i + 2), -0.02, 0.132 - i * 0.13, 0.06, [0.95, 0.9, 0.78], soft), L.box(-0.023, 0.09 - i * 0.13, -0.05 - 0.05 * hash(i), -0.02, 0.1 - i * 0.13, 0.06, [0.85, 0.8, 0.68], soft)); // prettier-ignore
    // his own small lamp over the scale: it burns while the scale hangs
    const lamp = cabin.lamp(hx + 0.75, 2.05, hz + 0.25, { dir: [-0.62, -0.75, -0.2], power: 4.2, reach: 3.2, c: [1, 0.74, 0.46], cone: 110, fill: 0.2, shadow: false, on: 0 });
    lamp.bare = true;
    P.quota = { s, n, g, c, lid, L, lamp };
    for (const m of [s, n, g, L]) m.hidden = true;
    P.uses.push(
      { at: [-3.6, 1.5, 1.12], near: 2, say: () => (quotaOn() && !TALK.on ? "Read her list" : ""), go: quotaRead },
      { at: [hx, 1.05, hz], near: 2.4, who: "qhook", say: () => (QUOTA.at === "wait" && !TALK.on ? "Hang your bag on the hook" : ""), go: quotaHang },
      { at: [wx + 0.22, wy + 0.1, wz], near: 2.1, who: "qwall", say: () => (QUOTA.count ? "Open the wall" : quotaRinged() && !fact("quota.wall") && !TALK.on ? "Put your hand on it" : fact("quota.wall") && fact("quota.wall") !== "steam" && !TALK.on ? "Look at the tags" : ""), go: quotaWallUse },
      { at: [-10.12, 1.05, -2.0], near: 2.1, who: "qkettle", say: () => (QUOTA.count && quotaSteamKnown() ? "Tip the kettle over the stove" : ""), go: () => quotaWallEnd("steam") },
    );
  };
  addPlaceSteps("tug", function* () {
    const P = yield* make();
    dress(P);
    return P;
  });
}
const quotaSteamKnown = () => ringKnows("steam") || isFrom("tinker");
function quotaRead() {
  const rows = tailChart().map(c => `The ${c.ship}: ${QUOTA_WANT[c.hull].list}.${QUOTA_TALE[c.tale] ? ` "${QUOTA_TALE[c.tale]}"` : ""}`), got = (fact("quota.brought") || []).length; // prettier-ignore
  talkOpen({ name: "Her list", at: [-3.6, 1.5, 1.12], voice: "none", id: "qlist" }, { start: "a", nodes: { a: { say: [quotaRuns() ? "One more ship. She has drawn a line through the last one, with a ruler." : "Two ships, any two. It is written small and very neat.", ...rows, got ? "Under it: \"Thank you for the last one. O.T.\"" : "Under it: \"The rest is by weight. A third of that is yours. O.T.\""], opts: [["Leave it hanging.", null]] } } }); // prettier-ignore
}

// ---------- how it goes, in the tug ----------
// (Hadek is made with the place, like all people; without his looks from Folk he gets plain ones)
const quotaHadekRow = () => ({ id: "hadek", ...(FOLK.hadek || { name: "Hadek", voice: "deep", look: { h: 1.82, fat: 0.4, skin: 8, hair: 1, style: "short", top: "vest", suit: [0.26, 0.24, 0.26], dark: [0.17, 0.15, 0.15] } }), ring: { no: 1 }, x: -1.9, z: 0.2, yaw: Math.PI, hidden: true }); // prettier-ignore
const quotaHadek = () => PEOPLE.find(p => p.id === "hadek" && p.feet);
const quotaBett = () => PEOPLE.find(p => p.id === "bett" && p.feet);
function quotaTick(dt) {
  if (!PLACE || PLACE.id !== "tug" || !PLACE.quota) return;
  const Q = QUOTA, K = PLACE.quota, N = quotaNow(); // prettier-ignore
  if (Q.place !== PLACE) {
    Object.assign(Q, { place: PLACE, t: 0, at: "", count: null, pull: 0, swing: 0, sv: 0, open: fact("quota.wall") && fact("quota.wall") !== "steam" ? 1 : 0 });
    K.c.hidden = !!fact("quota.wall") && fact("quota.wall") !== "steam";
    STEAM.all = [];
  }
  if (!FIGHT.on && STEAM.all.length) steamTick(dt); // (no fight here to do it)
  K.L.hidden = !quotaOn();
  Q.t += dt;
  quotaMoves(dt, K);
  if (!quotaWeighs()) return;
  if (stageHolds()) return;
  const h = quotaHadek(), b = N.bag; // prettier-ignore
  if (!b || (!h && Q.t > 8)) return void (N.stage = "free");
  if (!h) return; // (after a save the people come a moment later than the place)
  const go = (at, fn) => ((Q.at = at), (Q.t = 0), fn && fn());
  if (N.stage === "wall") return quotaWallTick(dt, h);
  if (Q.at === "") {
    if (b.done) return ((h.hidden = false), personPlace(h, ...QUOTA_AT.hadek), go("off")); // (a save in the middle: he had weighed it)
    if (TALK.on || Q.t < 2.5) return;
    go("tie", () => (sfx("adhook", null, 0.7), tailBettSay(b.fell ? "Easy. We're home. Sort of home." : "That's us on the quay. Leave the bag shut. He likes to see it shut.")));
  } else if (Q.at === "tie" && Q.t > 3.4) go("knock", () => (sfx("knocks", [-3.25, 1.4, 0], 0.7), doorSet(PLACE.doors.ship, false)));
  else if (Q.at === "knock" && Q.t > 1.5 && PLACE.doors.ship.open < 0.05 && BODY.x < -3.4)
    go("in", () => { h.hidden = false; personPlace(h, -1.9, 0.1, Math.PI); worldAfter(0.4, () => (doorSet(PLACE.doors.ship, true), score("dread", 4))); }); // prettier-ignore
  else if (Q.at === "in" && Q.t > 1.4) go("walk", () => personWalk(h, [[-3.25, 0], [-4.2, -0.1], [-4.9, -0.7], [QUOTA_AT.hadek[0], QUOTA_AT.hadek[1]]], 0.85, QUOTA_AT.hadek[2])); // prettier-ignore
  else if (Q.at === "walk" && personBusy(h) && Q.t > 6) (say(h, ["Mind your back.", "I need to get past you."][QUOTA.n++ % 2]), (Q.t = 0)); // (you stand in his way)
  else if (Q.at === "walk" && !personBusy(h) && Q.t > 2)
    go("hang", () => {
      personLook(h, () => QUOTA_AT.hook);
      const [x, y, z] = QUOTA_AT.hook;
      armTouch(h, 0, [x - 0.03, y - 0.3, z], [1, 0, 0], 0.8, 0.7);
      worldAfter(0.8, () => ((K.s.hidden = K.n.hidden = false), sfx("switch", [x, y, z], 0.8)));
      worldAfter(1.5, () => (armRest(h, 0, 0.7), personLook(h, "you")));
    });
  else if (Q.at === "hang" && Q.t > 2.2) go("wait", () => say(h, b.fell ? "I'm told there's not much. We'll weigh it anyway. We always weigh." : ["Evening. On the hook, please.", "On the hook. You know how it goes."][Math.min(1, quotaRuns())])); // prettier-ignore
  else if (Q.at === "wait" && b.fell && Q.t > 3) quotaHang();
  else if (Q.at === "hung" && Q.t > 2.4 && !TALK.on) go("talk", () => quotaWeighTalk(h, b));
  else if (Q.at === "off" && Q.t > 1.6) {
    // he takes the scale down again and goes, unless there is something else
    if (quotaRuns() >= 2 && !fact("quota.wall")) return ((N.stage = "wall"), go("tap"), tailSaveNow());
    go("leave", () => quotaLeaves(h));
  } else if (Q.at === "leave" && !personBusy(h) && Q.t > 3) quotaLeft(h);
}
// from the lock's side of the cabin to the stove's, south of the table (Bett stands north of it)
const QUOTA_WAY = [[-5.35, -0.4], [-5.45, 1.12], [-8.7, 1.12], [-9.2, -0.1]];
function quotaLeaves(h) {
  const K = PLACE.quota;
  personLook(h, null);
  armRest(h, 0, 0.4);
  K.s.hidden = K.n.hidden = K.g.hidden = true;
  sfx("switch", QUOTA_AT.hook, 0.6);
  personWalk(h, [...(h.x < -8 ? [...QUOTA_WAY].reverse() : []), [-4.4, -0.3], [-3.25, 0], [-1.7, 0.1]], 0.9, 0);
}
function quotaLeft(h) {
  doorSet(PLACE.doors.ship, false);
  score("none", 5);
  Object.assign(quotaNow(), { stage: "free", bag: null });
  QUOTA.at = "";
  worldWhen(() => PLACE.doors.ship.open < 0.05, () => { h.hidden = true; if (quotaRuns() >= 2) quotaOver(); }); // prettier-ignore
  if (quotaRuns() < 2) worldAfter(1.5, () => tailBettSay(fact("quota.short") ? "You kept some. I heard the bag. ... Good. Don't tell me where." : "There. That's one. I'll put the kettle on, and nobody say anything for a bit."));
  tailSaveNow();
}
// the needle, the bag as it swings, the plate over the wall
function quotaMoves(dt, K) {
  const Q = QUOTA;
  if (!K.n.hidden) {
    // a spring: it goes past, and comes back
    const want = K.g.hidden ? 0 : Q.want;
    Q.sv = (Q.sv + (want - Q.pull) * 60 * dt) * Math.max(0, 1 - 5 * dt);
    Q.pull += Q.sv * dt;
    const a = (0.75 - clamp(Q.pull / 60, -0.02, 1.04) * 1.5) * Math.PI, c = Math.cos(a), s = Math.sin(a), M = K.n.mat; // prettier-ignore
    ((M[5] = c), (M[6] = s), (M[9] = -s), (M[10] = c));
  }
  if (!K.g.hidden) {
    Q.swing = Math.max(0, Q.swing - dt * 0.22);
    const a = Math.sin(Q.t * 2.6) * 0.16 * Q.swing, c = Math.cos(a), s = Math.sin(a), M = K.g.mat; // prettier-ignore
    ((M[5] = c), (M[6] = s), (M[9] = -s), (M[10] = c), (M[13] = K.g.at[1] - clamp(Q.pull / 60, 0, 1) * 0.05));
  }
  K.lamp.on += ((K.s.hidden ? 0 : 1) - K.lamp.on) * Math.min(1, dt * 5);
  // while it counts on Bett the lamps of the Marrow sink: she gives her power to the ear that listens
  Q.dim = (Q.dim ?? 1) + ((["no", "count"].includes(Q.at) && quotaNow().stage === "wall" ? 0.1 : 1) - (Q.dim ?? 1)) * Math.min(1, dt * 0.9);
  if (Q.dim < 0.995 || Q.dimmed) ((Q.dimmed = Q.dim < 0.995), (PLACE.tug.lamp.on = Q.dimmed ? Q.dim : 1));
  const to = Q.lidTo ?? Q.open ?? 0;
  Q.lid = (Q.lid ?? to) + clamp(to - (Q.lid ?? to), -dt * 1.1, dt * 1.1);
  if (Q.lidWas !== Q.lid || Q.lidOf !== K) {
    ((Q.lidWas = Q.lid), (Q.lidOf = K));
    const a = smooth(Q.lid) * 1.9, c = Math.cos(a), s = Math.sin(a), M = K.lid.mat; // prettier-ignore
    ((M[0] = c), (M[2] = -s), (M[8] = s), (M[10] = c));
  }
}
// you hang the bag on it yourself
function quotaHang() {
  if (QUOTA.at !== "wait") return;
  const K = PLACE.quota, b = quotaNow().bag; // prettier-ignore
  Object.assign(QUOTA, { at: "hung", t: 0, swing: 1, want: quotaPull(b), sv: 0 });
  K.g.hidden = !quotaPull(b);
  sfx("cloth", null, 0.7);
  sfx("takenclamp", QUOTA_AT.hook, 0.5);
}
const quotaCount = n => (n === 1 ? "one" : String(n));

// ---- he reads the needle ----
function quotaWeighTalk(h, b) {
  const all = quotaPull(b), rust = Math.min(quotaRust(b), b.parts + b.cells), first = !quotaRuns(), w = b.piece ? THINGS[b.piece] : null, toll = n => factAdd("folk.toll", n); // prettier-ignore
  let kept = 0, swap = false; // prettier-ignore
  const settle = () => {
    // a third of what is left is yours. What you kept is all yours
    const n = b.parts + b.cells - kept, cells = Math.min(b.cells, Math.max(0, b.cells - Math.max(0, kept - b.parts))), parts = n - cells, K = tailKept(); // prettier-ignore
    K.parts += Math.floor(parts / 3) + Math.min(kept, b.parts) - (swap ? b.kg : 0);
    if (K.parts < 0) K.parts = 0;
    const c = Math.floor(cells / 3) + Math.max(0, kept - b.parts);
    if (c) ((QUEST.cells = (QUEST.cells || 0) + c), (QUEST.showCells = 4));
    if (kept) (factSet("quota.short", (fact("quota.short") || 0) + kept), quotaKeep("parts"));
    if (b.piece) {
      gearHas(b.piece) && gearTake(b.piece, 1);
      if (swap) (quotaKeep("piece"), factSet("quota.piece", b.piece), factSet("quota.false", b.ship));
      else factSet("quota.brought", [...(fact("quota.brought") || []), { id: b.piece, ship: b.ship }]);
    }
    if (K.last) Object.assign(K.last, { parts: Math.floor(parts / 3), cells: c });
    factSet("quota.runs", quotaRuns() + 1);
    b.done = true;
    tailSaveNow();
  };
  const ask = b.who ? "who" : "end";
  const nodes = {
    a: {
      say: b.fell ? ["Nothing on the hook. She'll have to be told that it was nothing.", "She isn't angry. She wants you to know that. She only writes it down."] : [first ? `Hadek. I'm foreman. I read the needle, and I read the mooring line. The needle says ${all}.` : `${all}, by the needle.`, w ? `And the ${w.name.toLowerCase()}. That's what she sent you for. Good.` : "And no piece. She'll have heard that already. I don't need to say anything about it."], // prettier-ignore
      opts: b.fell ? [["It's still on her, out there.", "end"], ["Write it down, then.", "end"]] : [
        ["That's all of it.", "true"],
        [`${rust} of that is only rust.`, "rust", () => (kept = rust), { need: () => rust > 0 }],
        [`The bag was ${Math.max(rust + 1, Math.round((b.parts + b.cells) * 0.6))} lighter when I found it. Honestly.`, "caught", () => (kept = 0), { need: () => b.parts + b.cells > rust + 3 }],
        ["(Lift the bag a little with your thumb as he reads.)", "thumb", () => (kept = Math.round((b.parts + b.cells) * 0.6)), { need: () => isFrom("thief") && b.parts + b.cells > 5, tag: "thief" }],
        [`(You have put ${b.kg} of old iron in the bag instead of her piece.)`, "swap", () => (swap = true), { need: () => !!w && tailKept().parts >= b.kg }],
      ], // prettier-ignore
    },
    true: { say: ["Then that's what I write.", `A third of the loose is yours. That's her word, and I've never known her to be a gram out.`], run: () => (toll(first ? 1 : 0), settle()), next: ask }, // prettier-ignore
    rust: { say: [`Rust. (He looks at the needle, and then at you, for about as long as it takes to count to ${quotaCount(rust)}.)`, "There's always some rust."], run: settle, next: ask },
    caught: { say: [`${all} came in over that rail. The Marrow sat ${all} deeper, and I was standing next to the line.`, "I'm not going to raise my voice. She doesn't like it when I do. I'll just wait."], opts: [["... It's all there. Weigh it.", "true2"], ["You could have read it wrong.", "wrong"]] }, // prettier-ignore
    true2: { say: ["There. That didn't hurt anybody.", "I did that too, my first month. I got as far as the door."], run: settle, next: ask },
    wrong: { say: ["(He doesn't answer. He puts two fingers on the iron round his own neck, as another man might touch his cap.)"], run: () => { toll(-1); factAdd("ring.debt", 1); QUOTA.hold = true; settle(); }, next: null }, // prettier-ignore
    thumb: { say: [`${all - Math.round((b.parts + b.cells) * 0.6)}? I'd have said more.`, "(He taps the glass. The needle stays where your thumb wants it.) ... No. That's what it says."], run: settle, next: ask }, // prettier-ignore
    swap: { say: ["(He looks at the needle. He doesn't look in the bag. It isn't his job to look in the bag.)", `The ${w ? w.name.toLowerCase() : ""}, and the loose. ${all}. That's right to the gram.`], run: settle, next: ask }, // prettier-ignore
    who: { say: [`One more. She asks if there was somebody aboard the ${b.ship}. She thought she heard two of you breathing.`, "I'm only asking because she's asking."], opts: [["Nobody. That was me, twice.", "hid"], [`There's somebody. ${b.who}.`, "told"], ["Ask her why she wants to know.", "why"]] }, // prettier-ignore
    why: { say: ["Because she'd send a line out for them. A bed, soup, work. A ring.", "You think that's a bad thing. I had eleven winters by myself in a pump room. ... Was there somebody?"], opts: [["No. Nobody.", "hid"], [`${b.who}. That's the name.`, "told"]] }, // prettier-ignore
    hid: { say: ["Nobody. (He writes it down. It takes him longer than the word is.)"], run: () => (factSet("quota.hid", b.who), typeof folkTrust === "function" && folkTrust("bett", 1)), next: "end" }, // prettier-ignore
    told: { say: [`${b.who}. (He writes it down, and he seems glad.) They'll be warm by the weekend.`, "(Bett puts a cup back on its hook, very carefully, and doesn't turn round.)"], run: () => (factSet("quota.told", b.who), toll(1), factSet("quota.toldShip", b.ship)), next: "end" }, // prettier-ignore
    end: { say: [quotaRuns() < 2 ? (first ? "That's one. There's one more on the list. Sleep first, she says." : "That's the list.") : "That's the list, then. Both lines through."], next: null }, // prettier-ignore
  };
  // (a run without anything on the hook counts as well: she sends you out twice, not until it is good)
  if (b.fell) nodes.end.run = () => b.done || settle();
  personLook(h, "you");
  talkOpen(h, { start: "a", nodes }, () => {
    if (!b.done) settle();
    if (QUOTA.hold) return quotaHeld(h, b);
    Object.assign(QUOTA, { at: "off", t: 0 });
  });
}
// you said he read it wrong: now she asks you herself
function quotaHeld(h, b) {
  QUOTA.hold = false;
  Object.assign(QUOTA, { at: "held", t: 0 });
  score("hunt", 1);
  ringSay(["Hadek doesn't read things wrong. It's all he has.", "Put the rest on the hook, please. I'll wait ten."], 0, { must: true });
  const u = { at: [QUOTA_AT.hook[0], 1.05, QUOTA_AT.hook[2]], near: 2.6, who: "qhook2", say: () => "Put the rest on the hook", go: () => done(true) }; // prettier-ignore
  PLACE.uses.push(u);
  const done = ok => {
    if (!PLACE.uses.includes(u)) return;
    PLACE.uses.splice(PLACE.uses.indexOf(u), 1);
    ringCalm();
    score("dread", 3);
    if (ok) (sfx("gatscratch", null, 0.6), (QUOTA.swing = 1), ringSay("Thank you. That's all it ever takes."));
    Object.assign(QUOTA, { at: "off", t: 0 });
  };
  worldAfter(4.5, () => ringHold({ secs: 12, line: "Put it on the hook", spare: () => done(false) }));
}
// what you have kept back: a short list for the last night
const quotaKeep = id => (fact("quota.kept") || []).includes(id) || factSet("quota.kept", [...(fact("quota.kept") || []), id]);

// ---------- Bett's wall ----------
// The second time he doesn't go. The Marrow has sat eleven heavier than she is written, for forty years
const QUOTA_WALL = { secs: 26 };
function quotaWallTick(dt, h) {
  const Q = QUOTA, p = quotaBett(), go = (at, fn) => ((Q.at = at), (Q.t = 0), fn && fn()), K = PLACE.quota; // prettier-ignore
  if (Q.at === "" || Q.at === "tap") {
    if (Q.at === "") ((h.hidden = false), personPlace(h, -5.25, -1.15, Math.PI), (K.s.hidden = K.n.hidden = true)); // (a save in the middle)
    return go("round", () => {
      K.s.hidden = K.n.hidden = K.g.hidden = true;
      say(h, "There's one more thing. It isn't yours. Stand where you are, if you would.");
      personWalk(h, [...QUOTA_WAY, [QUOTA_AT.byWall[0], QUOTA_AT.byWall[1]]], 0.85, QUOTA_AT.byWall[2]); // prettier-ignore
      personLook(p, () => h.head());
      score("dread", 3);
    });
  }
  if (Q.at === "round" && !personBusy(h) && Q.t > 3)
    go("rap", () => {
      const [x, y, z] = QUOTA_AT.wall;
      personLook(h, () => QUOTA_AT.wall);
      armTouch(h, 0, [x + 0.21, y + 0.36, z + 0.22], [-1, 0, 0], 0.7, 0.8, "fist");
      for (const t of [0.8, 1.15, 1.5]) worldAfter(t, () => sfx("knocks", [x, y, z], 0.4));
      worldAfter(2.4, () => say(h, "The Marrow sits eleven heavier than she's written. Forty years she sits eleven heavier. I always called it the old woman."));
    });
  else if (Q.at === "rap" && Q.t > 7.5)
    go("ask", () => {
      armRest(h, 0, 0.8);
      personLook(h, () => p.head());
      ringTone(0.6);
      ringSay(["Bett. It's Orsa. I'm putting things in order, before we all go aboard her.", "Would you open that for Hadek, please?"], 0, { must: true });
    });
  else if (Q.at === "ask" && Q.t > 3 && !RING.said.length && STAGE.subT <= 0)
    go("no", () => {
      personLook(p, () => h.head());
      if (p.arms) for (const i of [0, 1]) armTouch(p, i, [-7.2 + (i ? -0.25 : 0.25), 0.9, -0.42], [0, -1, 0], 0.7, 0.15);
      say(p, "My mother's in there.");
      worldAfter(3, () => ringSay(["I know who is in there. I'd like to know what is in there with her.", "I'll count for Bett. The rest of you needn't do anything."], 0, { must: true }));
    });
  else if (Q.at === "no" && Q.t > 5 && !RING.said.length && STAGE.subT <= 0) go("count", quotaCountOn);
  else if (Q.at === "count") quotaCountTick(dt, h, p);
  else if (Q.at === "after" && Q.t > (Q.long || 5) && !TALK.on && !RING.rule && !RING.said.length) go("leave", () => quotaLeaves(h));
  else if (Q.at === "leave" && !personBusy(h) && Q.t > 3.5) quotaLeft(h);
}
// it counts on somebody else's neck, and that is worse
function quotaCountOn() {
  const p = quotaBett();
  QUOTA.count = { left: QUOTA_WALL.secs, beat: 0, said: 0 };
  if (!p.ring) ringOnPerson(p);
  score("hunt", 1);
  // Bett's own answer, and yours, are at the dot on Bett
  PLACE.uses.push({ who: "qbett", near: 3, at: () => { const q = quotaBett(); return q ? [q.neck.p[0], q.neck.p[1], q.neck.p[2]] : [0, -9, 0]; }, say: () => (QUOTA.count && !TALK.on ? "\"It's mine. I put it in there.\"" : ""), go: () => quotaWallEnd("mine") }); // prettier-ignore
  hudTell("It counts on Bett's neck. You can open the wall, or say that it's yours" + (quotaSteamKnown() ? ", or let the kettle have its say." : ". Or do nothing."), 7);
}
function quotaCountTick(dt, h, p) {
  const C = QUOTA.count;
  if (!C) return;
  C.left -= dt;
  const k = clamp(C.left / QUOTA_WALL.secs, 0, 1), r = p.ring; // prettier-ignore
  if ((C.beat -= dt) <= 0) {
    C.beat = lerp(0.16, 1.05, k);
    r.t = 0;
    r.fast = 1 / C.beat;
    sfx("ringThere", p.neck.p, 0.5 + 0.4 * (1 - k));
  }
  const lines = [[19, "Sit down, love. It's only a number."], [11, "Somebody turn that stove up. It's cold in here all of a sudden."], [6, "It's all right. It's all right."]]; // prettier-ignore
  if (lines[C.said] && C.left < lines[C.said][0]) say(p, lines[C.said++][1]);
  if (C.left < 2.6) quotaWallEnd("bett");
}
SFX.ringThere = k => {
  k.tone("sine", RING_NOTE, RING_NOTE * 0.998, 0.26, 0.2, 0, 0.005);
  k.tone("sine", 104, 74, 0.1, 0.16, 0, 0.005);
};
function quotaWallUse() {
  if (QUOTA.count) return quotaWallEnd("open");
  if (fact("quota.wall")) return hudTell(["Thirty-one tags. A name on each, and a ship. Everybody who ever went out from this tug and didn't come back on the line.", "One of them has your name on it already. The ship is left open. It's turned to the wall."][quotaTurn("tags")], 7); // prettier-ignore
  sfx("cloth", null, 0.3);
  hudTell(["It's warm. The plate has four bolts, and forty years of hands on it.", "It's warm. Behind you Bett has stopped moving."][quotaTurn("wall")], 5);
}
const quotaTurn = k => ((QUOTA.turn ||= {})[k] = ((QUOTA.turn[k] ?? -1) + 1) % 2);
// how: "mine" | "open" | "steam" | "bett"
function quotaWallEnd(how) {
  const p = quotaBett(), h = quotaHadek(), K = PLACE.quota, trust = (id, n) => typeof folkTrust === "function" && folkTrust(id, n), c = QUOTA.count; // prettier-ignore
  if (!c) return;
  QUOTA.count = null;
  PLACE.uses = PLACE.uses.filter(u => u.who !== "qbett");
  p.ring.fast = 0;
  factSet("quota.wall", how);
  score("dread", 2);
  const after = long => Object.assign(QUOTA, { at: "after", t: 0, long }), rest = () => { for (const i of [0, 1]) armRest(p, i, 1.2); }, opens = () => { QUOTA.lidTo = 1; sfx("adtear", QUOTA_AT.wall, 0.7); }; // prettier-ignore
  const take = t => worldAfter(t, () => { armTouch(h, 0, [-10.8, 0.62, -1.12], [-1, 0, 0], 0.8, 0.8); worldAfter(0.9, () => { K.c.hidden = true; sfx("gatscratch", QUOTA_AT.wall, 0.6); armRest(h, 0, 0.8); }); }); // prettier-ignore
  if (how === "steam") {
    // white, all at once, and in the white nobody is anybody's
    STEAM.all.push({ at: [-9.6, 0.3, -1.2], r: 3.6, thick: 0, life: 17, seed: 3.3, lit: [] });
    STEAM.all.push({ at: [-6.9, 0.3, -0.6], r: 3.2, thick: 0, life: 15, seed: 5.1, lit: [] });
    (sfx("cloud", QUOTA_AT.wall, 1), ringLearn("steam"), rest());
    factSet("quota.hadek", "turned");
    (quotaKeep("coil"), trust("bett", 2), trust("hadek", 1));
    const L = [[2.2, p, "... It's stopped."], [4.6, h, "I can't read a thing in this."], [7.6, h, "Bett. What's in the wall?"], [10, p, "My mother."], [12.4, h, "Then that's what I'll write."]]; // prettier-ignore
    for (const [t, who, w] of L) worldAfter(t, () => say(who, w));
    worldAfter(17.5, () => ringSay(["You all went quiet on me. Hadek?"], 0, { must: true }));
    worldAfter(21, () => say(h, "The kettle, ma'am. It's her mother in there. Only her mother."));
    return after(25);
  }
  if (how === "mine") {
    trust("bett", 2);
    factAdd("ring.debt", 1);
    p.ring.lit = true;
    worldAfter(0.7, () => ringSay(["You've been aboard for days. That wall has been heavy for forty years.", "But you said it. So it's yours. Come here, then."], 0, { must: true }));
    // the count goes over to you, and she lets you hear all of it but one
    worldAfter(6.5, () => { const r = ringHold({ secs: 9, line: "Stand still", fail: () => true }); r.done = () => r.left < 1; }); // prettier-ignore
    worldAfter(15, () => ringSay(["One. ... I always stop at one, for people who tell me things.", "Hadek, take what isn't her mother."], 0, { must: true }));
    worldAfter(17, () => (opens(), rest()));
    take(18.5);
    worldAfter(21, () => say(p, "You daft thing. You daft, daft thing."));
    return after(26);
  }
  if (how === "open") {
    trust("bett", 1);
    opens();
    rest();
    worldAfter(1.6, () => say(h, "A start coil. Good one. And ... tags."));
    worldAfter(4.5, () => ringSay(["A start coil. So that she'd start without asking me. For forty years, Bett, and you never did.", "You could have said. I'd only have wanted to know why. Take it, Hadek. Leave the tags."], 0, { must: true }));
    take(9);
    worldAfter(12, () => say(p, "I'd have opened it. I was going to open it. ... Thank you for not letting me find out."));
    return after(17);
  }
  say(p, "Open it, then. Open it. It's four bolts.");
  worldAfter(2.4, opens);
  worldAfter(3.6, () => ringSay(["Thank you. That was two. I don't like two.", "A start coil. Take it, Hadek. Put the plate back nicely."], 0, { must: true }));
  take(6.5);
  rest();
  worldAfter(9.5, () => say(p, "You stood there. ... No, that's fair. I've stood there. I've stood there thirty-one times."));
  after(14);
}
// both lines are through: the rest of the evening is yours
function quotaOver() {
  factSet("quota.done", true);
  quotaNow().stage = "over";
  hudLine(PLACES.gather ? "The line room: her second piece" : "");
  worldAfter(1.5, () => quotaBettAfter());
  tailSaveNow();
}
function quotaBettAfter() {
  const p = quotaBett(), how = fact("quota.wall"); // prettier-ignore
  if (!p) return quotaLeaveNow();
  const ask = [["What are the tags?", "tags"], ["Will she stop at one, every time?", "one"], ["What happens now?", "now"]]; // prettier-ignore
  personLook(p, "you");
  talkOpen(p, { start: "a", nodes: {
    a: { say: how === "steam" ? ["Forty years, and I never thought of the kettle.", "It's still in there. The coil. With that in her, the Marrow starts cold and doesn't ask anybody. You didn't hear that from me."] : how === "mine" ? ["Come here. Let me see your neck. ... It's only red.", "Nobody's ever stood up for that wall before. I didn't know where to look."] : how === "open" ? ["Well. Now it's only my mother again. She'd have liked the room.", "There was a coil. With that in her, a tug starts cold and asks nobody. I used to take it out and polish it, when I'd had a bad day."] : ["(They are winding the scarf round their hands. They don't put it on.)", "It was a good coil. That's all. It was only ever a good coil."], opts: ask }, // prettier-ignore
    tags: { say: ["Everybody who went out from here on my line, and didn't come back on it. Thirty-one.", "She counts what comes in. I thought somebody should count the other thing."], opts: ask.slice(1) },
    one: { say: ["She has, so far. She's very proud of it.", "But she's never told us what it's one OF."], opts: [ask[0], ask[2]] },
    now: { say: ["Now there's one more ship she wants something out of. The Long Look. The car goes from the line room.", "Don't look into the lamp. And when you're back ... come by. I'm always here. Ha."], opts: [["I'll come by.", null]] },
  } }, () => (personLook(p, null), quotaLeaveNow())); // prettier-ignore
}
function quotaLeaveNow() {
  if (PLACES.gather && typeof gatherGo === "function") return hudTell("The lock is open. The quay is on the other side.", 4);
  stageFade(0, 1.2);
  setTimeout(() => grandDone("quota"), PLAYTEST.now ? 0 : 1500);
}
// the step ends when you stand in the car of the line room
function quotaCarTick(dt) {
  if (!fact("quota.done") || QUEST.step !== "quota" || PLACE.id !== "gather") return;
  const in_ = BODY.x > 65.1 && BODY.x < 67.4 && BODY.z > 12.8 && BODY.z < 15.2 && !WORLD.next?.wait;
  QUOTA.car = in_ ? (QUOTA.car || 0) + dt : 0;
  if (QUOTA.car > 0.8) grandDone("quota");
}

// out on the quay of the Gather: the same lock stands there (content/grand/gather.js), so nothing moves when you go over
function quotaQuay(keep) {
  if (TAILR.over) return;
  TAILR.over = true;
  doorSet(keep, false);
  worldNear("gather", true);
  worldWhen(() => keep.open === 0 && worldReady("gather"), () => worldJoin("gather", { move: [0, 0, 0], then: () => { TAILR.over = false; if (PLACE.doors && PLACE.doors.tail) doorSet(PLACE.doors.tail, true); } })); // prettier-ignore
}

// ---------- how it begins ----------
function quotaGo() {
  // (out of a save in the middle: all of it is where you left it)
  if (fact("quota.begun") && PLACE && /^(tug|tail[AB]|gather)$/.test(PLACE.id)) return void hudLine(fact("quota.done") ? "The line room: the second piece" : quotaRuns() ? "Fill her list: one more ship" : "Fill her list: two ships");
  factSet("quota.begun", true);
  factSet("quota.runs", 0);
  factSet("quota.done", false);
  for (const k of ["quota.wall", "quota.now", "quota.brought", "quota.kept", "quota.short", "quota.false", "quota.told", "quota.hid", "quota.hadek", "quota.piece"]) delete LEDGER.facts[k];
  if (!ringOn()) ringPut({ quiet: true });
  const K = tailKept();
  if (TAIL.run) ((TAIL.run = null), (TAILR.stage = "home"));
  K.now = null;
  K.began = false;
  if (PLACES.gather && typeof gatherGo === "function") {
    hudLine("Her list: Bett's tug lies at the quay");
    return callSafe("gather", gatherGo, "lung");
  }
  quotaTug();
}
// into the tug by itself, out of the black
function quotaTug() {
  stageFade(0, 0.01);
  tailRunBack();
  TAILR.place = null;
  placeStart("tug");
  bodyPlace(-4.6, 0.2, Math.PI);
  hudLine("Fill her list: two ships");
  stageFade(1, 1.6);
  playGo();
}
// the first talk at the chart table: Bett is where you are, and has been for longer
function quotaFirstTalk() {
  const man = fact("taken.man"), ask = [["You've got one too.", "ring"], ["Is that my ship, out there?", "ship"], man && man !== "never" ? ["There was a man with me.", "man"] : ["Did you bring me here?", "line"], ["Does she ever take them off?", "off"], ["What does she want out of these?", "list"]]; // prettier-ignore
  const met = fact("folk.with.bett") > 0;
  return { start: "a", nodes: {
    a: { say: [met ? "There you are. Mind the step, it bites." : "So you're the scrap that talked back. I'm Bett. I had the line on you when they brought you in.", "(They unwind the scarf, and hang it on its hook. Under it is the iron.) I don't wear that in here. She can't see, and I can't be bothered."], opts: ask }, // prettier-ignore
    ring: { say: ["Forty years. You stop feeling the weight. You start feeling when it's quiet.", "She doesn't mean it badly. That's what's the matter with it. You could hate somebody who meant it badly."], opts: ask },
    ship: { say: ["What's left of her. She's tied on behind the winch, under a sheet. I told them the drive was dead.", "It isn't dead. Don't look so pleased. She can hear you being pleased."], opts: ask },
    man: { say: { sold: ["He went off on a relay boat, before you woke up. Somebody wanted him, and paid for him by name.", "He was on his feet. He looked back. I thought you should have that."], stayed: ["Not on this line. You came in alone.", "If he stayed behind, then he had a reason. You've got a ring. Reasons keep."], dead: ["I laid him with the others. There's a place for it, aft. It's tidy.", "I didn't let her put a label on him."] }[man] || ["I only saw you."], opts: ask }, // prettier-ignore
    line: { say: ["I held the winch. Hadek held me. That's how it goes here, there's always somebody holding somebody.", "I'm sorry about it. I say that to everybody, and I've meant it every time, and it's got very thin."], opts: ask },
    off: { say: ["She did, once. A boy with a bad chest. He could go wherever he liked, she said, and she packed him a bag.", "He slept outside her door for a week, and then he asked for it back. She tells that one to new people."], opts: ask }, // prettier-ignore
    list: { say: ["One good piece out of each, for her ship. It's on the slate by the lock. The rest goes by weight, and Hadek comes and weighs.", "Two hulls, then she's happy. Three on the table, and it's your neck, so you choose."], run: () => { tailKept().began = true; factSet("tail.began"); tailSaveNow(); }, opts: [["How does it work, out there?", "rule"], ["And if I keep something?", "keep"], ["I'll look at the table.", null]] }, // prettier-ignore
    rule: { say: ["It knows how far you are from the lock, and how long you've been. First it clears its throat. Then it counts, and then you run.", "But it's only an ear. Crawl in somewhere tight, or get wet, or stand in the steam, and she's got nothing. Then you can breathe. Some people have a little cry."], run: () => hudTell("Close metal, steam, deep water: there she can't count you.", 5), opts: [["And if I keep something?", "keep"], ["And if I fall over in there?", "fall"], ["I'll look at the table.", null]] }, // prettier-ignore
    keep: { say: ["He reads the needle, and he reads my mooring line. So he knows, to a few, what's come in. A few he lets go. He calls it rust.", "He weighs. He never looks in the bag. ... I'm only telling you how it works."], opts: [["How does it work, out there?", "rule"], ["I'll look at the table.", null]] }, // prettier-ignore
    fall: { say: ["Then I wind you in, as I always do. That's the one thing here that's mine: nobody's told me to do that.", "You come home. Your bag doesn't."], opts: [["And if I keep something?", "keep"], ["I'll look at the table.", null]] }, // prettier-ignore
  } }; // prettier-ignore
}
// after the last night: the first time you are aboard again
function quotaAfterTalk() {
  const end = fact("break.end"), coil = (fact("quota.kept") || []).includes("coil"); // prettier-ignore
  const a = {
    all: ["Listen. ... No, you have to listen. That's all of them, not ticking.", "I keep putting the scarf on. There's nothing under it. My neck doesn't know what to do."],
    alone: ["You got out. I saw your lamp go, and I thought, good. And then I thought some other things.", "She let me go in the end, or she forgot me. I've decided not to ask."],
    word: ["Nobody aboard her wears a ring. That's what it says, so I went aboard, and it opened. And I walked straight off again.", "She stood there and let me. She's a dreadful woman, and she kept her word."],
    chair: ["So it's your chair now. ... Nobody's said anything. I'm not saying anything.", "I took mine off with the big shears while you were asleep. I thought I'd tell you, and see what your face did."],
  }[end] || ["Well. Here we are again."]; // prettier-ignore
  return { start: "a", nodes: {
    a: { say: a, opts: [["And now?", "now"], ["What do we do about the Tail?", "tail"]] },
    now: { say: [coil ? "The coil's in. She starts cold. I've been turning her on and off all morning, like a child with a lamp." : "Now I don't know. I've never had a morning with nothing in it. I made the tea three times."], opts: [["What do we do about the Tail?", "tail"]] }, // prettier-ignore
    tail: { say: ["The same, I should think. There's three on the table. Nobody weighs it, nobody counts, and you come home when you're hungry.", "I'd still like somebody to go and look. I'd rather it was somebody who wants to."], opts: [["Then I'll look at the table.", null]] }, // prettier-ignore
  } }; // prettier-ignore
}
// small things Bett says while the ring is on; they come before the old ones
const QUOTA_SMALL = [
  ["I was twenty-six. She was nineteen, and she'd made the first one out of a door handle. I thought it was a present."],
  ["You'll dream that it's going off. Everybody does. You wake up holding it, like a cup."],
  ["Lisk sings at night so that people can talk under it. If you hear her stop, you stop."],
  ["She asked me once if I was happy. I said, what's it to you? She said, I'd write it down."],
  ["Hadek says his is lighter than ours. I've never had the heart to ask him what he thinks that means."],
  ["You know the worst? She remembers my birthday. Nobody else ever has."],
];
// the false piece comes back, the next time you go out
function quotaFalse() {
  if (!fact("quota.false") || fact("quota.falseSaid") || !quotaOn() || TAILR.stage !== "sail" || TAILR.t < 7) return;
  factSet("quota.falseSaid", true);
  factAdd("folk.toll", -1);
  factAdd("ring.debt", 1);
  ringSay([`The piece you brought me from the ${fact("quota.false")}. I rang it, last night. It's a mooring cleat.`, "I've hung it up all the same. I'd like the other one, when you've finished with it."]);
}

addEventListener("DOMContentLoaded", () => {
  const world = worldTick;
  worldTick = dt => {
    if (QUEST.on) (callSafe("quota", quotaTick, dt), quotaCarTick(dt), quotaFalse());
    if (RING.rule && RING.rule.id === "quota" && TAIL.run) TAIL.run.ringLeft = RING.rule.left;
    world(dt);
  };
});

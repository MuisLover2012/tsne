// ===== crime: what you do is seen, remembered, told and reported, and the factions answer it (design: SOCIAL.md) =====
// A crime is { kind, sev 1..5, x, y, victim }: anyone may emit("crime", ...) (a pocket picked, a lock seen picked, a bribe), and the
// core's own events become crimes here: a kill (5), a takedown (4), a person hurt (3), a till robbed (3), shots in the station (1).
// Only on the station's own levels (content/factions.js crimeZones): the raiders' deck has no law.
// Witnesses: everyone with a mind who saw it (in front of them, in the clear) or heard it, sure of it as far as they saw it: close,
// lit, and you not in someone else's uniform. Each remembers it (18wd) and then decides, the same way every time:
//   score = certainty + loyal − fear (if you stand within 4 m) + sev × 10 − the bother of it − that faction's fear of you
//   over 100 they report it (a warden at once over the radio; a person of the level runs to the warden; anyone else goes to tell
//   someone, 20 to 90 s, and talking to them first can stop it: hush money, a word, a threat); 60 to 100 they tell their ties, half
//   as sure; less, they only remember. Paid or blackmailed witnesses (a hold, `crimeHold`) never report.
// A report adds heat (sev × certainty/100 × 10) to the witness's faction (no faction: the wacht), and a share of it to that faction's
// allies one station shift later. Heat makes you wanted, per faction: 1 the wardens question you on sight (pay the fine, talk your way
// out, or walk off and be wanted more), 2 that faction's shops refuse you and patrols look harder at faces, 3 its armed people come
// for you on sight. Heat cools while none of them sees you; a fine, a new disguise and a wiped record (wipeRecord) bring it down.
// Respect (paid deals) makes fines smaller; fear (violence against them) makes their people slower to report.
// Life-scene cast who snap (18wd mindSnap) are lifted out of their scene into a real person of the level who fights or runs.
const FACTIONS = {},
  CRIME_ZONES = new Set();
const CRIME_CFG = {
  see: 12, // how far a witness sees a crime, and how wide (radians either side of where they face)
  cone: 1.7,
  hear: { shot: 14, disturbance: 14, kill: 8, hurt: 8, rob: 6, takedown: 2.5 }, // how far it is heard (else 3)
  heard: 40, // how sure a witness who only heard it is, at best
  bother: 40, // what reporting costs anyone, in the score
  report: 100, // the score over which they report, and from which they gossip
  gossip: 60,
  near: 4, // you this close: their fear holds them back
  wanted: [20, 45, 75], // heat for wanted 1, 2, 3
  shift: 8 * 60, // station minutes before heat reaches an ally
  decay: 2, // heat lost a station hour while none of a faction sees you
  eyes: 9, // how far a faction's people know your face
  ask: 3.2, // how close a warden of a scene must be to call you over
  askEvery: 120, // station minutes between two questionings
  walk: 8, // heat for walking off on a warden
  denied: 25, // heat a good lie takes off
  disguise: 0.6, // a new uniform: heat kept
};
const CRIME = {
  heat: {}, // by faction, 0..100
  lv: {}, // the wanted level each stands at now
  respect: {},
  fear: {},
  up: {}, // a fine raised by a lie that failed, by faction
  pend: [], // heat on its way to an ally: { f, heat, at (station minute) }
  reports: [], // witnesses on their way to report: { key, p, f, heat, sev, kind, t }
  hold: {}, // mind keys that never report you (paid off, blackmailed, scared quiet)
  gone: {}, // life cast lifted out and killed: "scene.cast" -> level, hidden when the scene is made again
  log: [], // the last crimes: { kind, sev, m }
  recent: [], // crimes of the last seconds, so a takedown that kills is one crime
  watched: {}, // the factions whose people see you now
  asked: -1e9,
  shotT: -1e9,
};
// how a crime moves the feelings of those who see it (18wd PROVOKE kinds)
const CRIME_FEEL = { kill: "kill", takedown: "hurt", hurt: "hurt", rob: "rob", disturbance: "shot" };
// what a witness says as they set off to tell
const CRIME_REPORT = ["Someone needs to hear about this.", "I saw that. I saw you.", "Wardens! Somebody!"];
// what the HUD and the thoughts say of a wanted level
const WANTED_HUD = ["", "KNOW YOUR FACE", "SHOPS SHUT TO YOU", "HOSTILE ON SIGHT"],
  WANTED_SAY = ["", "They will want a word.", "Their doors are shut to you.", "They will not ask first."];

// a faction (content/factions.js)
function addFaction(id, def) {
  FACTIONS[id] = { id, allies: {}, members: [], hostileAt: 0, ...def };
}
// the levels where the law holds
function crimeZones(list) {
  for (const id of list) CRIME_ZONES.add(id);
}
// is this level one where a crime is a crime
const crimeZone = () => CRIME_ZONES.has(LEVEL.id);
// the faction someone answers to: their mind's, else by name from the factions' lists, else none
function factionOf(p) {
  const f = mindOf(p).d.faction;
  if (f) return f;
  for (const id in FACTIONS) if (FACTIONS[id].members.includes(p.name)) return id;
  return null;
}
// heat with a faction, and the wanted level it makes
const heatOf = f => CRIME.heat[f] || 0;
const wantedOf = f => CRIME_CFG.wanted.filter(h => heatOf(f) >= h).length;

// ---- heat and wanted ----
// heat with a faction moves (up or down), and the wanted level follows
function crimeHeat(f, add) {
  CRIME.heat[f] = clamp(heatOf(f) + add, 0, 100);
  crimeWanted(f);
}
// the wanted level is worked out again: a change is told (emit "wanted") and, going up, thought
function crimeWanted(f, quiet) {
  const lv = wantedOf(f),
    was = CRIME.lv[f] || 0;
  if (lv === was) return;
  CRIME.lv[f] = lv;
  dropMods("crime");
  if (Object.values(CRIME.lv).some(v => v >= 2)) addMod("crime", "disguise", { mul: 1.5 }); // patrols look at faces
  if (quiet) return;
  emit("wanted", { f, lv, was });
  if (lv > was) mindThought(`Word has reached ${FACTIONS[f] ? FACTIONS[f].short : f}. ${WANTED_SAY[lv]}`);
}
// a hacking panel (18wg) or anything else wipes a faction's record of you: its heat and what is on its way to it
function wipeRecord(f) {
  CRIME.heat[f] = 0;
  CRIME.up[f] = 1;
  CRIME.pend = CRIME.pend.filter(x => x.f !== f);
  crimeWanted(f);
}
// someone will never report you now (a bribe, blackmail, a threat that landed): any report of theirs stops
function crimeHold(p) {
  CRIME.hold[mindKey(p)] = true;
  CRIME.reports = CRIME.reports.filter(r => r.p !== p);
  if (p.state === "creport") ((p.state = "calm"), (p.path = null));
}
// would they never report you
const crimeHeld = p => !!CRIME.hold[mindKey(p)] || mindRemembers(p, "paid"); // a won hold (18we crimeHold); a failed blackmail is no hold

// ---- a crime and its witnesses ----
// a crime happens: who saw it remembers it, and decides whether to tell
function crimeAt(c) {
  if (!crimeZone()) return;
  CRIME.recent = CRIME.recent.filter(r => TIME - r.t < 3);
  const prev = c.victim && CRIME.recent.find(r => r.victim === c.victim);
  if (prev && prev.sev >= c.sev) return; // (the kill that ends a takedown is the same crime)
  c.t = TIME;
  CRIME.recent.push(c);
  CRIME.log = CRIME.log.concat({ kind: c.kind, sev: c.sev, m: CLOCK.m }).slice(-8);
  const vf = c.victim && c.sev >= 3 && factionOf(c.victim);
  if (vf) CRIME.fear[vf] = Math.min(100, (CRIME.fear[vf] || 0) + c.sev * 3);
  for (const w of crimeWitnesses(c)) crimeWitness(w, c);
}
// everyone with a mind who saw or heard it, and how sure they are it was you: [{ o (from mindsAbout), c }]
function crimeWitnesses(c) {
  const out = [],
    hear = (CRIME_CFG.hear[c.kind] ?? 3) * (c.quiet ? 0.3 : 1),
    face = P.disguise && !P.disguise.blown ? 0.5 : 1; // in a uniform they saw a warden, not you
  for (const o of mindsAbout()) {
    if (o.p.dead || o.p.story) continue;
    if (o.p === c.victim) {
      if (c.kind !== "kill" && c.kind !== "takedown") out.push({ o, c: 100 * face }); // the one it was done to knows
      continue;
    }
    const d = Math.hypot(o.x - c.x, o.y - c.y),
      clear = d < CRIME_CFG.see && los(o.x, o.y, c.x, c.y),
      sees = clear && Math.abs(angDiff(o.fa, Math.atan2(c.y - o.y, c.x - o.x))) < CRIME_CFG.cone,
      hears = d < hear && (clear || d < hear / 2),
      sure = sees ? (100 - d * 3) * (0.6 + 0.4 * (P.lit ?? 1)) : hears ? CRIME_CFG.heard - d * 2 : 0;
    if (sure * face >= 10) out.push({ o, c: Math.round(sure * face) });
  }
  return out;
}
// one witness takes it in: remembers, is moved by it (the people of a scene; the level's are moved by 13j already), and decides
function crimeWitness({ o, c: sure }, c) {
  const p = o.p,
    M = mindOf(p);
  mindRemember(p, "crime", Math.min(3, c.sev * 0.6), sure);
  if ((o.L || c.own) && CRIME_FEEL[c.kind] && mindProvoke(p, CRIME_FEEL[c.kind]) === "fight") return;
  if (crimeHeld(p)) return;
  const f = factionOf(p) || "wacht",
    near = Math.hypot(P.x - o.x, P.y - o.y) < CRIME_CFG.near,
    score = sure + M.T.loyal - (near ? M.s.fear : 0) + c.sev * 10 - CRIME_CFG.bother - (CRIME.fear[f] || 0) / 2;
  if (score > CRIME_CFG.report) crimeReportStart(p, f, c, sure);
  else if (score >= CRIME_CFG.gossip) crimeGossip(p, c, sure);
}
// they tell the people they are close to, half as sure
function crimeGossip(p, c, sure) {
  for (const t of mindOf(p).d.ties || []) mindRemember({ id: t.to }, "crime", Math.min(3, c.sev * 0.6), sure / 2);
}

// ---- reports ----
// is this one a warden of the level (13j) a reporter can run to
const crimeGuard = () => PEOPLE.find(o => o.role === "guard" && !o.dead && !o.enemy);
// a witness sets off to report: wardens at once over the radio, the level's people run to the warden, the rest take a while
function crimeReportStart(p, f, c, sure) {
  const heat = (c.sev * sure) / 10,
    have = CRIME.reports.find(r => r.p === p);
  if (have) return void ((have.heat = Math.max(have.heat, heat)), (have.sev = Math.max(have.sev, c.sev)));
  const M = mindOf(p),
    r = { key: mindKey(p), p, f, heat, sev: c.sev, kind: c.kind, t: clamp(90 - c.sev * 10 - M.T.loyal / 2, 20, 90) };
  if (f === "wacht" && (M.d.armed || p.role === "guard")) return crimeReportLand(r);
  CRIME.reports.push(r);
  if (PEOPLE.includes(p) && p.role !== "guard" && crimeGuard() && ["calm", "cower", "flee"].includes(p.state)) {
    p.state = "creport";
    p.path = null;
  }
  bark(p, CRIME_REPORT[mindHash(mindKey(p)) % CRIME_REPORT.length], 1);
}
// a report gets through: heat with their faction now, and with its allies a shift later
function crimeReportLand(r) {
  CRIME.reports = CRIME.reports.filter(q => q !== r);
  crimeHeat(r.f, r.heat);
  for (const a in FACTIONS[r.f].allies)
    CRIME.pend.push({ f: a, heat: r.heat * FACTIONS[r.f].allies[a], at: CLOCK.m + CRIME_CFG.shift });
  emit("report", { who: r.p, f: r.f, heat: r.heat, kind: r.kind });
}
// every frame: reporters run to the warden or count down (talking to them holds them), and heat reaches the allies in time
function crimeReportTick(dt) {
  for (const r of CRIME.reports.slice()) {
    const p = r.p;
    if (p.dead || p.enemy) {
      CRIME.reports = CRIME.reports.filter(q => q !== r); // taken down, or they came at you instead
      continue;
    }
    if (TALK.p === p) continue;
    if (p.state !== "creport") {
      if ((r.t -= dt) <= 0) crimeReportLand(r);
      continue;
    }
    const g = crimeGuard();
    p.act = "run";
    if (!g) p.state = "cower";
    else if (steer(p, g.x, g.y, PPL.run, dt) || Math.hypot(g.x - p.x, g.y - p.y) < 1.3) {
      bark(p, "Warden! That one, there!", 1);
      p.state = "cower";
      p.quiet = 0;
      crimeReportLand(r);
    }
  }
  for (const x of CRIME.pend.slice())
    if (CLOCK.m >= x.at) ((CRIME.pend = CRIME.pend.filter(q => q !== x)), crimeHeat(x.f, x.heat));
}

// ---- the factions' eyes: questioned, refused, hunted ----
// can this one of the minds about you see you
function crimeSees(o, far) {
  const d = Math.hypot(P.x - o.x, P.y - o.y);
  return d < far && Math.abs(angDiff(o.fa, Math.atan2(P.y - o.y, P.x - o.x))) < 1.2 && los(o.x, o.y, P.x, P.y);
}
// four times a second: which factions see you; a wanted face is questioned by a warden, or hunted
function crimeEyes() {
  CRIME.watched = {};
  if (!crimeZone() || CUT.on || INTRO.lock || INTRO.ride || DEAL.id) return;
  for (const o of MINDS.seen) {
    const f = factionOf(o.p);
    if (!f || o.p.story || (o.L && (o.L.story || o.L.held)) || !crimeSees(o, CRIME_CFG.eyes)) continue;
    CRIME.watched[f] = 1;
    const lv = CRIME.lv[f] || 0,
      F = FACTIONS[f],
      armed = mindOf(o.p).d.armed || o.p.role === "guard";
    if (!armed || !lv) continue;
    if (F && F.hostileAt && lv >= F.hostileAt) crimeHunt(o);
    else if (f === "wacht" && !TALK.p && !(P.disguise && !P.disguise.blown) && CLOCK.m - CRIME.asked > CRIME_CFG.askEvery)
      crimeAsk(o);
  }
}
// one of them comes for you: a person of the level draws, a scene's warden is lifted out to do it
function crimeHunt(o) {
  if (PEOPLE.includes(o.p)) return turnHostile(o.p, "That's the one. Take them!");
  bark(o.p, "That's the one!", 1);
  crimeLift(o.L, o.id, "fight");
}
// a warden questions you: one of the level walks up to you (13j's confront), one of a scene calls you over when you are close
function crimeAsk(o) {
  const p = o.p;
  if (PEOPLE.includes(p)) {
    CRIME.asked = CLOCK.m;
    crimeTalkOn(p, "ask");
    Object.assign(p, { state: "confront", path: null, runT: 0 });
    return bark(p, "You. A word.", 1);
  }
  if (Math.hypot(P.x - o.x, P.y - o.y) > CRIME_CFG.ask) return;
  CRIME.asked = CLOCK.m;
  Object.assign(p, { x: o.x, y: o.y, fa: o.fa });
  crimeTalkOn(p, "ask");
  chatWith(p, o.L, o.id, true);
  startTalk(p, "ask");
}

// ---- the talks: a warden's questions, a keeper who won't serve you, a witness you catch before they tell ----
// put someone's talk over to this system's for now (their own comes back when it is over)
function crimeTalkOn(p, open) {
  if (p.talk !== crimeTalk) p.crimeWas = p.talk;
  Object.assign(p, { talk: crimeTalk, crimeOpen: open, crimeTried: false, crimeDone: false });
}
// their own talk back; walking off on a warden's questions makes you wanted more
function crimeTalkOff(p) {
  if (p.crimeOpen === "ask" && !p.crimeDone) crimeWalk(p);
  p.talk = p.crimeWas;
  p.crimeOpen = p.crimeWas = null;
}
// what a fine comes to: more the hotter you are and after a lie that failed, less with their respect
const crimeFine = f =>
  Math.max(2, Math.round((5 + heatOf(f) / 2) * (CRIME.up[f] || 1) * (1 - Math.min(50, CRIME.respect[f] || 0) / 100)));
// they are done with you: a warden of the level goes back to the day
function crimeSettle(p, line) {
  p.crimeDone = true;
  p.crimeSay = line;
  if (p.state === "confront") ((p.state = "calm"), (p.path = null));
  return "said";
}
// you pay the fine (or square it with a keeper): that faction's heat is gone
function crimePay(p, f, fine) {
  S.cr -= fine;
  wipeRecord(f);
  CRIME.respect[f] = Math.min(100, (CRIME.respect[f] || 0) + 2);
  return crimeSettle(p, "Paid. Keep it that way.");
}
// you walk off on a warden: wanted more
function crimeWalk(p) {
  crimeHeat("wacht", CRIME_CFG.walk);
  mindProvoke(p, "insult");
  crimeSettle(p, "");
  return null;
}
// the read on a lie to a warden: their loyalty, wariness and your heat against Nerve, their trust and a uniform
function crimeDenyRead(p, f) {
  const { T, s } = mindOf(p);
  return readOpt(
    p,
    heatOf(f) + T.loyal / 2 + T.wary / 4,
    stat("persuade", 0) + rankOf("nrv") * 5 + (s.trust - 45) / 2 + (P.disguise ? 20 : 0),
    150,
    "deny",
  );
}
// "It wasn't me.": it lands or it doesn't, and a lie caught raises the fine
function crimeDeny(p, f) {
  p.crimeTried = true;
  if (crimeDenyRead(p, f).ok) {
    crimeHeat(f, -CRIME_CFG.denied);
    return crimeSettle(p, "...Fine. Go. I'll be watching you.");
  }
  mindProvoke(p, "caught");
  CRIME.up[f] = 1.5;
  mindThought("They have heard that one before. The fine just went up.");
  return "ask";
}
// the reads on stopping a witness: hush money (greed against loyalty), a word (Nerve), a threat (Body and a gun against nerve)
function hushRead(p, how) {
  const { T, s } = mindOf(p),
    r = CRIME.reports.find(q => q.p === p),
    sev = r ? r.sev : 1;
  if (how === "pay") return readOpt(p, T.loyal + sev * 5, T.greed + 20, 120, "hushPay");
  if (how === "talk")
    return readOpt(p, T.loyal + sev * 8 + s.anger / 2, stat("persuade", 0) + rankOf("nrv") * 6 + s.trust / 2, 150, "hushTalk");
  return readOpt(p, T.nerve + T.pride / 2, rankOf("body") * 8 + (S.armed ? 30 : 0) + s.fear / 2, 150, "hushThreat");
}
// what keeping quiet costs: more for a worse crime and a more loyal witness
function hushPrice(p) {
  const r = CRIME.reports.find(q => q.p === p);
  return Math.max(2, Math.round((r ? r.sev : 1) * 2 * (1 + mindOf(p).T.loyal / 100)));
}
// what a witness says to each way of stopping them, when it works and when it doesn't, and the thought after a miss
const HUSH = {
  pay: ["...I didn't see anything. Nothing at all.", "Keep your cells.", "Not for sale. Not for that."],
  talk: ["...Fine. Not my business anyway.", "No. Someone has to say it.", "Loyal. Words won't move them."],
  threat: ["Okay. Okay! I saw nothing.", "Is that a threat? Now I'm really telling.", "Not scared enough of you. Yet."],
};
// one try at stopping a witness: it works and they never tell, or it fails and they hurry
function hushTry(p, how) {
  p.crimeTried = true;
  const r = CRIME.reports.find(q => q.p === p),
    price = hushPrice(p);
  if (hushRead(p, how).ok) {
    if (how === "pay") {
      S.cr -= price;
      mindRemember(p, "paid", 1);
      emit("crime", { kind: "bribe", sev: 1, x: P.x, y: P.y, victim: p });
    }
    if (how === "threat") (mindRemember(p, "threatened", 2), mindProvoke(p, "threat"));
    crimeHold(p);
    return crimeSettle(p, HUSH[how][0]);
  }
  if (r) r.t *= 0.5;
  mindThought(HUSH[how][2]);
  p.crimeSay = HUSH[how][1];
  if (how === "threat") mindProvoke(p, "threatFail");
  else mindFeel(p, { anger: 10, pat: -30 });
  return "said";
}
// the talk's nodes: { text, opts: [[answer, what it does, read bar]] } (13k)
const CRIME_TALK = {
  ask: p => {
    const fine = crimeFine("wacht"),
      last = CRIME.log[CRIME.log.length - 1];
    return {
      text: `You match a description${last ? " from a " + last.kind : ""}. Explain yourself, or pay the fine.`,
      opts: [
        S.cr >= fine && [`Pay the fine. (${fine} cells)`, () => crimePay(p, "wacht", fine)],
        !p.crimeTried && ["It wasn't me.", () => crimeDeny(p, "wacht"), crimeDenyRead(p, "wacht")],
        ["Walk away.", () => crimeWalk(p)],
      ].filter(Boolean),
    };
  },
  refuse: p => {
    const f = factionOf(p),
      fine = crimeFine(f);
    return {
      text: "Not to you. Word is out about you. Square it with us first.",
      opts: [S.cr >= fine && [`Square it. (${fine} cells)`, () => crimePay(p, f, fine)], ["Leave.", () => null]].filter(Boolean),
    };
  },
  hush: p => {
    const price = hushPrice(p),
      t = !p.crimeTried;
    return {
      text: "I saw what you did. Someone should hear about it.",
      opts: [
        t && S.cr >= price && [`You saw nothing. (${price} cells)`, () => hushTry(p, "pay"), hushRead(p, "pay")],
        t && ["It's better for everyone if you keep quiet.", () => hushTry(p, "talk"), hushRead(p, "talk")],
        t && ["Talk and you're next.", () => hushTry(p, "threat"), hushRead(p, "threat")],
        ["Leave.", () => null],
      ].filter(Boolean),
    };
  },
  said: p => ({ text: p.crimeSay || "...", opts: [["Leave.", () => null]] }),
};
// the talk itself: where it opens (questions, a refusal, a witness caught), then its nodes
function crimeTalk(p, node) {
  if (!CRIME_TALK[node]) node = p.crimeOpen;
  return CRIME_TALK[node](p);
}
// a talk opens: with a witness on their way to report, or a keeper of a faction you are wanted by (2+), it is this system's
on("talk", ({ who }) => {
  if (who.talk === crimeTalk) return;
  const f = factionOf(who),
    keeper = Object.values(TRADERS).some(T => T.who === who.name) || who.role === "vendor";
  if (CRIME.reports.some(r => r.p === who)) crimeTalkOn(who, "hush");
  else if (keeper && f && (CRIME.lv[f] || 0) >= 2) crimeTalkOn(who, "refuse");
});
on("talkend", ({ who }) => who && who.talk === crimeTalk && who.state !== "confront" && crimeTalkOff(who));
// E on a person of the level running to the warden: stop them and talk
on("prompt", A => {
  if (TALK.p) return;
  const p = personInFront(1.6);
  if (p && p.state === "creport") ((A.t = "Stop " + p.name), (A.cb = () => startTalk(p, "hello")));
});

// ---- life cast who snap: lifted out of their scene into a person of the level ----
// open places 5 to 14 cells from (x, y), furthest first: where someone lifted out of a scene runs to hide
function crimeHides(x, y) {
  const out = [];
  for (let gy = 1; gy < MH - 1; gy += 2)
    for (let gx = 1; gx < MW - 1; gx += 2) {
      const d = Math.hypot(gx + 0.5 - x, gy + 0.5 - y);
      if (d > 5 && d < 14 && !solid(gx + 0.5, gy + 0.5)) out.push([gx + 0.5, gy + 0.5, d]);
    }
  out.sort((a, b) => b[2] - a[2]);
  return out.length ? out.slice(0, 4).map(h => [h[0], h[1]]) : [[x, y]];
}
// scene L's `id` steps out of it: hidden there, and a person of the level (13j) in their place, looks and mind and all, who does `to`
function crimeLift(L, id, to) {
  const a = L.sc.actors[id];
  if (!a || a.hidden) return null;
  const sp = lifeSpeaker(L, id),
    s = actorAt(L.sc, id, L.t),
    mk = LEVEL.market || (LEVEL.market = {}),
    spot = "lift." + sp.id;
  if (TALK.p === sp) endTalk();
  a.hidden = true;
  mk[spot] = { x: s.x, y: s.y, fa: s.fa };
  if (!mk.hide || !mk.hide.length) mk.hide = crimeHides(s.x, s.y);
  const p = addPerson(
    {
      id: sp.id, // the same id: the same mind
      name: sp.name,
      voice: sp.voice,
      role: "citizen",
      wear: a.look,
      armed: !!mindOf(sp).d.armed,
      tasks: [{ at: spot, act: "watch", t: [999, 999] }],
      bonds: {},
      lifted: true,
    },
    mk[spot],
  );
  for (const r of CRIME.reports) if (r.p === sp) r.p = p;
  if (to) mindAct(p, to);
  return p;
}
// someone of a scene snapped (18wd): lift them out to do it (never the story's own people, nor a scene that holds you)
function crimeSnap(sp, to) {
  if (!sp || !sp.id || PEOPLE.includes(sp) || !String(sp.id).includes(".")) return;
  const i = sp.id.indexOf("."),
    L = lifeOf(sp.id.slice(0, i)),
    id = sp.id.slice(i + 1);
  if (!L || L.story || L.held || L.hidden) return;
  crimeLift(L, id, to);
}
on("mind:snap", d => d && crimeSnap(d.who, d.to));
// the person a kill or a hurt was done to: a person of the level, or the one a turned warden (13j turnHostile) was
const crimePerson = who => PEOPLE.find(q => q === who || q.enemy === who);

// ---- the core's events as crimes ----
on("crime", c => c && crimeAt({ ...c, own: true }));
on("kill", d => {
  if (!d || !d.who) return;
  const p = crimePerson(d.who);
  if (p && p.lifted) CRIME.gone[p.id] = LEVEL.id;
  crimeAt({ kind: "kill", sev: 5, x: d.who.x, y: d.who.y, victim: p || d.who });
});
on("hurt", d => {
  const p = d && d.who && crimePerson(d.who);
  if (p && !brawling(p)) crimeAt({ kind: "hurt", sev: 3, x: p.x, y: p.y, victim: p });
});
on("takedown", d => d && d.who && crimeAt({ kind: "takedown", sev: 4, x: d.who.x, y: d.who.y, victim: d.who, quiet: true }));
on("rob", d => d && d.who && crimeAt({ kind: "rob", sev: 3, x: d.who.x, y: d.who.y, victim: d.who }));
on("shot", d => {
  if (!d || d.quiet || TIME - CRIME.shotT < 5) return;
  CRIME.shotT = TIME;
  crimeAt({ kind: "disturbance", sev: 1, x: d.x, y: d.y });
});
// a fresh uniform: they look for someone else
on("disguise", d => {
  if (!d || !d.on || d.blown) return;
  for (const f in CRIME.heat) ((CRIME.heat[f] *= CRIME_CFG.disguise), crimeWanted(f));
});
// a paid deal earns that faction's respect
on("mind:remember", d => {
  const f = d && d.k === "paid" && factionOf(d.who);
  if (f) CRIME.respect[f] = Math.min(100, (CRIME.respect[f] || 0) + 2 * d.sev);
});
// every frame: reports, heat cooling where none of them sees you, and four times a second their eyes
function crimeTick(dt) {
  crimeReportTick(dt);
  for (const f in CRIME.heat) if (CRIME.heat[f] > 0 && !CRIME.watched[f]) crimeHeat(f, (-CRIME_CFG.decay * dt * CLOCK.rate) / 60);
  CRIME.eyeT = (CRIME.eyeT || 0) - dt;
  if (CRIME.eyeT <= 0) ((CRIME.eyeT = 0.25), crimeEyes());
}
on("tick", d => d && crimeTick(d.dt));
// a new room: reports still under way get through, and the dead stay out of their scenes
on("reset", () => {
  for (const r of CRIME.reports.slice()) crimeReportLand(r);
  for (const key in CRIME.gone) {
    const i = key.indexOf("."),
      L = lifeOf(key.slice(0, i)),
      a = L && L.sc.actors[key.slice(i + 1)];
    if (a && CRIME.gone[key] === LEVEL.id) a.hidden = true;
  }
});
// the HUD's line under the stealth meter: how wanted you are, the worst faction first (13n alertHud)
on("hudbits", bits => {
  const top = Object.keys(CRIME.lv).sort((a, b) => CRIME.lv[b] - CRIME.lv[a])[0];
  if (top && CRIME.lv[top])
    bits.push(`<b style="color:#d9a066">${FACTIONS[top].short.toUpperCase()} ${WANTED_HUD[CRIME.lv[top]]}</b>`);
});
// how you stand with each faction, for the suit menu's Character page (18b)
function crimeStanding() {
  const words = ["clean", "known", "shunned", "hunted"],
    out = Object.keys(FACTIONS)
      .filter(f => heatOf(f) >= 1)
      .map(f => FACTIONS[f].short + ": " + words[wantedOf(f)]);
  return out.length ? out.join(" · ") : "clean";
}
// a fresh game: no record anywhere
function crimeClear() {
  Object.assign(CRIME, { heat: {}, lv: {}, respect: {}, fear: {}, up: {}, pend: [], reports: [], hold: {}, gone: {}, log: [] });
  dropMods("crime");
}
on("newgame", crimeClear);
saveable(
  "crime",
  () => ({
    heat: CRIME.heat,
    respect: CRIME.respect,
    fear: CRIME.fear,
    up: CRIME.up,
    pend: CRIME.pend,
    hold: CRIME.hold,
    gone: CRIME.gone,
    log: CRIME.log,
  }),
  d => {
    crimeClear();
    Object.assign(CRIME, d || {});
    for (const f in CRIME.heat) crimeWanted(f, true);
  },
);

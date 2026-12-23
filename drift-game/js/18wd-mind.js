// ===== minds: who everyone is underneath, how they feel right now and what they remember of you (design: SOCIAL.md) =====
// Every person you can talk to has a mind, the people of the levels (13j) and the named cast of the life scenes (18v) alike:
//   traits   six fixed numbers 0..100 nobody shows you: greed, pride, nerve, temper, loyal (to their boss or faction), wary.
//            From content/minds.js (addMind), or worked out from their name, so the same person is always the same person.
//   feelings anger, fear, trust and patience (0..100) that move with what you do and slide back to rest by themselves: fear
//            fast, anger slower the hotter their temper, patience fills once you stop pushing; trust does not slide.
//   memory   what they saw you do: [{ k, sev, c }] (paid, helped, threatened, robbed, insulted, blackmailed, crime): it sets
//            where anger and trust rest, so a person you threatened yesterday starts today's talk angry. Certainty fades.
//   ties     who they are close to ({ to, kind }): gossip and reports travel along them, and so does leverage.
//   secrets  [{ id, n, hint, proof }]: what they hide, and the thing that proves it (an item id, 18wg/18we).
// Nothing here rolls a die. An action compares what they resist with what you bring (Resist vs Lever): it works when your
// lever reaches their resist, always. What Focus buys is how well you READ it: every answer that pushes someone carries a
// small bar (readOpt), their resist as a band and your lever as a tick; the band narrows with Focus and with studying them
// unseen. The talk box shows their tells (mindTells): posture at Focus 0, their strongest trait at 3, what works at 6, all
// of it and a hint of a secret at 9. Pushing too far makes them fight or run (mindSnap): hard to set off, and set by who they are.
const MIND_DEF = {}, // by mind key: { name, traits, faction, ties, secrets, trust, armed, tells }
  MIND_ALIAS = {}, // a person's id, a scene cast's "scene.cast" or bare cast id -> its mind key
  MINDS = { st: {}, seen: [] }; // st: feelings and memory by key; seen: the minds about you now ({ p, x, y, fa }, 4 times a second)
const TRAITS = ["greed", "pride", "nerve", "temper", "loyal", "wary"];
// how a trait reads in a word, low and high
const TRAIT_WORD = {
  greed: ["open-handed", "greedy"],
  pride: ["humble", "proud"],
  nerve: ["skittish", "steady"],
  temper: ["even", "hot-headed"],
  loyal: ["for sale", "loyal"],
  wary: ["trusting", "watchful"],
};
// what each thing you do does to someone's feelings (fear, anger, trust, wary), before their traits weigh it
const PROVOKE = {
  shot: { fear: 40, anger: 15 }, // a gun fired near them
  aimed: { fear: 20 }, // a gun drawn on them
  hurt: { fear: 45, anger: 30 }, // someone hurt in front of them
  kill: { fear: 70, anger: 25 },
  body: { fear: 35, anger: 5 },
  rob: { fear: 30, anger: 30 },
  insult: { anger: 10, trust: -4 }, // a lowball or a slight
  threat: { fear: 25, anger: 10 }, // a threat that lands
  threatFail: { anger: 25, wary: 10 }, // a threat that doesn't
  caught: { anger: 30, trust: -20, wary: 25 }, // a hand caught in their pocket, a lie caught out
  exposed: { anger: 40, trust: -30 }, // their secret said where others can hear (times pride)
  paid: { trust: 6 },
  helped: { trust: 12 },
};
// where memory moves a feeling's rest: anger and trust per kind of memory, at full certainty
const MEM_REST = {
  paid: [0, 4],
  helped: [-5, 10],
  threatened: [12, -10],
  robbed: [25, -25],
  insulted: [4, -3],
  blackmailed: [20, -20],
  crime: [6, -8],
  caught: [15, -15],
};
const MIND = { see: 9, studyMax: 10, studyCone: 0.35, memMax: 12, fade: 1 / 90 }; // fade: certainty lost a second (of 100)

const MIND_KINDS = []; // [{ re, def }]: what everyone of a kind shares (by name: "Warden", "Dock hand"), each still a mind of their own
// a person or a cast member as its own mind
function addMind(key, def) {
  MIND_DEF[key] = def;
  for (const id of [key, ...(def.who || [])]) MIND_ALIAS[id] = key;
}
// what everyone whose name matches shares (faction, a lean of the traits); each keeps their own feelings and memory
function addMindKind(re, def) {
  MIND_KINDS.push({ re, def });
}
// a whole number from a word, the same every time (for traits nobody wrote down, and where the band sits round the truth)
function mindHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
// a number 0..1 from a word and a salt
const mindRand = (s, salt) => (mindHash(s + "/" + salt) % 1000) / 1000;
// which mind a person is: written down by id, by scene and cast, by bare cast id, or by name; else its own id
function mindKey(p) {
  const id = String(p.id || p.name || "?"),
    cast = id.includes(".") ? id.slice(id.indexOf(".") + 1) : null;
  return MIND_ALIAS[id] || (cast && MIND_ALIAS[cast]) || (p.name && MIND_ALIAS[p.name]) || id;
}
// their traits: as written, the rest worked out from the key (between 15 and 85, so nobody is extreme unless written so)
function mindTraits(key) {
  const d = MIND_DEF[key],
    t = {};
  for (const k of TRAITS) t[k] = d && d.traits && d.traits[k] != null ? d.traits[k] : Math.round(15 + 70 * mindRand(key, k));
  return t;
}
// a mind: { key, T traits, s feelings and memory, d its data }; feelings start at rest the first time
function mindOf(p) {
  const key = mindKey(p);
  if (!MIND_DEF[key] && p.name) {
    const kind = MIND_KINDS.find(k => k.re.test(p.name));
    if (kind) MIND_DEF[key] = { ...kind.def, kind: true };
  }
  const d = MIND_DEF[key] || {},
    T = mindTraits(key);
  let s = MINDS.st[key];
  if (!s) s = MINDS.st[key] = { anger: 0, fear: 0, trust: d.trust ?? 45, pat: 100, wary: 0, study: 0, mem: [], last: null };
  return { key, T, s, d };
}
// where anger and trust rest, from what they remember of you
function mindRest(M) {
  let anger = 0,
    trust = M.d.trust ?? 45;
  for (const m of M.s.mem) {
    const r = MEM_REST[m.k];
    if (r) ((anger += (r[0] * m.sev * m.c) / 100), (trust += (r[1] * m.sev * m.c) / 100));
  }
  return { anger: clamp(anger, 0, 60), trust: clamp(trust, 0, 100) };
}
// they remember something you did (sev 1..3, certainty 0..100); the same kind again only makes it surer and heavier
function mindRemember(p, k, sev = 1, c = 100) {
  const M = mindOf(p),
    m = M.s.mem.find(x => x.k === k);
  if (m) ((m.sev = Math.min(3, m.sev + sev * 0.5)), (m.c = Math.max(m.c, c)));
  else M.s.mem.push({ k, sev, c });
  if (M.s.mem.length > MIND.memMax) M.s.mem.shift();
  M.s.trust = Math.min(M.s.trust, mindRest(M).trust + 10); // a bad memory pulls trust down at once
  emit("mind:remember", { who: p, k, sev, c });
}
// do they remember this of you (at least this sure)?
const mindRemembers = (p, k, c = 30) => mindOf(p).s.mem.some(m => m.k === k && m.c >= c);
// move their feelings, weighed by who they are: the proud anger more, the nervy fear more, the wary get warier
function mindFeel(p, d, k = 1) {
  const { T, s } = mindOf(p);
  if (d.fear) s.fear = clamp(s.fear + d.fear * k * (1.4 - T.nerve / 100), 0, 100);
  if (d.anger) s.anger = clamp(s.anger + d.anger * k * (0.6 + (T.pride + T.temper) / 200), 0, 100);
  if (d.trust) s.trust = clamp(s.trust + d.trust * k, 0, 100);
  if (d.wary) s.wary = clamp(s.wary + d.wary * k * (0.5 + T.wary / 100), 0, 100);
  if (d.pat) s.pat = clamp(s.pat + d.pat * k, 0, 100);
}
// something you did reaches them: their feelings move, and it may tip them over (mindSnap). Returns "fight", "flee" or null
function mindProvoke(p, kind, k = 1) {
  if (!PROVOKE[kind]) return null;
  mindFeel(p, PROVOKE[kind], kind === "exposed" ? k * (0.5 + mindOf(p).T.pride / 100) : k);
  return mindSnap(p);
}
// what they do now: fight when anger and temper beat fear (and they have the nerve), run when fear beats nerve, else nothing.
// You armed and them not takes the fight out of most people. Set off once per climb: it fires again only after they settle.
function mindVerdict(p) {
  const { T, s, d } = mindOf(p),
    armed = p.armed || d.armed,
    snap = s.anger + T.temper / 2 - s.fear - (S.armed && !armed ? 20 : 0);
  return snap > 100 && T.nerve > 40 ? "fight" : s.fear > T.nerve + 30 ? "flee" : null;
}
// how close they are to going for you (0..1+): for the read bar at Focus 9, and for systems that warn
const mindHeat = p => {
  const { T, s, d } = mindOf(p);
  return (s.anger + T.temper / 2 - s.fear - (S.armed && !(p.armed || d.armed) ? 20 : 0)) / 100;
};
function mindSnap(p) {
  const M = mindOf(p),
    to = mindVerdict(p);
  if (!to || M.s.last === to) return to && null;
  M.s.last = to;
  emit("mind:snap", { who: p, to });
  if (PEOPLE.includes(p) && !p.dead && !p.enemy) mindAct(p, to);
  return to;
}
// a person of the level does it: draws or comes at you with fists, or runs (the cast of a scene is the crime system's, 18wf)
function mindAct(p, to) {
  if (to === "flee") return flee(p, mindLine(p, "flee"));
  if (p.armed) turnHostile(p, mindLine(p, "fight"));
  else startBrawl(p, mindLine(p, "fight"));
}
// what someone shouts as they go: their own words from the data, or plain ones
function mindLine(p, k) {
  const own = mindOf(p).d.lines && mindOf(p).d.lines[k];
  const base = { fight: ["That's it.", "You asked for this.", "Enough!"], flee: ["No, no.", "Get away from me!", "Help!"] }[k];
  const list = own || base;
  return list[mindHash(mindKey(p) + k) % list.length];
}

// ---- reading: what Focus shows you of someone ----
// how well you read people: Focus, and whatever gear or perks add ("read")
const readLevel = () => rankOf("foc") + stat("read", 0);
// how wide the band round the truth is, as a share of the scale: 0.6 at Focus 0, down to 0.06 at 10, narrower for study
function readBand(p) {
  const st = p ? mindOf(p).s.study / MIND.studyMax : 0;
  return Math.max(0.03, (0.6 - 0.054 * clamp(readLevel(), 0, 10)) * (1 - 0.4 * st));
}
// the read bar for an answer: res their resist and lev your lever, on a scale of 0..max. The truth sits somewhere in the band,
// not in its middle (where is fixed per person and per kind of push), so the band never gives the number away.
// Returns { lo, hi, at, k } in 0..1 and k: "sure" (tick past the band), "maybe" (inside it) or "short".
function readOpt(p, res, lev, max, tag = "") {
  const b = readBand(p),
    r = clamp(res / max, 0, 1),
    off = (mindRand(mindKey(p), tag) - 0.5) * b,
    lo = clamp(r - b / 2 + off, 0, 1),
    hi = clamp(r + b / 2 + off, 0, 1),
    at = clamp(lev / max, 0, 1);
  return { lo, hi, at, k: at >= hi ? "sure" : at >= lo ? "maybe" : "short", ok: lev >= res };
}
// the bar's markup next to an answer (13k draws it)
const readBarHtml = r =>
  r
    ? `<i class="rdBar ${r.k}"><i style="left:${(r.lo * 100).toFixed(1)}%;width:${((r.hi - r.lo) * 100).toFixed(1)}%"></i><i class="rdAt" style="left:${(r.at * 100).toFixed(1)}%"></i></i>`
    : "";
// their tells as one line under their name: posture always, then traits and feelings as Focus allows
function mindTells(p) {
  const { T, s, d } = mindOf(p),
    lv = readLevel(),
    out = [];
  if (s.anger > 55) out.push(lv >= 3 ? "jaw tight, voice flat" : "arms crossed");
  else if (s.fear > 50) out.push(lv >= 3 ? "eyes on the way out" : "keeps their distance");
  else if (s.wary > 40) out.push("watching your hands");
  else if (s.trust > 65) out.push("easy with you");
  const ranked = TRAITS.map(k => [k, Math.abs(T[k] - 50)]).sort((a, b) => b[1] - a[1]),
    word = k => TRAIT_WORD[k][T[k] >= 50 ? 1 : 0];
  if (lv >= 9) out.push(TRAITS.map(word).join(", "));
  else if (lv >= 6) out.push(word(ranked[0][0]) + ", " + word(ranked[1][0]));
  else if (lv >= 3) out.push(word(ranked[0][0]));
  if (lv >= 6) {
    const arrows = [s.anger > 30 && "anger ↑", s.fear > 30 && "fear ↑", s.trust > 60 && "trust ↑", s.trust < 25 && "trust ↓"];
    out.push(...arrows.filter(Boolean));
  }
  if (lv >= 9 && d.secrets && d.secrets.length) out.push(d.secrets[0].hint || "hides something");
  if (lv >= 3 && d.tells) out.push(d.tells[Math.min(d.tells.length - 1, lv >= 6 ? 1 : 0)]);
  return out.join(" · ");
}
// a thought of yours that explains a push that failed, or what you notice: italic, low on the screen
function mindThought(t) {
  toast(`<i class="thought">${t}</i>`, 3.5);
}

// ---- the minds about you, and studying them unseen ----
// everyone with a mind near you: the level's people, and the named cast of the scenes running here (where each stands now)
function mindsAbout() {
  const out = [];
  for (const p of PEOPLE) if (!p.dead && !p.enemy) out.push({ p, x: p.x, y: p.y, fa: p.fa || 0 });
  for (const L of LIFE.list) {
    if (!L.sc || !L.sc.actors) continue;
    for (const id in L.sc.actors) {
      const a = L.sc.actors[id];
      if (!a.name || a.hidden || a.prop || a.item || a.ship) continue; // (things are not people)
      // the scene's own place for them, not the talk's (18w wraps actorAt to turn whoever you talk to; asking it would end that turn)
      const w = actorAtBase(L.sc, id, L.t || 0);
      if (w && Math.hypot(w.x - P.x, w.y - P.y) < MIND.see * 2)
        out.push({ p: lifeSpeaker(L, id), x: w.x, y: w.y, fa: w.fa || 0, L, id });
    }
  }
  return out;
}
// four times a second: who is about, and whoever you watch from out of their sight (behind them, or them busy) is studied
function mindLook(dt) {
  MINDS.seen = mindsAbout();
  if (DEAL.id || TALK.p || BRAWL.on) return; // a scene, a talk or a fight has your eyes: no studying the rest of the room
  const c = Math.cos(P.a),
    sn = Math.sin(P.a);
  for (const o of MINDS.seen) {
    const dx = o.x - P.x,
      dy = o.y - P.y,
      d = Math.hypot(dx, dy);
    if (d > MIND.see || d < 0.3 || TALK.p === o.p) continue;
    const look = (dx * c + dy * sn) / d, // 1: dead ahead
      theirs = Math.cos(angDiff(o.fa, Math.atan2(-dy, -dx))); // 1: they look straight at you
    if (look < Math.cos(MIND.studyCone) || theirs > 0.5 || !los(P.x, P.y, o.x, o.y)) continue;
    const s = mindOf(o.p).s;
    if (s.study < MIND.studyMax && s.study + dt >= MIND.studyMax) mindThought(`You have a read on ${o.p.name || "them"} now.`);
    s.study = Math.min(MIND.studyMax, s.study + dt);
  }
}
// every frame: feelings slide back to rest, certainty fades, and four times a second the room is looked over
function mindTick(dt) {
  for (const key in MINDS.st) {
    const s = MINDS.st[key],
      M = { key, s, d: MIND_DEF[key] || {}, T: mindTraits(key) },
      r = mindRest(M),
      talking = TALK.p && mindKey(TALK.p) === key;
    s.fear = Math.max(0, s.fear - 2 * dt);
    s.anger += clamp(r.anger - s.anger, -(1.2 - M.T.temper / 100) * dt, 2 * dt);
    if (!talking) ((s.pat = Math.min(100, s.pat + dt)), (s.wary = Math.max(0, s.wary - 0.2 * dt)));
    for (const m of s.mem) m.c = Math.max(0, m.c - MIND.fade * dt * (s.trust > 60 ? 0.5 : 1));
    s.mem = s.mem.filter(m => m.c > 0);
    if (s.last && !mindVerdict({ id: key })) s.last = null; // they have settled: they can be set off again
  }
  MINDS.lookT = (MINDS.lookT || 0) - dt;
  if (MINDS.lookT <= 0) ((MINDS.lookT = 0.25), mindLook(0.25));
}
on("tick", d => d && mindTick(d.dt));
// a level's people take in what they see as before (13j) and their minds move with it
on("witness", ({ who, kind, sev }) => mindFeel(who, PROVOKE[kind] || { fear: sev * 12, anger: sev * 4 }));
// ---- evidence: things you hold that prove a secret (a ledger, a message, a recording); strength 1 rumour, 2 document, 3 recording
// what proof you hold of a thing (0: none)
const evidence = id => (MINDS.ev && MINDS.ev[id]) || 0;
// you come by proof of something (a pocketed ledger, a message read off a console): the stronger proof wins
function gainEvidence(id, strength = 2, why) {
  MINDS.ev = MINDS.ev || {};
  if (evidence(id) >= strength) return;
  MINDS.ev[id] = strength;
  if (why) mindThought(why);
  emit("evidence", { id, strength });
}
// the secret of someone's that a piece of proof is about, and how strong your hold is ([mind key, secret, strength] or null)
function secretFor(p) {
  const d = mindOf(p).d;
  for (const x of d.secrets || []) if (evidence(x.proof)) return [mindKey(p), x, evidence(x.proof)];
  return null;
}
on("newgame", () => ((MINDS.st = {}), (MINDS.ev = {})));
saveable(
  "minds",
  () => ({ st: MINDS.st, ev: MINDS.ev || {} }),
  d => ((MINDS.st = (d && d.st) || {}), (MINDS.ev = (d && d.ev) || {})),
);

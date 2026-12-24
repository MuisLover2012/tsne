// ===== minds: who people are underneath, how they feel about you now, what they remember, and who tells whom =====
// Nothing here rolls a die and nothing of it is written on the screen. You read people by what they do: who is angry stares at you, who is
// afraid looks away when you come near, who likes you nods; who saw you do a thing turns to somebody, and then both of them look at you.
//   temper   five fixed numbers 0..100: greed, pride, nerve, temper, loyal. From addMind (content), or worked out from the name
//   feelings anger, fear, trust and patience 0..100; they slide back to where the memories put them
//   memory   what you did ({ k: kind, of: to whom, n: how heavy, c: how sure }), at first hand or told by others
//   acts     MIND_ACTS: what each thing you do does to the one it is done to; who sees it thinks of it too, by how close they are to that one
// How other places use it (all by a person's id; NOTES-2.md, "Bar" has the list): mindDid, mindKnows, mindMood, mindPush, mindFeel
const MINDS = { st: {}, clock: 0, going: [], keep: {}, look: 0 }; // keep: small facts of a place that belong in the save (a tab, who has the package)
const MIND_WHO = {}; // what content says of a person: { greed, pride, nerve, temper, loyal, trust, ties: [ids] }
const addMind = (id, d) => (MIND_WHO[id] = d);
// bad: 0 fine, 1 rude, 2 wrong, 3 a crime (who saw it may tell); the rest: how it moves the feelings of the one it is done to
const MIND_ACTS = {
  paid: { bad: 0, trust: 5, anger: -8 },
  tip: { bad: 0, trust: 14, anger: -15 },
  helped: { bad: 0, trust: 18, anger: -20 },
  returned: { bad: 0, trust: 12, anger: -30, fear: -20 },
  fair: { bad: 0, trust: 12 }, // you were straight in front of them
  beaten: { bad: 0, trust: -4, anger: 6 }, // you won a good deal of theirs
  insulted: { bad: 1, trust: -8, anger: 22 },
  early: { bad: 1, trust: -10, anger: 20 }, // you took their cells and went
  pressed: { bad: 1, trust: -2, anger: 5 }, // you kept at them
  unpaid: { bad: 2, trust: -22, anger: 28 },
  accused: { bad: 2, trust: -18, anger: 38 }, // you called them a cheat, and they were not
  called: { bad: 0, trust: -12, anger: 24, fear: 14 }, // the same, and they were
  held: { bad: 0, trust: -4, anger: 8, fear: 22 }, // you know something of them, and said so quietly
  threatened: { bad: 2, trust: -22, anger: 18, fear: 40 },
  caught: { bad: 2, trust: -24, anger: 34 }, // your hand where it should not be
  robbed: { bad: 3, trust: -45, anger: 55 },
  trespassed: { bad: 2, trust: -10, anger: 16 }, // where you should not be
  hurt: { bad: 3, trust: -50, anger: 45, fear: 45 }, // you struck them
  killed: { bad: 3, trust: -80, anger: 60, fear: 70 },
  dressed: { bad: 2, trust: -12, anger: 14 }, // you wear a coat that is not yours to wear
  broke: { bad: 2, trust: -4, anger: 2 }, // you got out of the cell
  told: { bad: 2, trust: -40, anger: 40 }, // you gave the guards a name
  spared: { bad: 0, trust: 16, fear: -10, anger: -12 },
};
// a fixed number 0..1 for a name and a word
function mindNumber(id, k) {
  let h = 2166136261;
  for (const c of id + "/" + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}
// their temper: what content says, the rest from their name (nobody extreme unless it is written)
function mindTemper(id) {
  const d = MIND_WHO[id] || {},
    t = {};
  for (const k of ["greed", "pride", "nerve", "temper", "loyal"]) t[k] = d[k] ?? Math.round(20 + 60 * mindNumber(id, k));
  return t;
}
// how they feel now, and what they remember
const mindOf = id => (MINDS.st[id] ||= { anger: 0, fear: 0, trust: (MIND_WHO[id] || {}).trust ?? 45, pat: 100, mem: [], near: false, next: 0 });
const mindTies = (a, b) => ((MIND_WHO[a] || {}).ties || []).includes(b);
// do they know that you did this (to `of`, if given)?
const mindKnows = (id, k, of) => mindOf(id).mem.some(m => m.k === k && (!of || m.of === of) && m.c > 25);
// move their feelings, by who they are: the hot get angrier, the nervous more afraid
function mindFeel(id, d, k = 1) {
  const s = mindOf(id),
    T = mindTemper(id),
    move = (key, by) => (s[key] = clamp(s[key] + by * k, 0, 100));
  if (d.anger) move("anger", d.anger * (d.anger > 0 ? 0.6 + (T.temper + T.pride) / 200 : 1));
  if (d.fear) move("fear", d.fear * (d.fear > 0 ? 1.4 - T.nerve / 100 : 1));
  if (d.trust) move("trust", d.trust);
  if (d.pat) move("pat", d.pat);
}
// they know of something you did: they feel it and remember it (sure 0..100; k: how much of it is their business)
function mindTake(id, kind, of, sure = 100, k = 1) {
  const s = mindOf(id),
    m = s.mem.find(q => q.k === kind && q.of === of);
  mindFeel(id, MIND_ACTS[kind], (k * sure) / 100);
  if (m) ((m.n = Math.min(3, m.n + 0.5 * k)), (m.c = Math.max(m.c, sure)));
  else s.mem.push({ k: kind, of, n: k, c: sure });
  if (s.mem.length > 14) s.mem.shift();
}
const mindBody = id => PEOPLE.find(p => p.id === id && p.feet && !p.hidden);
// who can see what happens at a spot (yours if none), how surely: near, in front of them, nothing between
function mindWatchers(at = USE_CAM.eye) {
  const out = [];
  for (const p of PEOPLE) {
    if (!p.feet || p.hidden) continue;
    const e = p.head(),
      x = at[0] - e[0],
      z = at[2] - e[2],
      l = len2(x, z) || 1,
      to = p.look_ === "you" ? 1 : (x * Math.cos(p.yaw) + z * Math.sin(p.yaw)) / l;
    if (l > 9 || to < 0.1 || !useSees([...e], at)) continue;
    out.push({ id: p.id, sure: Math.round(clamp(115 - l * 9, 30, 100) * (to > 0.5 ? 1 : 0.7)) });
  }
  return out;
}
// will they tell? The loyal and the angry do, for a friend or for a crime; who likes you or fears you keeps quiet
function mindTells(id, of, kind, sure) {
  const s = mindOf(id),
    T = mindTemper(id);
  return T.loyal * 0.6 + sure * 0.35 + MIND_ACTS[kind].bad * 14 + (mindTies(id, of) ? 30 : 0) + s.anger * 0.4 - s.fear * 0.6 - (s.trust - 45) * 1.3 > 80;
}
// you did something to somebody. unseen: they do not know it themselves (a pocket, a thing lifted); at: where it happened.
// Gives the ids of those who saw it and will tell
function mindDid(kind, of, { unseen = false, at } = {}) {
  const telling = [];
  if (!unseen) mindTake(of, kind, of);
  for (const { id, sure } of mindWatchers(at)) {
    if (id === of) continue;
    mindTake(id, kind, of, sure, mindTies(id, of) ? 0.6 : 0.3);
    if (!MIND_ACTS[kind].bad || !mindTells(id, of, kind, sure)) continue; // (41-law decides who of them goes to a guard)
    const to = unseen ? [of] : ((MIND_WHO[id] || {}).ties || []).filter(q => q !== of);
    for (const q of to) MINDS.going.push({ id, to: q, kind, of, sure: sure * 0.8, t: 5 + 6 * mindNumber(id, kind) });
    telling.push(id);
  }
  if (typeof lawHeard === "function") callSafe("lawHeard", lawHeard, { kind, of, at, telling, unseen }); // (what the law makes of it: 41)
  return telling;
}
// how they are towards you: "afraid", "angry", "cold", "warm" or "calm"
function mindMood(id) {
  const s = mindOf(id);
  return s.fear > 45 && s.fear > s.anger ? "afraid" : s.anger > 32 ? "angry" : s.trust < 32 ? "cold" : s.trust > 60 ? "warm" : "calm";
}
// ---- to talk somebody round ----
// each way speaks to one side of them: gain (greed), duty (loyal), pride, others (they are afraid: let me), cells (n of them), threat.
// hard: how much you ask of them, 0..100. The same words to the same person in the same mood end the same way
function mindWeigh(id, way, { hard = 50, n = 0 } = {}) {
  const T = mindTemper(id),
    s = mindOf(id);
  if (way === "threat") {
    const friends = PEOPLE.filter(p => p.feet && !p.hidden && mindTies(p.id, id)).length;
    return 46 + s.fear * 0.5 - (T.nerve + T.pride * 0.35 + friends * 14);
  }
  if (way === "cells") return n * (6 + T.greed / 6) + s.trust * 0.3 - (hard * 0.6 + T.loyal * 0.25 + s.anger * 0.2);
  return { gain: T.greed, duty: T.loyal, pride: T.pride, others: 100 - T.nerve }[way] * 0.7 + s.trust * 0.4 - (hard + s.anger * 0.4);
}
// do they still listen?
const mindOpen = id => mindOf(id).pat > 0;
// try it: true when it lands. A miss costs patience, and three of them end it for a while
function mindPush(id, way, o) {
  const ok = mindOpen(id) && mindWeigh(id, way, o) >= 0;
  if (way === "threat") mindDid(ok ? "threatened" : "insulted", id);
  else if (!ok) mindTake(id, "pressed", id);
  if (!ok) mindFeel(id, { pat: -34 });
  return ok;
}
// ---- what it looks like ----
// somebody looks at a thing for a moment, then back to what they looked at before
function mindGlance(p, at, secs) {
  if (!(p.lookBack > 0)) p.lookWas = p.look_;
  p.look_ = at;
  p.lookBack = secs;
}
const mindAway = p => vset((p.away ||= v3()), p.pos[0] * 2 - BODY.x, 0.7, p.pos[2] * 2 - BODY.z);
// what the people near you let you see of how they feel
function mindBodies() {
  for (const p of PEOPLE) {
    const s = p.feet && !p.hidden && MINDS.st[p.id];
    if (!s) continue;
    const far = len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z),
      came = far < 3 && !s.near;
    s.near = far < 3.6 && (s.near || came);
    if (far > 7 || MINDS.clock < s.next) continue;
    const mood = mindMood(p.id);
    s.next = MINDS.clock + (mood === "angry" ? 4.5 : 7);
    if (mood === "angry") mindGlance(p, "you", 2.8);
    else if (mood === "cold") mindGlance(p, "you", 1);
    else if (mood === "afraid" && far < 3.5) mindGlance(p, mindAway(p), 3);
    else if (mood === "warm" && came) (mindGlance(p, "you", 1.6), (p.nod = 1));
    else if (came) mindGlance(p, "you", 0.9);
    else s.next = 0;
  }
}
// someone on their way to tell: they turn to the other, the other turns to them, and then both look at you
function mindGossip(dt) {
  for (let i = MINDS.going.length; i--; ) {
    const g = MINDS.going[i],
      a = mindBody(g.id),
      b = mindBody(g.to),
      was = g.t;
    g.t -= dt;
    if (a && b && was > 2.4 && g.t <= 2.4) (mindGlance(a, b.head_, 2.4), mindGlance(b, a.head_, 2.4));
    if (g.t > 0) continue;
    MINDS.going.splice(i, 1);
    mindTake(g.to, g.kind, g.of, g.sure, g.to === g.of ? 1 : 0.6);
    if (a && b) for (const p of [a, b]) ((p.lookBack = 0), (p.look_ = p.lookWas ?? null), mindGlance(p, "you", 3.4));
  }
}
// every tick: feelings slide back to where the memories put them, and four times a second the room is looked over
function mindTick(dt) {
  MINDS.clock += dt;
  mindGossip(dt);
  if ((MINDS.look -= dt) > 0) return;
  MINDS.look = 0.25;
  for (const id in MINDS.st) {
    const s = MINDS.st[id];
    let low = 0; // (what they will not forget keeps some anger alive)
    for (const m of s.mem) low += Math.max(0, MIND_ACTS[m.k].anger || 0) * 0.35 * m.n * (m.c / 100);
    s.fear = Math.max(0, s.fear - 0.12);
    if (s.anger > low) s.anger = Math.max(low, s.anger - 0.06);
    if (!TALK.on) s.pat = Math.min(100, s.pat + 0.15);
  }
  mindBodies();
}
// ---- kept with the save; empty when a new story begins ----
const mindsNew = () => Object.assign(MINDS, { st: {}, clock: 0, going: [], keep: {}, look: 0 });
saveable(
  "minds",
  () => ({ st: MINDS.st, clock: Math.round(MINDS.clock), going: MINDS.going, keep: MINDS.keep }),
  d => {
    Object.assign(mindsNew(), d);
    for (const id in MINDS.st) MINDS.st[id].next = 0;
    if (PLACE.settle) PLACE.settle(); // (the place puts right what your deeds changed in it)
  },
);
{
  const step = sceneTick,
    start = questStart,
    load = questLoad;
  sceneTick = dt => (step(dt), mindTick(dt));
  questStart = () => (mindsNew(), start());
  questLoad = q => (mindsNew(), load(q));
  // (a part played by itself, apart from the story: a runner with a few cells)
  addEventListener("load", () => {
    const part = playPart; // (it is in the last file of all)
    playPart = id => (mindsNew(), (QUEST.cells = 8), part(id));
  });
  if (/^#place-/.test(location.hash)) QUEST.cells = 8;
}

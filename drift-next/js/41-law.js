// ===== law: what you did, who saw it, who is told, being looked for, being stopped, running. The design is in LAW.md; the cell is content/cell.js =====
// Nothing here is a bar on the screen. crimeDone (or mindDid, by itself) books a deed; a witness walks off to tell; guards come; lawStop is the talk.
// Facts: law.mark (0..6, how much they want you; lawHeat() makes 0..3 of it), law.fine, law.last, law.look (what you wore), law.cell, law.out ...
const LAW = { mode: "", t: 0, at: [0, 0, 0], men: [], tell: null, next: 0, place: null, clock: 0, soon: null, look: 0, nav: null, lost: 0, near: 0, blind: 0, looks: 0, hunt: false, crowd: 0, friend: 0, swapT: 0, quiet: 0 };
// each kind: what it costs, how much more they want you, what they call it, and what the one it is done to makes of it (26)
const CRIMES = {
  trespass: { fine: 2, mark: 0.6, name: "going where you may not", mind: "trespassed" },
  pocket: { fine: 3, mark: 1, name: "a hand in a pocket", mind: "robbed" },
  theft: { fine: 4, mark: 1.3, name: "taking what is not yours", mind: "robbed" },
  threat: { fine: 3, mark: 0.9, name: "scaring people", mind: "threatened" },
  robbery: { fine: 10, mark: 2.6, name: "taking by fear", mind: "threatened" },
  assault: { fine: 8, mark: 2.2, name: "hitting people", mind: "hurt" },
  kill: { fine: 25, mark: 5, name: "a death", mind: "killed" },
  coat: { fine: 4, mark: 1.2, name: "a coat that is not yours", mind: "dressed" },
  goods: { fine: 3, mark: 0.7, name: "what you carry", mind: "" },
  breakout: { fine: 10, mark: 2.7, name: "walking out of the cell", mind: "broke" },
};
// who belongs where. Shown on the page "Word" (LAWSAYS says it in words)
const GROUPS = {
  row: { name: "Berth Row", who: ["maret", "ketch", "ilse", "tarn", "venn", "w1", "w2", "w3", "patch", "odd", "vos", "sill", "dena", "hob", "newone"] },
  well: { name: "The traders in the Well", who: ["tess", "bram", "oke", "runa", "pell", "sava", "hesk", "hale", "ulm", "dov", "issa", "tamo", "wick"] },
  dock: { name: "The dockers", who: ["dock1", "dock2", "dock3", "joss", "tamsin"] },
  guard: { name: "The lane guards", who: ["lane1", "lane2", "dguard", "hutman", "orrin", "brask"] },
  cards: { name: "The card table", who: ["kesh", "vash", "imre", "drinker", "keeper"] },
  choir: { name: "The choir", who: ["noor", "mirel", "dena"] },
};
const SILENT = ["man", "hob", "varrok", "mirel", "ansa"]; // (these never go to a guard: they have reasons)
const lawIs = () => QUEST.on || LAW.test; // (a part played by itself has no law)
const lawGroup = id => Object.keys(GROUPS).find(g => GROUPS[g].who.includes(id)) || "";
const lawNum = k => fact(k) || 0;

// ---------- how much they want you ----------
const lawHeat = () => ((m => (m >= 4.5 ? 3 : m >= 2 ? 2 : m >= 0.8 ? 1 : 0))(lawNum("law.mark")));
const lawWanted = () => lawHeat() >= 2;
// what it costs now: less when the guards like you, more when they do not
const lawFine = () => Math.max(lawHeat() ? 2 : 0, Math.round(lawNum("law.fine") * { in: 0.6, liked: 0.75, known: 1, sour: 1.35, out: 1.6 }[lawStand("guard")]));
function lawMark(n, why = "") {
  const was = lawHeat();
  factSet("law.mark", +clamp(lawNum("law.mark") + n, 0, 6).toFixed(2));
  factSet("law.heat", lawHeat());
  if (why) factSet("law.last", why);
  if (n > 0) factSet("law.look", gearOn("body") || "own");
  if (lawHeat() !== was) lawShow();
}
// it is settled: they do not look for you any more
function lawClean() {
  factSet("law.mark", 0);
  factSet("law.heat", 0);
  factSet("law.fine", 0);
  lawShow();
}
// do you look like the one they are after? Not in another coat, from more than a few steps
const lawKnown = d => d < 2.6 || (gearOn("body") || "own") === (fact("law.look") || "own");

// ---------- deeds ----------
// you did something (LAW.md). Gives the ids of those who saw it
function crimeDone(kind, o = {}) {
  const K = CRIMES[kind] || CRIMES.trespass,
    of = o.of || "",
    at = o.at || [BODY.x, BODY.y + 1.2, BODY.z],
    eyes = o.seen === false ? [] : mindWatchers(at).map(w => w.id);
  if (o.seen === true && of && !eyes.includes(of)) eyes.push(of);
  LAW.own = true; // (mindDid is not to book it a second time)
  if (K.mind) of ? mindDid(K.mind, of, { unseen: !eyes.includes(of), at }) : eyes.forEach(id => mindTake(id, K.mind, "", 100, 0.3));
  LAW.own = false;
  lawBook(kind, of, eyes, o);
  return eyes;
}
// the same from mindDid (26), for the files that only call that one
function lawHeard({ kind, of, at, telling, unseen }) {
  if (LAW.own || !lawIs()) return;
  const g = lawGroup(of);
  if (["helped", "returned", "spared", "tip"].includes(kind)) return void (g && factAdd("law.kind." + g, kind === "tip" ? 0.5 : 1));
  const K = { robbed: "theft", threatened: "threat" }[kind];
  if (!K) return;
  const eyes = telling.slice();
  if (!unseen && mindTells(of, of, kind, 100)) eyes.push(of);
  lawBook(K, of, eyes, { quiet: !eyes.length });
}
function lawBook(kind, of, eyes, o) {
  if (!lawIs()) return;
  const K = CRIMES[kind] || CRIMES.trespass,
    g = lawGroup(of);
  factAdd("law.did." + kind);
  if (eyes.length) factAdd("law.seen." + kind);
  if (g && eyes.length) factAdd("law.sour." + g, K.mark);
  // what is missing is missed later, and the owner thinks of who was near
  if (["theft", "pocket"].includes(kind) && of && !eyes.includes(of)) {
    const near = mindBody(of),
      M = fact("law.missed") || [];
    M.push({ of, thing: o.thing || "", worth: o.worth || 2, t: LAW.clock + 75, near: !!near });
    factSet("law.missed", M.slice(-8));
  }
  const n = K.fine + Math.round(o.worth || 0) + (g === "guard" ? 4 : 0),
    guard = eyes.find(id => lawGroup(id) === "guard");
  if (guard) {
    // a guard saw it himself: no need to tell anybody
    lawKnow(kind, n);
    if (LAW.mode !== "fight" && mindBody(guard) && lawReach()) lawAfter([mindBody(guard)], 0.6);
    return;
  }
  // (with a weapon on them they go nowhere: they tell once it is off them, 69b)
  const who = eyes.filter(id => !SILENT.includes(id) && lawWould(id, of, kind) && !(id === of && townLater(id, { kind, of, n })));
  if (who.length) lawTeller(who, { kind, of, n });
}
// they know of it now
function lawKnow(kind, fine) {
  factAdd("law.fine", fine);
  lawMark((CRIMES[kind] || CRIMES.trespass).mark, kind);
}
// would this one go to a guard?
function lawWould(id, of, kind) {
  if (id === of) return mindOf(id).fear < 62;
  const K = (CRIMES[kind] || CRIMES.trespass).mind,
    g = lawStand(lawGroup(id) || "well");
  return mindTells(id, of, MIND_ACTS[K] ? K : "robbed", { in: 10, liked: 45, known: 85, sour: 120, out: 140 }[g]);
}

// can p walk out to the guards? A keeper behind a counter cannot: they shout
function lawCanTell(p) {
  const to = lawTellTo();
  return !to || lawNavAll(() => navWay(Object.assign(LAWWAY, { p }), to[0], to[1]));
}
// ---------- somebody goes to tell: you see them go, and you can stop them ----------
function lawTeller(ids, what) {
  if (LAW.tell) return; // (one is enough)
  const free = ids.map(mindBody).filter(p => p && !p.sitting && Math.abs(p.base || 0) < 0.1 && Math.abs(BODY.y) < 1.2 && lawPlace()),
    p = free.filter(lawCanTell).sort((a, b) => vdist(b.pos, [BODY.x, 0, BODY.z]) - vdist(a.pos, [BODY.x, 0, BODY.z]))[0];
  const T = (LAW.tell = { ...what, id: p ? p.id : ids[0], t: 0, walk: !!p, left: p ? 26 : 15, said: false });
  // (guards in earshot need no fetching)
  if (!p && lawEar()) ((T.left = 3.4), (T.near = true));
  if (!p) return void (mindBody(T.id) && worldAfter(1.2, () => mindBody(T.id) && say(mindBody(T.id), "Guards! Somebody get the guards!", 2.4)));
  T.was = SCENES.actors[p.id];
  T.home = [p.x, p.z, p.yaw];
  delete SCENES.actors[p.id];
  for (const i of [0, 1]) if (p.arms[i].kind !== "rest") armRest(p, i, 0.6);
  Object.assign(p, { leanWant: 0, twistWant: 0, crouchWant: 0 });
  mindGlance(p, "you", 1.4);
  worldAfter(1.5, () => LAW.tell === T && (say(p, "I'm telling somebody.", 2), lawWalk(p, ...lawTellTo(), 1.35)));
  T.use = { at: () => p.neck.p, near: 2.1, say: () => (LAW.tell === T && !TALK.on ? `Stop ${p.name && !/keeper|Runner|Guard/i.test(p.name) ? p.name : "them"}` : ""), go: () => lawTellStop(T, p) };
  PLACE.uses.unshift(T.use);
}
// a guard who hears a shout from where you are
const lawEar = () => PEOPLE.find(p => p.feet && !p.hidden && lawGroup(p.id) === "guard" && len2(p.x - BODY.x, p.z - BODY.z) < 15);
// where a teller goes: a guard who is there, or the way out
function lawTellTo() {
  const g = PEOPLE.find(p => p.feet && !p.hidden && lawGroup(p.id) === "guard" && Math.abs(p.base || 0) < 0.1),
    P = lawPlace();
  return g ? [g.x + Math.cos(g.yaw) * 0.9, g.z + Math.sin(g.yaw) * 0.9] : [P.in[0][0], P.in[0][1]];
}
function lawTellStop(T, p) {
  const n = Math.max(2, Math.ceil(T.n / 2)),
    end = kept => {
      lawTellBack(T, p);
      if (kept) factAdd("law.kept");
    },
    quiet = say => ({ say: [say] });
  p.path = null;
  T.held = true;
  personLook(p, "you");
  jobTalk(
    p.id,
    "a",
    {
      a: {
        say: [T.of === p.id ? "That was mine. You know it was." : "I saw you. Let me by."],
        opts: [
          [`${n} cells, and you saw nothing`, "paid", () => (choicePay(n), mindDid("tip", p.id), end(true)), { need: () => QUEST.cells >= n }],
          ["I needed it. You know how it is down here", "talk", () => (T.ok = mindPush(p.id, "duty", { hard: 38 }))],
          ["They'd ask you what you were doing here", "talk", () => (T.ok = mindPush(p.id, "others", { hard: 42 }))],
          ["I know which door is yours", "scare", () => ((T.ok = mindPush(p.id, "threat")), factAdd("law.sour." + (lawGroup(p.id) || "well"), 0.5))],
          ["Stand in the way and say nothing", "stand"],
          ["Go, then", "go"],
        ],
      },
      paid: quiet("...I'm no good with faces."),
      talk: { run: () => T.ok && end(true), get say() { return [T.ok ? "...Don't make me see it twice." : "Everybody down here needs. Not everybody takes."]; } }, // prettier-ignore
      scare: { run: () => T.ok && end(true), get say() { return [T.ok ? "I've got children behind that door. ...I saw nothing." : "You think you're the first to say that to me?"]; } }, // prettier-ignore
      stand: { run: () => ((T.left = Math.max(T.left, 12)), (T.block = 9)), say: ["You can't stand there all day."] },
      go: { say: ["I will."] },
    },
    () => {
      T.held = false;
      if (LAW.tell === T) worldAfter(T.block || 0.3, () => LAW.tell === T && lawWalk(p, ...lawTellTo(), 1.5));
    },
  );
}
// back to what they were doing
function lawTellBack(T, p) {
  LAW.tell = null;
  const i = PLACE.uses.indexOf(T.use);
  if (i >= 0) PLACE.uses.splice(i, 1);
  if (!p || !T.home) return;
  const then = () => {
    personLook(p, null);
    p.face = T.home[2];
    if (T.was) SCENES.actors[p.id] = Object.assign(T.was, { i: 0, A: { t: 0, fresh: true } });
  };
  worldAfter(0.6, () => (lawWalk(p, T.home[0], T.home[1], 0.95, T.home[2]), worldWhen(t => (t > 0.5 && !p.path) || t > 30, then)));
}
function lawTellTick(dt) {
  const T = LAW.tell;
  if (!T || TALK.on || T.held) return;
  T.t += dt;
  const p = T.walk && mindBody(T.id);
  if (T.walk && !p) return void (LAW.tell = null);
  const to = T.walk && lawTellTo();
  if ((T.left -= dt) > 0 && !(p && T.t > 2.5 && len2(p.x - to[0], p.z - to[1]) < 0.8)) return;
  // told
  lawKnow(T.kind, T.n);
  if (p) lawTellBack(T, p);
  LAW.tell = null;
  const g = p && PEOPLE.find(q => q.feet && !q.hidden && lawGroup(q.id) === "guard" && len2(q.x - p.x, q.z - p.z) < 2.5);
  if (g) (say(p, "That one. There.", 2), mindGlance(g, "you", 4));
  lawGuardsCome([BODY.x, 0, BODY.z], g || T.near ? 1.6 : lawStand("cards") === "out" ? 4 : 9);
}

// ---------- where guards can walk, and where they come in ----------
// in: where they stand when they come in; nav: the ground they know; door: one to open for them
const LAWPLACES = {
  well: { nav: [6.2, -36.9, 31.95, 9.1], in: [[28.6, -2.35, Math.PI], [28.6, -4.2, Math.PI]], post: true }, // (they always stand there)
  "berth-row": { nav: [0, -1.2, 56, 4.6], in: [[55.2, 1.9, Math.PI], [55.4, 0.9, Math.PI]] },
  bar: { nav: [0, 0, 13, 11.6], in: [[2.1, 10.3, -Math.PI / 2], [2.1, 11.0, -Math.PI / 2]], door: "street" },
  docks: { nav: [-52, 8, 44, 22], in: [[-48.2, 13.3, 0], [-49.2, 13.8, 0]], door: "quay" },
}; // prettier-ignore
const lawPlace = () => LAWPLACES[PLACE.id];
const lawReach = () => !!lawPlace() && (Math.abs(BODY.y) < 0.7 || (PLACE.id === "well" && BODY.y < 0 && BODY.y > -4)); // (they come to you on the ground floor, and down into Tamo's store)
const LAWWAY = { p: null, way: new Float32Array(128), ways: 0, wayI: 0 };
// the ground guards know in this place (built once), and then something to ask of it
function lawNavAll(then) {
  if (LAW.nav !== PLACE) {
    const keep = PLACE.nav;
    PLACE.nav = lawPlace().nav;
    navBuild();
    PLACE.nav = keep;
    LAW.nav = PLACE;
  }
  return then && then();
}
// the corners of the way from (ax, az) to (x, z) round what stands there, or null
const LAWFROM = { x: 0, z: 0 };
function lawLeg(ax, az, x, z) {
  const W = Object.assign(LAWWAY, { p: LAWFROM });
  LAWFROM.x = ax;
  LAWFROM.z = az;
  if (!navWay(W, x, z)) return null;
  const pts = [];
  let i = 0;
  while (i < W.ways) {
    let j = i;
    while (j + 1 < W.ways && navLine(ax, az, W.way[j * 2 + 2], W.way[j * 2 + 3])) j++;
    ((ax = W.way[j * 2]), (az = W.way[j * 2 + 1]));
    pts.push([ax, az]);
    i = j + 1;
  }
  return pts;
}
// send p to (x, z) round what stands there. False when there is no way
// (a stair too tight for the nav's squares says so itself: PLACE.flight = { low(x, z): 1 below, 0 above, between on it; down: its points })
function lawWalk(p, x, z, pace = 1.2, yaw = null) {
  if (!lawPlace()) return false;
  lawNavAll();
  const F = PLACE.flight, a = F ? F.low(p.x, p.z) : 0, b = F ? F.low(x, z) : 0; // prettier-ignore
  let pts = null;
  if (a === b && a % 1 === 0) pts = lawLeg(p.x, p.z, x, z);
  else {
    const D = F.down, n = D.length - 1, down = b > a; // prettier-ignore
    // (whoever is on it already goes on from the step they are on)
    let i = down ? 0 : n;
    if (a % 1) for (let k = 0; k <= n; k++) if (len2(D[k][0] - p.x, D[k][1] - p.z) < len2(D[i][0] - p.x, D[i][1] - p.z)) i = k;
    // (never back to a point they are past already)
    const past = k => k >= 0 && k <= n && len2(D[k][0] - p.x, D[k][1] - p.z) < len2(D[k][0] - D[i][0], D[k][1] - D[i][1]) + 0.25, next = i + (down ? 1 : -1); // prettier-ignore
    const skip = past(next); // prettier-ignore
    if (skip) i = next;
    if (b % 1) ((x = D[0][0]), (z = D[0][1])); // (nobody stops on a step)
    const on = down ? D.slice(i) : D.slice(0, i + 1).reverse(), to = a % 1 || skip ? [] : lawLeg(p.x, p.z, ...on[0]), end = on.at(-1), off = b % 1 ? [] : lawLeg(...end, x, z); // prettier-ignore
    pts = to && off && [...to, ...on, ...off];
  }
  if (!pts) return false;
  const v = p.v;
  personWalk(p, pts, pace, yaw);
  if (v > 0.3) p.prep = 0;
  return true;
}

// ---------- the guards ----------
const lawMen = () => ["lane1", "lane2"].map(id => PEOPLE.find(p => p.id === id && p.feet)).filter(Boolean);
// two guards come within some seconds, go to `at`, look, and stop you if you are there
// (hunt: they know what you did, and come running)
function lawGuardsCome(at, secs = 6, hunt = lawHeat() > 1) {
  if (!lawPlace() || LAW.mode || LAW.soon || typeof laneNow === "function" && laneNow()) return false; // prettier-ignore
  LAW.soon = { at: [...(at || [BODY.x, 0, BODY.z])], t: secs, hunt };
  if (secs > 4) lawWarn(secs);
  return true;
}
// who likes you calls out before they are there
function lawWarn(secs) {
  const p = PEOPLE.find(q => q.feet && !q.hidden && lawFriend(q.id) && len2(q.x - BODY.x, q.z - BODY.z) < 14);
  if (p) worldAfter(Math.max(0.5, secs - 4), () => (mindGlance(p, "you", 3), say(p, PLACE.id === "berth-row" ? "Guards. By the lift." : "Two of them. Coming for you.", 2.6)));
}
const lawFriend = id => lawGroup(id) !== "guard" && (mindMood(id) === "warm" || (["in", "liked"].includes(lawStand(lawGroup(id))) && mindMood(id) !== "angry"));
function lawEnter() {
  const P = lawPlace(),
    S = LAW.soon,
    men = lawMen();
  LAW.soon = null;
  if (!P || !men.length) return;
  LAW.at = S.at;
  men.forEach((p, i) => {
    delete SCENES.actors[p.id];
    for (const k of [0, 1]) if (p.arms[k].kind !== "rest") armRest(p, k, 0.5);
    if (p.hidden && !S.after) (jobPut(p.id, ...P.in[i]), personPose(p, 1 / 60));
  });
  if (P.door && PLACE.doors[P.door]) doorSet(PLACE.doors[P.door], true);
  Object.assign(LAW, { mode: "come", men, t: 0, near: 0, lost: 0, up: 0, again: 0, turned: -1, seen: false, said: false, shown: false, hunt: !!S.hunt, blind: 0 });
  men.forEach((p, i) => worldAfter(P.door ? 0.7 + i * 0.6 : i * 0.5, () => LAW.mode === "come" && lawWalk(p, S.at[0] + i * 0.8, S.at[2] + i * 0.5, S.hunt ? 3 : 1.6)));
}
// these guards come straight at you
function lawAfter(men, secs = 0.5) {
  if (LAW.mode === "fight" || LAW.mode === "stop" || !lawReach()) return;
  const all = lawMen().filter(p => !p.hidden && !men.includes(p) && len2(p.x - men[0].x, p.z - men[0].z) < 9);
  LAW.at = [BODY.x, 0, BODY.z];
  men = [...men, ...all];
  for (const p of men) (delete SCENES.actors[p.id], armRest(p, 0, 0.5), armRest(p, 1, 0.5), personLook(p, "you"));
  Object.assign(LAW, { mode: "come", men, t: 0, near: 0, lost: 0, up: 0, again: 0, turned: -1, seen: true, next: secs, hunt: lawHeat() > 1, blind: 0 });
  worldAfter(secs * 0.6, () => LAW.mode === "come" && LAW.men === men && lawGoLook(men));
}
// to where it happened, by legs: as near as the ground they know lets them come
function lawGoLook(men) {
  men.forEach((p, i) => {
    const [x, , z] = LAW.at,
      a0 = Math.atan2(p.z - z, p.x - x) + i * 0.7;
    p.face = Math.atan2(z - p.z, x - p.x);
    if (len2(p.x - x, p.z - z) < 1.3) return;
    const taken = men.slice(0, i).map(q => (q.path ? q.path[q.path.length - 1] : [q.x, q.z]));
    for (const r of [0.9, 1.5, 2.2, 3.2, 4.4])
      for (const a of [0, 0.7, -0.7, 1.5, -1.5]) if (lawWalk(p, x + Math.cos(a0 + a) * r, z + Math.sin(a0 + a) * r, LAW.hunt ? 2.8 : 1.6) && !taken.some(q => len2(q[0] - p.path[p.path.length - 1][0], q[1] - p.path[p.path.length - 1][1]) < 0.7)) return; // prettier-ignore
  });
}
// looking for you: to some spot near where they last had you
function lawSearch(p, pace = 1.9) {
  for (let i = 0; i < 6; i++) {
    const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 4.5; // prettier-ignore
    if (lawWalk(p, LAW.at[0] + Math.cos(a) * r, LAW.at[2] + Math.sin(a) * r, pace)) return true;
  }
  return false;
}
// how far this guard is from you: somebody on another floor is far
const lawFar = p => len2(p.x - BODY.x, p.z - BODY.z) + (Math.abs((p.base || 0) - BODY.y) > 1.3 ? 9 : 0);
// can this guard see you, and does he know you?
function lawSees(p, far = 11) {
  const d = len2(p.x - BODY.x, p.z - BODY.z);
  return d < far && lawKnown(d) && !bodyHidden(p.x, p.z) && Math.abs(turnTo(p.yaw + (p.headYaw || 0) * 0, Math.atan2(BODY.z - p.z, BODY.x - p.x))) < 1.47 && useSees([...p.head()], USE_CAM.eye);
}
// they go home, or out
function lawGone() {
  const P = lawPlace(),
    men = LAW.men;
  Object.assign(LAW, { mode: "", men: [], seen: false, quiet: 40 });
  if (!P) return;
  men.forEach((p, i) => {
    if (p.hidden) return;
    personLook(p, null);
    if (p.id === "dguard" || !P.in[i]) return void (SCENES.list.gateman && sceneStart("gateman"));
    lawWalk(p, P.in[i][0], P.in[i][1], 1.05, P.in[i][2]);
    if (P.post) return void (i === 0 && worldWhen(t => LAW.mode || (t > 1 && men.every(q => !q.path)), () => !LAW.mode && sceneStart("lanes")));
    worldWhen(t => LAW.mode || (t > 1 && !p.path && !jobInView(p.x, p.z)), () => !LAW.mode && ((p.hidden = true), P.door && PLACE.doors[P.door] && i === 1 && doorSet(PLACE.doors[P.door], false)));
  });
}
const lawSay = (text, secs = 2.2) => LAW.men[0] && !LAW.men[0].hidden && say(LAW.men[0], text, secs);
// people round you hide you, if you walk and do not run
function lawCrowd() {
  let n = 0;
  for (const p of PEOPLE) if (p.feet && !p.hidden && !LAW.men.includes(p) && len2(p.x - BODY.x, p.z - BODY.z) < 2.3) n++;
  return n >= 2 && BODY.pace < 1.25 && BODY.low < 0.5;
}
// ducked beside somebody who likes you
function lawDuck() {
  if (BODY.low < 0.5) return null;
  return PEOPLE.find(p => p.feet && !p.hidden && !LAW.men.includes(p) && len2(p.x - BODY.x, p.z - BODY.z) < 1.9 && lawFriend(p.id));
}
function lawGuardTick(dt) {
  const L = LAW;
  if (L.soon && !L.mode && (L.soon.t -= dt) <= 0) lawEnter();
  if (!L.mode || L.mode === "fight" || L.mode === "stop") return;
  if (PLACE !== L.place) return;
  L.t += dt;
  const men = L.men.filter(p => !p.hidden),
    d = Math.min(...men.map(lawFar));
  if (!men.length) return void (L.mode = "");
  if (!lawReach()) {
    // you are upstairs: they come and stand below, look up, and wait a good while
    if (!L.up) ((L.up = 1e-3), (L.at = [BODY.x, 0, BODY.z]), men.forEach(p => (personLook(p, "you"), p.path || (p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x)))), lawGoLook(men));
    if (L.up < 3 && L.up + dt >= 3) lawSay("Up there. We'll wait. Everybody comes down.", 3);
    if ((L.up += dt) > 24) ((L.up = 0), lawSay("Nothing. As always.", 2.6), lawMark(-0.3), lawGone());
    return;
  }
  if (L.up) Object.assign(L, { up: 0, lost: 0, turned: -1 });
  const see = men.some(p => lawSees(p, L.mode === "run" ? 18 : 12));
  if ((L.next -= dt) > 0) return;
  if (L.mode === "come") {
    L.next = 0.35;
    if (see) {
      L.seen = true;
      L.lost = 0;
      men.forEach((p, i) => {
        personLook(p, "you");
        const e = i ? 1.1 : 0.85, a = Math.atan2(p.z - BODY.z, p.x - BODY.x) + i * 0.7; // prettier-ignore
        if (len2(p.x - BODY.x, p.z - BODY.z) > e + 0.35) lawWalk(p, BODY.x + Math.cos(a) * e, BODY.z + Math.sin(a) * e, L.hunt ? 3.2 : lawHeat() > 1 ? 2.2 : 1.6);
        else p.path = null;
      });
      L.at = [BODY.x, 0, BODY.z];
      if (d < 6 && !L.said) ((L.said = true), lawSay(lawHeat() > 1 ? "You. Stay where you are." : "Hold on a moment.", 2.2));
      // (a counter between you: they stop you over it)
      L.over = d < 3.2 && BODY.pace < 0.4 && men.every(p => p.v < 0.15) ? (L.over || 0) + 0.35 : 0;
      if ((d < 1.45 || L.over > 1.2) && !TALK.on && !BODY.pose) return ((L.over = 0), void lawStop(men[0]));
      // (you run, and not to them: they run too)
      const m = men[0], off = (BODY.x - m.x) * BODY.vx + (BODY.z - m.z) * BODY.vz; // prettier-ignore
      if (BODY.pace > 1.3 && off > 0 && (L.said || L.hunt || d < 7)) return void lawRun();
    } else if (L.again < 5 && !men.some(p => p.path) && men.some(p => len2(p.x - L.at[0], p.z - L.at[2]) > 4.6)) (L.again++, lawGoLook(men)); // (a long way is walked in pieces)
    else if (L.lost > 0.3 && L.lost < 5 && !men.some(p => p.path) && Math.floor(L.lost / 1.4) !== L.turned) {
      // (they are where it was: one looks one way, the other the other)
      L.turned = Math.floor(L.lost / 1.4);
      men.forEach((p, i) => ((L.turned + i) % 2 && lawSearch(p)) || (p.face += (i ? -1 : 1) * [1.7, 1.9, -1.4, 1.6][L.turned % 4]));
      L.lost += 0.35;
    } else if (L.lost > 0.6 && !L.shown && PLACE.id === "well" && HEIST.mode === "shout" && heistWrong(heistZone())) {
      // (you are down in his store: he points at the stair, and they come down)
      L.shown = true;
      L.lost = 0;
      heistTell("Down there! In my store! Look!", 2.4);
      men.forEach((p, i) => lawWalk(p, 23.2 + i * 2.6, -24 - i * 3.4, 3));
    } else if ((L.lost += men.some(p => p.path) ? 0 : 0.35) > 5.5) (lawSay(fact("law.mark") ? "Not here. Somebody will talk." : "Nothing. As always.", 2.6), lawGone());
    return;
  }
  // running. For a moment they still hear where you went; then they run to where they last had you, and look for you round there
  L.next = 0.25;
  const hid = bodyHidden(men[0].x, men[0].z);
  L.crowd = lawCrowd() ? L.crowd + 0.25 : 0;
  L.blind = see ? 0 : L.blind + 0.25;
  const gone = (hid && "steam") || (!see && L.blind > 0.6 && "corner") || (lawCrowd() && d > 3.2 && L.crowd > 1.2 && "people");
  const friend = lawDuck();
  L.friend = friend && !see || (friend && d > 3) ? L.friend + 0.25 : 0; // prettier-ignore
  if (L.friend > 0.6) return lawHid(friend);
  if (gone) L.lost += 0.25;
  else L.lost = L.looks = 0;
  if (!gone || (gone === "corner" && L.blind < (BODY.pace > 1.3 ? 2.6 : 1.4))) L.at = [BODY.x, 0, BODY.z];
  // (a little faster than you: a straight run does not shake them off)
  const pace = clamp(len2(BODY.vx, BODY.vz) * 1.03, 3.6, 4.7);
  men.forEach((p, i) => {
    personLook(p, gone ? null : "you");
    if (gone && L.looks) return void (p.path || lawSearch(p, 2.2));
    lawWalk(p, L.at[0] + (i ? 0.7 : 0), L.at[2] + (i ? 0.4 : 0), pace - i * 0.3);
    if (p.v < 1.5) p.v = Math.min(2.4, p.v + 0.7);
  });
  if (gone && !L.looks && L.blind > 2 && len2(men[0].x - L.at[0], men[0].z - L.at[2]) < 1.6) ((L.looks = 1), lawSay(["Where did they go? Look everywhere!", "Close. They're close. Look behind things."][Math.floor(L.clock) % 2], 2.4)); // prettier-ignore
  if (d < 0.95) L.near += 0.25;
  else L.near = 0;
  if (L.near > 0.3 && !TALK.on) return ((L.caught = true), (BODY.vx *= 0.1), (BODY.vz *= 0.1), sfx("cloth", null, 1), lawStop(men[0]));
  if (L.lost > (gone === "corner" ? 13 : 8)) {
    lawSay(["Where... Did you see?", "Lost them. In that lot. Lost them."][Math.floor(L.clock) % 2], 2.8);
    factSet("law.ran", { steam: "steam", corner: "corner", people: "people" }[gone] || "corner");
    lawMark(-0.25);
    lawGone();
  }
}
// you run: they come after you, at your pace nearly
function lawRun() {
  if (!lawReach() || !LAW.men.length) return;
  Object.assign(LAW, { mode: "run", t: 0, next: 0.7, near: 0, blind: 0, looks: 0, lost: 0, crowd: 0, friend: 0, caught: false, said: true });
  lawMark(0.5, fact("law.last") || "trespass");
  factAdd("law.runs");
  lawSay("Stop! Stop that one!", 2);
  sfx("foeCall", LAW.men[0].pos, 1);
  if (!fact("law.toldRun")) (factSet("law.toldRun"), hudTell("Steam, people round you, a friend to duck beside, or a corner they do not look round", 5));
}
// a friend sends them the wrong way
function lawHid(p) {
  LAW.friend = 0;
  mindGlance(LAW.men[0], p.head_, 3);
  mindGlance(p, LAW.men[0].head_, 3);
  say(p, "That way. Up the steps. Running.", 2.4);
  factSet("law.hid", p.id);
  factAdd("law.owes." + p.id);
  worldAfter(1.6, () => lawSay("Up. Go, go.", 1.8));
  worldAfter(6, () => BODY.low > 0 && say(p, "They're gone. You owe me one.", 2.6));
  lawMark(-0.4);
  lawGone();
}

// ---------- a guard stops you: the talk ----------
// what you have on you that is not yours, or that nobody may have: [ids]
const lawNever = id => ["dust", "pass"].includes(id) || ARM_BANNED.includes((THINGS[id] || {}).arm); // (what nobody may have)
const lawHotThings = () => gearData().have.filter(r => r.hot || lawNever(r.id)).map(r => r.id);
function lawStop(who, o = {}) {
  const g = typeof who === "string" ? mindBody(who) : who,
    L = LAW;
  if (!g || L.mode === "fight") return false;
  if (!L.men.includes(g)) L.men = [g, ...L.men.filter(p => !p.hidden)];
  const kind = o.kind || fact("law.last") || "trespass",
    was = L.caught,
    stand = lawStand("guard"),
    first = !fact("law.stopped"),
    hot = lawHotThings(),
    T = {},
    man = WITH.on && !fact("law.manPaid") && withMan();
  let N = Math.max(2, lawFine() + (was ? 3 : 0));
  const small = lawNum("law.mark") < 1.6 && !was;
  Object.assign(L, { mode: "stop", caught: false, soon: null });
  factAdd("law.stopped");
  for (const p of L.men) ((p.path = null), personLook(p, "you"), (p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x)));
  armHold(g, 1, [-0.2, 0.26, 0.42], [0, 1, 0.3], [0, 0, 1], 0.4, 0.1); // (a flat hand: stop)
  worldAfter(1.5, () => armRest(g, 1, 0.8));
  const lines = {
      trespass: "You were where you may not be.", pocket: "Hands out. Somebody misses what was in his pocket.", theft: "Something is gone, and somebody says it went with you.", threat: "You've been scaring people. They don't sleep, and then I don't.",
      robbery: "Taking by fear. That one we don't laugh about.", assault: "You hit somebody. Hands where I see them.", kill: "Somebody is dead. Don't move at all.", shot: "Gun on the deck. People are bleeding, and they all point at you.", fire: "A gun, in here? With people standing round? Hands.", coat: "That coat. I know who wore it, and it wasn't you.", goods: "Open the coat. Slowly.", breakout: "Look at that. The one who walked out.",
    }, // prettier-ignore
    ok = (line, run) => ({ run: () => (run && run(), (T.end = T.end || "free")), say: [].concat(line) }),
    settle = () => lawClean(),
    push = (way, hard) => () => (T.ok = stand !== "out" && mindPush(g.id, way, { hard: hard + (small ? -14 : 12) + (was ? 14 : 0) - (stand === "liked" || stand === "in" ? 22 : 0) })),
    half = Math.max(2, Math.ceil(N * 0.55)),
    blame = !fact("law.blamed") && !["kill", "breakout"].includes(kind) && !(PLACE.id === "well" && lawNum("law.mark") > 4),
    pal = lawPal(),
    opts = () => [
      [`Pay the ${N} cells`, "paid", () => choicePay(N), { need: () => QUEST.cells >= N }],
      ["Give it back", "back", () => lawGiveBack(), { need: () => hot.length > 0 && !T.back }],
      ["I was on shift. People saw me", "talk", push("duty", 40), { need: () => !T.said }],
      ["Write me down and you sit writing all night", "talk", push("gain", 34), { need: () => !T.said }],
      [`${half} cells for you, and no list`, "bribe", () => ((T.ok = QUEST.cells >= half && mindPush(g.id, "cells", { n: half, hard: small ? 45 : 70 })), T.ok && choicePay(half)), { need: () => QUEST.cells >= half && !T.bribed }],
      ["Fourth watch, once. Do me this one", "watch", () => (T.once = true), { need: () => isFrom("guard") && !fact("law.once.guard"), tag: "Guard" }],
      ["You will take your hand off my sleeve", "house", () => (T.once = true), { need: () => isFrom("fallen") && !fact("law.once.fallen"), tag: "Fallen" }],
      ["Your wife sings with us. She speaks of you", "choir", () => (T.once = true), { need: () => (isFrom("choir") || ["in", "liked"].includes(lawStand("choir"))) && !fact("law.once.choir") && small, tag: "Choir" }],
      ["Lift the cells off his own belt and pay with them", "belt", () => (T.once = true), { need: () => isFrom("thief") && !fact("law.once.thief"), tag: "Thief" }],
      ["Ask the dock crew. I carried with them all shift", "crew", () => (T.once = true), { need: () => (isFrom("hauler") || ["in", "liked"].includes(lawStand("dock"))) && !fact("law.once.dock") && small, tag: isFrom("hauler") ? "Hauler" : "Dockers" }],
      ["That lamp over you is about to go. I can stop it", "lamp", () => (T.once = true), { need: () => isFrom("tinker") && !fact("law.once.tinker") && small, tag: "Tinker" }],
      ["You have heard of me. Do you want to find out?", "feared", () => (T.once = true), { need: () => skillStage() >= 2 && !["kill", "breakout"].includes(kind) && !fact("law.feared") }],
      [`Ask ${pal && pal.name}. ${pal && pal.they}'ll speak for me`, "pal", () => factSet("law.spoke." + pal.id), { need: () => !!pal && kind !== "kill" }],
      ["It was Wick. He sits up on the deck, by the rail", "blame", () => lawBlame("wick"), { need: () => blame && !T.blamed }],
      ["(Look at the man beside you)", "cloak", () => (factSet("law.manPaid"), withJudge(-2)), { need: () => !!man }],
      ["Kesh pays for me", "kesh", () => (factSet("law.owesKesh", N), settle()), { need: () => ["in", "liked"].includes(lawStand("cards")) && !fact("law.owesKesh") }],
      ["All right. I'll come along", "cell"],
      ["Run", null, () => (T.end = "run"), { need: () => lawReach() }],
      ["Hit him", null, () => (T.end = "fight"), { need: () => lawReach() }],
    ], // prettier-ignore
    no = words => ({ say: [words], opts: null });
  const nodes = {
    a: { say: [was ? "Got you. Stop kicking." : lines[kind] || lines.trespass, stand === "in" && small && first ? "...Oh. It's you. Go on. I turned round just then." : `${N} cells, and I forget your face. Or you come and sit.`] },
    paid: ok(stand === "sour" || stand === "out" ? "Counted. Next time it's more." : "Paid is paid. Go.", settle),
    back: { run: () => ((T.back = true), (N = Math.max(2, N - 4))), say: ["That's something. Still leaves the walking off with it.", `${N} then.`] },
    talk: { run: () => ((T.said = true), T.ok && (lawClean(), (T.end = "free"))) },
    bribe: { run: () => ((T.bribed = true), T.ok ? (lawClean(), factAdd("law.bribed"), (T.end = "free")) : lawMark(0.2)) },
    watch: ok(["Fourth. Then you know what the list looks like at the end of a shift.", "Once. I don't know you."], () => (factSet("law.once.guard"), settle())),
    house: ok(["...I didn't see the. I beg your pardon.", "Would you mind not saying my name to anybody?"], () => (factSet("law.once.fallen"), settle())),
    choir: ok(["She does? What does she say?", "...Go home. Tell her I'm coming to listen."], () => (factSet("law.once.choir"), settle())),
    belt: ok([`One, two... ${N}. Exact.`, "Funny. My belt feels light. Off with you."], () => (factSet("law.once.thief"), settle())),
    crew: ok(["Half that crew owes me money. If they say so, it's so.", "Go and carry something."], () => (factSet("law.once.dock"), settle())),
    lamp: ok(["That one? It's been spitting at me all week.", "...Look at that. Quiet. I never stopped you."], () => (factSet("law.once.tinker"), settle())),
    feared: ok(["...There are only two of us.", "Go. Go, before he looks round. I'll have to say something about this."], () => (factSet("law.feared"), lawClean(), factAdd("law.sour.guard", 1.5))),
    pal: ok([pal ? `${pal.name}? If ${pal.name} says so.` : "", "Don't use that up on nothing."], () => (factSet("law.owes." + (pal || {}).id, 1), settle())),
    blame: ok(["Wick. Him with the short coat? Thin one.", "I'll go up and ask. Stay out of trouble."]),
    cloak: ok(["...", "He's with you? Then that's all right. That's more than all right."], () => (settle(), worldAfter(2, () => withMan() && say(withMan(), "That was for the ship. Don't spend me again.", 3)))),
    kesh: ok(["Kesh does? Then I don't want to be in the middle of it.", "I'd sooner owe me than owe him."]),
    cell: { run: () => (T.end = "cell"), say: ["Good. Walk before me. Don't make it a show."] },
  };
  for (const [k, yes, bad] of [["talk", "...Fine. I haven't written anything yet.", "They all have a shift, and they all have people."], ["bribe", "I've seen nobody. It's a slow evening.", "Put that away. She's looking. Do you want me to sit beside you?"]]) Object.defineProperty(nodes[k], "say", { get: () => [T.ok ? yes : bad] }), Object.defineProperty(nodes[k], "opts", { get: () => (T.ok ? undefined : opts()) }); // prettier-ignore
  nodes.a.opts = nodes.back.opts = opts();
  Object.defineProperty(nodes.back, "opts", { get: opts });
  if (stand === "in" && small && first) ((nodes.a.opts = undefined), (nodes.a.run = () => (settle(), (T.end = "free"))));
  talkOpen(g, { start: "a", nodes, away: () => (T.end = T.end || "run") }, () => {
    for (const p of L.men) personLook(p, null);
    L.mode = "come"; // (what lawRun and lawFight start from)
    if (T.end === "run") lawRun();
    else if (T.end === "fight") lawFight();
    else if (T.end === "cell") lawCell("along");
    else if (T.end === "free") (saveNow(), lawGone());
    else lawCell("along");
  });
  return true;
}
// somebody here who would speak for you
function lawPal() {
  const p = PEOPLE.find(q => q.feet && !q.hidden && !["man", "tamo", "hob"].includes(q.id) && lawGroup(q.id) !== "guard" && q.name && !/Runner|Trader|Somebody/.test(q.name) && !fact("law.spoke." + q.id) && (mindOf(q.id).trust > 64 || lawStand(lawGroup(q.id)) === "in") && len2(q.x - BODY.x, q.z - BODY.z) < 16);
  return p && { id: p.id, name: p.name.replace("Water keeper", "the water keeper").replace("Stall keeper", "the stall keeper").replace("Cook", "the cook"), they: "They" };
}
// what is not yours goes back to who it belongs to; what nobody may have is gone
function lawGiveBack() {
  const D = gearData();
  for (const r of D.have.filter(r => r.hot || lawNever(r.id))) {
    if (r.hot) mindTake(r.hot, "returned", r.hot);
    D.have.splice(D.have.indexOf(r), 1);
  }
  callSafe("heistAgain", heistAgain);
  lawMark(-0.8);
  factAdd("law.fine", -3);
  sfx("cloth", null, 0.8);
}
// somebody else carries it from now on: gone from their place, and in the cell
function lawBlame(id) {
  factSet("law.blamed", id);
  mindTake(id, "told", id);
  for (const q of ["tamsin", "pell"]) mindTake(q, "told", id, 60, 0.5);
  factAdd("law.sour.well", 1);
  lawClean();
}

// ---------- it comes to blows: the same two, with bars, where you stand ----------
function lawFight(kinds = ["lawbar", "lawbar"]) {
  const L = LAW,
    P = PLACE;
  if (!lawReach() || L.mode === "fight") return;
  if (L.men.length < 2) L.men = [...L.men, ...lawMen().filter(p => !p.hidden && !L.men.includes(p) && len2(p.x - BODY.x, p.z - BODY.z) < 12)];
  const men = L.men.filter(p => !p.hidden);
  Object.assign(L, { mode: "fight", t: 0, won: 0, lost: 0, nav: null });
  if (!P.lawArmed) ((P.lawArmed = true), fightReady(P));
  P.fight = true;
  P.nav = lawPlace().nav;
  P.waves = null;
  P.foes = men.map((p, i) => ({ kind: lawHeat() > 2 && i ? "lawgun" : kinds[i % 2] || "lawbar", name: "Guard", x: p.x, z: p.z, yaw: p.yaw }));
  P.guns = Object.keys(GUNS).filter(id => gearHas(armThing(id)) > 0);
  P.again = () => lawCell("beaten");
  men.forEach(p => (p.hidden = true));
  fightOpen();
  if (!P.guns.length) GUN.id = null; // (your hands: dodge, get behind them, and hold)
  FOES.list.forEach(f => foeWake(f, false));
  crimeDone("assault", { of: men[0].id, seen: true });
  factAdd("law.fights");
  sfx("foeCall", men[0].pos, 1);
  hudTell(P.guns.length ? "Two of them, and they are trained" : "No gun. Step aside of the blow, then get behind them", 4);
  // who is near and not a guard gets out of it
  for (const p of PEOPLE) if (p.feet && !p.hidden && len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) < 7) mindGlance(p, "you", 6);
}
function lawFightOff() {
  const P = PLACE;
  P.fight = false;
  P.again = null;
  GRAB.f && grabLoose();
  FIGHT.on = false;
  for (const f of FOES.list) {
    const i = PEOPLE.indexOf(f.body);
    if (i >= 0) PEOPLE.splice(i, 1);
  }
  FOES.list = [];
  fightOpen();
  $("hud").classList.remove("fighting");
  callSafe("fightHud", fightHud);
}
function lawFightTick(dt) {
  const L = LAW;
  if (L.mode !== "fight") return;
  L.t += dt;
  if (FIGHT.down > 2.4) return lawCell("beaten");
  const up = FOES.list.filter(f => !f.dead);
  if (!up.length) {
    // both down. They are not dead, and they will remember
    if ((L.won += dt) < 3) return;
    lawFightOff();
    Object.assign(L, { mode: "", men: [], quiet: 90 });
    factAdd("law.beat", 2);
    lawMark(4.6, "assault");
    hudTell("They breathe. Be somewhere else when they stand up", 4.5);
    return;
  }
  // you got away from them (up or down a stair, or out of their sight for a while)
  const over = up.every(f => f.state !== "held" && Math.abs((f.p.base || 0) - BODY.y) > 1.5);
  if (over || up.every(f => !f.awake && f.state !== "held")) {
    if ((L.lost += dt) < (over ? 0.8 : 3)) return;
    const men = L.men, gun = GUN.id; // prettier-ignore
    up.forEach((f, i) => {
      const p = men[i];
      if (!p) return;
      foeAway(f);
      jobPut(p.id, f.p.x, f.p.z, f.p.yaw);
    });
    lawFightOff();
    L.men = men.filter(p => !p.hidden);
    lawMark(1, "assault");
    // (they lost you in the fight: they look for you, and your gun stays in your hand)
    L.mode = "come";
    L.at = [BODY.x, 0, BODY.z];
    lawRun();
    if (gun) worldAfter(0.05, () => folkDraw(gun));
  } else L.lost = 0;
}

// ---------- the picture goes black and comes back: after sleep, or when they carry you ----------
function lawFade(then, words = "", secs = 0.7) {
  let e = LAW.black;
  if (!e) {
    e = LAW.black = document.createElement("div");
    e.style.cssText = "position:fixed;inset:0;background:#050407;opacity:0;transition:opacity .6s;pointer-events:none;z-index:5;display:flex;align-items:center;justify-content:center;color:#d9b48a;font:500 20px/1.4 var(--font, sans-serif)";
    document.body.appendChild(e);
  }
  e.textContent = words;
  e.style.opacity = 1;
  LAW.fade = { t: words ? secs + 1.6 : secs, then };
}
function lawFadeTick(dt) {
  const F = LAW.fade;
  if (!F || (F.t -= dt) > 0) return;
  LAW.fade = null;
  LAW.black.style.opacity = 0;
  F.then();
}

// ---------- kindness, and standing ----------
// a kind thing: "help" "gift" "paid" "spared" "silent"
function lawKind(kind, of = "") {
  const g = lawGroup(of);
  if (of) mindTake(of, { help: "helped", gift: "helped", paid: "paid", spared: "spared", silent: "fair" }[kind] || "helped", of);
  if (g) factAdd("law.kind." + g);
}
// what you did in other files, and to which people it counts: [fact, value or null for any, group, how much]
const DEEDS = [
  ["row.ilseHelped", null, "row", 0.5], ["row.ilsePaid", null, "row", 2], ["row.berthLent", null, "row", 1], ["job.heat", "kept", "row", 1.5], ["job.heat", "both", "row", 2], ["job.heat", "told", "row", -2.5], ["job.shove", "in", "row", 1.5], ["job.shove", "mine", "row", -1],
  ["job.box", "straight", "well", 1.5], ["job.box", "cheat", "well", -1.5], ["job.box", "bolt", "well", 1], ["job.box", "sold", "well", -2.5], ["job.debt", "squeezed", "cards", 1.5], ["job.debt", "gone", "cards", -1], ["job.debt", "won", "well", 1],
  ["walk.check", "bribe", "guard", 1], ["walk.check", "badge", "guard", 1.5], ["walk.check", "run", "guard", -1.5], ["walk.named", "kesh", "cards", -2.5], ["walk.named", "kesh", "guard", 1.5], ["walk.named", "hob", "row", -1.5], ["walk.named", "hob", "guard", 1],
  ["raid.prisoner", "freed", "dock", 2], ["raid.prisoner", "left", "dock", -1], ["raid.hurt", null, "guard", -1.5], ["raid.crate", null, "dock", 0.5], ["row.believer", null, "choir", 2], ["law.told", "sava", "well", -4], ["law.told", "ketch", "row", -4], ["law.told", "varrok", "dock", -3], ["law.told", null, "guard", 2.5],
  ["law.bribed", null, "guard", 0.8], ["law.beat", null, "guard", -3], ["you.from", "guard", "guard", 0.8], ["you.from", "choir", "choir", 1.5], ["you.from", "hauler", "dock", 1.2], ["you.from", "thief", "guard", -1], ["law.out", "served", "guard", 1], ["law.out", "paid", "guard", 0.5], ["law.out", "trick", "guard", -1.5], ["law.gave.varrok", null, "dock", 1], ["law.gave.mirel", null, "choir", 1.5],
]; // prettier-ignore
// how a group is towards you, from what they know and feel. "in" "liked" "known" "sour" "out"
function lawStand(group) {
  const G = GROUPS[group];
  if (!G) return "known";
  let n = lawNum("law.kind." + group) - lawNum("law.sour." + group);
  for (const [k, v, g, by] of DEEDS) if (g === group && fact(k) !== undefined && fact(k) !== false && fact(k) !== 0 && (v === null || fact(k) === v)) n += by;
  for (const id of G.who) if (MINDS.st[id]) n += clamp((MINDS.st[id].trust - ((MIND_WHO[id] || {}).trust ?? 45) - MINDS.st[id].anger * 0.4) / 22, -1.5, 1.5);
  return n >= 3.5 ? "in" : n >= 1.4 ? "liked" : n > -1.4 ? "known" : n > -3.5 ? "sour" : "out";
}
// the page "Word": what they say of you, in their words
const LAWSAYS = {
  row: { in: ["Ours.", "They call out when guards come by the lift, and there is a door you can duck behind."], liked: ["A good neighbour.", "Somebody would call out if guards came."], known: ["A runner. Quiet. Berth thirty-one.", "Nobody minds you, and nobody would stand up for you."], sour: ["Lock your door when that one goes by.", "If you do something here, somebody walks to the guards."], out: ["Bad for all of us.", "They tell the guards at once. Nobody will warn you."] },
  well: { in: ["Pays, helps, and doesn't talk. Give them the good price.", "Things cost you less. Any stall hides you."], liked: ["Straight enough.", "A little off the price now and then."], known: ["Another runner off the lift.", "Usual price, usual look."], sour: ["Watch your counter.", "Things cost you more."], out: ["That's the one. Hide the small things.", "Things cost you much more, and they shout for guards."] },
  dock: { in: ["Carries their own end.", "They swear to any guard that you were on shift."], liked: ["All right, that one.", "They would say you were on shift, once."], known: ["Never carried with us.", "They step round you."], sour: ["Hands in the crates.", "Ask them nothing. They say where you went."], out: ["Let the guards have that one.", "They point at you when somebody asks."] },
  guard: { in: ["One of us, nearly.", "The first small thing they do not see. Fines are low."], liked: ["Knows how things are done.", "Fines are lower, and they listen."], known: ["No name for that face yet.", "Pay, and it's forgotten."], sour: ["Search that coat every time.", "Fines are higher."], out: ["Bar first, words after.", "They do not listen any more."] },
  cards: { in: ["Good for a seat, good for a word.", "Kesh pays a fine for you, once. Then you owe Kesh."], liked: ["Plays straight. Or plays well.", "Kesh would pay a fine for you, once."], known: ["Has five chips and a coat.", "They want your cells and nothing else."], sour: ["Bad loser. Bad winner too.", "They know what your face is worth to a guard."], out: ["Gave names. Think about that.", "They sell the guards where you are."] },
  choir: { in: ["We sing that one's name.", "A guard whose wife sings lets small things go."], liked: ["Listens, at least.", "A small thing may be let go."], known: ["Nobody has heard you sing.", "Nothing here for you, and nothing against you."], sour: ["We are quiet when that one comes.", "No help."], out: ["We do not say that name.", "No help."] },
}; // prettier-ignore
const lawHow = { in: "One of theirs", liked: "Liked", known: "Known by sight", sour: "Not liked", out: "Not wanted" };
function lawPage() {
  const rows = [],
    h = lawHeat(),
    n = lawFine(),
    L = CRIMES[fact("law.last")];
  if (h) rows.push({ name: h > 2 ? "They strike first now" : h > 1 ? "Guards look for you" : "Guards look twice at you", note: `${n} cells would settle it`, text: `For ${L ? L.name : "something"}. It fades if nobody sees you do more. Another coat helps, from a few steps off. ${h > 1 ? "Your face hangs on a wall in the Well: it can be torn down." : ""}` }); // prettier-ignore
  if (LAW.tell) rows.push({ name: "Somebody is on their way to tell", text: "You can still talk to them." });
  for (const g in GROUPS) {
    const s = lawStand(g),
      [say, more] = LAWSAYS[g][s];
    rows.push({ name: GROUPS[g].name, note: lawHow[s], text: `"${say}" ${more}` });
  }
  if (fact("law.blamed")) rows.push({ name: "Wick sits for you", text: "He has a short coat and no money. The ones who know him look at you differently." });
  for (const k in LEDGER.facts) if (k.startsWith("law.owes.") && fact(k) && PLACES) rows.push({ name: `You owe ${(FOLK[k.slice(9)] || { name: "somebody" }).name}`, text: "They kept you out of the cell, or got you out of it." });
  if (fact("law.owesKesh")) rows.push({ name: "You owe Kesh", note: gearCount(fact("law.owesKesh")), text: "Kesh paid your fine. Kesh does not forget numbers." });
  if (fact("law.told")) rows.push({ name: "You gave a name", text: `You told the guards about ${(FOLK[fact("law.told")] || { name: "somebody" }).name}. It got round.` });
  const w = lawNum("law.cell");
  if (w) rows.push({ name: w > 1 ? `You sat in the cell ${w} times` : "You sat in the cell", text: { served: "You sat it out. Nobody can say a thing about it.", paid: "You paid your way out.", friend: "Somebody came for you. People noticed who.", pick: "You opened it with a pin.", grate: "You went out through the wall.", trick: "You shut the turnkey in his own cage. He is not laughing yet.", deal: "You talked your way out. With somebody else's name." }[fact("law.out")] || "You are in it now." }); // prettier-ignore
  return rows;
}
uiPage("says", { tab: "Word", title: "What they say of you", empty: "Nobody says anything.", rows: lawPage });

// ---------- what you see of it in the places: your face on a wall, a shutter ----------
// a drawing of you, in the few colours a guard has: paper, coal, a little brown. (u, v) its middle on that wall. No words, no number
function lawDrawing(room, side, line, u, v) {
  const m = new Mover("drawing", room, [0, 0, 0]),
    put = wallFace({ bounds: room.bounds, name: room.name, box: (...a) => m.box(...a) }, side, line),
    k = whoLook(),
    C = { kind: "cloth", solid: false, rim: 0, wear: 0 },
    px = 0.021, W = 17, H = 21, d = 0.052, // prettier-ignore
    paper = [0.66, 0.58, 0.45],
    coal = [0.1, 0.085, 0.09],
    mix = (c, t) => c.map((q, i) => lerp(paper[i], q, t)),
    grey = c => (c[0] + c[1] + c[2]) / 3,
    hair = mix(k.hair.map(q => q * 0.5 + 0.05), 0.85),
    skin = mix([0.78, 0.6, 0.44], clamp(1.2 - grey(whoSkin()), 0.15, 0.8)),
    coat = mix((k.suit || [0.3, 0.3, 0.33]).map(q => q * 0.8), 0.7),
    grid = Array.from({ length: H }, () => Array(W).fill(null)),
    fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (grid[y] && x >= 0 && x < W) grid[y][x] = c; }; // prettier-ignore
  const st = k.style || "short",
    fat = k.fat > 0.3 ? 1 : 0,
    long = /long|bob|locs|twists|rows|curls/.test(st),
    none = /bald|buzz|monk/.test(st);
  fill(1, 17, 15, 20, coat), fill(3, 16, 13, 16, coat), fill(6, 14, 10, 17, skin); // shoulders, neck
  if (long) fill(3 - fat, 3, 13 + fat, 14, hair);
  fill(4 - fat, 4, 12 + fat, 13, skin), fill(5, 14, 11, 14, skin); // the face, the jaw
  if (!none) (fill(4, 1, 12, 2, hair), fill(3 - fat, 3, 13 + fat, 4, hair), fill(3 - fat, 5, 4 - fat, 7, hair), fill(12 + fat, 5, 13 + fat, 6, hair));
  else fill(4, 2, 12, 3, skin), fill(4 - fat, 4, 4 - fat, 6, hair), fill(12 + fat, 4, 12 + fat, 6, hair);
  if (/bun|topknot/.test(st)) fill(7, 0, 9, 0, hair);
  if (/pony/.test(st)) fill(14, 4, 14, 11, hair);
  fill(5, 6, 7, 6, coal), fill(9, 6, 11, 6, coal), fill(6, 8, 6, 8, coal), fill(10, 8, 10, 8, coal), fill(5, 8, 5, 8, mix(coal, 0.5)), fill(11, 8, 11, 8, mix(coal, 0.5)); // brows, eyes
  fill(8, 8, 8, 10, mix(coal, 0.45)), fill(7, 10, 8, 10, mix(coal, 0.6)), fill(6, 12, 10, 12, mix(coal, 0.85)); // nose, mouth
  if (k.beard) (fill(5, 13, 11, 14, hair), fill(5, 11, 5, 12, hair), fill(11, 11, 11, 12, hair));
  for (const y of [15, 16]) fill(6, y, 6, y, mix(coal, 0.5));
  fill(8, 17, 8, 20, mix(coal, 0.7)), fill(5, 17, 6, 17, mix(coal, 0.6)), fill(10, 17, 11, 17, mix(coal, 0.6)); // the coat's front
  put(u - 0.24, v - 0.29, 0.03, u + 0.24, v + 0.29, d, paper, { ...C, wear: 0.6 });
  put(u - 0.26, v + 0.255, 0.03, u - 0.18, v + 0.31, d + 0.006, [0.42, 0.4, 0.34], C), put(u + 0.17, v + 0.25, 0.03, u + 0.26, v + 0.3, d + 0.006, [0.42, 0.4, 0.34], C); // tape
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; ) {
      const c = grid[y][x];
      let q = x + 1;
      while (q < W && grid[y][q] === c) q++;
      if (c) put(u + (x - W / 2) * px, v + (H / 2 - 1 - y) * px, d, u + (q - W / 2) * px, v + (H / 2 - y) * px, d + 0.002, c, C);
      x = q;
    }
  m.hidden = true;
  m.spotAt = [side === "N" || side === "S" ? u : line, v, side === "N" || side === "S" ? line + (side === "N" ? 0.06 : -0.06) : u];
  return m;
}
const lawTorn = () => fact("law.torn") === lawNum("law.stopped") + lawNum("law.cell") * 10;
// put the pictures and shutters as they are to be now
function lawShow() {
  if (!PLACE) return;
  if (PLACE.lawFace) PLACE.lawFace.hidden = !(lawWanted() || fact("walk.wanted")) || lawTorn();
}
function lawTear() {
  const eyes = mindWatchers(PLACE.lawFace.spotAt).filter(w => lawGroup(w.id) === "guard" || lawWould(w.id, "", "trespass"));
  factSet("law.torn", lawNum("law.stopped") + lawNum("law.cell") * 10);
  sfx("cloth", PLACE.lawFace.spotAt, 1);
  lawShow();
  if (eyes.length) (say(mindBody(eyes[0].id), "Hey. That hangs there for a reason.", 2.4), lawMark(0.3));
  else (lawMark(-1), factSet("walk.wanted", false), hudTell("That was a bad likeness anyway"));
}

// ---------- each tick ----------
function lawTick(dt) {
  if (PLACE !== LAW.place && SCENES.place === PLACE) lawArrive();
  lawFadeTick(dt);
  if (!lawIs() || PLACE !== LAW.place) return;
  LAW.clock += dt;
  lawTellTick(dt);
  lawFightTick(dt);
  if (!TALK.on || LAW.mode === "run") lawGuardTick(dt);
  LAW.quiet = Math.max(0, LAW.quiet - dt);
  if (PLACE.lawShut) {
    const S = PLACE.lawShut,
      go = townShut() ? 1 : lawWanted() && lawStand("well") !== "in" && !lawHid.on ? (len2(BODY.x - S.x, BODY.z - S.z) < 9 || S.k > 0.5 ? 1 : 0) : 0;
    if (go && !S.go) (sfx("doorShut", [S.x, 1.6, S.z], 0.9), mindBody("runa") && say(mindBody("runa"), lawWanted() ? "Closed. Till they've found you." : "Closed. Closed!", 2.6));
    S.go = go;
    if (S.k !== go) ((S.k = go > S.k ? Math.min(1, S.k + dt * 1.3) : Math.max(0, S.k - dt * 0.7)), (S.m.at[1] = 1.42 * (1 - smooth(S.k))));
  }
  if ((LAW.look -= dt) > 0) return;
  LAW.look = 1;
  // it fades: a step down in some four minutes of nothing (what they saw of you in blood goes slower)
  if (lawNum("law.mark") > 0 && !LAW.mode) {
    const v = lawNum("law.mark") - (lawHeat() > 2 ? 0.0025 : 0.0045) * (lawKnown(9) ? 1 : 1.8);
    LAW.soft = (LAW.soft || 0) + lawNum("law.mark") - v;
    if (LAW.soft > 0.05) (lawMark(-LAW.soft), (LAW.soft = 0), lawNum("law.mark") <= 0 && factSet("law.fine", 0));
  }
  lawMissed();
  if (LAW.mode || LAW.soon || LAW.quiet || TALK.on || BODY.pose || !lawPlace() || CARDS.on || (typeof laneNow === "function" && laneNow())) return;
  // guards who are here look at you twice, and what you wear
  for (const p of PEOPLE) {
    if (!p.feet || p.hidden || lawGroup(p.id) !== "guard") continue;
    const d = len2(p.x - BODY.x, p.z - BODY.z);
    if (d > 9 || Math.abs((p.base || 0) - BODY.y) > 1 || !lawSees(p, 9)) continue;
    if (gearLooks("guard") && !gearLooks("guard", true) && d < 3) return void (crimeDone("coat", { of: p.id, seen: true }));
    if (gearLooks("guard", true)) { if (d < 4 && LAW.nod !== PLACE) ((LAW.nod = PLACE), (p.nod = 1)); continue; } // prettier-ignore
    const h = lawHeat();
    if (h > 1) return lawAfter([p], 0.4);
    if (h === 1) {
      mindGlance(p, "you", 3);
      if (d < 4.5 && LAW.eyed !== PLACE) ((LAW.eyed = PLACE), say(p, "Don't I know you?", 2.2), PLACE.id === "well" && lawTail());
    }
  }
  // looked for, and seen by nobody yet: they come round by themselves
  if (lawWanted() && (LAW.round = (LAW.round || 0) + 1) > (lawStand("cards") === "out" ? 60 : 110)) ((LAW.round = 0), lawGuardsCome([BODY.x, 0, BODY.z], 6));
}
// one of the two walks behind you for a while
function lawTail() {
  const p = mindBody("lane2");
  if (!p || LAW.mode) return;
  delete SCENES.actors.lane2;
  armRest(p, 0, 0.5), armRest(p, 1, 0.5);
  let next = 0;
  const end = t => LAW.mode || t > 16 || BODY.y > 0.7;
  worldWhen(
    t => {
      if (t > next && !end(t)) ((next = t + 0.8), len2(p.x - BODY.x, p.z - BODY.z) > 3.4 ? lawWalk(p, BODY.x + (p.x - BODY.x) * 0.3, BODY.z + (p.z - BODY.z) * 0.3, 1.3) : (p.path = null));
      return end(t);
    },
    () => LAW.mode || (lawWalk(p, 28.6, -4.2, 1, Math.PI), worldWhen(t => t > 1 && !p.path, () => !LAW.mode && sceneStart("lanes"))),
  );
}
// what was taken unseen is missed, and what you carry is known by its owner
function lawMissed() {
  const M = fact("law.missed") || [];
  for (const m of M)
    if (!m.done && LAW.clock > m.t) {
      m.done = true;
      mindTake(m.of, "robbed", m.of, m.near ? 45 : 15, 1);
      if (m.near && (isFrom("thief") || mindOf(m.of).trust < 38 || lawStand(lawGroup(m.of)) === "sour")) (factAdd("law.fine", CRIMES.theft.fine), lawMark(0.8, "theft"));
      const p = mindBody(m.of);
      if (p) say(p, m.near ? "It was here. And you were here." : "It was here. It was here this morning.", 3);
    }
  for (const r of gearData().have) {
    if (!r.hot || r.known || typeof SHOPS === "object" && SHOPS[r.hot]) continue; // prettier-ignore
    const p = mindBody(r.hot);
    if (!p || len2(p.x - BODY.x, p.z - BODY.z) > 1.7 || gearHeld() !== r.id) continue;
    r.known = true;
    say(p, "That's mine. That's MINE.", 2.4);
    crimeDone("goods", { of: r.hot, seen: true, worth: THINGS[r.id].worth });
  }
}
// a place has opened (or you came over)
function lawArrive() {
  const after = LAW.mode === "run" && !!lawPlace() && LAW.place && LAW.place !== PLACE; // (they were right behind you)
  Object.assign(LAW, { place: PLACE, mode: "", men: [], tell: null, soon: null, seen: false, said: false, nav: null, near: 0, lost: 0, quiet: 3, next: 0 });
  for (const b of HUD.bubbles) if (b.person.feet && !PEOPLE.includes(b.person) && b.t > 0) b.t = 0; // (no words left over from the last place)
  const P = lawPlace();
  if (P && !P.post) for (const p of lawMen()) p.hidden = true;
  if (after) lawGuardsCome([BODY.x, 0, BODY.z], 4, true);
  lawShow();
  if (PLACE.lawFace && !PLACE.lawFace.use) {
    const F = PLACE.lawFace;
    F.use = { at: F.spotAt, near: 1.9, say: () => (F.hidden ? "" : "Tear your face off the wall"), go: lawTear };
    PLACE.uses.push(F.use);
  }
  if (typeof cellLater === "function") callSafe("cellLater", cellLater);
}
// prices in the Well go by what they say of you
addEventListener("load", () => {
  if (typeof shopPrice !== "function") return;
  const price = shopPrice;
  // (what this keeper feels is in the price already: of two that point the same way only the stronger counts)
  shopPrice = (id, thing) => {
    const k = { in: 0.85, liked: 0.95, known: 1, sour: 1.15, out: 1.35 }[lawStand("well")], m = SHOP_MOOD[mindMood(id)]; // prettier-ignore
    return Math.max(1, Math.round(price(id, thing) * (k > 1 && m > 1 ? Math.max(1, k / m) : k < 1 && m < 1 ? Math.min(1, k / m) : k)));
  };
});
{
  const step = sceneTick;
  sceneTick = dt => (step(dt), callSafe("lawTick", lawTick, dt));
}
saveable(
  "law",
  () => ({ clock: Math.round(LAW.clock) }),
  d => ((LAW.clock = (d || {}).clock || 0), (LAW.place = null)),
);
// what came of other places
onFact("raid.alarm", v => v && lawIs() && lawKnow("trespass", 4));
// (one deed that grows: the first one is what they come for, each more costs two cells)
onFact("raid.hurt", (v, was) => v > (was || 0) && fact("raid.seen") && lawIs() && (was > 0 ? (factAdd("law.fine", 2 * (v - was)), lawMark(0.3 * (v - was), "assault")) : lawKnow("assault", 4 + 2 * v)));
onFact("walk.wanted", v => v && lawIs() && (factAdd("law.fine", 5), lawMark(Math.max(0, 1.9 - lawNum("law.mark")), "trespass"), lawShow()));
